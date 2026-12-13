"use client";

import { useId, useRef, useState, useTransition, type DragEvent, type ReactElement } from "react";
import { toast } from "sonner";
import { LightbulbIcon, LoaderCircleIcon, UploadIcon, XIcon, ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import { createIdea, updateIdea, type IdeaVersionData } from "@/app/actions/ideaActions";
import { uploadAttachment } from "@/app/actions/attachmentActions";
import { setIdeaProject } from "@/app/actions/projectActions";
import { IMPACT_EFFORT_LABELS, type ImpactEffortLevel } from "@/lib/status";
import { MAX_ATTACHMENT_SIZE, formatFileSize } from "@/lib/attachment-client";
import { FEATURES } from "@/lib/features";
import {
  CANVAS_BLOCKS,
  CANVAS_MAX_LENGTH,
  readCanvas,
  type CanvasBlockKey,
  type CanvasJsonKey,
  type IdeaCanvas,
} from "@/lib/lean-canvas";
import type { Database } from "@/lib/types/database.types";

type Project = Database["public"]["Tables"]["projects"]["Row"];

const IMPACT_EFFORT_OPTIONS: ImpactEffortLevel[] = ["LOW", "MEDIUM", "HIGH"];
const INDEPENDENT = "independent";
/** Yeni fikirde ilk açılışta görünen bloklar; kalanı "Kanvasın tamamını
 * göster" ile açılır. Düzenlemede dolu bloklar her zaman görünür. */
const CORE_CANVAS_BLOCKS = new Set<CanvasBlockKey>([
  "problem",
  "customer_segments",
  "value_proposition",
  "solution",
]);

function hasText(value: string | null | undefined) {
  return Boolean(value && value.trim());
}

type IdeaDialogProps =
  | {
      mode: "create";
      workspaceId: string;
      columnId: string;
      projects: Project[];
      /** Tetikleyici ya da open/onOpenChange ile dışarıdan sürülür. */
      trigger?: ReactElement;
      open?: boolean;
      onOpenChange?: (open: boolean) => void;
    }
  | {
      mode: "edit";
      ideaId: string;
      initial: IdeaVersionData;
      projects: Project[];
      initialProjectId?: string | null;
      /** Provide a trigger for uncontrolled usage, or omit and drive via open/onOpenChange. */
      trigger?: ReactElement;
      open?: boolean;
      onOpenChange?: (open: boolean) => void;
      /** Kayıttan sonraki bildirimde "Geçmişe bak" eylemi. */
      onShowHistory?: () => void;
    };

export function IdeaDialog(props: IdeaDialogProps) {
  const fieldId = useId();
  const [internalOpen, setInternalOpen] = useState(false);
  const controlledOpen = props.open;
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen! : internalOpen;

  const initial = props.mode === "edit" ? props.initial : undefined;

  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [problemStatement, setProblemStatement] = useState(initial?.problemStatement ?? "");
  const [targetAudience, setTargetAudience] = useState(initial?.targetAudience ?? "");
  const [impactScore, setImpactScore] = useState<ImpactEffortLevel>(
    initial?.impactScore ?? "MEDIUM"
  );
  const [effortScore, setEffortScore] = useState<ImpactEffortLevel>(
    initial?.effortScore ?? "MEDIUM"
  );
  const [canvas, setCanvas] = useState<IdeaCanvas>(() => readCanvas(initial?.canvas));
  const [showFullCanvas, setShowFullCanvas] = useState(false);
  const [notesOpen, setNotesOpen] = useState(() => hasText(initial?.content));
  const [changeNote, setChangeNote] = useState("");
  const [isPivot, setIsPivot] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [submitStage, setSubmitStage] = useState<"saving" | "uploading" | null>(null);
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialProjectId = props.mode === "edit" ? (props.initialProjectId ?? null) : null;
  const [projectId, setProjectId] = useState<string | null>(initialProjectId);
  const selectedProject = props.projects.find((p) => p.id === projectId) ?? null;

  function resetForm() {
    const fresh = props.mode === "edit" ? props.initial : undefined;
    setTitle(fresh?.title ?? "");
    setContent(fresh?.content ?? "");
    setProblemStatement(fresh?.problemStatement ?? "");
    setTargetAudience(fresh?.targetAudience ?? "");
    setImpactScore(fresh?.impactScore ?? "MEDIUM");
    setEffortScore(fresh?.effortScore ?? "MEDIUM");
    setCanvas(readCanvas(fresh?.canvas));
    setShowFullCanvas(false);
    setNotesOpen(hasText(fresh?.content));
    setChangeNote("");
    setIsPivot(false);
    setStagedFiles([]);
    setProjectId(initialProjectId);
  }

  function addStagedFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const accepted: File[] = [];
    for (const file of Array.from(files)) {
      if (file.size > MAX_ATTACHMENT_SIZE) {
        toast.error(`"${file.name}" 10MB sınırını aşıyor.`);
        continue;
      }
      accepted.push(file);
    }
    setStagedFiles((prev) => [...prev, ...accepted]);
  }

  function removeStagedFile(index: number) {
    setStagedFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function onDropFiles(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    addStagedFiles(e.dataTransfer.files);
  }

  function onOpenChange(next: boolean) {
    if (next && !open) resetForm();
    props.onOpenChange?.(next);
    if (!isControlled) {
      setInternalOpen(next);
    }
  }

  function canvasFieldValue(key: CanvasBlockKey) {
    if (key === "problem") return problemStatement;
    if (key === "customer_segments") return targetAudience;
    return canvas[key] ?? "";
  }

  // Açılıştaki (kaydedilmiş) değere bakılır, canlı değere değil: düzenlerken
  // bir bloğu boşaltmak onu ekrandan kaldırmasın.
  const initialCanvas = readCanvas(initial?.canvas);
  function isBlockVisible(key: CanvasBlockKey) {
    if (showFullCanvas || CORE_CANVAS_BLOCKS.has(key)) return true;
    return hasText(initialCanvas[key as CanvasJsonKey]);
  }
  const visibleBlocks = CANVAS_BLOCKS.filter((block) => isBlockVisible(block.key));
  // Lean Canvas 9 bloktur; "Mevcut alternatifler" ve "Erken benimseyenler"
  // alt alandır, sayıma girmez (kart ve tanıtım sayfası da 9 der).
  const hiddenBlockCount = CANVAS_BLOCKS.filter((block) => !block.sub && !isBlockVisible(block.key)).length;

  function setCanvasFieldValue(key: CanvasBlockKey, value: string) {
    if (key === "problem") setProblemStatement(value);
    else if (key === "customer_segments") setTargetAudience(value);
    else setCanvas((prev) => ({ ...prev, [key as CanvasJsonKey]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const versionData: IdeaVersionData = {
      title,
      content: content || "",
      problemStatement: problemStatement || null,
      targetAudience: targetAudience || null,
      // Etki/efor gizliyken kayıttaki değer aynen taşınır; yeni fikirde
      // varsayılan (Orta) kalır.
      impactScore: FEATURES.impactEffort ? impactScore : (initial?.impactScore ?? impactScore),
      effortScore: FEATURES.impactEffort ? effortScore : (initial?.effortScore ?? effortScore),
      canvas,
    };

    startTransition(async () => {
      setSubmitStage("saving");
      try {
        if (props.mode === "create") {
          const created = await createIdea(props.workspaceId, props.columnId, versionData);
          toast.success("Fikir oluşturuldu");

          if (FEATURES.projects && projectId) {
            try {
              await setIdeaProject(created.id, projectId);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Proje ataması yapılamadı");
            }
          }

          if (FEATURES.attachments && stagedFiles.length > 0) {
            setSubmitStage("uploading");
            let failedCount = 0;
            for (const file of stagedFiles) {
              try {
                const formData = new FormData();
                formData.append("file", file);
                await uploadAttachment(created.id, formData);
              } catch {
                failedCount++;
              }
            }
            if (failedCount > 0) {
              toast.error(`${failedCount} dosya yüklenemedi.`);
            }
          }
        } else {
          await updateIdea(props.ideaId, versionData, {
            note: changeNote.trim() || undefined,
            isPivot,
          });
          if (FEATURES.projects && projectId !== initialProjectId) {
            try {
              await setIdeaProject(props.ideaId, projectId);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Proje güncellenemedi");
            }
          }
          // Ürünün asıl değeri versiyon karşılaştırması: kullanıcıyı oraya çağır.
          const showHistory = props.onShowHistory;
          toast.success(isPivot ? "Pivot kaydedildi, yeni versiyon oluştu" : "Yeni versiyon oluştu", {
            description: "Eski hal saklandı; neyin değiştiğini blok blok görebilirsin.",
            ...(showHistory ? { action: { label: "Geçmişe bak", onClick: showHistory }, duration: 8000 } : {}),
          });
        }
        onOpenChange(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Bir hata oluştu");
      } finally {
        setSubmitStage(null);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {props.trigger && (
        <DialogTrigger render={props.trigger} nativeButton={props.mode === "create"} />
      )}
      <DialogContent className="max-h-[calc(100dvh-1rem)] overflow-x-hidden overflow-y-auto bg-popover sm:max-h-[calc(100dvh-1.5rem)] sm:max-w-2xl">
        <form
          onSubmit={onSubmit}
          onPointerDown={(event) => event.stopPropagation()}
          // Tuşlar arkadaki sürüklenebilir karta (portal üzerinden) ulaşmasın;
          // Escape hariç, yoksa pencere Escape ile kapanmıyor.
          onKeyDown={(event) => {
            if (event.key !== "Escape") event.stopPropagation();
          }}
          className="min-w-0 max-w-full overflow-hidden"
        >
          <DialogHeader className="pr-10">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <LightbulbIcon className="size-4" />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <DialogTitle>
                  {props.mode === "create" ? "Yeni Fikir" : "Fikri Düzenle"}
                </DialogTitle>
                <DialogDescription>
                  {props.mode === "create"
                    ? "Fikrin özünü yazın; Lean Canvas bloklarını bildikleriniz kadar doldurun."
                    : "Her kayıt yeni bir versiyon olur; önceki hâli geçmişte kalır."}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex min-w-0 max-w-full flex-col gap-2.5 py-3">
            <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-border/70 bg-background/30 p-2.5">
              <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`${fieldId}-title`}>Başlık</Label>
              <Input
                id={`${fieldId}-title`}
                autoFocus
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
              />
              </div>
            </section>
            <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-border/60 bg-muted/15 p-2.5">
              <div>
                <p className="text-xs font-semibold tracking-[0.06em] text-primary uppercase">
                  Lean Canvas
                </p>
                <p className="mt-1 hidden text-xs text-muted-foreground sm:block">
                  Boş bloklar sorun değil; kanvas her versiyonda olgunlaşır ve değişiklikler geçmişte karşılaştırılabilir.
                </p>
              </div>
              {FEATURES.projects && (
              <div className="flex min-w-0 flex-col gap-1.5">
                <Label>Proje</Label>
                <Select
                  value={projectId ?? INDEPENDENT}
                  onValueChange={(v) => setProjectId(!v || v === INDEPENDENT ? null : v)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {() => (projectId ? selectedProject?.name : "Bağımsız (Proje Yok)")}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={INDEPENDENT}>Bağımsız (Proje Yok)</SelectItem>
                    {props.projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {visibleBlocks.map((block) => (
                  <CanvasField
                    key={block.key}
                    id={`${fieldId}-${block.key}`}
                    blockKey={block.key}
                    label={block.label}
                    hint={block.hint}
                    sub={block.sub}
                    value={canvasFieldValue(block.key)}
                    onChange={(value) => setCanvasFieldValue(block.key, value)}
                    projectName={selectedProject?.name}
                    projectDefault={
                      block.key === "problem"
                        ? selectedProject?.problem_statement
                        : block.key === "customer_segments"
                          ? selectedProject?.target_audience
                          : null
                    }
                  />
                ))}
              </div>
              {hiddenBlockCount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="self-start"
                  onClick={() => setShowFullCanvas(true)}
                >
                  <ChevronDownIcon /> Kanvasın tamamını göster ({hiddenBlockCount} blok daha)
                </Button>
              )}
            </section>
            <details
              open={notesOpen}
              onToggle={(e) => setNotesOpen(e.currentTarget.open)}
              className="group rounded-xl border border-border/60 bg-muted/15 p-2.5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                Notlar (isteğe bağlı)
                <ChevronDownIcon className="size-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-2 min-w-0">
                <TiptapEditor content={content} onChange={setContent} compact />
              </div>
            </details>
            {props.mode === "edit" && (
              <section className="flex min-w-0 flex-col gap-2 rounded-xl border border-primary/25 bg-primary/[0.035] p-2.5">
                <Label htmlFor={`${fieldId}-change-note`}>Bu değişikliğin nedeni</Label>
                <Textarea
                  id={`${fieldId}-change-note`}
                  value={changeNote}
                  onChange={(e) => setChangeNote(e.target.value)}
                  maxLength={1000}
                  placeholder="Ör. 12 görüşmenin 9'unda bireysel kullanıcılar ödeme niyeti göstermedi; segmenti kuluçka merkezlerine çevirdik."
                  className="min-h-14 resize-none"
                />
                <label className="flex cursor-pointer items-start gap-2 text-sm">
                  <Checkbox
                    checked={isPivot}
                    onCheckedChange={(checked) => setIsPivot(checked === true)}
                    className="mt-0.5"
                  />
                  <span>
                    Bu bir pivot
                    <span className="block text-xs text-muted-foreground">
                      Problem, segment ya da çözümde yön değişikliği. Geçmişte ayrıca işaretlenir.
                    </span>
                  </span>
                </label>
              </section>
            )}
            {FEATURES.impactEffort && (
            <details className="group rounded-xl border border-border/60 bg-muted/30 p-2.5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                Önceliklendirme (isteğe bağlı)
                <ChevronDownIcon className="size-3.5 transition-transform group-open:rotate-180" />
              </summary>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Etki</Label>
                <Select
                  value={impactScore}
                  onValueChange={(v) => v && setImpactScore(v as ImpactEffortLevel)}
                >
                  <SelectTrigger>
                    <SelectValue>{(v: ImpactEffortLevel) => IMPACT_EFFORT_LABELS[v]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {IMPACT_EFFORT_OPTIONS.map((v) => (
                      <SelectItem key={v} value={v}>
                        {IMPACT_EFFORT_LABELS[v]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Efor</Label>
                <Select
                  value={effortScore}
                  onValueChange={(v) => v && setEffortScore(v as ImpactEffortLevel)}
                >
                  <SelectTrigger>
                    <SelectValue>{(v: ImpactEffortLevel) => IMPACT_EFFORT_LABELS[v]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {IMPACT_EFFORT_OPTIONS.map((v) => (
                      <SelectItem key={v} value={v}>
                        {IMPACT_EFFORT_LABELS[v]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            </details>
            )}

            {props.mode === "create" && FEATURES.attachments && (
              <section className="flex flex-col gap-1.5 rounded-xl border border-border/60 bg-muted/10 p-2.5">
                <Label>Ekler ve Dosyalar</Label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={onDropFiles}
                  onClick={() => fileInputRef.current?.click()}
                  className={
                    "flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground transition-colors" +
                    (isDragOver ? " border-primary bg-primary/8" : " border-border/70 bg-background/25 hover:border-primary/40 hover:bg-primary/[0.025]")
                  }
                >
                  <UploadIcon className="size-4" />
                  Dosyaları buraya sürükleyin veya seçmek için tıklayın
                  <span className="text-[0.65rem]">Maks 10MB · Görsel, PDF, DOCX, TXT, MD, ZIP</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      addStagedFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </div>
                {stagedFiles.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    {stagedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center gap-2 rounded-md border bg-card p-2"
                      >
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-sm font-medium" title={file.name}>
                            {file.name}
                          </span>
                          <span className="text-[0.7rem] text-muted-foreground">
                            {formatFileSize(file.size)}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => removeStagedFile(index)}
                          aria-label="Kaldır"
                        >
                          <XIcon />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-1">
            <Button type="submit" disabled={isPending} aria-busy={isPending}>
              {isPending && <LoaderCircleIcon className="animate-spin" />}
              {submitStage === "uploading"
                ? "Dosyalar yükleniyor..."
                : isPending
                  ? props.mode === "create"
                    ? "Oluşturuluyor..."
                    : "Kaydediliyor..."
                  : props.mode === "create"
                    ? "Oluştur"
                    : "Kaydet"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CanvasField({
  id,
  blockKey,
  label,
  hint,
  sub,
  value,
  onChange,
  projectName,
  projectDefault,
}: {
  id: string;
  blockKey: CanvasBlockKey;
  label: string;
  hint: string;
  sub?: boolean;
  value: string;
  onChange: (value: string) => void;
  projectName?: string;
  projectDefault?: string | null;
}) {
  return (
    <div className={sub ? "flex min-w-0 flex-col gap-1.5 sm:border-l sm:border-dashed sm:pl-3" : "flex min-w-0 flex-col gap-1.5"}>
      <Label htmlFor={id} className={sub ? "text-muted-foreground" : undefined}>
        {label}
      </Label>
      <Textarea
        id={id}
        data-canvas-block={blockKey}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={CANVAS_MAX_LENGTH}
        placeholder={
          projectDefault
            ? FEATURES.projects
              ? `Proje varsayılanı (${projectName}): ${projectDefault}`
              : projectDefault
            : hint
        }
        className="min-h-14 resize-none"
      />
      {projectDefault && !value && (
        <p className="text-[0.7rem] text-muted-foreground">
          {FEATURES.projects
            ? <>Boş bırakırsanız &apos;{projectName}&apos; projesinin tanımı kullanılır.</>
            : "Boş bırakırsanız bu metin kullanılır."}
        </p>
      )}
    </div>
  );
}

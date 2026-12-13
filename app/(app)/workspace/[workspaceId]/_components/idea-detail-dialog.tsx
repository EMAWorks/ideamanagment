"use client";

import { useEffect, useState, useTransition, type ReactElement } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import {
  PencilIcon,
  Trash2Icon,
  HistoryIcon,
  MessageSquareIcon,
  BanIcon,
  LayoutGridIcon,
  UserIcon,
  FolderKanbanIcon,
  SproutIcon,
  LinkIcon,
  XIcon,
  ArchiveIcon,
  MoreHorizontalIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TiptapContentView } from "@/components/editor/tiptap-content-view";
import {
  assignIdea,
  softDeleteIdea,
  undoDeleteIdea,
  archiveIdea,
  type IdeaVersionData,
} from "@/app/actions/ideaActions";
import { setIdeaTags } from "@/app/actions/tagActions";
import { convertIdeaToProject } from "@/app/actions/projectActions";
import { IMPACT_EFFORT_LABELS, STATUS_DOT_CLASS, type StatusType } from "@/lib/status";
import { getInitials } from "@/lib/user-display";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FEATURES } from "@/lib/features";
import { useIdeaPresence, useIdeaPresenceActions } from "@/lib/hooks/use-idea-presence";
import { IdeaDialog } from "./idea-dialog";
import { VersionHistoryDialog } from "./version-history-dialog";
import { CommentsPanel } from "./comments-panel";
import { TagPicker } from "./tag-picker";
import { IdeaMetaList, type IdeaMetaRow } from "./idea-meta-list";
import { IdeaAttachmentsSection } from "./idea-attachments-section";
import { LeanCanvasGrid, CanvasText } from "./lean-canvas-grid";
import { canvasCompleteness, canvasValues } from "@/lib/lean-canvas";
import type { getWorkspaceMembers } from "@/app/actions/workspaceActions";
import type { Database } from "@/lib/types/database.types";

type Member = Awaited<ReturnType<typeof getWorkspaceMembers>>[number];
type Tag = Database["public"]["Tables"]["tags"]["Row"];
type Project = Database["public"]["Tables"]["projects"]["Row"];

const UNASSIGNED = "unassigned";

export function IdeaDetailDialog({
  workspaceId,
  ideaId,
  data,
  assigneeId,
  ideaTags,
  projectId,
  projects,
  createdBy,
  createdAt,
  lastEdit,
  initialCommentCount,
  currentUserId,
  canManageContent,
  canContribute,
  members,
  availableTags,
  defaultOpen,
  trigger,
  hideIdea,
  showIdea,
  cancellationReason,
  stage,
}: {
  workspaceId: string;
  ideaId: string;
  data: IdeaVersionData;
  assigneeId: string | null;
  ideaTags: Tag[];
  projectId: string | null;
  projects: Project[];
  createdBy: string;
  /** Fikrin ilk oluşturulma zamanı (ideas.created_at). */
  createdAt?: string;
  /** Güncel versiyonu kimin, ne zaman kaydettiği. */
  lastEdit?: { by: string; at: string; versionNumber: number };
  initialCommentCount: number;
  currentUserId: string;
  canManageContent: boolean;
  canContribute: boolean;
  members: Member[];
  availableTags: Tag[];
  defaultOpen?: boolean;
  trigger: ReactElement;
  hideIdea: (ideaId: string) => void;
  showIdea: (ideaId: string) => void;
  /** Yalnızca fikir şu an iptal (vazgeçildi) durumundaysa verilir. */
  cancellationReason?: string | null;
  /** Fikrin bulunduğu aşama (kolon). */
  stage?: { title: string; statusType: StatusType };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const canEditIdea = createdBy === currentUserId || canManageContent;
  // Üyelikten ayrılan kişiler members listesinde yok; adları bilinmez.
  const memberName = (userId: string) =>
    members.find((m) => m.user_id === userId)?.fullName ?? "Ayrılmış üye";
  const creatorName = memberName(createdBy);
  const showLastEdit = lastEdit && lastEdit.versionNumber > 1;
  const [open, setOpen] = useState(defaultOpen ?? false);
  const [isConvertPending, startConvertTransition] = useTransition();
  const project = projects.find((p) => p.id === projectId) ?? null;
  const isOriginIdea = project?.origin_idea_id === ideaId;
  const effectiveProblemStatement = data.problemStatement || project?.problem_statement || null;
  const effectiveTargetAudience = data.targetAudience || project?.target_audience || null;
  const usesProjectProblemStatement = !data.problemStatement && Boolean(project?.problem_statement);
  const usesProjectTargetAudience = !data.targetAudience && Boolean(project?.target_audience);
  const canvas = canvasValues({
    problem_statement: effectiveProblemStatement,
    target_audience: effectiveTargetAudience,
    canvas: data.canvas,
  });
  const completeness = canvasCompleteness(canvas);
  // Bildirim/direkt link tıklamaları client-side navigasyonla aynı sayfaya
  // sadece ?idea= query'sini değiştirerek gelir — board/column/card ağacı
  // yeniden mount olmadığı için useState'in ilk mount değeri güncellenmez.
  // defaultOpen prop'u değiştiğinde (react-hooks/set-state-in-effect'i
  // tetiklememek için useEffect yerine render sırasında "prop değişti mi"
  // karşılaştırmasıyla) dialog'u burada açık zorluyoruz.
  const [prevDefaultOpen, setPrevDefaultOpen] = useState(defaultOpen);
  if (defaultOpen !== prevDefaultOpen) {
    setPrevDefaultOpen(defaultOpen);
    if (defaultOpen) setOpen(true);
  }
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  // Yorum yoksa panel kapalı gelir: kanvas tam genişlikte okunsun. Yorumu
  // olan fikirde geniş ekranda açık başlar.
  const [commentsOpen, setCommentsOpen] = useState(() =>
    initialCommentCount > 0 && (typeof window === "undefined" || window.innerWidth >= 640)
  );
  const [commentCount, setCommentCount] = useState(initialCommentCount);
  const [isAssignPending, startAssignTransition] = useTransition();
  const [, startTagTransition] = useTransition();
  const presence = useIdeaPresence(ideaId);
  const editors = presence.filter((p) => p.action === "editing");
  const { setEditing } = useIdeaPresenceActions();

  useEffect(() => {
    setEditing(editOpen ? ideaId : null);
    return () => setEditing(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editOpen, ideaId]);

  function onConfirmDelete() {
    setDeleteOpen(false);
    onOpenChange(false);
    hideIdea(ideaId);

    function onUndo() {
      showIdea(ideaId);
      undoDeleteIdea(ideaId)
        .then(() => router.refresh())
        .catch((err) => {
          hideIdea(ideaId);
          toast.error(err instanceof Error ? err.message : "Fikir geri yüklenemedi");
        });
    }

    toast("Fikir silindi.", {
      position: "bottom-center",
      duration: 30000,
      action: { label: "Geri Al", onClick: onUndo },
    });

    softDeleteIdea(ideaId).catch((err) => {
      showIdea(ideaId);
      toast.error(err instanceof Error ? err.message : "Fikir silinemedi");
    });
  }

  function onAssigneeChange(value: string | null) {
    const nextAssigneeId = !value || value === UNASSIGNED ? null : value;
    startAssignTransition(async () => {
      try {
        await assignIdea(ideaId, nextAssigneeId);
        toast.success("Atanan kişi güncellendi");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Atama güncellenemedi");
      }
    });
  }

  function onConvertToProject() {
    setConvertOpen(false);
    startConvertTransition(async () => {
      try {
        const created = await convertIdeaToProject(ideaId);
        toast.success(`'${created.name}' projesi oluşturuldu.`);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Fikir projeye dönüştürülemedi");
      }
    });
  }

  function onConfirmArchive() {
    setArchiveOpen(false);
    onOpenChange(false);
    hideIdea(ideaId);
    archiveIdea(ideaId)
      .then(() => {
        toast.success("Fikir arşivlendi");
        router.refresh();
      })
      .catch((err) => {
        showIdea(ideaId);
        toast.error(err instanceof Error ? err.message : "Fikir arşivlenemedi");
      });
  }

  function onTagsChange(tagIds: string[]) {
    startTagTransition(async () => {
      try {
        await setIdeaTags(ideaId, tagIds);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Etiketler güncellenemedi");
      }
    });
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
    router.replace(next ? `${pathname}?idea=${ideaId}` : pathname, { scroll: false });
  }

  async function onCopyLink() {
    const url = `${window.location.origin}${pathname}?idea=${ideaId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link kopyalandı");
    } catch {
      toast.error("Link kopyalanamadı");
    }
  }

  const versionNumber = lastEdit?.versionNumber ?? 1;
  const assignee = members.find((m) => m.user_id === assigneeId);
  const metaRows: IdeaMetaRow[] = [
    ...(stage
      ? [
          {
            key: "stage",
            label: "Aşama",
            value: (
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden className={`size-2 shrink-0 rounded-full ${STATUS_DOT_CLASS[stage.statusType]}`} />
                {stage.title}
              </span>
            ),
          },
        ]
      : []),
    {
      key: "version",
      label: "Versiyon",
      value: (
        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          title="Versiyon geçmişini aç"
          className="inline-flex items-center gap-1 rounded tabular-nums underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          v{versionNumber}
          {versionNumber > 1 && <span className="text-xs text-muted-foreground">· Geçmiş</span>}
        </button>
      ),
    },
    {
      key: "created",
      label: "Oluşturan",
      value: (
        <span className="flex min-w-0 items-center gap-1.5">
          <Avatar size="sm" className="size-5 shrink-0 ring-1 ring-border">
            <AvatarFallback className="text-[0.55rem]">{getInitials(creatorName)}</AvatarFallback>
          </Avatar>
          <span className="min-w-0">
            <span className="block truncate">{creatorName}</span>
            {createdAt && (
              <span className="block text-xs text-muted-foreground">{formatDay(createdAt)}</span>
            )}
          </span>
        </span>
      ),
    },
  ];
  if (showLastEdit) {
    metaRows.push({
      key: "last-edit",
      label: "Son düzenleme",
      value: (
        <span
          className="block min-w-0"
          title={new Date(lastEdit.at).toLocaleString("tr-TR")}
        >
          <span className="block truncate">{memberName(lastEdit.by)}</span>
          <span className="block text-xs text-muted-foreground">{formatDay(lastEdit.at)}</span>
        </span>
      ),
    });
  }
  if (FEATURES.assignment) {
    metaRows.push({
      key: "assignee",
      label: "Atanan",
      value: (
        <Select
          value={assigneeId ?? UNASSIGNED}
          onValueChange={onAssigneeChange}
          disabled={isAssignPending || !canContribute}
        >
          <SelectTrigger size="sm" className="h-6 w-auto max-w-full gap-1 text-xs">
            <UserIcon className="size-3" />
            <SelectValue>{() => assignee?.fullName ?? "Atanmadı"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNASSIGNED}>Atanmadı</SelectItem>
            {members.map((m) => (
              <SelectItem key={m.user_id} value={m.user_id}>
                {m.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    });
  }
  if (FEATURES.projects) {
    metaRows.push({
      key: "project",
      label: "Proje",
      value: project ? (
        <Link
          href={`/workspace/${workspaceId}/project/${project.id}`}
          title={
            isOriginIdea
              ? `Bu fikirden doğan proje: ${project.name}`
              : `Bağlı olduğu proje: ${project.name}`
          }
        >
          <Badge
            variant="outline"
            className="max-w-full gap-1 border-primary/30 bg-primary/10 text-primary transition-colors hover:bg-primary/20"
          >
            {isOriginIdea ? (
              <SproutIcon className="size-3" />
            ) : (
              <FolderKanbanIcon className="size-3" />
            )}
            <span className="truncate">{project.name}</span>
          </Badge>
        </Link>
      ) : (
        <span className="text-muted-foreground" title="Bu fikir bir projeye bağlı değil">
          Bağımsız
        </span>
      ),
    });
  }
  if (FEATURES.tags) {
    metaRows.push({
      key: "tags",
      label: "Etiketler",
      value: canContribute ? (
        <TagPicker
          availableTags={availableTags}
          selectedTagIds={ideaTags.map((t) => t.id)}
          onChange={onTagsChange}
        />
      ) : ideaTags.length > 0 ? (
        <span className="flex flex-wrap gap-1">
          {ideaTags.map((tag) => (
            <Badge key={tag.id} variant="outline">
              {tag.name}
            </Badge>
          ))}
        </span>
      ) : (
        <span className="text-muted-foreground">Yok</span>
      ),
    });
  }
  if (FEATURES.impactEffort) {
    metaRows.push({
      key: "impact-effort",
      label: "Etki / Efor",
      value: (
        <span>
          {IMPACT_EFFORT_LABELS[data.impactScore ?? "MEDIUM"]} / {IMPACT_EFFORT_LABELS[data.effortScore ?? "MEDIUM"]}
        </span>
      ),
    });
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger render={trigger} nativeButton={false} />
        <DialogContent
          showCloseButton
          className="grid h-[85dvh] max-h-[85dvh] w-full grid-rows-[auto_1fr] gap-0 overflow-hidden p-0 sm:max-w-4xl lg:max-w-5xl 2xl:max-w-[76rem]"
        >
          <DialogHeader className="min-w-0 flex-col items-start justify-between gap-3 overflow-hidden border-b bg-muted/30 px-5 py-4 pr-12 sm:flex-row">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <DialogTitle
                title={data.title}
                className="line-clamp-2 max-w-full min-w-0 text-lg leading-snug [overflow-wrap:anywhere]"
              >
                {data.title}
              </DialogTitle>
              {editors.length > 0 && (
                <Badge
                  variant="outline"
                  className="gap-1 self-start border-primary/30 bg-primary/10 text-primary"
                  title={editors.map((e) => e.fullName).join(", ")}
                >
                  <PencilIcon className="size-3" />
                  {editors[0].fullName}
                  {editors.length > 1 ? ` +${editors.length - 1}` : ""} düzenliyor
                </Badge>
              )}
            </div>
            <div className="flex max-w-full shrink-0 items-center gap-1 sm:gap-1.5">
              {canEditIdea && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    if (editors.length > 0) {
                      toast.warning(
                        `${editors[0].fullName} şu an bu fikri düzenliyor. Aynı anda kaydederseniz birinizin değişikliği kaybolabilir.`
                      );
                    }
                    setEditOpen(true);
                  }}
                >
                  <PencilIcon /> Düzenle
                </Button>
              )}
              <Button
                type="button"
                variant={commentsOpen ? "secondary" : "outline"}
                size="sm"
                aria-pressed={commentsOpen}
                aria-label={commentsOpen ? "Yorumları gizle" : "Yorumları göster"}
                onClick={() => setCommentsOpen((v) => !v)}
              >
                <MessageSquareIcon />
                <span className="hidden sm:inline">Yorumlar</span>
                {commentCount > 0 && <span className="text-muted-foreground tabular-nums">{commentCount}</span>}
              </Button>
              <VersionHistoryDialog
                ideaId={ideaId}
                open={historyOpen}
                onOpenChange={setHistoryOpen}
                trigger={
                  <Button type="button" variant="outline" size="sm">
                    <HistoryIcon /> Geçmiş
                    {lastEdit && lastEdit.versionNumber > 1 && (
                      <span className="text-muted-foreground tabular-nums">{lastEdit.versionNumber}</span>
                    )}
                  </Button>
                }
              />
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Diğer işlemler">
                      <MoreHorizontalIcon />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="min-w-44">
                  <DropdownMenuItem onClick={onCopyLink}>
                    <LinkIcon /> Link kopyala
                  </DropdownMenuItem>
                  {FEATURES.projects && canContribute && !project && (
                    <DropdownMenuItem
                      disabled={isConvertPending}
                      onClick={() => setConvertOpen(true)}
                      title="Bu fikri, altına başka fikirlerin bağlanabileceği bir projeye dönüştür"
                    >
                      <SproutIcon /> Projeye dönüştür
                    </DropdownMenuItem>
                  )}
                  {FEATURES.archive && canEditIdea && (
                    <DropdownMenuItem onClick={() => setArchiveOpen(true)}>
                      <ArchiveIcon /> Arşivle
                    </DropdownMenuItem>
                  )}
                  {canEditIdea && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                        <Trash2Icon /> Sil
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </DialogHeader>

          <div
            className={cn(
              "grid min-h-0 min-w-0 grid-cols-1 overflow-hidden sm:grid-rows-1",
              commentsOpen
                ? "grid-rows-[1fr_40vh] sm:grid-cols-[1fr_300px] 2xl:grid-cols-[208px_1fr_300px]"
                : "grid-rows-1 2xl:grid-cols-[208px_1fr]"
            )}
          >
            {/* Bilgiler: yalnız 2xl'de solda dar sütun (konsey kararı: bayraklar
                kapalıyken 4 kısa satır için 1280–1535px'te yer harcamasın).
                Daha dar ekranda kanvasın üstünde kompakt liste (aşağıda). */}
            <ScrollArea className="hidden min-h-0 min-w-0 border-r bg-muted/20 2xl:block">
              <IdeaMetaList rows={metaRows} variant="column" className="px-4 py-5" />
            </ScrollArea>
            <ScrollArea className="min-h-0 min-w-0">
              <div className="flex min-w-0 flex-col gap-6 p-4 sm:p-6">
                <IdeaMetaList rows={metaRows} variant="inline" className="2xl:hidden" />

                {cancellationReason && (
                  <section className="flex gap-2.5 rounded-lg border border-destructive/25 bg-destructive/[0.05] p-3">
                    <BanIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
                    <div className="min-w-0">
                      <h3 className="text-xs font-semibold tracking-wide text-destructive uppercase">
                        Vazgeçme gerekçesi
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
                        {cancellationReason}
                      </p>
                    </div>
                  </section>
                )}

                <section className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      <LayoutGridIcon className="size-3.5" /> Lean Canvas
                      <span className="font-normal normal-case tabular-nums">
                        {completeness.filled}/{completeness.total} blok
                      </span>
                    </h3>
                    {canEditIdea && completeness.filled < completeness.total && (
                      <Button type="button" variant="ghost" size="xs" onClick={() => setEditOpen(true)}>
                        <PencilIcon /> Kanvası doldur
                      </Button>
                    )}
                  </div>
                  <LeanCanvasGrid
                    render={(key) => <CanvasText value={canvas[key]} />}
                    badge={(key) =>
                      FEATURES.projects &&
                      ((key === "problem" && usesProjectProblemStatement) ||
                        (key === "customer_segments" && usesProjectTargetAudience)) ? (
                        <Badge variant="outline" className="h-4 px-1.5 text-[0.6rem] font-normal">
                          {project?.name}&apos;den
                        </Badge>
                      ) : null
                    }
                  />
                </section>

                <section className="flex flex-col gap-1.5">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Notlar
                  </h3>
                  <div className="min-w-0 overflow-hidden rounded-lg border bg-card p-4">
                    <TiptapContentView content={data.content} />
                  </div>
                </section>

                {FEATURES.attachments && (
                  <IdeaAttachmentsSection
                    ideaId={ideaId}
                    currentUserId={currentUserId}
                    canContribute={canContribute}
                    canManageContent={canManageContent}
                  />
                )}
              </div>
            </ScrollArea>
            {commentsOpen && (
              <div className="flex min-h-0 min-w-0 flex-col border-t bg-muted/20 sm:border-t-0 sm:border-l">
                <div className="flex items-center gap-1.5 border-b px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <MessageSquareIcon className="size-3.5" /> Yorumlar
                  {commentCount > 0 && (
                    <Badge variant="secondary" className="h-4.5 min-w-4.5 justify-center px-1 text-[0.65rem] tabular-nums">
                      {commentCount}
                    </Badge>
                  )}
                  <button
                    type="button"
                    onClick={() => setCommentsOpen(false)}
                    aria-label="Yorumları gizle"
                    className="ml-auto rounded p-0.5 hover:bg-muted hover:text-foreground"
                  >
                    <XIcon className="size-3.5" />
                  </button>
                </div>
                <ScrollArea className="min-h-0 flex-1">
                  <div className="p-4">
                    <CommentsPanel
                      ideaId={ideaId}
                      members={members}
                      currentUserId={currentUserId}
                      canManageContent={canManageContent}
                      canContribute={canContribute}
                      showHeading={false}
                      onCommentCountChange={(delta) => setCommentCount((c) => Math.max(0, c + delta))}
                    />
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <IdeaDialog
        mode="edit"
        ideaId={ideaId}
        initial={data}
        open={editOpen}
        onOpenChange={setEditOpen}
        projects={projects}
        initialProjectId={projectId}
        onShowHistory={() => setHistoryOpen(true)}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-full bg-destructive/10 text-destructive ring-1 ring-destructive/15">
              <Trash2Icon className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Bu fikri silmek istiyor musunuz?</AlertDialogTitle>
            <AlertDialogDescription className="flex flex-col gap-2 text-left">
              <span className="line-clamp-2 rounded-lg border border-border/70 bg-muted/50 px-3 py-2 font-medium text-foreground" title={data.title}>
                {data.title}
              </span>
              <span>
                Fikir panodan kaldırılacak. İşlemden sonra kısa bir süre boyunca geri alabilirsiniz.
              </span>
              {FEATURES.projects && isOriginIdea && (
                <span>
                  Bu fikir <strong className="text-foreground">{project?.name}</strong> projesinin
                  çıkış fikri. Proje ve ona bağlı diğer fikirler silinmez, yalnızca bu fikir
                  kaldırılır.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="bg-destructive text-white hover:bg-destructive/90 dark:text-white"
              onClick={onConfirmDelete}
            >
              <Trash2Icon /> Fikri Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={convertOpen} onOpenChange={setConvertOpen}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-full bg-primary/10 text-primary">
              <SproutIcon className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Bu fikri projeye dönüştürelim mi?</AlertDialogTitle>
            <AlertDialogDescription className="flex flex-col gap-2 text-left">
              <span className="line-clamp-2 rounded-lg border bg-muted/50 px-3 py-2 font-medium text-foreground">
                {data.title}
              </span>
              <span>
                Fikrin başlığı ve açıklamasıyla yeni bir proje oluşturulacak. Fikir panoda kalacak
                ve yeni projenin ilk fikri olarak bağlanacak.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction disabled={isConvertPending} onClick={onConvertToProject}>
              <SproutIcon /> Projeye Dönüştür
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={archiveOpen} onOpenChange={setArchiveOpen}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-full bg-muted text-muted-foreground">
              <ArchiveIcon className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Fikri arşivleyelim mi?</AlertDialogTitle>
            <AlertDialogDescription>
              Fikir Kanban panosundan kaldırılır; Arşiv ekranından daha sonra geri yüklenebilir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmArchive}>Arşivle</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function formatDay(value: string) {
  return new Date(value).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });
}

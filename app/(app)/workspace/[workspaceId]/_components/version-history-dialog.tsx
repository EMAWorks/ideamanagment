"use client";

import { useEffect, useState, type ReactElement } from "react";
import { toast } from "sonner";
import { ArrowRightIcon, BanIcon, GitBranchIcon, MoveRightIcon, QuoteIcon, RotateCcwIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { getIdeaStageEvents, getIdeaVersionHistory } from "@/app/actions/ideaActions";
import { IMPACT_EFFORT_LABELS, STATUS_LABELS } from "@/lib/status";
import {
  CANVAS_BLOCKS,
  CANVAS_BLOCK_LABELS,
  canvasValues,
  type CanvasBlockKey,
} from "@/lib/lean-canvas";
import { diffWords } from "@/lib/text-diff";
import { cn } from "@/lib/utils";
import { FEATURES } from "@/lib/features";
import { CanvasText, LeanCanvasGrid } from "./lean-canvas-grid";

type VersionWithAuthor = Awaited<ReturnType<typeof getIdeaVersionHistory>>[number];
type StageEvent = Awaited<ReturnType<typeof getIdeaStageEvents>>[number];

type TimelineEntry =
  | { kind: "version"; version: VersionWithAuthor; index: number }
  | { kind: "stage"; event: StageEvent };

type ExtraField = "title" | "content" | "impact_score" | "effort_score";
type Field = CanvasBlockKey | ExtraField;

const EXTRA_LABELS: Record<ExtraField, string> = {
  title: "Başlık",
  content: "Notlar",
  impact_score: "Etki",
  effort_score: "Efor",
};

function fieldLabel(field: Field) {
  return field in EXTRA_LABELS ? EXTRA_LABELS[field as ExtraField] : CANVAS_BLOCK_LABELS[field as CanvasBlockKey];
}

/** Bir versiyonun karşılaştırılabilir tüm alanları düz metin olarak. */
function fieldValues(v: VersionWithAuthor): Record<Field, string> {
  return {
    title: v.title,
    content: v.content ?? "",
    impact_score: IMPACT_EFFORT_LABELS[v.impact_score ?? "MEDIUM"],
    effort_score: IMPACT_EFFORT_LABELS[v.effort_score ?? "MEDIUM"],
    ...canvasValues(v),
  };
}

/** Etki/efor kapalıyken karşılaştırmaya girmez: arayüzde görünmeyen bir
 * alan için "değişti" demek sahte fark olurdu. */
const FIELD_ORDER: Field[] = [
  "title",
  ...CANVAS_BLOCKS.map((b) => b.key),
  "content",
  ...(FEATURES.impactEffort ? (["impact_score", "effort_score"] as const) : []),
];

function changedFields(current: VersionWithAuthor, previous: VersionWithAuthor | undefined): Field[] {
  if (!previous) return [];
  const a = fieldValues(previous);
  const b = fieldValues(current);
  return FIELD_ORDER.filter((f) => a[f] !== b[f]);
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DiffText({ before, after }: { before: string; after: string }) {
  const segments = diffWords(before, after);
  if (segments.length === 0) return null;
  return (
    <p className="text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
      {segments.map((s, i) =>
        s.type === "same" ? (
          <span key={i}>{s.text}</span>
        ) : s.type === "added" ? (
          <ins
            key={i}
            className="rounded-sm bg-emerald-500/15 text-emerald-800 no-underline decoration-emerald-600/50 dark:text-emerald-300"
          >
            {s.text}
          </ins>
        ) : (
          <del key={i} className="mr-0.5 rounded-sm bg-rose-500/12 text-rose-700/90 decoration-rose-600/60 dark:text-rose-300/90">
            {s.text}
          </del>
        )
      )}
    </p>
  );
}

function stageName(title: string | null, status: StageEvent["to_status"]) {
  return title ?? (status ? STATUS_LABELS[status] : "Bilinmeyen aşama");
}

/** Fikir oluşturulurken açıldığı sütun da bir aşama kaydı olarak düşer; o
 * kayıt ayrı satır yerine ilk versiyonun içinde gösterilir. */
function isCreationEvent(e: StageEvent, firstVersion: VersionWithAuthor | undefined) {
  if (!firstVersion || e.from_status || e.from_column_title) return false;
  return Math.abs(new Date(e.created_at).getTime() - new Date(firstVersion.created_at).getTime()) < 5000;
}

function StageEventRow({ event }: { event: StageEvent }) {
  const cancelled = event.to_status === "CANCELLED";
  const revived = event.from_status === "CANCELLED" && !cancelled;
  const Icon = cancelled ? BanIcon : revived ? RotateCcwIcon : MoveRightIcon;
  const hasFrom = Boolean(event.from_column_title || event.from_status);
  return (
    <div
      className={cn(
        "mb-1.5 flex flex-col gap-1 rounded-lg border border-dashed px-2.5 py-1.5 text-xs",
        cancelled ? "border-rose-500/40 bg-rose-500/[0.06]" : "bg-background/40"
      )}
    >
      <span className="flex flex-wrap items-center gap-1 font-medium text-foreground/85">
        <Icon className={cn("size-3.5 shrink-0", cancelled ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground")} />
        {cancelled
          ? "Vazgeçildi"
          : revived
            ? "Yeniden ele alındı"
            : hasFrom
              ? "Aşama değişti"
              : "Aşamaya alındı"}
      </span>
      <span className="text-muted-foreground">
        {hasFrom && (
          <>
            {stageName(event.from_column_title, event.from_status)}
            {" → "}
          </>
        )}
        <span className="font-medium text-foreground/80">{stageName(event.to_column_title, event.to_status)}</span>
      </span>
      {event.reason && (
        <span className="border-l-2 border-rose-500/50 pl-2 leading-relaxed text-foreground/85 [overflow-wrap:anywhere]">
          {event.reason}
        </span>
      )}
      <span className="text-[0.7rem] text-muted-foreground">
        {event.actorFullName ?? "Bilinmeyen kullanıcı"} · {formatDate(event.created_at)}
      </span>
    </div>
  );
}

function PivotBadge() {
  return (
    <Badge className="gap-1 border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300" variant="outline">
      <GitBranchIcon className="size-3" /> Pivot
    </Badge>
  );
}

export function VersionHistoryDialog({
  ideaId,
  trigger,
  open: controlledOpen,
  onOpenChange: onControlledOpenChange,
}: {
  ideaId: string;
  trigger: ReactElement;
  /** Dışarıdan açmak için (ör. kayıttan sonra "Geçmişe bak"). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [versions, setVersions] = useState<VersionWithAuthor[] | null>(null);
  const [stageEvents, setStageEvents] = useState<StageEvent[]>([]);
  const [loading, setLoading] = useState(false);
  // versions en yeniden en eskiye sıralı; indeksler bu diziye göre.
  const [toIndex, setToIndex] = useState(0);
  const [fromIndex, setFromIndex] = useState(1);
  const [onlyChanges, setOnlyChanges] = useState(false);

  function onOpenChange(open: boolean) {
    onControlledOpenChange?.(open);
    // Kontrollü kullanımda yükleme yukarıdaki effect'te.
    if (open && controlledOpen === undefined) void loadHistory();
  }

  async function loadHistory() {
    setLoading(true);
    try {
      // Her açılışta tazele: başka biri arada yeni versiyon kaydetmiş olabilir.
      const [data, events] = await Promise.all([getIdeaVersionHistory(ideaId), getIdeaStageEvents(ideaId)]);
      setVersions(data);
      setStageEvents(events);
      setToIndex(0);
      setFromIndex(data.length > 1 ? 1 : 0);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Versiyon geçmişi yüklenemedi");
    } finally {
      setLoading(false);
    }
  }

  // Dışarıdan açıldığında da veri yüklensin.
  useEffect(() => {
    if (controlledOpen) void loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlledOpen]);

  function selectVersion(index: number) {
    if (!versions) return;
    setToIndex(index);
    setFromIndex(Math.min(index + 1, versions.length - 1));
  }

  const to = versions?.[toIndex];
  const from = versions?.[fromIndex];
  const comparing = Boolean(to && from && to.id !== from.id);
  const before = from ? fieldValues(from) : null;
  const after = to ? fieldValues(to) : null;
  const changed = new Set<Field>(
    comparing && before && after ? FIELD_ORDER.filter((f) => before[f] !== after[f]) : []
  );
  // Aradaki tüm versiyonların karar notları: v2→v5 karşılaştırmasında
  // v3, v4 ve v5'in "neden"leri birlikte okunur.
  const notesBetween =
    versions && comparing
      ? versions
          .slice(Math.min(toIndex, fromIndex), Math.max(toIndex, fromIndex))
          .filter((v) => v.change_note || v.is_pivot)
      : [];

  const firstVersion = versions?.[versions.length - 1];
  const creationEvent = stageEvents.find((e) => isCreationEvent(e, firstVersion));
  const laterEvents = stageEvents.filter((e) => e !== creationEvent);

  // Versiyonlar ve aşama geçişleri tek çizelgede, yeniden eskiye.
  const timeline: TimelineEntry[] = [
    ...(versions ?? []).map((version, index) => ({ kind: "version" as const, version, index })),
    ...laterEvents.map((event) => ({ kind: "stage" as const, event })),
  ].sort((a, b) => {
    const ta = new Date(a.kind === "version" ? a.version.created_at : a.event.created_at).getTime();
    const tb = new Date(b.kind === "version" ? b.version.created_at : b.event.created_at).getTime();
    return tb - ta;
  });

  // Karşılaştırılan iki versiyon arasında olan aşama geçişleri.
  const stagesBetween =
    comparing && from && to
      ? laterEvents.filter((e) => {
          const t = new Date(e.created_at).getTime();
          const lo = Math.min(new Date(from.created_at).getTime(), new Date(to.created_at).getTime());
          const hi = Math.max(new Date(from.created_at).getTime(), new Date(to.created_at).getTime());
          return t > lo && t <= hi;
        })
      : [];

  return (
    <Dialog onOpenChange={onOpenChange} {...(controlledOpen !== undefined ? { open: controlledOpen } : {})}>
      <DialogTrigger render={trigger} />
      <DialogContent className="flex h-[88dvh] max-h-[88dvh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl">
        <DialogHeader className="gap-1.5 border-b px-5 py-4 pr-12">
          <DialogTitle>Versiyon geçmişi</DialogTitle>
          <DialogDescription>
            Bir versiyon seçin; önceki versiyonla blok blok karşılaştırılır. Karar notları, pivotlar ve aşama geçişleri (vazgeçme, yeniden ele alma) zaman çizelgesinde görünür.
          </DialogDescription>
        </DialogHeader>

        {loading && !versions && <p className="p-5 text-sm text-muted-foreground">Yükleniyor...</p>}
        {versions && versions.length === 0 && (
          <p className="p-5 text-sm text-muted-foreground">Versiyon bulunamadı.</p>
        )}

        {versions && versions.length > 0 && to && after && (
          <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,11rem)_1fr] md:grid-cols-[18rem_1fr] md:grid-rows-1">
            {/* Zaman çizelgesi */}
            <ol className="min-h-0 overflow-y-auto border-b bg-muted/20 p-3 md:border-r md:border-b-0">
              {timeline.map((entry, pos) => {
                const isLast = pos === timeline.length - 1;
                if (entry.kind === "stage") {
                  return (
                    <li key={entry.event.id} className="relative pl-5">
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-3 left-[0.3rem] size-1.5 rounded-full",
                          entry.event.to_status === "CANCELLED" ? "bg-rose-500" : "bg-muted-foreground/50"
                        )}
                      />
                      {!isLast && <span aria-hidden className="absolute top-5 bottom-0 left-[0.55rem] w-px bg-border" />}
                      <StageEventRow event={entry.event} />
                    </li>
                  );
                }
                const { version: v, index: idx } = entry;
                const changes = changedFields(v, versions[idx + 1]);
                const selected = idx === toIndex;
                return (
                  <li key={v.id} className="relative pl-5">
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-3.5 left-1 size-2.5 rounded-full border-2 bg-background",
                        v.is_pivot ? "border-amber-500" : selected ? "border-primary" : "border-muted-foreground/40"
                      )}
                    />
                    {!isLast && (
                      <span aria-hidden className="absolute top-6 bottom-0 left-[0.55rem] w-px bg-border" />
                    )}
                    <button
                      type="button"
                      onClick={() => selectVersion(idx)}
                      aria-current={selected ? "true" : undefined}
                      className={cn(
                        "mb-1.5 flex w-full flex-col gap-1.5 rounded-lg border px-2.5 py-2 text-left transition-colors",
                        selected
                          ? "border-primary/40 bg-primary/[0.06]"
                          : "border-transparent hover:border-border hover:bg-background/60"
                      )}
                    >
                      <span className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={selected ? "default" : "secondary"}>v{v.version_number}</Badge>
                        {idx === 0 && <Badge variant="outline">Güncel</Badge>}
                        {v.is_pivot && <PivotBadge />}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/80">
                          {v.authorFullName ?? "Bilinmeyen kullanıcı"}
                        </span>{" "}
                        · {formatDate(v.created_at)}
                      </span>
                      {v.change_note && (
                        <span className="line-clamp-3 border-l-2 border-primary/40 pl-2 text-xs leading-relaxed text-foreground/85">
                          {v.change_note}
                        </span>
                      )}
                      {idx === versions.length - 1 ? (
                        <span className="text-[0.7rem] text-muted-foreground">
                          Fikir oluşturuldu
                          {creationEvent &&
                            ` · ${stageName(creationEvent.to_column_title, creationEvent.to_status)} aşamasında`}
                        </span>
                      ) : changes.length > 0 ? (
                        <span className="flex flex-wrap gap-1">
                          {changes.slice(0, 4).map((c) => (
                            <Badge key={c} variant="outline" className="h-4.5 px-1.5 text-[0.65rem] font-normal">
                              {fieldLabel(c)}
                            </Badge>
                          ))}
                          {changes.length > 4 && (
                            <Badge variant="outline" className="h-4.5 px-1.5 text-[0.65rem] font-normal">
                              +{changes.length - 4}
                            </Badge>
                          )}
                        </span>
                      ) : (
                        <span className="text-[0.7rem] text-muted-foreground">İçerik değişmedi</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Karşılaştırma */}
            <div className="flex min-h-0 min-w-0 flex-col">
              <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">
                {versions.length > 1 ? (
                  <>
                    <span className="text-xs text-muted-foreground">Karşılaştır</span>
                    <VersionSelect
                      versions={versions}
                      value={fromIndex}
                      onChange={setFromIndex}
                      label="Eski versiyon"
                    />
                    <ArrowRightIcon className="size-3.5 text-muted-foreground" />
                    <VersionSelect versions={versions} value={toIndex} onChange={setToIndex} label="Yeni versiyon" />
                    <Button
                      type="button"
                      variant={onlyChanges ? "default" : "outline"}
                      size="xs"
                      className="ml-auto"
                      aria-pressed={onlyChanges}
                      disabled={!comparing}
                      onClick={() => setOnlyChanges((v) => !v)}
                    >
                      Yalnızca değişenler
                    </Button>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Henüz tek versiyon var. Fikir düzenlendikçe değişiklikler burada karşılaştırılır.
                  </span>
                )}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
                <div className="flex flex-col gap-5">
                  {comparing && (
                    <p className="text-sm text-muted-foreground">
                      v{from!.version_number} → v{to.version_number}:{" "}
                      {changed.size === 0 ? (
                        "içerik değişmedi."
                      ) : (
                        <>
                          <strong className="font-medium text-foreground">{changed.size} alan</strong> değişti
                          {" ("}
                          {[...changed].map(fieldLabel).join(", ")}
                          {")."}
                        </>
                      )}
                    </p>
                  )}

                  {(notesBetween.length > 0 || stagesBetween.length > 0) && (
                    <section className="flex flex-col gap-2">
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Bu aralıktaki kararlar
                      </h3>
                      {[...stagesBetween].reverse().map((e) => (
                        <StageEventRow key={e.id} event={e} />
                      ))}
                      {notesBetween.map((v) => (
                        <div key={v.id} className="flex gap-2.5 rounded-lg border bg-card p-3">
                          <QuoteIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                              <Badge variant="secondary">v{v.version_number}</Badge>
                              {v.is_pivot && <PivotBadge />}
                              {v.authorFullName ?? "Bilinmeyen kullanıcı"} · {formatDate(v.created_at)}
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
                              {v.change_note ?? "Gerekçe yazılmamış."}
                            </p>
                          </div>
                        </div>
                      ))}
                    </section>
                  )}

                  {(!onlyChanges || changed.has("title")) && (
                    <section className="flex flex-col gap-1">
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Başlık</h3>
                      {comparing && changed.has("title") ? (
                        <DiffText before={before!.title} after={after.title} />
                      ) : (
                        <p className="text-sm font-semibold">{after.title}</p>
                      )}
                    </section>
                  )}

                  {onlyChanges ? (
                    <ChangedList before={before!} after={after} changed={changed} />
                  ) : (
                    <section className="flex flex-col gap-2">
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Lean Canvas
                      </h3>
                      <LeanCanvasGrid
                        state={comparing ? (k) => (changed.has(k) ? "changed" : "unchanged") : undefined}
                        render={(k) =>
                          comparing && changed.has(k) ? (
                            <DiffText before={before![k]} after={after[k]} />
                          ) : (
                            <CanvasText value={after[k]} />
                          )
                        }
                      />
                    </section>
                  )}

                  {!onlyChanges && (
                    <section
                      className={cn("grid grid-cols-1 gap-3", FEATURES.impactEffort && "sm:grid-cols-[1fr_auto]")}
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          Notlar {comparing && changed.has("content") && <span className="text-primary normal-case">· değişti</span>}
                        </h3>
                        <div className="max-h-64 overflow-y-auto rounded-lg border bg-muted/20 px-3 py-2">
                          {comparing && changed.has("content") ? (
                            <DiffText before={before!.content} after={after.content} />
                          ) : after.content ? (
                            <p className="text-sm whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">
                              {after.content}
                            </p>
                          ) : (
                            <p className="text-xs text-muted-foreground/60 italic">Boş</p>
                          )}
                        </div>
                      </div>
                      {FEATURES.impactEffort && (
                        <div className="flex flex-wrap content-start gap-1.5 sm:flex-col">
                          <Badge variant="outline">Etki: {after.impact_score}</Badge>
                          <Badge variant="outline">Efor: {after.effort_score}</Badge>
                        </div>
                      )}
                    </section>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ChangedList({
  before,
  after,
  changed,
}: {
  before: Record<Field, string>;
  after: Record<Field, string>;
  changed: Set<Field>;
}) {
  const fields = FIELD_ORDER.filter((f) => f !== "title" && changed.has(f));
  if (fields.length === 0) {
    return <p className="text-sm text-muted-foreground">Başlık dışında değişen alan yok.</p>;
  }
  return (
    <div className="flex flex-col divide-y rounded-xl border">
      {fields.map((f) => (
        <section key={f} className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-[10rem_1fr]">
          <h3 className="text-xs font-semibold text-foreground/85">{fieldLabel(f)}</h3>
          <DiffText before={before[f]} after={after[f]} />
        </section>
      ))}
    </div>
  );
}

function VersionSelect({
  versions,
  value,
  onChange,
  label,
}: {
  versions: VersionWithAuthor[];
  value: number;
  onChange: (index: number) => void;
  label: string;
}) {
  return (
    <Select value={String(value)} onValueChange={(v) => v !== null && onChange(Number(v))}>
      <SelectTrigger size="sm" className="h-7 w-auto gap-1 text-xs" aria-label={label}>
        <SelectValue>{() => `v${versions[value]?.version_number ?? "?"}`}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {versions.map((v, idx) => (
          <SelectItem key={v.id} value={String(idx)}>
            v{v.version_number}
            {v.is_pivot ? " · pivot" : ""} · {v.authorFullName ?? "Bilinmeyen"}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

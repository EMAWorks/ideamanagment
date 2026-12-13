"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { PlusIcon, InboxIcon, LoaderCircleIcon, SparklesIcon } from "lucide-react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { STATUS_LABELS, STATUS_DOT_CLASS } from "@/lib/status";
import { cn } from "@/lib/utils";
import { IdeaCard } from "./idea-card";
import { IdeaDialog } from "./idea-dialog";
import { createIdea, updateIdea } from "@/app/actions/ideaActions";
import { EXAMPLE_IDEA_V1, EXAMPLE_IDEA_V2, EXAMPLE_PIVOT_NOTE } from "@/lib/example-idea";
import { useIdeaPresenceMap } from "@/lib/hooks/use-idea-presence";
import type { getWorkspaceMembers } from "@/app/actions/workspaceActions";
import type { Database } from "@/lib/types/database.types";

type ColumnRow = Database["public"]["Tables"]["kanban_columns"]["Row"];
type IdeaVersion = Database["public"]["Tables"]["idea_versions"]["Row"];
type Member = Awaited<ReturnType<typeof getWorkspaceMembers>>[number];
type Tag = Database["public"]["Tables"]["tags"]["Row"];
type Project = Database["public"]["Tables"]["projects"]["Row"];

/** Boş kolonun nasıl görüneceği:
 * - `message`: kısa açıklama (ör. filtreyle eşleşen fikir yok),
 * - `first-step`: pano tamamen boşken ilk kolondaki tek ilk adım bloğu,
 * - `quiet`: pano boşken diğer kolonlar; metinsiz, ince kesik çizgili alan. */
export type ColumnEmptyVariant = "message" | "first-step" | "quiet";

export function Column({
  workspaceId,
  column,
  versions,
  emptyMessage,
  emptyVariant = "message",
  isFirst = false,
  assigneeByIdea,
  tagsByIdea,
  projectByIdea,
  projects,
  voteCountByIdea,
  hasVotedByIdea,
  createdByIdea,
  createdAtByIdea,
  commentCountByIdea,
  cancellationReasonByIdea,
  currentUserId,
  members,
  tags,
  canManageContent,
  isViewer,
  canContribute,
  autoOpenIdeaId,
  pendingMoveIdeaId,
  hideIdea,
  showIdea,
}: {
  workspaceId: string;
  column: ColumnRow;
  versions: IdeaVersion[];
  emptyMessage: string;
  emptyVariant?: ColumnEmptyVariant;
  /** Fikirlerin başladığı ilk aşama: "Fikir ekle" orada hep görünür. */
  isFirst?: boolean;
  assigneeByIdea: Record<string, string | null>;
  tagsByIdea: Record<string, Tag[]>;
  projectByIdea: Record<string, string | null>;
  projects: Project[];
  voteCountByIdea: Record<string, number>;
  hasVotedByIdea: Record<string, boolean>;
  createdByIdea: Record<string, string>;
  createdAtByIdea: Record<string, string>;
  commentCountByIdea: Record<string, number>;
  cancellationReasonByIdea: Record<string, string | null>;
  currentUserId: string;
  members: Member[];
  tags: Tag[];
  canManageContent: boolean;
  isViewer: boolean;
  canContribute: boolean;
  autoOpenIdeaId: string | null;
  pendingMoveIdeaId: string | null;
  hideIdea: (ideaId: string) => void;
  showIdea: (ideaId: string) => void;
}) {
  const ideaCount = versions.length;
  const presenceMap = useIdeaPresenceMap();

  return (
    <section
      id={`board-column-${column.id}`}
      data-tour="board-column"
      aria-label={`${column.title} kolonu, ${ideaCount} fikir`}
      className="group/column flex w-[min(20rem,calc(100vw-1.5rem))] shrink-0 flex-col border-r last:border-r-0 sm:w-72"
    >
      <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between bg-background px-3 pt-3 pb-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            role="img"
            aria-label={`Durum: ${STATUS_LABELS[column.status_type]}`}
            title={STATUS_LABELS[column.status_type]}
            className={`size-2 shrink-0 rounded-full ${STATUS_DOT_CLASS[column.status_type]}`}
          />
          <h2 className="truncate text-sm font-semibold">{column.title}</h2>
        </div>
      </div>
      <Droppable droppableId={column.id} type="CARD" isDropDisabled={isViewer}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={
              "min-h-8 flex-1 transition-colors" +
              (snapshot.isDraggingOver ? " bg-accent/50" : "")
            }
          >
            <div className="flex flex-col gap-2 px-3 pt-1 pb-2">
              {versions.map((v, index) => {
                const lockedBy = (presenceMap[v.idea_id] ?? []).find((p) => p.action === "dragging");
                return (
                <Draggable
                  key={v.idea_id}
                  draggableId={v.idea_id}
                  index={index}
                  isDragDisabled={isViewer || Boolean(lockedBy)}
                >
                  {(dragProvided, dragSnapshot) => (
                    <div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      {...dragProvided.dragHandleProps}
                      aria-busy={pendingMoveIdeaId === v.idea_id}
                      // İzleyici kartı sürükleyemez; sayfa turu ona farklı
                      // bir metin gösterebilsin diye ayrı etiket.
                      data-tour={isViewer ? "board-idea-card-readonly" : "board-idea-card"}
                      title={lockedBy ? `${lockedBy.fullName} bu fikri taşıyor` : undefined}
                      className={cn(
                        "rounded-lg transition-[opacity,filter,box-shadow] duration-150",
                        dragSnapshot.isDragging &&
                          "z-20 rotate-[0.5deg] cursor-grabbing shadow-xl ring-2 ring-primary/30",
                        pendingMoveIdeaId === v.idea_id &&
                          "pointer-events-none animate-pulse opacity-70",
                        lockedBy && "cursor-not-allowed opacity-60 saturate-50"
                      )}
                    >
                      <IdeaCard
                        workspaceId={workspaceId}
                        version={v}
                        assigneeId={assigneeByIdea[v.idea_id] ?? null}
                        ideaTags={tagsByIdea[v.idea_id] ?? []}
                        projectId={projectByIdea[v.idea_id] ?? null}
                        projects={projects}
                        voteCount={voteCountByIdea[v.idea_id] ?? 0}
                        hasVoted={hasVotedByIdea[v.idea_id] ?? false}
                        createdBy={createdByIdea[v.idea_id]}
                        createdAt={createdAtByIdea[v.idea_id]}
                        commentCount={commentCountByIdea[v.idea_id] ?? 0}
                        stage={{ title: column.title, statusType: column.status_type }}
                        cancellationReason={
                          column.status_type === "CANCELLED"
                            ? (cancellationReasonByIdea[v.idea_id] ?? null)
                            : null
                        }
                        currentUserId={currentUserId}
                        canManageContent={canManageContent}
                        canContribute={canContribute}
                        members={members}
                        availableTags={tags}
                        defaultOpen={autoOpenIdeaId === v.idea_id}
                        hideIdea={hideIdea}
                        showIdea={showIdea}
                      />
                    </div>
                  )}
                </Draggable>
                );
              })}
              {provided.placeholder}
              {versions.length === 0 && !snapshot.isDraggingOver && (
                emptyVariant === "first-step" ? (
                  <div className="flex flex-col items-start gap-3 rounded-lg border bg-card px-4 py-5">
                    <h3 className="font-heading text-lg font-medium">
                      {isViewer ? "Henüz fikir yok" : "İlk fikrini yaz"}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {isViewer
                        ? "Bu panoya fikir eklendiğinde burada göreceksin."
                        : "Lean Canvas'ın bildiğin kadarını doldur; her kayıt bir versiyon olur."}
                    </p>
                    {!isViewer && (
                      <div className="flex flex-wrap items-center gap-2">
                        <IdeaDialog
                          mode="create"
                          workspaceId={workspaceId}
                          columnId={column.id}
                          projects={projects}
                          trigger={
                            <Button size="sm">
                              <PlusIcon /> Fikir ekle
                            </Button>
                          }
                        />
                        <ExampleIdeaButton workspaceId={workspaceId} columnId={column.id} />
                      </div>
                    )}
                  </div>
                ) : emptyVariant === "quiet" ? (
                  <div aria-hidden className="h-24 rounded-lg border border-dashed border-border/70" />
                ) : (
                  <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border/60 bg-muted/30 px-3 py-5 text-center">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-background/70 text-muted-foreground ring-1 ring-border/70">
                      <InboxIcon className="size-3.5" />
                    </span>
                    <p className="max-w-44 text-xs leading-relaxed text-muted-foreground">
                      {emptyMessage}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </Droppable>
      {!isViewer && (
        <div className="sticky bottom-0 z-10 shrink-0 bg-background">
          <div className="px-3 pt-1 pb-2">
            <IdeaDialog
              mode="create"
              workspaceId={workspaceId}
              columnId={column.id}
              projects={projects}
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  data-tour="board-add-idea"
                  // İlk kolonda hep görünür; diğerlerinde masaüstünde yalnız
                  // üzerine gelince ya da klavyeyle odaklanınca (dokunmatikte hep).
                  className={cn(
                    "w-full justify-start text-muted-foreground transition-opacity hover:text-foreground",
                    !isFirst && "focus-visible:opacity-100 sm:opacity-0 sm:group-hover/column:opacity-100"
                  )}
                >
                  <PlusIcon /> Fikir ekle
                </Button>
              }
            />
          </div>
        </div>
      )}
    </section>
  );
}

/** Boş panoda ikincil yol: kanvası boş sayfadan doldurmak zor geliyorsa
 * hazır, iki versiyonlu bir örnekle başla (lib/example-idea.ts). */
function ExampleIdeaButton({ workspaceId, columnId }: { workspaceId: string; columnId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          try {
            const created = await createIdea(workspaceId, columnId, EXAMPLE_IDEA_V1);
            await updateIdea(created.id, EXAMPLE_IDEA_V2, { note: EXAMPLE_PIVOT_NOTE, isPivot: true });
            toast.success("Örnek fikir eklendi", {
              description: "Aç ve Geçmiş'e bak: v1 ile v2 arasındaki pivotu blok blok görürsün.",
            });
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Örnek fikir eklenemedi");
          }
        })
      }
    >
      {pending ? <LoaderCircleIcon className="animate-spin" /> : <SparklesIcon />} Örnekle başla
    </Button>
  );
}

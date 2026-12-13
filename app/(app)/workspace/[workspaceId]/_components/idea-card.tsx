"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowBigUpIcon, FolderKanbanIcon, LightbulbIcon, LoaderCircleIcon, MoveIcon, PencilIcon, SproutIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TiptapContentView } from "@/components/editor/tiptap-content-view";
import { toggleIdeaVote } from "@/app/actions/ideaActions";
import { tagColorClasses } from "@/lib/status";
import { canvasCompleteness, canvasValues, readCanvas } from "@/lib/lean-canvas";
import { IdeaDetailDialog } from "./idea-detail-dialog";
import { getInitials } from "@/lib/user-display";
import { useIdeaPresence } from "@/lib/hooks/use-idea-presence";
import type { getWorkspaceMembers } from "@/app/actions/workspaceActions";
import type { Database } from "@/lib/types/database.types";
import { projectColorHex } from "@/lib/project-colors";
import { FEATURES } from "@/lib/features";
import type { StatusType } from "@/lib/status";

type IdeaVersion = Database["public"]["Tables"]["idea_versions"]["Row"];
type Member = Awaited<ReturnType<typeof getWorkspaceMembers>>[number];
type Tag = Database["public"]["Tables"]["tags"]["Row"];
type Project = Database["public"]["Tables"]["projects"]["Row"];

export function IdeaCard({
  workspaceId,
  version,
  assigneeId,
  ideaTags,
  projectId,
  projects,
  voteCount,
  hasVoted,
  createdBy,
  createdAt,
  commentCount,
  currentUserId,
  canManageContent,
  canContribute,
  members,
  availableTags,
  defaultOpen,
  hideIdea,
  showIdea,
  cancellationReason,
  stage,
}: {
  workspaceId: string;
  version: IdeaVersion;
  assigneeId: string | null;
  ideaTags: Tag[];
  projectId: string | null;
  projects: Project[];
  voteCount: number;
  hasVoted: boolean;
  createdBy: string;
  createdAt?: string;
  commentCount: number;
  currentUserId: string;
  canManageContent: boolean;
  canContribute: boolean;
  members: Member[];
  availableTags: Tag[];
  defaultOpen?: boolean;
  hideIdea: (ideaId: string) => void;
  showIdea: (ideaId: string) => void;
  /** Yalnızca kart iptal (vazgeçildi) kolonundayken verilir. */
  cancellationReason?: string | null;
  /** Kartın bulunduğu aşama; detaydaki "Bilgiler" listesinde gösterilir. */
  stage?: { title: string; statusType: StatusType };
}) {
  const router = useRouter();
  const [isVotePending, startVoteTransition] = useTransition();
  // Kapalı özelliklerin karttaki izleri (avatar, proje çipi/şeridi) gizlenir;
  // veri olduğu gibi detay diyaloğuna aktarılmaya devam eder.
  const assignee = FEATURES.assignment ? members.find((m) => m.user_id === assigneeId) : undefined;
  const project = FEATURES.projects ? (projects.find((p) => p.id === projectId) ?? null) : null;
  const shownTags = FEATURES.tags ? ideaTags : [];
  const projectColor = projectColorHex(project?.color);
  const isOriginIdea = project?.origin_idea_id === version.idea_id;
  const visibleTags = shownTags.slice(0, 3);
  const hiddenTagCount = Math.max(shownTags.length - visibleTags.length, 0);
  const showChipRow = FEATURES.projects || shownTags.length > 0;
  const displayedVoteCount = isVotePending
    ? Math.max(0, voteCount + (hasVoted ? -1 : 1))
    : voteCount;
  const displayedHasVoted = isVotePending ? !hasVoted : hasVoted;
  const presence = useIdeaPresence(version.idea_id);
  const activePresence = presence.find((p) => p.action === "editing") ?? presence[0];
  const completeness = canvasCompleteness(canvasValues(version));

  function onVoteClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    startVoteTransition(async () => {
      try {
        await toggleIdeaVote(version.idea_id);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Oylama işlemi başarısız oldu");
      }
    });
  }

  const cardTrigger = (
    <Card
      size="sm"
      className="relative isolate cursor-pointer bg-card transition-[box-shadow] duration-200 hover:ring-primary/35"
      style={project ? { borderLeft: `4px solid ${projectColor}`, backgroundColor: `color-mix(in srgb, ${projectColor} 4%, var(--card))` } : undefined}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle
            className="line-clamp-2 min-w-0 flex-1 [overflow-wrap:anywhere] text-sm leading-snug font-semibold tracking-[-0.01em]"
            title={version.title}
          >
            {version.title}
          </CardTitle>
          {activePresence && (
            <div
              title={
                activePresence.action === "editing"
                  ? `${activePresence.fullName} bu fikri düzenliyor`
                  : `${activePresence.fullName} bu fikri taşıyor`
              }
              className="flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[0.65rem] font-medium text-primary"
            >
              {activePresence.action === "editing" ? (
                <PencilIcon className="size-3" />
              ) : (
                <MoveIcon className="size-3" />
              )}
              <span className="max-w-16 truncate">{activePresence.fullName}</span>
              {presence.length > 1 && <span>+{presence.length - 1}</span>}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5">
        {cancellationReason && (
          <p
            className="line-clamp-2 rounded-lg border border-destructive/25 bg-destructive/[0.05] px-2.5 py-1.5 text-xs leading-relaxed text-foreground/85"
            title={cancellationReason}
          >
            <span className="font-semibold text-destructive">Vazgeçildi: </span>
            {cancellationReason}
          </p>
        )}
        {version.content && (
          <TiptapContentView
            content={version.content}
            compact
            clamp
            className="text-xs leading-relaxed text-muted-foreground"
          />
        )}
        {showChipRow && (
          <div className="flex min-w-0 flex-wrap gap-1" aria-label={`${shownTags.length} etiket`}>
            {FEATURES.projects && (project ? (
              <Badge
                variant="secondary"
                className="h-5 gap-1.5 rounded-md border px-2 text-[0.66rem] font-medium"
                style={{
                  backgroundColor: `color-mix(in srgb, ${projectColor} 14%, transparent)`,
                  borderColor: `color-mix(in srgb, ${projectColor} 28%, transparent)`,
                  color: projectColor,
                }}
                title={
                  isOriginIdea
                    ? `${project.name} projesinin çıkış fikri`
                    : `${project.name} projesine bağlı`
                }
              >
                <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: projectColor }} />
                {isOriginIdea ? <SproutIcon className="size-3" /> : <FolderKanbanIcon className="size-3" />}
                <span className="max-w-28 truncate">{project.name}</span>
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="h-5 gap-1 rounded-md px-2 text-[0.66rem] font-medium text-muted-foreground"
              >
                <LightbulbIcon className="size-3" />
                Proje Fikri
              </Badge>
            ))}
            {visibleTags.map((tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                title={tag.name}
                className={`h-5 max-w-36 gap-1.5 rounded-md border-0 px-2 text-[0.66rem] font-medium ${tagColorClasses(tag.color).softClass}`}
              >
                <span
                  aria-hidden
                  className={`size-1.5 shrink-0 rounded-full ${tagColorClasses(tag.color).dotClass}`}
                />
                <span className="truncate">{tag.name}</span>
              </Badge>
            ))}
            {hiddenTagCount > 0 && (
              <Badge variant="secondary" title={`${hiddenTagCount} etiket daha`}>
                +{hiddenTagCount}
              </Badge>
            )}
          </div>
        )}
        <div className="flex min-h-6 items-center justify-between gap-2">
          <p
            className="min-w-0 truncate text-xs text-muted-foreground tabular-nums"
            title={`Lean Canvas: ${completeness.filled}/${completeness.total} blok dolu · ${version.version_number}. versiyon`}
          >
            Kanvas {completeness.filled}/{completeness.total} · v{version.version_number}
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            {assignee && (
              <Avatar size="sm" className="ring-1 ring-border" title={assignee.fullName}>
                <AvatarFallback>{getInitials(assignee.fullName)}</AvatarFallback>
              </Avatar>
            )}
            {FEATURES.votes && (canContribute ? (
            <Button
              type="button"
              variant={displayedHasVoted ? "default" : "outline"}
              size="xs"
              disabled={isVotePending}
              onClick={onVoteClick}
              className="h-7 shrink-0 gap-1 rounded-full px-2"
              title={isVotePending ? "Oy güncelleniyor" : `${voteCount} / ${members.length} kişi oy verdi`}
              aria-label={isVotePending ? "Oy güncelleniyor" : `${voteCount} / ${members.length} kişi oy verdi`}
            >
              {isVotePending ? (
                <LoaderCircleIcon className="size-3.5 animate-spin" />
              ) : (
                <ArrowBigUpIcon className="size-3.5" />
              )}
              <span className="tabular-nums">{displayedVoteCount}/{members.length}</span>
            </Button>
          ) : (
            <Badge
              variant="outline"
              className="h-7 shrink-0 gap-1 rounded-full bg-background/60 px-2"
              title={`${voteCount} / ${members.length} kişi oy verdi`}
            >
              <ArrowBigUpIcon className="size-3.5" />
              {voteCount}/{members.length}
            </Badge>
          ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <IdeaDetailDialog
      workspaceId={workspaceId}
      ideaId={version.idea_id}
      data={{
        title: version.title,
        content: version.content,
        problemStatement: version.problem_statement,
        targetAudience: version.target_audience,
        impactScore: version.impact_score ?? "MEDIUM",
        effortScore: version.effort_score ?? "MEDIUM",
        canvas: readCanvas(version.canvas),
      }}
      cancellationReason={cancellationReason}
      stage={stage}
      assigneeId={assigneeId}
      ideaTags={ideaTags}
      projectId={projectId}
      projects={projects}
      createdBy={createdBy}
      createdAt={createdAt}
      lastEdit={{ by: version.created_by, at: version.created_at, versionNumber: version.version_number }}
      initialCommentCount={commentCount}
      currentUserId={currentUserId}
      canManageContent={canManageContent}
      canContribute={canContribute}
      members={members}
      availableTags={availableTags}
      defaultOpen={defaultOpen}
      hideIdea={hideIdea}
      showIdea={showIdea}
      trigger={cardTrigger}
    />
  );
}

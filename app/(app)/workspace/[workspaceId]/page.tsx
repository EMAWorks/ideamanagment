import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { getWorkspaceForUser, getWorkspaceMembers } from "@/app/actions/workspaceActions";
import { getIdeasForWorkspace } from "@/app/actions/ideaActions";
import { getWorkspaceTags } from "@/app/actions/tagActions";
import { getWorkspaceProjects } from "@/app/actions/projectActions";
import { Button } from "@/components/ui/button";
import { Board } from "./_components/board";
import { ActivityPanel } from "./_components/activity-panel";
import { createClient } from "@/lib/supabase/server";
import { FEATURES } from "@/lib/features";
import type { Database } from "@/lib/types/database.types";

type IdeaVersion = Database["public"]["Tables"]["idea_versions"]["Row"];

export default async function WorkspaceBoardPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string }>;
  searchParams: Promise<{ idea?: string }>;
}) {
  const { workspaceId } = await params;
  const { idea: autoOpenIdeaId } = await searchParams;

  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    workspace,
    ideas,
    members,
    tags,
    projects,
  ] = await Promise.all([
    supabase.auth.getUser(),
    getWorkspaceForUser(workspaceId),
    getIdeasForWorkspace(workspaceId),
    getWorkspaceMembers(workspaceId),
    getWorkspaceTags(workspaceId),
    getWorkspaceProjects(workspaceId),
  ]);

  const isAdmin = workspace.role === "ADMIN";
  const isViewer = workspace.role === "VIEWER";
  const canManageContent = workspace.isOwner || isAdmin;
  const canContribute = !isViewer;

  const versionsByColumn: Record<string, IdeaVersion[]> = {};
  const assigneeByIdea: Record<string, string | null> = {};
  const tagsByIdea: Record<string, Database["public"]["Tables"]["tags"]["Row"][]> = {};
  const projectByIdea: Record<string, string | null> = {};
  const voteCountByIdea: Record<string, number> = {};
  const hasVotedByIdea: Record<string, boolean> = {};
  const createdByIdea: Record<string, string> = {};
  const createdAtByIdea: Record<string, string> = {};
  const commentCountByIdea: Record<string, number> = {};
  const cancellationReasonByIdea: Record<string, string | null> = {};
  for (const idea of ideas) {
    const currentVersion = idea.currentVersion;
    if (!currentVersion) continue;
    (versionsByColumn[idea.column_id] ??= []).push(currentVersion);
    assigneeByIdea[idea.id] = idea.assignee_id;
    tagsByIdea[idea.id] = idea.idea_tags.map((it) => it.tag).filter((t) => t !== null);
    projectByIdea[idea.id] = idea.project_id;
    voteCountByIdea[idea.id] = idea.idea_votes.length;
    hasVotedByIdea[idea.id] = idea.idea_votes.some((v) => v.user_id === user!.id);
    createdByIdea[idea.id] = idea.created_by;
    createdAtByIdea[idea.id] = idea.created_at;
    commentCountByIdea[idea.id] = idea.comments.filter((c) => !c.deleted_at).length;
    cancellationReasonByIdea[idea.id] = idea.cancellation_reason;
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col">
      {/* Başlık satırı Board içinde çiziliyor: "⋯" menüsündeki "Dışa aktar"
          panonun istemci durumuna (filtreli fikirler) bağlı bir diyaloğu açıyor. */}
      <Board
        header={
          <>
            <Button
              variant="ghost"
              size="icon"
              nativeButton={false}
              className="shrink-0"
              render={
                <Link href="/workspaces" aria-label="Çalışma alanlarına dön">
                  <ArrowLeftIcon />
                </Link>
              }
            />
            <h1 className="min-w-0 truncate font-heading text-lg font-medium sm:text-xl">{workspace.title}</h1>
          </>
        }
        headerActions={
          FEATURES.activityPanel ? <ActivityPanel workspaceId={workspaceId} members={members} /> : null
        }
        workspaceId={workspaceId}
        workspaceTitle={workspace.title}
        initialColumns={workspace.kanban_columns}
        versionsByColumn={versionsByColumn}
        assigneeByIdea={assigneeByIdea}
        tagsByIdea={tagsByIdea}
        projectByIdea={projectByIdea}
        projects={projects}
        voteCountByIdea={voteCountByIdea}
        hasVotedByIdea={hasVotedByIdea}
        createdByIdea={createdByIdea}
        createdAtByIdea={createdAtByIdea}
        commentCountByIdea={commentCountByIdea}
        cancellationReasonByIdea={cancellationReasonByIdea}
        currentUserId={user!.id}
        members={members}
        tags={tags}
        canManageContent={canManageContent}
        isViewer={isViewer}
        canContribute={canContribute}
        autoOpenIdeaId={autoOpenIdeaId ?? null}
      />
    </div>
  );
}

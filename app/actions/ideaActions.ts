"use server";

import { z } from "zod";
import { refresh } from "next/cache";
import {
  requireUser,
  resolveAuthorProfiles,
  logActivity,
  getDisplayName,
  withAuthRetry,
  assertFeatureEnabled,
} from "./_shared";
import { enforceWriteLimit, enforceCreateLimit } from "@/lib/rate-limit";
import { notifyEvent } from "./_notifications";
import { assignmentEmailHtml, ideaMovedEmailHtml } from "@/lib/email-templates";
import { normalizeIdeaMarkdown } from "@/lib/markdown";
import { canvasSchema } from "@/lib/lean-canvas";

const impactEffortSchema = z.enum(["LOW", "MEDIUM", "HIGH"]).optional();

const versionDataSchema = z.object({
  title: z.string().trim().min(1).max(255),
  content: z.string().default(""),
  problemStatement: z.string().trim().optional().nullable(),
  targetAudience: z.string().trim().optional().nullable(),
  impactScore: impactEffortSchema,
  effortScore: impactEffortSchema,
  canvas: canvasSchema,
});

export type IdeaVersionData = z.input<typeof versionDataSchema>;

const createIdeaSchema = z.object({
  workspaceId: z.string().uuid(),
  columnId: z.string().uuid(),
  versionData: versionDataSchema,
});

export async function createIdea(
  workspaceId: string,
  columnId: string,
  versionData: IdeaVersionData
) {
  const input = createIdeaSchema.parse({ workspaceId, columnId, versionData });
  const normalizedContent = normalizeIdeaMarkdown(input.versionData.content);
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);
  await enforceCreateLimit(supabase, user.id, "createIdea");

  const { data, error } = await supabase.rpc("create_idea", {
    _workspace_id: input.workspaceId,
    _column_id: input.columnId,
    _title: input.versionData.title,
    _content: normalizedContent,
    _problem_statement: input.versionData.problemStatement ?? undefined,
    _target_audience: input.versionData.targetAudience ?? undefined,
    _impact_score: input.versionData.impactScore ?? "MEDIUM",
    _effort_score: input.versionData.effortScore ?? "MEDIUM",
    _canvas: input.versionData.canvas,
  });

  if (error) throw error;

  await logActivity(supabase, {
    workspaceId: input.workspaceId,
    actorId: user.id,
    ideaId: data.id,
    type: "idea_created",
    message: `${getDisplayName(user)}, '${input.versionData.title}' fikrini oluşturdu.`,
  });

  refresh();

  return data;
}

const changeSchema = z.object({
  /** "Neden değiştirdik?" Versiyon geçmişinde karar notu olarak görünür. */
  note: z.string().trim().max(1000).optional(),
  /** Bu versiyon bir pivot mu (problem, segment ya da çözümde yön değişikliği)? */
  isPivot: z.boolean().default(false),
});

export type IdeaChange = z.input<typeof changeSchema>;

const updateIdeaSchema = z.object({
  ideaId: z.string().uuid(),
  versionData: versionDataSchema,
  change: changeSchema.default({ isPivot: false }),
});

export async function updateIdea(ideaId: string, versionData: IdeaVersionData, change?: IdeaChange) {
  const input = updateIdeaSchema.parse({ ideaId, versionData, change });
  const normalizedContent = normalizeIdeaMarkdown(input.versionData.content);
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);

  const { data, error } = await supabase.rpc("update_idea", {
    _idea_id: input.ideaId,
    _title: input.versionData.title,
    _content: normalizedContent,
    _problem_statement: input.versionData.problemStatement ?? undefined,
    _target_audience: input.versionData.targetAudience ?? undefined,
    _impact_score: input.versionData.impactScore ?? "MEDIUM",
    _effort_score: input.versionData.effortScore ?? "MEDIUM",
    _canvas: input.versionData.canvas,
    _change_note: input.change.note || undefined,
    _is_pivot: input.change.isPivot,
  });

  if (error) {
    if (error.message.includes("permission_denied")) {
      throw new Error("Yalnızca fikri oluşturan kişi veya alan yöneticisi düzenleyebilir.");
    }
    throw error;
  }

  await logActivity(supabase, {
    workspaceId: data.workspace_id,
    actorId: user.id,
    ideaId: data.id,
    type: "idea_updated",
    message: input.change.isPivot
      ? `${getDisplayName(user)}, '${input.versionData.title}' fikrinde pivot yaptı${input.change.note ? `: ${input.change.note}` : "."}`
      : `${getDisplayName(user)}, '${input.versionData.title}' fikrini güncelledi${input.change.note ? `: ${input.change.note}` : "."}`,
    meta: { version: data.current_version, is_pivot: input.change.isPivot },
  });

  refresh();

  return data;
}

const moveIdeaSchema = z.object({
  ideaId: z.string().uuid(),
  targetColumnId: z.string().uuid(),
  cancellationReason: z.string().trim().min(1).optional(),
});

export async function moveIdea(
  ideaId: string,
  targetColumnId: string,
  cancellationReason?: string
) {
  const input = moveIdeaSchema.parse({ ideaId, targetColumnId, cancellationReason });
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);

  const { data: targetColumn, error: columnError } = await supabase
    .from("kanban_columns")
    .select("id, title, status_type")
    .eq("id", input.targetColumnId)
    .single();

  if (columnError) throw columnError;

  if (targetColumn.status_type === "CANCELLED" && !input.cancellationReason) {
    throw new Error("CANCELLED durumuna taşımak için iptal sebebi zorunludur.");
  }

  const { data: idea, error: ideaError } = await supabase
    .from("ideas")
    .select("id, workspace_id, created_by, column:kanban_columns(status_type), currentVersion:idea_versions!ideas_current_version_id_fkey(title)")
    .eq("id", input.ideaId)
    .single();

  if (ideaError) throw ideaError;

  const latestVersion = idea.currentVersion;
  const ideaTitle = latestVersion?.title ?? "";

  const { data: updatedIdea, error: updateError } = await supabase.rpc("move_idea", {
    _idea_id: input.ideaId,
    _target_column_id: input.targetColumnId,
    _cancellation_reason: targetColumn.status_type === "CANCELLED" ? input.cancellationReason : undefined,
  });

  if (updateError) {
    if (updateError.message.includes("permission_denied")) {
      throw new Error("Bu fikri taşıma yetkiniz yok.");
    }
    throw updateError;
  }

  // Sadece fikri oluşturan kullanıcı (taşıyan actor hariç) bildirim alır.
  if (idea.created_by && idea.created_by !== user.id) {
    const actorName = getDisplayName(user);
    await notifyEvent({
      type: "idea_moved",
      recipientUserIds: [idea.created_by],
      actorId: user.id,
      workspaceId: idea.workspace_id,
      ideaId: input.ideaId,
      message: `${actorName}, '${ideaTitle}' kartını '${targetColumn.title}' durumuna taşıdı.`,
      email: {
        subject: `${actorName} bir fikrinizi taşıdı`,
        html: ideaMovedEmailHtml({
          actorName,
          ideaTitle,
          workspaceId: idea.workspace_id,
          ideaId: input.ideaId,
          targetColumnTitle: targetColumn.title,
        }),
      },
    });
  }

  await logActivity(supabase, {
    workspaceId: idea.workspace_id,
    actorId: user.id,
    ideaId: input.ideaId,
    type: "idea_moved",
    // Vazgeçme gerekçesi akışta da kalıcı: ideas.cancellation_reason
    // yalnızca son gerekçeyi tutar, geçmişin tamamı buradadır.
    message:
      targetColumn.status_type === "CANCELLED" && input.cancellationReason
        ? `${getDisplayName(user)}, '${ideaTitle}' fikrinden vazgeçti: ${input.cancellationReason}`
        : `${getDisplayName(user)}, '${ideaTitle}' kartını '${targetColumn.title}' durumuna taşıdı.`,
    meta: {
      from_status: idea.column?.status_type ?? null,
      to_status: targetColumn.status_type,
      ...(targetColumn.status_type === "CANCELLED" ? { cancellation_reason: input.cancellationReason } : {}),
    },
  });

  return updatedIdea;
}

const ideaIdSchema = z.string().uuid();

export async function getIdeaVersionHistory(ideaId: string) {
  const id = ideaIdSchema.parse(ideaId);
  const { supabase } = await requireUser();

  const data = await withAuthRetry(async () => {
    const { data, error } = await supabase
      .from("idea_versions")
      .select("*")
      .eq("idea_id", id)
      .order("version_number", { ascending: false });
    if (error) throw error;
    return data;
  });

  const profileById = await resolveAuthorProfiles(data.map((v) => v.created_by));

  return data.map((v) => ({
    ...v,
    authorEmail: profileById.get(v.created_by)?.email ?? null,
    authorFullName: profileById.get(v.created_by)?.fullName ?? null,
  }));
}

/** Fikrin aşama geçmişi (sütun geçişleri ve vazgeçme gerekçeleri), eskiden
 * yeniye. Versiyonlar yalnızca içeriği tuttuğu için zaman çizelgesinde
 * versiyonların arasına yerleştirilir. */
export async function getIdeaStageEvents(ideaId: string) {
  const id = ideaIdSchema.parse(ideaId);
  const { supabase } = await requireUser();

  const data = await withAuthRetry(async () => {
    const { data, error } = await supabase
      .from("idea_stage_events")
      .select("id, from_column_title, from_status, to_column_title, to_status, reason, actor_id, created_at")
      .eq("idea_id", id)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data;
  });

  const profileById = await resolveAuthorProfiles(
    data.flatMap((e) => (e.actor_id ? [e.actor_id] : []))
  );

  return data.map((e) => ({
    ...e,
    actorFullName: e.actor_id ? (profileById.get(e.actor_id)?.fullName ?? null) : null,
  }));
}

export async function softDeleteIdea(ideaId: string) {
  const id = ideaIdSchema.parse(ideaId);
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);

  const { error } = await supabase.rpc("soft_delete_idea", { _idea_id: id });

  if (error) {
    if (error.message.includes("permission_denied")) {
      throw new Error("Bu fikri silme yetkiniz yok.");
    }
    throw error;
  }

  return { success: true as const };
}

export async function undoDeleteIdea(ideaId: string) {
  const id = ideaIdSchema.parse(ideaId);
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);

  const { error } = await supabase.rpc("undo_delete_idea", { _idea_id: id });

  if (error) {
    if (error.message.includes("permission_denied")) {
      throw new Error("Bu fikri geri yükleme yetkiniz yok.");
    }
    throw error;
  }

  return { success: true as const };
}

export async function archiveIdea(ideaId: string) {
  assertFeatureEnabled("archive", "Arşiv");
  const id = ideaIdSchema.parse(ideaId);
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);
  const { data: idea, error: ideaError } = await supabase
    .from("ideas")
    .select("workspace_id, currentVersion:idea_versions!ideas_current_version_id_fkey(title)")
    .eq("id", id)
    .single();
  if (ideaError) throw ideaError;

  const { error } = await supabase.rpc("archive_idea", { _idea_id: id });
  if (error) {
    if (error.message.includes("permission_denied")) throw new Error("Bu fikri arşivleme yetkiniz yok.");
    throw error;
  }

  const latest = idea.currentVersion;
  await logActivity(supabase, {
    workspaceId: idea.workspace_id,
    actorId: user.id,
    ideaId: id,
    type: "idea_archived",
    message: `${getDisplayName(user)}, '${latest?.title ?? ""}' fikrini arşivledi.`,
  });
  refresh();
  return { success: true as const };
}

export async function restoreArchivedIdea(ideaId: string) {
  const id = ideaIdSchema.parse(ideaId);
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);
  const { error } = await supabase.rpc("restore_archived_idea", { _idea_id: id });
  if (error) {
    if (error.message.includes("permission_denied")) throw new Error("Bu fikri geri yükleme yetkiniz yok.");
    throw error;
  }
  refresh();
  return { success: true as const };
}

const assignIdeaSchema = z.object({
  ideaId: z.string().uuid(),
  assigneeUserId: z.string().uuid().nullable(),
});

export async function assignIdea(ideaId: string, assigneeUserId: string | null) {
  assertFeatureEnabled("assignment", "Atama");
  const input = assignIdeaSchema.parse({ ideaId, assigneeUserId });
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);

  const { data: idea, error: ideaError } = await supabase
    .from("ideas")
    .select("id, workspace_id, currentVersion:idea_versions!ideas_current_version_id_fkey(title)")
    .eq("id", input.ideaId)
    .single();

  if (ideaError) throw ideaError;

  const { data: updatedIdea, error: updateError } = await supabase.rpc("assign_idea", {
    _idea_id: input.ideaId,
    _assignee_user_id: input.assigneeUserId ?? undefined,
  });

  if (updateError) {
    if (updateError.message.includes("permission_denied")) {
      throw new Error("Bu fikri atama yetkiniz yok.");
    }
    throw updateError;
  }

  const latestVersion = idea.currentVersion;
  const ideaTitle = latestVersion?.title ?? "";

  if (input.assigneeUserId && input.assigneeUserId !== user.id) {
    const actorName = getDisplayName(user);
    await notifyEvent({
      type: "idea_assigned",
      recipientUserIds: [input.assigneeUserId],
      actorId: user.id,
      workspaceId: idea.workspace_id,
      ideaId: input.ideaId,
      message: `${actorName}, '${ideaTitle}' fikrini size atadı.`,
      email: {
        subject: `${actorName} size bir fikir atadı`,
        html: assignmentEmailHtml({ actorName, ideaTitle, workspaceId: idea.workspace_id, ideaId: input.ideaId }),
      },
    });
  }

  await logActivity(supabase, {
    workspaceId: idea.workspace_id,
    actorId: user.id,
    ideaId: input.ideaId,
    type: "idea_assigned",
    message: input.assigneeUserId
      ? `${getDisplayName(user)}, '${ideaTitle}' fikrini birine atadı.`
      : `${getDisplayName(user)}, '${ideaTitle}' fikrinin atamasını kaldırdı.`,
  });

  return updatedIdea;
}

const workspaceIdForIdeasSchema = z.string().uuid();

export async function getIdeasForWorkspace(workspaceId: string) {
  const id = workspaceIdForIdeasSchema.parse(workspaceId);
  const { supabase } = await requireUser();

  return withAuthRetry(async () => {
    const { data, error } = await supabase
      .from("ideas")
      // NOT: projects tablosu buraya embed EDİLMEZ. projects.origin_idea_id
      // eklendiğinden beri ideas<->projects arasında iki ilişki var
      // (ideas.project_id ve projects.origin_idea_id); embed etmek PostgREST'te
      // "more than one relationship" hatası verir. Zaten sadece scalar
      // project_id kullanılıyor, proje listesi ayrıca getWorkspaceProjects ile
      // çekiliyor.
      .select(
        "*, currentVersion:idea_versions!ideas_current_version_id_fkey(*), idea_tags(tag:tags(*)), idea_votes(user_id), comments(id, deleted_at)"
      )
      .eq("workspace_id", id)
      .is("deleted_at", null)
      .is("archived_at", null);
    if (error) throw error;
    return data;
  });
}

export async function toggleIdeaVote(ideaId: string) {
  assertFeatureEnabled("votes", "Oy verme");
  const id = ideaIdSchema.parse(ideaId);
  const { supabase, user } = await requireUser();
  await enforceWriteLimit(supabase, user.id);

  const { data: existingVote, error: existingError } = await supabase
    .from("idea_votes")
    .select("id")
    .eq("idea_id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingError) throw existingError;

  if (existingVote) {
    const { error: deleteError } = await supabase
      .from("idea_votes")
      .delete()
      .eq("id", existingVote.id);
    if (deleteError) throw deleteError;
  } else {
    const { error: insertError } = await supabase
      .from("idea_votes")
      .insert({ idea_id: id, user_id: user.id });
    if (insertError) throw insertError;

    const { data: idea } = await supabase
      .from("ideas")
      .select("workspace_id, currentVersion:idea_versions!ideas_current_version_id_fkey(title)")
      .eq("id", id)
      .single();
    if (idea) {
      const latestVersion = idea.currentVersion;
      await logActivity(supabase, {
        workspaceId: idea.workspace_id,
        actorId: user.id,
        ideaId: id,
        type: "idea_voted",
        message: `${getDisplayName(user)}, '${latestVersion?.title ?? ""}' fikrine oy verdi.`,
      });
    }
  }

  const { count, error: countError } = await supabase
    .from("idea_votes")
    .select("id", { count: "exact", head: true })
    .eq("idea_id", id);

  if (countError) throw countError;

  return { voted: !existingVote, voteCount: count ?? 0 };
}

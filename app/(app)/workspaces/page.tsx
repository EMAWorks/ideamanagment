import { LayoutGridIcon } from "lucide-react";
import { getMyWorkspaces, getWorkspaceMemberCount } from "@/app/actions/workspaceActions";
import { getTemplates } from "@/app/actions/templateActions";
import { CreateWorkspaceDialog } from "./_components/create-workspace-dialog";
import { WorkspaceCard } from "./_components/workspace-card";
import { PendingWorkspaceCard } from "./_components/pending-workspace-card";
import { JoinByInviteDialog } from "./_components/join-by-invite-dialog";

/** Boş durumda kullanıcıya gösterilen ilk üç adım. */
const EMPTY_STEPS = ["Alan aç", "İlk fikrini yaz", "Kanvası doldur"];

export default async function WorkspacesPage() {
  const [workspaces, templates] = await Promise.all([getMyWorkspaces(), getTemplates()]);

  const pending = workspaces.filter((ws) => ws.status === "PENDING");
  const active = workspaces.filter((ws) => ws.status === "ACTIVE");

  const pendingWithCounts = await Promise.all(
    pending.map(async (ws) => ({ ...ws, memberCount: await getWorkspaceMemberCount(ws.id) }))
  );

  const isEmpty = active.length === 0 && pendingWithCounts.length === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
      <div className="mb-7 flex flex-col items-start justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-3xl font-medium">Çalışma alanlarım</h1>
          {!isEmpty && (
            <p className="mt-1 text-sm text-muted-foreground">Her girişim fikri kendi alanında, kanvasıyla ve karar geçmişiyle.</p>
          )}
        </div>
        {/* Boş durumda birincil eylem kartın içinde; başlıkta ikinci bir buton olmasın. */}
        {!isEmpty && (
          <div className="flex items-center gap-2">
            <JoinByInviteDialog variant="ghost" size="sm" />
            <CreateWorkspaceDialog templates={templates} />
          </div>
        )}
      </div>

      {pendingWithCounts.length > 0 && (
        <div className="mb-8" data-tour="ws-pending">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Bekleyen Davetler
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pendingWithCounts.map((ws) => (
              <PendingWorkspaceCard
                key={ws.id}
                id={ws.id}
                title={ws.title}
                role={ws.role}
                memberCount={ws.memberCount}
              />
            ))}
          </div>
        </div>
      )}

      {isEmpty ? (
        <div data-tour="ws-empty" className="flex flex-col items-center gap-6 rounded-lg border bg-card px-5 py-12 text-center sm:py-16">
          <div className="space-y-2">
            <h2 className="font-heading text-xl font-medium">İlk girişim fikrinle başla</h2>
            <p className="mx-auto max-w-sm text-sm text-muted-foreground">
              Bir alan aç, fikrini yaz, kanvasını doldur. Ekibin seni davet ettiyse linkinle katıl.
            </p>
          </div>
          <div className="flex flex-col items-center gap-2 sm:flex-row">
            <CreateWorkspaceDialog templates={templates} triggerLabel="İlk çalışma alanını aç" />
            <JoinByInviteDialog />
          </div>
          <ol className="grid w-full max-w-xl grid-cols-1 gap-3 border-t pt-6 text-left sm:grid-cols-3">
            {EMPTY_STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-2.5 text-sm">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium tabular-nums text-muted-foreground">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        active.length > 0 && (
          <section data-tour="ws-list">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><LayoutGridIcon className="size-4 text-muted-foreground" /> Aktif alanlar</h2>
              <span className="text-xs tabular-nums text-muted-foreground">{active.length} çalışma alanı</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((ws) => (
              <WorkspaceCard
                key={ws.id}
                id={ws.id}
                title={ws.title}
                description={ws.description}
                role={ws.role}
              />
            ))}
            </div>
          </section>
        )
      )}
    </div>
  );
}

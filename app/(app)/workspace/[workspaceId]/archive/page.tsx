import { redirect } from "next/navigation";
import { getWorkspaceForUser, getWorkspaceMembers } from "@/app/actions/workspaceActions";
import { getWorkspaceArchive } from "@/app/actions/archiveActions";
import { FEATURES } from "@/lib/features";
import { ArchiveBrowser } from "../_components/archive-browser";

export default async function WorkspaceArchivePage({ params }: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  if (!FEATURES.archive) redirect(`/workspace/${workspaceId}`);
  // getWorkspaceForUser üyelik kontrolü için (üye değilse yönlendirir).
  const [, archive, members] = await Promise.all([
    getWorkspaceForUser(workspaceId),
    getWorkspaceArchive(workspaceId),
    getWorkspaceMembers(workspaceId),
  ]);

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] bg-muted/20">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Alan adı ve bölüm sekmeleri üst başlıkta (WorkspaceHeaderNav). */}
        <header className="mb-6">
          <div>
            <h1 className="font-heading text-2xl font-medium">Arşiv</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {FEATURES.projects
                ? "Arşivlenen fikirleri ve projeleri tek yerden yönetin."
                : "Arşivlenen fikirleri görün ve panoya geri yükleyin."}
            </p>
          </div>
        </header>
        <ArchiveBrowser workspaceId={workspaceId} initialData={archive} members={members} />
      </div>
    </div>
  );
}

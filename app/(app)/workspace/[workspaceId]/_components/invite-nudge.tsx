"use client";

import { useSyncExternalStore, useTransition } from "react";
import { toast } from "sonner";
import { LinkIcon, LoaderCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWorkspaceInvitePath } from "@/app/actions/workspaceActions";

/** Aynı sekmede kapatılınca diğer abonelerin de haberi olsun diye
 * ("storage" olayı yalnız başka sekmelerde tetikleniyor). */
const DISMISS_EVENT = "pivotiz:invite-nudge-dismissed";

function storageKey(workspaceId: string) {
  return `pivotiz:invite-nudge:${workspaceId}`;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(DISMISS_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(DISMISS_EVENT, onChange);
  };
}

function readDismissed(workspaceId: string): boolean {
  try {
    return window.localStorage.getItem(storageKey(workspaceId)) !== null;
  } catch {
    // Depolama erişilemiyorsa (gizli mod vb.) öneri gösterilir.
    return false;
  }
}

function writeDismissed(workspaceId: string) {
  try {
    window.localStorage.setItem(storageKey(workspaceId), new Date().toISOString());
  } catch {
    // yok say
  }
  window.dispatchEvent(new Event(DISMISS_EVENT));
}

/** İlk fikirden sonra, alanda tek başına olan yöneticiye "ekibini davet et"
 * önerisi. Sunucuda ve ilk istemci render'ında gizli (hydration uyumu);
 * kapatıldığı bilgisi mount sonrası localStorage'dan okunur. */
export function InviteNudge({
  workspaceId,
  ideaCount,
  memberCount,
  canInvite,
}: {
  workspaceId: string;
  ideaCount: number;
  memberCount: number;
  canInvite: boolean;
}) {
  const dismissed = useSyncExternalStore(
    subscribe,
    () => readDismissed(workspaceId),
    () => true
  );
  const [isPending, startTransition] = useTransition();

  if (!canInvite || memberCount !== 1 || ideaCount < 1 || dismissed) return null;

  function onCopy() {
    startTransition(async () => {
      try {
        const { path } = await getWorkspaceInvitePath(workspaceId);
        await navigator.clipboard.writeText(`${window.location.origin}${path}`);
        toast.success("Davet linki kopyalandı");
        writeDismissed(workspaceId);
      } catch (err) {
        toast.error(
          err instanceof Error && err.message
            ? err.message
            : "Davet linki alınamadı. Ayarlar › Davet bölümünden kopyalayabilirsin."
        );
      }
    });
  }

  return (
    <section
      aria-label="Ekibini davet et"
      className="mx-3 mt-3 flex shrink-0 flex-col gap-3 rounded-lg border bg-card px-4 py-3 sm:mx-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <h2 className="font-heading text-base font-medium">Fikrini ekibinle tartış</h2>
        <p className="text-sm text-muted-foreground">
          Ekip arkadaşların yorum yapar, kararlarınızı birlikte izlersiniz.
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => writeDismissed(workspaceId)}>
          Sonra
        </Button>
        <Button size="sm" disabled={isPending} onClick={onCopy}>
          {isPending ? <LoaderCircleIcon className="animate-spin" /> : <LinkIcon />}
          Davet linkini kopyala
        </Button>
      </div>
    </section>
  );
}

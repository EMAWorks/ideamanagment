import type { Instrumentation } from "next";
import { reportError } from "@/lib/observability/report-error";

/** Yalnız yerel geliştirmede: Docker'daki Supabase'in saat kaymasını
 * yakalayıp düzelten bekçi (bkz. lib/dev/clock-guard.ts). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "development") return;
  const { startClockGuard } = await import("@/lib/dev/clock-guard");
  startClockGuard();
}

/** Sunucu tarafında yakalanan TÜM hatalar buradan geçer: Server
 * Component render'ı, Route Handler'lar, Server Action'lar ve proxy.
 * (Next.js 15+ `onRequestError` kancası.) */
export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context
) => {
  const message = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : undefined;
  const digest =
    typeof err === "object" && err !== null && "digest" in err
      ? String((err as { digest?: unknown }).digest)
      : undefined;

  await reportError({
    source: "server",
    message,
    stack,
    digest,
    path: request.path,
    method: request.method,
    routeType: context.routeType,
    routePath: context.routePath,
  });
};

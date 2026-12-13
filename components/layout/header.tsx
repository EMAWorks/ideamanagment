import Link from "next/link";
import { PivotizMark } from "@/components/brand/pivotiz-mark";
import { SITE_NAME } from "@/lib/site";
import { UserMenu } from "@/components/layout/user-menu";
import type { NotificationEventType } from "@/lib/notification-registry";

export function Header({
  displayName,
  email,
  initialNotificationPreferences,
  nav,
  children,
}: {
  displayName: string;
  email: string;
  initialNotificationPreferences: Record<NotificationEventType, boolean>;
  /** Logonun yanındaki bağlam (çalışma alanı değiştirici ve sekmeler). */
  nav?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-1 sm:gap-3">
        <Link
          href="/workspaces"
          aria-label={`${SITE_NAME} ana sayfa`}
          className="flex shrink-0 items-center gap-2.5"
        >
          <PivotizMark className="rounded-md" />
          <span className="hidden font-heading text-lg font-medium sm:inline">{SITE_NAME}</span>
        </Link>
        {nav}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {children}
        <UserMenu
          displayName={displayName}
          email={email}
          initialNotificationPreferences={initialNotificationPreferences}
        />
      </div>
    </header>
  );
}

import Link from "next/link";
import { PivotizMark } from "@/components/brand/pivotiz-mark";
import { SITE_NAME } from "@/lib/site";
import { UserMenu } from "@/components/layout/user-menu";
import type { NotificationEventType } from "@/lib/notification-registry";

export function Header({
  displayName,
  email,
  initialNotificationPreferences,
  children,
}: {
  displayName: string;
  email: string;
  initialNotificationPreferences: Record<NotificationEventType, boolean>;
  children?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background/90 px-3 backdrop-blur-md sm:px-4">
      <Link
        href="/workspaces"
        aria-label={`${SITE_NAME} ana sayfa`}
        className="flex min-w-0 items-center gap-2.5"
      >
        <PivotizMark className="rounded-md" />
        <span className="truncate font-heading text-lg font-medium">{SITE_NAME}</span>
      </Link>
      <div className="flex items-center gap-2">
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

"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import type { Theme } from "@/lib/theme";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { setNotificationPreference } from "@/app/actions/userSettingsActions";
import {
  NOTIFICATION_EVENTS,
  ACTIVE_EMAIL_PREFERENCE_TYPES,
  type NotificationEventType,
} from "@/lib/notification-registry";

const THEMES: { value: Theme; label: string; Icon: typeof SunIcon }[] = [
  { value: "light", label: "Açık", Icon: SunIcon },
  { value: "dark", label: "Koyu", Icon: MoonIcon },
];

export function SettingsDialog({
  open,
  onOpenChange,
  initialNotificationPreferences,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialNotificationPreferences: Record<NotificationEventType, boolean>;
}) {
  const [preferences, setPreferences] = useState(initialNotificationPreferences);
  const [, startTransition] = useTransition();
  const { theme, setTheme } = useTheme();

  function onPreferenceChange(eventType: NotificationEventType, checked: boolean) {
    setPreferences((prev) => ({ ...prev, [eventType]: checked }));
    startTransition(async () => {
      try {
        await setNotificationPreference(eventType, checked);
      } catch (err) {
        setPreferences((prev) => ({ ...prev, [eventType]: !checked }));
        toast.error(err instanceof Error ? err.message : "Ayar güncellenemedi");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Ayarlar</DialogTitle>
          <DialogDescription>
            Görünümü ve uygulamada değilken hangi olaylar için e-posta almak istediğinizi
            yönetebilirsiniz.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
          <div className="flex flex-col gap-0.5">
            <Label className="text-sm">Görünüm</Label>
            <span className="text-xs text-muted-foreground">Bu tarayıcıda hatırlanır.</span>
          </div>
          <div role="radiogroup" aria-label="Tema" className="flex gap-0.5 rounded-lg border p-0.5">
            {THEMES.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={theme === value}
                onClick={() => setTheme(value)}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                  theme === value
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/75 hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="size-3.5" aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-sm">E-posta Bildirimleri</Label>
          <div className="flex flex-col gap-2">
            {/* Yalnız aktif türler; pasif türlerin kayıtlı tercihi korunuyor
                (lib/notification-registry.ts › active). */}
            {ACTIVE_EMAIL_PREFERENCE_TYPES.map((eventType) => {
              const config = NOTIFICATION_EVENTS[eventType];
              return (
                <label key={eventType} className="flex items-center gap-2.5 rounded-lg border p-3">
                  <Checkbox
                    checked={preferences[eventType]}
                    onCheckedChange={(checked) => onPreferenceChange(eventType, checked === true)}
                  />
                  <div className="flex flex-col gap-0.5">
                    <Label className="text-sm">{config.label}</Label>
                    <span className="text-xs text-muted-foreground">{config.description}</span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

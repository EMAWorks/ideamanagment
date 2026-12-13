"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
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
            Uygulamada değilken hangi olaylar için e-posta almak istediğinizi olay bazında
            yönetebilirsiniz.
          </DialogDescription>
        </DialogHeader>
        {/* Tema seçimi koyu tema yeniden açılana kadar kaldırıldı
            (bkz. components/theme-provider.tsx). */}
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

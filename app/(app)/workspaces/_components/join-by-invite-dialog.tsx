"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { parseInviteCode } from "@/lib/invite-code";

/** "Davet linkim var": yapıştırılan link ya da koddan /join/<kod> sayfasına
 * götürür. Katılımın kendisi (rol, geçersiz kod mesajı) o sayfada. */
export function JoinByInviteDialog({
  variant = "outline",
  size = "default",
}: {
  variant?: "outline" | "ghost";
  size?: "default" | "sm";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [showError, setShowError] = useState(false);

  const code = parseInviteCode(value);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setValue("");
      setShowError(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code) {
      setShowError(true);
      return;
    }
    router.push(`/join/${encodeURIComponent(code)}`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          <Button variant={variant} size={size}>
            <LinkIcon /> Davet linkim var
          </Button>
        }
      />
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle className="font-heading">Davetle katıl</DialogTitle>
            <DialogDescription>Sana gönderilen davet linkini ya da yalnız kodu yapıştır.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 py-4">
            <Label htmlFor="invite-link">Davet linki ya da kodu</Label>
            <Input
              id="invite-link"
              autoFocus
              autoComplete="off"
              spellCheck={false}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setShowError(false);
              }}
              placeholder="https://…/join/KOD ya da KOD"
              aria-invalid={showError || undefined}
              aria-describedby={showError ? "invite-link-error" : undefined}
            />
            {showError && (
              <p id="invite-link-error" className="text-xs text-destructive">
                Bu bir davet linkine ya da koduna benzemiyor. Linkin tamamını yapıştırmayı dene.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!value.trim()}>
              Katıl
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

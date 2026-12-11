"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronDownIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createWorkspace } from "@/app/actions/workspaceActions";
import { FEATURES } from "@/lib/features";

type Template = { id: string; title: string; is_system?: boolean | null };

const DESCRIPTION_MAX_LENGTH = 250;

/** Sistem şablonunun adı (bkz. supabase/migrations/
 * 20261207100000_lean_canvas_and_decision_trail.sql). */
const VALIDATION_TEMPLATE_TITLE = "Girişim Doğrulama";

/** Yeni alanın varsayılan şablonu: Girişim Doğrulama aşamaları. "Boş board"
 * kolonsuz bir pano açıyordu; ilk gelen kullanıcı nereye fikir ekleyeceğini
 * bulamıyordu. Şablon bulunamazsa (migration uygulanmamışsa) boş pano. */
function defaultTemplateId(templates: Template[]): string {
  const validation =
    templates.find((t) => t.is_system && t.title === VALIDATION_TEMPLATE_TITLE) ??
    templates.find((t) => t.title === VALIDATION_TEMPLATE_TITLE);
  return validation?.id ?? "blank";
}

export function CreateWorkspaceDialog({
  templates,
  triggerLabel = "Çalışma alanı aç",
  triggerClassName,
}: {
  templates: Template[];
  triggerLabel?: string;
  triggerClassName?: string;
}) {
  const router = useRouter();
  const initialTemplateId = defaultTemplateId(templates);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [templateId, setTemplateId] = useState<string>(initialTemplateId);
  const [isPending, startTransition] = useTransition();

  // Kolon şablonları kapalıyken seçim gösterilmiyor; alan her zaman
  // Girişim Doğrulama aşamalarıyla açılıyor.
  const effectiveTemplateId = FEATURES.columnTemplates ? templateId : initialTemplateId;

  function reset() {
    setTitle("");
    setDescription("");
    setShowDescription(false);
    setTemplateId(initialTemplateId);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const workspace = await createWorkspace(
          title,
          effectiveTemplateId === "blank" ? undefined : effectiveTemplateId,
          description.trim() || undefined
        );
        toast.success("Çalışma alanı açıldı");
        setOpen(false);
        reset();
        router.push(`/workspace/${workspace.id}`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Bir hata oluştu");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button data-tour="ws-create" className={triggerClassName}>
            <PlusIcon /> {triggerLabel}
          </Button>
        }
      />
      <DialogContent>
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle className="font-heading">Yeni çalışma alanı</DialogTitle>
            <DialogDescription>
              {FEATURES.columnTemplates
                ? "Bir ad ver; istersen kolonlar için bir şablon seç."
                : "Bir ad vermen yeterli. Pano, Girişim Doğrulama aşamalarıyla hazır açılır."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="workspace-title">Alan adı</Label>
              <Input
                id="workspace-title"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Sesli not uygulaması"
              />
            </div>
            {showDescription ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="workspace-description">Açıklama (isteğe bağlı)</Label>
                  <span className="text-xs text-muted-foreground">
                    {description.length}/{DESCRIPTION_MAX_LENGTH}
                  </span>
                </div>
                <Textarea
                  id="workspace-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, DESCRIPTION_MAX_LENGTH))}
                  placeholder="Bu alan ne için?"
                  maxLength={DESCRIPTION_MAX_LENGTH}
                  className="min-h-16 resize-none"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowDescription(true)}
                className="flex w-fit items-center gap-1 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronDownIcon className="size-4" /> Açıklama ekle (isteğe bağlı)
              </button>
            )}
            {FEATURES.columnTemplates && (
              <div className="flex flex-col gap-2">
                <Label>Şablon</Label>
                <Select
                  value={templateId}
                  onValueChange={(value) => setTemplateId(value ?? initialTemplateId)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Şablon seçin">
                      {(v: string) =>
                        v === "blank" ? "Boş board" : templates.find((t) => t.id === v)?.title
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blank">Boş board</SelectItem>
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending || !title.trim()}>
              Aç
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

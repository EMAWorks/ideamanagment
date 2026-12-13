"use client";

import { useRouter } from "next/navigation";
import {
  ArchiveIcon,
  ChartNoAxesCombinedIcon,
  EllipsisIcon,
  FolderKanbanIcon,
  ImageIcon,
  SettingsIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FEATURES } from "@/lib/features";

/** Pano başlığındaki tek "⋯" menüsü — masaüstü ve mobilde aynı.
 * İkincil gezinme (Arşiv, kapalı değilse Genel Bakış / Projeler), dışa aktarma
 * ve yetkiye bağlı Ayarlar burada; başlıkta eşit ağırlıklı buton dizisi yok. */
export function WorkspaceNavMenu({
  workspaceId,
  canManageContent,
  onExport,
  className,
}: {
  workspaceId: string;
  canManageContent: boolean;
  /** Dışa aktarma diyaloğunu açar (diyaloğun durumu panoda tutuluyor). */
  onExport: () => void;
  className?: string;
}) {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Pano menüsü"
            title="Pano menüsü"
            className={className}
            data-tour="board-nav-menu"
          >
            <EllipsisIcon />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup data-tour="board-nav-links">
          {FEATURES.overview && (
            <DropdownMenuItem onClick={() => router.push(`/workspace/${workspaceId}/overview`)}>
              <ChartNoAxesCombinedIcon /> Genel Bakış
            </DropdownMenuItem>
          )}
          {FEATURES.projects && (
            <DropdownMenuItem onClick={() => router.push(`/workspace/${workspaceId}/projects`)}>
              <FolderKanbanIcon /> Projeler
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => router.push(`/workspace/${workspaceId}/archive`)}>
            <ArchiveIcon /> Arşiv
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {FEATURES.export && (
        <DropdownMenuItem data-tour="board-export" onClick={onExport}>
          <ImageIcon /> Dışa aktar
        </DropdownMenuItem>
        )}
        {canManageContent && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              data-tour="board-settings"
              onClick={() => router.push(`/workspace/${workspaceId}/settings`)}
            >
              <SettingsIcon /> Ayarlar
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

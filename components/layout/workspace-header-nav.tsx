"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { CheckIcon, ChevronsUpDownIcon, LayoutGridIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FEATURES } from "@/lib/features";
import { NEW_IDEA_EVENT } from "@/lib/new-idea-event";
import { cn } from "@/lib/utils";

export type HeaderWorkspace = {
  id: string;
  title: string;
  /** Sahip ya da yönetici: Ayarlar sekmesi görünür. */
  canManage: boolean;
  /** İzleyici fikir ekleyemez. */
  canContribute: boolean;
};

type Section = { href: string; label: string; exact?: boolean };

function sectionsFor(workspace: HeaderWorkspace): Section[] {
  const base = `/workspace/${workspace.id}`;
  const sections: Section[] = [{ href: base, label: "Pano", exact: true }];
  if (FEATURES.overview) sections.push({ href: `${base}/overview`, label: "Genel Bakış" });
  if (FEATURES.projects) sections.push({ href: `${base}/projects`, label: "Projeler" });
  if (FEATURES.archive) sections.push({ href: `${base}/archive`, label: "Arşiv" });
  if (workspace.canManage) sections.push({ href: `${base}/settings`, label: "Ayarlar" });
  return sections;
}

function isActive(pathname: string, section: Section) {
  if (section.exact) return pathname === section.href || pathname === `${section.href}/`;
  return pathname === section.href || pathname.startsWith(`${section.href}/`);
}

/** Üst başlıkta, çalışma alanı sayfalarındayken: alan değiştirici, bölüm
 * sekmeleri. Pano ile uygulama başlığı tek satırda birleşir (konsey kararı,
 * docs/kararlar/sade-ilk-deneyim.md). Mobilde sekmeler değiştiricinin içinde. */
export function WorkspaceHeaderNav({ workspaces }: { workspaces: HeaderWorkspace[] }) {
  const params = useParams<{ workspaceId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const workspace = workspaces.find((ws) => ws.id === params.workspaceId);

  // Başlık layout'ta; yeni açılan ya da katılınan alan listede henüz yoksa
  // layout verisini bir kez tazele.
  const refreshedFor = useRef<string | null>(null);
  const missingId = params.workspaceId && !workspace ? params.workspaceId : null;
  useEffect(() => {
    if (!missingId || refreshedFor.current === missingId) return;
    refreshedFor.current = missingId;
    router.refresh();
  }, [missingId, router]);

  if (!workspace) return null;

  const sections = sectionsFor(workspace);

  return (
    <div className="flex min-w-0 items-center gap-1 sm:gap-3">
      <span aria-hidden className="hidden text-border select-none sm:inline">
        /
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className="min-w-0 max-w-[11rem] gap-1.5 px-2 font-heading text-base font-medium sm:max-w-[16rem]"
              aria-label={`Çalışma alanı: ${workspace.title}. Değiştir`}
              data-tour="board-switcher"
            >
              <span className="truncate">{workspace.title}</span>
              <ChevronsUpDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
            </Button>
          }
        />
        <DropdownMenuContent align="start" className="w-64">
          {/* Mobilde sekmeler burada. */}
          <DropdownMenuGroup className="md:hidden">
            <DropdownMenuLabel>Bu alan</DropdownMenuLabel>
            {sections.map((section) => (
              <DropdownMenuItem key={section.href} onClick={() => router.push(section.href)}>
                <span className="flex-1">{section.label}</span>
                {isActive(pathname, section) && <CheckIcon className="text-primary" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </DropdownMenuGroup>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Çalışma alanları</DropdownMenuLabel>
            {workspaces.map((ws) => (
              <DropdownMenuItem key={ws.id} onClick={() => router.push(`/workspace/${ws.id}`)}>
                <span className="min-w-0 flex-1 truncate">{ws.title}</span>
                {ws.id === workspace.id && <CheckIcon className="text-primary" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push("/workspaces")}>
            <LayoutGridIcon /> Tüm çalışma alanları
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <nav aria-label="Alan bölümleri" className="hidden items-center gap-0.5 md:flex" data-tour="board-tabs">
        {sections.map((section) => {
          const active = isActive(pathname, section);
          return (
            <Link
              key={section.href}
              href={section.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative rounded-md px-2.5 py-1.5 text-sm transition-colors",
                active
                  ? "font-medium text-foreground after:absolute after:inset-x-2.5 after:-bottom-[0.75rem] after:h-0.5 after:bg-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {section.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Başlıktaki birincil eylem; yalnız panonun kendisinde ve yazma yetkisi
 * olana görünür. Panodaki ilk kolonun "yeni fikir" penceresini açar. */
export function HeaderNewIdeaButton({ workspaces }: { workspaces: HeaderWorkspace[] }) {
  const params = useParams<{ workspaceId?: string }>();
  const pathname = usePathname();
  const workspace = workspaces.find((ws) => ws.id === params.workspaceId);
  if (!workspace?.canContribute) return null;
  if (pathname !== `/workspace/${workspace.id}`) return null;

  return (
    <Button
      size="sm"
      data-tour="board-new-idea"
      onClick={() => window.dispatchEvent(new Event(NEW_IDEA_EVENT))}
    >
      <PlusIcon />
      <span className="hidden sm:inline">Yeni fikir</span>
      <span className="sr-only sm:hidden">Yeni fikir</span>
    </Button>
  );
}

"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { COMPANY_NAME, SITE_NAME } from "@/lib/site";
import { GoogleSignInButton } from "./google-sign-in-button";
import { PivotizMark } from "@/components/brand/pivotiz-mark";
import styles from "./landing.module.css";

const NAV = [
  { href: "#karsilastirma", label: "Karşılaştırma" },
  { href: "#karar-gecmisi", label: "Karar geçmişi" },
  { href: "#ekip", label: "Ekiple" },
  { href: "#kimler-icin", label: "Kimler için" },
];

/** Sayfanın üstüne yapışan başlık; sayfa kaydırılınca zemin ve çizgi alır. */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300",
        scrolled ? "border-border bg-background/80 backdrop-blur-md" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <a href="#" className="flex items-center gap-2.5 rounded-lg">
          <PivotizMark />
          <span className="leading-tight">
            <span className={cn("block text-[1.05rem] font-semibold", styles.display)}>{SITE_NAME}</span>
            <span className="block text-[11px] text-muted-foreground">{COMPANY_NAME}</span>
          </span>
        </a>
        <nav aria-label="Sayfa bölümleri" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:bg-card hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <GoogleSignInButton label="Giriş yap" size="sm" variant="outline" className="cursor-pointer rounded-lg" />
      </div>
    </header>
  );
}

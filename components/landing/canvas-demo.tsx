"use client";

import { useState } from "react";
import { ArrowRightIcon, ChevronDownIcon, GitBranchIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { diffWords } from "@/lib/text-diff";
import styles from "./landing.module.css";

type Block =
  | "problem"
  | "solution"
  | "key_metrics"
  | "value_proposition"
  | "unfair_advantage"
  | "channels"
  | "customer_segments"
  | "cost_structure"
  | "revenue_streams";

/** Üründeki kanvas ızgarasının (lean-canvas-grid.tsx) aynısı: klasik
 * 10 sütun, 3 satır; dar ekranda tek sütun. */
const LAYOUT: { key: Block; label: string; area: string }[] = [
  { key: "problem", label: "Problem", area: "lg:col-start-1 lg:col-span-2 lg:row-start-1 lg:row-span-2" },
  { key: "solution", label: "Çözüm", area: "lg:col-start-3 lg:col-span-2 lg:row-start-1" },
  { key: "key_metrics", label: "Temel metrikler", area: "lg:col-start-3 lg:col-span-2 lg:row-start-2" },
  { key: "value_proposition", label: "Değer önerisi", area: "lg:col-start-5 lg:col-span-2 lg:row-start-1 lg:row-span-2" },
  { key: "unfair_advantage", label: "Rekabet avantajı", area: "lg:col-start-7 lg:col-span-2 lg:row-start-1" },
  { key: "channels", label: "Kanallar", area: "lg:col-start-7 lg:col-span-2 lg:row-start-2" },
  { key: "customer_segments", label: "Müşteri segmentleri", area: "lg:col-start-9 lg:col-span-2 lg:row-start-1 lg:row-span-2" },
  { key: "cost_structure", label: "Maliyet yapısı", area: "lg:col-start-1 lg:col-span-5 lg:row-start-3" },
  { key: "revenue_streams", label: "Gelir akışları", area: "lg:col-start-6 lg:col-span-5 lg:row-start-3" },
];

const V1: Record<Block, string> = {
  problem: "Öğrenciler kamp ve kamera ekipmanını birkaç kez kullanmak için satın alıyor.",
  solution: "Öğrenciler arası ekipman kiralama",
  key_metrics: "Aylık kiralama sayısı",
  value_proposition: "Komşundan kirala, ucuza kullan.",
  unfair_advantage: "Kampüs topluluklarıyla doğrudan ilişki",
  channels: "Instagram, kampüs panoları",
  customer_segments: "Bireysel öğrenciler",
  cost_structure: "Geliştirme, kampüs başına kurulum desteği",
  revenue_streams: "Kiralama başına %10 komisyon",
};

const V2: Record<Block, string> = {
  problem: "Kulüplerin ekipmanı dönem boyunca depoda bekliyor, kimde olduğu defterle takip ediliyor.",
  solution: "Kulüpler için envanter ve rezervasyon",
  key_metrics: "Aylık rezervasyon sayısı",
  value_proposition: "Ekipmanınız kimde, ne zaman dönecek: tek ekranda.",
  unfair_advantage: "Kampüs topluluklarıyla doğrudan ilişki",
  channels: "Kulüp başkanları toplantısı, SKS birimi",
  customer_segments: "Üniversite kulüpleri",
  cost_structure: "Geliştirme, kampüs başına kurulum desteği",
  revenue_streams: "Üniversiteye yıllık lisans",
};

/** İlk bakışta gösterilen iki değişiklik. */
const HEADLINE_CHANGES: { key: Block; label: string }[] = [
  { key: "customer_segments", label: "Müşteri" },
  { key: "solution", label: "Çözüm" },
];

const CHANGED = LAYOUT.filter(({ key }) => V1[key] !== V2[key]).length;

/** Bloğun baştan mı yazıldığı, yoksa küçük bir düzenleme mi olduğu.
 * Ortak kelime oranı yarının altındaysa kelime kelime fark okunmaz hale
 * gelir; o zaman eski ve yeni metin ayrı gösterilir. */
function isRewrite(before: string, after: string) {
  const segments = diffWords(before, after);
  const words = (type: "same" | "added" | "removed") =>
    segments.filter((s) => s.type === type).reduce((n, s) => n + s.text.trim().split(/\s+/).filter(Boolean).length, 0);
  const same = words("same");
  const total = Math.max(same + words("removed"), same + words("added"));
  return total === 0 || same / total < 0.5;
}

type Mode = "v1" | "diff" | "v2";

const MODES: { id: Mode; label: string }[] = [
  { id: "v1", label: "v1 · 12 Eki" },
  { id: "diff", label: "Karşılaştır" },
  { id: "v2", label: "v2 · 26 Eki" },
];

function WordDiff({ before, after }: { before: string; after: string }) {
  return (
    <>
      {diffWords(before, after).map((s, i) =>
        s.type === "same" ? (
          <span key={i}>{s.text}</span>
        ) : s.type === "added" ? (
          <ins key={i} className="rounded-sm bg-emerald-500/15 text-emerald-800 no-underline">
            {s.text}
          </ins>
        ) : (
          <del key={i} className="mr-0.5 rounded-sm bg-rose-500/12 text-rose-700/90">
            {s.text}
          </del>
        )
      )}
    </>
  );
}

/** Baştan yazılan blok: önce ve sonra ayrı satırlarda, ikisi de okunaklı. */
function BeforeAfter({ before, after }: { before: string; after: string }) {
  return (
    <span className="mt-1 block space-y-1.5">
      <span className="block">
        <span className="block text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Önce</span>
        <span className="block text-muted-foreground">{before}</span>
      </span>
      <span className="block">
        <span className="block text-[10px] font-semibold tracking-wide text-emerald-700 uppercase">Sonra</span>
        <span className="block text-foreground">{after}</span>
      </span>
    </span>
  );
}

/** Açılıştaki kanvas: aynı fikrin ilk ve pivot sonrası kanvası. Karşılaştırma
 * seçili açılır, kendiliğinden ilerlemez; ziyaretçi sürümler arasında elle
 * geçer. Girişsiz çalışır (sabit örnek veri). */
export function CanvasDemo() {
  const [mode, setMode] = useState<Mode>("diff");
  const [fullCanvas, setFullCanvas] = useState(false);
  const values = mode === "v1" ? V1 : V2;
  const showGrid = mode !== "diff" || fullCanvas;

  return (
    <div className="rounded-lg border bg-card shadow-(--soft-shadow-lg)">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Fikir · Lean Canvas</p>
          <p className="truncate text-sm font-semibold">Kulüpler için ortak ekipman takibi</p>
        </div>
        <div
          role="group"
          aria-label="Kanvas sürümü"
          className="flex w-full gap-0.5 rounded-lg border bg-background p-0.5 text-xs sm:ml-auto sm:w-auto"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                "min-h-9 flex-1 cursor-pointer rounded-md px-2.5 font-medium transition-colors duration-200 sm:min-h-7 sm:flex-none",
                mode === m.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/75 hover:bg-accent hover:text-accent-foreground"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {mode === "diff" ? (
        <div key="diff" className={cn("p-4 sm:p-5", styles.fadeIn)}>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-800">
            <GitBranchIcon className="size-3" aria-hidden /> Örnek pivot
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pretty sm:text-[15px]">
            12 görüşmenin 9&apos;unda öğrenciler ödeme niyeti göstermedi. Ekip, üniversite kulüplerine yöneldi.
          </p>

          <ul className="mt-4 grid gap-2.5 lg:grid-cols-2">
            {HEADLINE_CHANGES.map(({ key, label }) => (
              <li key={key} className="rounded-lg border bg-background/60 p-3 sm:p-3.5">
                <p className="text-[11px] font-semibold text-foreground/70">{label}</p>
                <div className="mt-1.5 grid gap-1.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-3">
                  <p className="text-sm text-muted-foreground">
                    <span className="block text-[10px] font-semibold tracking-wide text-muted-foreground uppercase sm:sr-only">Önce</span>
                    {V1[key]}
                  </p>
                  <ArrowRightIcon className="hidden size-4 text-primary sm:block" aria-hidden />
                  <p className="text-sm font-medium">
                    <span className="block text-[10px] font-semibold tracking-wide text-emerald-700 uppercase sm:sr-only">Sonra</span>
                    {V2[key]}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            aria-expanded={fullCanvas}
            aria-controls="tam-kanvas"
            onClick={() => setFullCanvas((v) => !v)}
            className="mt-4 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md text-sm font-medium text-primary hover:underline"
          >
            {fullCanvas ? "Tam kanvası gizle" : `Tam kanvası gör · ${CHANGED} blok değişti`}
            <ChevronDownIcon className={cn("size-4 transition-transform", fullCanvas && "rotate-180")} aria-hidden />
          </button>
        </div>
      ) : (
        <p key={mode} className={cn("border-b bg-muted/20 px-4 py-2 text-xs text-muted-foreground sm:px-5", styles.fadeIn)}>
          {mode === "v1" ? "v1 · Elif Kaya fikri oluşturdu" : "v2 · Burak Demir · pivot"}
        </p>
      )}

      {showGrid && (
        <div id="tam-kanvas" className={cn("p-3 sm:p-4", mode === "diff" && "pt-0 sm:pt-0")}>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-10">
            {LAYOUT.map(({ key, label, area }) => {
              const changed = V1[key] !== V2[key];
              const diff = mode === "diff";
              return (
                <section
                  key={key}
                  className={cn(
                    "min-w-0 bg-card p-2.5 sm:p-3",
                    area,
                    key === "revenue_streams" && "sm:col-span-2 lg:col-span-5",
                    diff && changed && "bg-[color-mix(in_oklab,var(--primary)_5%,var(--card))]",
                    diff && !changed && "text-muted-foreground"
                  )}
                >
                  <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground/80">
                    {label}
                    {diff && changed && (
                      <span className="rounded-full bg-primary/12 px-1.5 text-[11px] font-medium text-primary">değişti</span>
                    )}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed [overflow-wrap:anywhere] sm:text-[13px]">
                    {!diff || !changed ? (
                      values[key]
                    ) : isRewrite(V1[key], V2[key]) ? (
                      <BeforeAfter before={V1[key]} after={V2[key]} />
                    ) : (
                      <WordDiff before={V1[key]} after={V2[key]} />
                    )}
                  </p>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

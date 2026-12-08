"use client";

import { useEffect, useRef, useState } from "react";
import { GitBranchIcon, PauseIcon, PlayIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { diffWords } from "@/lib/text-diff";
import { useInView, useReducedMotion } from "./use-landing-motion";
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
 * 10 sütun, 3 satır; dar ekranda iki sütun. */
const LAYOUT: { key: Block; label: string; area: string }[] = [
  { key: "problem", label: "Problem", area: "lg:col-start-1 lg:col-span-2 lg:row-start-1 lg:row-span-2" },
  { key: "solution", label: "Çözüm", area: "lg:col-start-3 lg:col-span-2 lg:row-start-1" },
  { key: "key_metrics", label: "Temel metrikler", area: "lg:col-start-3 lg:col-span-2 lg:row-start-2" },
  { key: "value_proposition", label: "Değer önerisi", area: "lg:col-start-5 lg:col-span-2 lg:row-start-1 lg:row-span-2" },
  { key: "unfair_advantage", label: "Rekabet avantajı", area: "lg:col-start-7 lg:col-span-2 lg:row-start-1" },
  { key: "channels", label: "Kanallar", area: "lg:col-start-7 lg:col-span-2 lg:row-start-2" },
  { key: "customer_segments", label: "Müşteri segmentleri", area: "lg:col-start-9 lg:col-span-2 lg:row-start-1 lg:row-span-2" },
  { key: "cost_structure", label: "Maliyet yapısı", area: "lg:col-start-1 lg:col-span-5 lg:row-start-3" },
  { key: "revenue_streams", label: "Gelir akışları", area: "col-span-2 lg:col-start-6 lg:col-span-5 lg:row-start-3" },
];

const V1: Record<Block, string> = {
  problem: "Öğrenciler kamp ve kamera ekipmanını birkaç kez kullanmak için satın alıyor.",
  solution: "Öğrenciler arası kiralama ilanları ve ödeme.",
  key_metrics: "Aylık kiralama sayısı",
  value_proposition: "Komşundan kirala, ucuza kullan.",
  unfair_advantage: "Kampüs topluluklarıyla doğrudan ilişki",
  channels: "Instagram, kampüs panoları",
  customer_segments: "Bireysel üniversite öğrencileri",
  cost_structure: "Geliştirme, kampüs başına kurulum desteği",
  revenue_streams: "Kiralama başına %10 komisyon",
};

const V3: Record<Block, string> = {
  problem: "Kulüplerin ekipmanı dönem boyunca depoda bekliyor, kimde olduğu defterle takip ediliyor.",
  solution: "Ortak envanter, rezervasyon takvimi, teslim kontrol listesi.",
  key_metrics: "Aylık rezervasyon, paylaşılan ekipman oranı",
  value_proposition: "Ekipmanınız kimde, ne zaman dönecek: tek ekranda.",
  unfair_advantage: "Kampüs topluluklarıyla doğrudan ilişki",
  channels: "Kulüp başkanları toplantısı, SKS birimi",
  customer_segments: "Üniversite kulüpleri",
  cost_structure: "Geliştirme, kampüs başına kurulum desteği",
  revenue_streams: "Üniversiteye yıllık lisans",
};

const CHANGED = LAYOUT.filter(({ key }) => V1[key] !== V3[key]).length;

type Mode = "v1" | "diff" | "v3";

const MODES: { id: Mode; label: string }[] = [
  { id: "v1", label: "v1 · 12 Eki" },
  { id: "diff", label: "Karşılaştır" },
  { id: "v3", label: "v3 · 4 Kas" },
];

const MODE_MS: Record<Mode, number> = { v1: 3200, diff: 6500, v3: 3600 };

function Diff({ before, after }: { before: string; after: string }) {
  return (
    <>
      {diffWords(before, after).map((s, i) =>
        s.type === "same" ? (
          <span key={i}>{s.text}</span>
        ) : s.type === "added" ? (
          <ins
            key={i}
            className="rounded-sm bg-emerald-500/15 text-emerald-800 underline decoration-emerald-600/40 underline-offset-2 dark:text-emerald-300"
          >
            {s.text}
          </ins>
        ) : (
          <del key={i} className="mr-0.5 rounded-sm bg-rose-500/12 text-rose-700/90 dark:text-rose-300/90">
            {s.text}
          </del>
        )
      )}
    </>
  );
}

/** Açılıştaki canlı kanvas: aynı fikrin ilk ve güncel kanvası ile ikisinin
 * blok blok farkı. Ekranda değilken, fare üzerindeyken ya da "hareketi
 * azalt" açıkken kendiliğinden ilerlemez. */
export function CanvasDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.2);
  const reducedMotion = useReducedMotion();
  const [mode, setMode] = useState<Mode>("v1");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Ziyaretçi bir versiyon seçtiyse ya da durdurduysa kendiliğinden ilerlemez.
  const [paused, setPaused] = useState(false);
  const playing = inView && !hovered && !focused && !paused && !reducedMotion;

  useEffect(() => {
    if (!playing) return;
    const order: Mode[] = ["v1", "diff", "v3"];
    const timer = window.setTimeout(
      () => setMode((m) => order[(order.indexOf(m) + 1) % order.length]),
      MODE_MS[mode]
    );
    return () => window.clearTimeout(timer);
  }, [playing, mode]);

  const values = mode === "v1" ? V1 : V3;

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      className="rounded-2xl border bg-card shadow-(--soft-shadow-lg)"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Fikir · Lean Canvas</p>
          <p className="truncate text-sm font-semibold">Kulüpler için ortak ekipman takibi</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <div role="group" aria-label="Kanvas versiyonu" className="flex rounded-lg border bg-muted/40 p-0.5 text-xs">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => {
                  setPaused(true);
                  setMode(m.id);
                }}
                className={cn(
                  "min-h-9 cursor-pointer rounded-md px-2.5 font-medium transition-colors duration-200 sm:min-h-7",
                  mode === m.id
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Otomatik gösterimi başlat" : "Otomatik gösterimi durdur"}
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg border text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground sm:size-8"
            >
              {paused ? <PlayIcon className="size-3.5" /> : <PauseIcon className="size-3.5" />}
            </button>
          )}
        </div>
      </div>

      <div className="flex min-h-[2.75rem] flex-wrap items-center gap-2 border-b bg-muted/20 px-4 py-2 text-xs sm:px-5">
        {mode === "diff" ? (
          <span key="diff" className={cn("flex flex-wrap items-center gap-2", styles.fadeIn)}>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-medium text-amber-700 dark:text-amber-300">
              <GitBranchIcon className="size-3" /> Pivot
            </span>
            <span className="text-muted-foreground">
              <span className="font-medium text-foreground">{CHANGED} blok</span> değişti ·{" "}
              <span className="text-foreground/80">
                Neden: 12 görüşmenin 9&apos;unda öğrenciler ödeme niyeti göstermedi.
              </span>
            </span>
          </span>
        ) : (
          <span key={mode} className={cn("text-muted-foreground", styles.fadeIn)}>
            {mode === "v1" ? "Elif Kaya fikri oluşturdu" : "Elif Kaya · güncel versiyon"}
          </span>
        )}
      </div>

      <div className="p-3 sm:p-4">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-10">
          {LAYOUT.map(({ key, label, area }) => {
            const changed = V1[key] !== V3[key];
            const highlight = mode === "diff" && changed;
            return (
              <section
                key={key}
                className={cn(
                  "min-w-0 bg-card p-2.5 transition-colors duration-500 sm:p-3",
                  area,
                  highlight && "bg-primary/[0.05]",
                  mode === "diff" && !changed && "text-muted-foreground"
                )}
              >
                <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground/80">
                  {label}
                  {highlight && (
                    <span className={cn("rounded-full bg-primary/12 px-1.5 text-[11px] font-medium text-primary", styles.pop)}>
                      değişti
                    </span>
                  )}
                </h3>
                <p
                  key={`${mode}-${key}`}
                  className={cn("mt-1 text-xs leading-relaxed [overflow-wrap:anywhere] sm:text-[13px]", styles.fadeIn)}
                >
                  {mode === "diff" && changed ? <Diff before={V1[key]} after={V3[key]} /> : values[key]}
                </p>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

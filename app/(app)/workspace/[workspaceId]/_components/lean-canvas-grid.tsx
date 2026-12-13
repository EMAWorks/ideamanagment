import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CANVAS_BLOCKS, type CanvasBlockKey } from "@/lib/lean-canvas";

/** Klasik Lean Canvas yerleşimi (10 sütun, 3 satır). Alt alanlar
 * (mevcut alternatifler, erken benimseyenler) bağlı oldukları bloğun
 * içinde gösterilir. Dar alanda (container 48rem altı) iki sütuna iner. */
const LAYOUT: { key: CanvasBlockKey; sub?: CanvasBlockKey; area: string }[] = [
  { key: "problem", sub: "existing_alternatives", area: "@3xl:col-start-1 @3xl:col-span-2 @3xl:row-start-1 @3xl:row-span-2" },
  { key: "solution", area: "@3xl:col-start-3 @3xl:col-span-2 @3xl:row-start-1" },
  { key: "key_metrics", area: "@3xl:col-start-3 @3xl:col-span-2 @3xl:row-start-2" },
  { key: "value_proposition", area: "@3xl:col-start-5 @3xl:col-span-2 @3xl:row-start-1 @3xl:row-span-2" },
  { key: "unfair_advantage", area: "@3xl:col-start-7 @3xl:col-span-2 @3xl:row-start-1" },
  { key: "channels", area: "@3xl:col-start-7 @3xl:col-span-2 @3xl:row-start-2" },
  { key: "customer_segments", sub: "early_adopters", area: "@3xl:col-start-9 @3xl:col-span-2 @3xl:row-start-1 @3xl:row-span-2" },
  { key: "cost_structure", area: "@3xl:col-start-1 @3xl:col-span-5 @3xl:row-start-3" },
  // İki sütunlu düzende tek kalan son blok satırı doldursun.
  { key: "revenue_streams", area: "@md:col-span-2 @3xl:col-start-6 @3xl:col-span-5 @3xl:row-start-3" },
];

const LABEL = Object.fromEntries(CANVAS_BLOCKS.map((b) => [b.key, b.label])) as Record<
  CanvasBlockKey,
  string
>;

export type CanvasCellState = "changed" | "unchanged" | undefined;

export function LeanCanvasGrid({
  render,
  state,
  badge,
  className,
}: {
  /** Bir bloğun gövdesi. Boş blok için null döndürün. */
  render: (key: CanvasBlockKey) => ReactNode;
  /** Karşılaştırmada bloğun değişip değişmediği. */
  state?: (key: CanvasBlockKey) => CanvasCellState;
  /** Başlığın yanına küçük etiket (ör. "Projeden"). */
  badge?: (key: CanvasBlockKey) => ReactNode;
  className?: string;
}) {
  // Bileşen değil düz fonksiyon: render sırasında yeni bir bileşen tipi
  // tanımlamak her render'da alt ağacı sıfırdan kurdururdu.
  function field(k: CanvasBlockKey, sub?: boolean) {
    const body = render(k);
    const cellState = state?.(k);
    return (
      <div key={k} className={cn("flex min-w-0 flex-col gap-1", sub && "mt-3 border-t border-dashed pt-2.5")}>
        <h4
          className={cn(
            "flex flex-wrap items-center gap-1.5 font-semibold",
            sub ? "text-[0.7rem] text-muted-foreground" : "text-xs text-foreground/85"
          )}
        >
          {LABEL[k]}
          {cellState === "changed" && (
            <span className="rounded-full bg-primary/12 px-1.5 text-[0.65rem] font-medium text-primary">
              değişti
            </span>
          )}
          {badge?.(k)}
        </h4>
        {body ?? <p className="text-xs text-muted-foreground/60 italic">Boş</p>}
      </div>
    );
  }

  return (
    <div className={cn("@container", className)}>
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border bg-border @md:grid-cols-2 @3xl:grid-cols-10">
        {LAYOUT.map(({ key, sub, area }) => {
          const changed = state?.(key) === "changed" || (sub && state?.(sub) === "changed");
          return (
            <section
              key={key}
              className={cn(
                "min-w-0 bg-card p-3 text-sm",
                area,
                state && !changed && "bg-card/60 text-muted-foreground",
                changed && "bg-primary/[0.045]"
              )}
            >
              {field(key)}
              {sub && field(sub, true)}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Düz metin blok gövdesi. */
export function CanvasText({ value }: { value: string }) {
  if (!value) return null;
  return (
    <p className="text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{value}</p>
  );
}

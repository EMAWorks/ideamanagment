import { HistoryIcon, MessageSquareIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Ekip bölümündeki pano önizlemesi: üründeki panonun sadeleştirilmiş,
 * sabit bir kopyası. Aynı ekipman örneği; kapalı özellik (etiket, oy,
 * atama) gösterilmez. */
const COLUMNS = [
  { name: "Fikir", dot: "bg-stone-400", cards: [{ title: "Kampüs ikinci el pazarı", meta: "Kanvas 3/9 · v1" }] },
  {
    name: "Problem doğrulama",
    dot: "bg-amber-500",
    cards: [{ title: "Serbest çalışanlara fatura asistanı", meta: "Kanvas 6/9 · v2", comments: 2 }],
  },
  {
    name: "Çözüm doğrulama",
    dot: "bg-amber-500",
    cards: [{ title: "Kulüpler için ortak ekipman takibi", meta: "Kanvas 9/9 · v2", comments: 4, pivot: true, focus: true }],
  },
  {
    name: "Vazgeçildi",
    dot: "bg-rose-600",
    cards: [{ title: "Kafeler için artık gıda eşleştirme", meta: "Gerekçe: kafeler stok paylaşmak istemedi" }],
  },
];

export function BoardPreview() {
  return (
    <div className="overflow-hidden rounded-lg border bg-background shadow-(--soft-shadow-lg)" aria-hidden>
      <div className="flex items-center gap-3 border-b bg-card px-4 py-2.5 text-xs">
        <span className="font-semibold">Kampüs girişimleri</span>
        <span className="text-muted-foreground">Pano</span>
        <span className="ml-auto rounded-md bg-primary px-2 py-1 font-medium text-primary-foreground">+ Yeni fikir</span>
      </div>
      <div className="grid grid-cols-2 divide-x md:grid-cols-4">
        {COLUMNS.map((col, i) => (
          <div key={col.name} className={cn("min-w-0 p-3", i >= 2 && "hidden md:block")}>
            <p className="flex items-center gap-1.5 text-xs font-medium">
              <span className={cn("size-1.5 rounded-full", col.dot)} />
              {col.name}
            </p>
            <ul className="mt-3 space-y-2">
              {col.cards.map((card) => (
                <li
                  key={card.title}
                  className={cn(
                    "rounded-lg border bg-card p-2.5 text-xs",
                    "focus" in card && card.focus && "border-primary/50 ring-2 ring-primary/15"
                  )}
                >
                  <p className="font-medium leading-snug">{card.title}</p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                    <span>{card.meta}</span>
                    {"comments" in card && card.comments && (
                      <span className="inline-flex items-center gap-0.5">
                        <MessageSquareIcon className="size-3" /> {card.comments}
                      </span>
                    )}
                    {"pivot" in card && card.pivot && (
                      <span className="inline-flex items-center gap-0.5 text-amber-700">
                        <HistoryIcon className="size-3" /> Pivot
                      </span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

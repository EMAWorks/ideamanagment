import { BanIcon, GitBranchIcon, LightbulbIcon, MoveRightIcon, RotateCcwIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Event = {
  date: string;
  who: string;
  kind: "created" | "move" | "cancel" | "revive" | "pivot";
  title: string;
  detail?: string;
  quote?: string;
};

const EVENTS: Event[] = [
  { date: "12 Eki", who: "Elif Kaya", kind: "created", title: "Fikir oluşturuldu", detail: "Fikir aşamasında · v1" },
  { date: "18 Eki", who: "Burak Demir", kind: "move", title: "Aşama değişti", detail: "Fikir → Problem doğrulama" },
  {
    date: "24 Eki",
    who: "Burak Demir",
    kind: "cancel",
    title: "Vazgeçildi",
    detail: "Problem doğrulama → Vazgeçildi",
    quote: "Bireysel öğrenciler ekipmana para ödemek istemiyor.",
  },
  {
    date: "26 Eki",
    who: "Elif Kaya",
    kind: "revive",
    title: "Yeniden ele alındı",
    detail: "Vazgeçildi → Problem doğrulama",
  },
  {
    date: "26 Eki",
    who: "Burak Demir",
    kind: "pivot",
    title: "v2 · Pivot",
    detail: "Müşteri segmenti, Problem, Başlık",
    quote: "12 görüşmenin 9'unda öğrenciler ödeme niyeti göstermedi; kulüpler ise ekipmanı zaten ortak alıyor.",
  },
  { date: "4 Kas", who: "Elif Kaya", kind: "move", title: "Aşama değişti", detail: "Problem doğrulama → Çözüm doğrulama" },
];

const ICON = {
  created: LightbulbIcon,
  move: MoveRightIcon,
  cancel: BanIcon,
  revive: RotateCcwIcon,
  pivot: GitBranchIcon,
};

/** Bir fikrin karar izi: aşama geçişleri, vazgeçme gerekçesi, yeniden ele
 * alma ve pivot, üründeki versiyon geçmişi zaman çizelgesindeki gibi. */
export function DecisionTrail() {
  return (
    <ol className="rounded-2xl border bg-card p-4 shadow-(--soft-shadow) sm:p-6">
      {EVENTS.map((e, i) => {
        const Icon = ICON[e.kind];
        const last = i === EVENTS.length - 1;
        return (
          <li key={i} className="relative flex gap-3.5 pb-5 last:pb-0">
            {!last && <span aria-hidden className="absolute top-8 bottom-0 left-[0.95rem] w-px bg-border" />}
            <span
              className={cn(
                "relative flex size-8 shrink-0 items-center justify-center rounded-full border bg-background",
                e.kind === "cancel" && "border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400",
                e.kind === "pivot" && "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300",
                e.kind === "revive" && "border-primary/50 bg-primary/10 text-primary",
                (e.kind === "move" || e.kind === "created") && "text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <span className="font-semibold">{e.title}</span>
                {e.detail && <span className="text-muted-foreground">{e.detail}</span>}
              </p>
              {e.quote && (
                <p
                  className={cn(
                    "mt-1.5 border-l-2 pl-3 text-sm leading-relaxed text-foreground/85",
                    e.kind === "cancel" ? "border-rose-500/50" : "border-amber-500/60"
                  )}
                >
                  {e.quote}
                </p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                {e.who} · {e.date}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

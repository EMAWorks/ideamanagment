import { BanIcon, ChevronDownIcon, GitBranchIcon, LightbulbIcon, MessageSquareQuoteIcon, MoveRightIcon, RotateCcwIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Karar geçmişinin özeti: aynı ekipman örneğinin üç anı. */
const SUMMARY = [
  {
    icon: LightbulbIcon,
    tone: "text-muted-foreground",
    label: "İlk fikir",
    meta: "v1 · Elif Kaya · 12 Eki",
    text: "Öğrenciler arası ekipman kiralama. Müşteri: bireysel öğrenciler.",
  },
  {
    icon: MessageSquareQuoteIcon,
    tone: "border-rose-500/50 bg-rose-500/10 text-rose-600",
    label: "Görüşme bulgusu",
    meta: "Vazgeçme gerekçesi · Burak Demir · 24 Eki",
    text: "12 görüşmenin 9'unda öğrenciler ödeme niyeti göstermedi. Kulüpler ekipmanı zaten ortak alıyor.",
  },
  {
    icon: GitBranchIcon,
    tone: "border-amber-500/50 bg-amber-500/15 text-amber-700",
    label: "Pivot",
    meta: "v2 · Burak Demir · 26 Eki",
    text: "Müşteri: üniversite kulüpleri. Çözüm: kulüpler için envanter ve rezervasyon.",
  },
];

type Event = {
  date: string;
  who: string;
  kind: "created" | "move" | "cancel" | "revive" | "pivot";
  title: string;
  detail?: string;
  quote?: string;
};

/** Üründeki versiyon geçmişi zaman çizelgesinin aynısı. */
const EVENTS: Event[] = [
  { date: "12 Eki", who: "Elif Kaya", kind: "created", title: "Fikir oluşturuldu", detail: "Fikir aşamasında · v1" },
  { date: "18 Eki", who: "Burak Demir", kind: "move", title: "Aşama değişti", detail: "Fikir → Problem doğrulama" },
  {
    date: "24 Eki",
    who: "Burak Demir",
    kind: "cancel",
    title: "Vazgeçildi",
    detail: "Problem doğrulama → Vazgeçildi",
    quote: "12 görüşmenin 9'unda öğrenciler ödeme niyeti göstermedi.",
  },
  { date: "26 Eki", who: "Elif Kaya", kind: "revive", title: "Yeniden ele alındı", detail: "Vazgeçildi → Problem doğrulama" },
  {
    date: "26 Eki",
    who: "Burak Demir",
    kind: "pivot",
    title: "v2 · Pivot",
    detail: "Müşteri segmentleri, Çözüm, Problem",
    quote: "Kulüpler ekipmanı zaten ortak alıyor; takibi defterle yapıyorlar.",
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

function FullTrail() {
  return (
    <ol className="pt-2">
      {EVENTS.map((e, i) => {
        const Icon = ICON[e.kind];
        const last = i === EVENTS.length - 1;
        return (
          <li key={i} className="relative flex gap-3.5 pb-5 last:pb-0">
            {!last && <span aria-hidden className="absolute top-8 bottom-0 left-[0.95rem] w-px bg-border" />}
            <span
              className={cn(
                "relative flex size-8 shrink-0 items-center justify-center rounded-full border bg-background",
                e.kind === "cancel" && "border-rose-500/50 bg-rose-500/10 text-rose-600",
                e.kind === "pivot" && "border-amber-500/50 bg-amber-500/15 text-amber-700",
                e.kind === "revive" && "border-primary/50 bg-primary/10 text-primary",
                (e.kind === "move" || e.kind === "created") && "text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" aria-hidden />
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

/** Bir fikrin karar geçmişi: önce üç olaylık özet, istenirse üründeki gibi
 * ayrıntılı çizelge. `<details>` olduğu için JS olmadan da açılır. */
export function DecisionTrail() {
  return (
    <div className="rounded-lg border bg-card p-4 shadow-(--soft-shadow) sm:p-6">
      <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
        {SUMMARY.map((item) => (
          <li key={item.label} className="flex gap-3 md:flex-col md:gap-3">
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full border bg-background",
                item.tone
              )}
            >
              <item.icon className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{item.meta}</p>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-foreground/85">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <details className="group mt-5 border-t pt-4">
        <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-primary hover:underline [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Tüm geçmişi gör</span>
          <span className="hidden group-open:inline">Geçmişi gizle</span>
          <ChevronDownIcon className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <FullTrail />
      </details>
    </div>
  );
}

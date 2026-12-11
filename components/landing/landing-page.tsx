import { Libre_Bodoni, Public_Sans } from "next/font/google";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  BookXIcon,
  CheckIcon,
  FileDownIcon,
  FileUpIcon,
  GitCompareArrowsIcon,
  GraduationCapIcon,
  HistoryIcon,
  LayoutGridIcon,
  Link2Icon,
  MessagesSquareIcon,
  RocketIcon,
  ShieldCheckIcon,
  SproutIcon,
  UnplugIcon,
  UsersIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { COMPANY_NAME, SITE_NAME } from "@/lib/site";
import { GoogleSignInButton } from "./google-sign-in-button";
import { SiteHeader } from "./site-header";
import { PivotizMark } from "./pivotiz-mark";
import { Reveal } from "./reveal";
import { CanvasDemo } from "./canvas-demo";
import { VersionDemo } from "./version-demo";
import { DecisionTrail } from "./decision-trail";
import { FlowDemo } from "./flow-demo";
import styles from "./landing.module.css";

// design-system/pivotiz/pages/landing.md: başlık Libre Bodoni, metin
// Public Sans ("Magazine Style"). Türkçe karakterler için latin-ext şart.
const libreBodoni = Libre_Bodoni({
  variable: "--font-libre-bodoni",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});
const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin", "latin-ext"],
});

/** Kanvasın Değer önerisi bloğundan; iki parçası ayrı vurgulanır. */
const HEADLINE = ["Her pivotun bir nedeni var.", "Pivotiz onu kaybetmez."];

/** Ürünün kanvastaki dört taahhüdü; açılışın hemen altında. */
const PROMISES = [
  { icon: LayoutGridIcon, title: "9 bloklu Lean Canvas", text: "Her fikrin kendi kanvası" },
  { icon: HistoryIcon, title: "Her kayıt bir versiyon", text: "Eski hal hiç ezilmez" },
  { icon: GitCompareArrowsIcon, title: "Blok blok karşılaştırma", text: "Kelime düzeyinde fark" },
  { icon: ShieldCheckIcon, title: "Değiştirilemez karar izi", text: "Gerekçesiz vazgeçme yok" },
];

/** Kanvasın Problem ve Mevcut alternatifler blokları. */
const PROBLEMS = [
  {
    icon: MessagesSquareIcon,
    title: "Fikirler dağınık",
    text: "Mesaj grupları, not defterleri, belge klasörleri. Hangi fikrin nerede kaldığını kimse tam bilmiyor.",
  },
  {
    icon: BookXIcon,
    title: "Kanvas bir kez doldurulup unutuluyor",
    text: "Şablonlar versiyon tutmaz. Her müşteri görüşmesinden sonra eski hal ezilir, neyin değiştiği görünmez.",
  },
  {
    icon: UnplugIcon,
    title: "Vazgeçmenin nedeni kayboluyor",
    text: "Üç ay sonra aynı fikir yeniden masaya geldiğinde, neden bırakıldığını hatırlayan olmaz.",
  },
];

/** Kanvasın Müşteri segmentleri ve Erken benimseyenler blokları. */
const SEGMENTS = [
  {
    icon: RocketIcon,
    title: "Girişim ekipleri",
    text: "2–10 kişilik kurucu ekipler fikirlerini, kanvaslarını ve pivot kararlarını tek yerde tutar.",
  },
  {
    icon: SproutIcon,
    title: "Kuluçka ve hızlandırma programları",
    text: "Mentörler, ekiplerin hangi kararla nereye geldiğini toplantıdan önce zaman çizelgesinden okur.",
  },
  {
    icon: GraduationCapIcon,
    title: "Girişimcilik kulüpleri",
    text: "Dönem boyunca üretilen fikirler kaybolmaz; bir sonraki ekip kaldığı yerden devralır.",
  },
];

const TEMPLATE_STAGES = ["Fikir", "Problem doğrulama", "Çözüm doğrulama", "MVP", "Ürün-pazar uyumu"];

const EXTRAS = [
  { icon: Link2Icon, title: "Davet linki", text: "Ekip arkadaşlarınız tek bir linkle çalışma alanına katılır." },
  { icon: UsersIcon, title: "Roller", text: "Sahip, yönetici, üye ve izleyici; herkes yetkisi kadarını görür." },
  { icon: FileDownIcon, title: "Dışarı aktarma", text: "Panoyu PNG ya da PDF olarak sunumunuza ekleyin." },
  { icon: FileUpIcon, title: "İçe aktarma", text: "Elinizdeki fikirleri Markdown dosyasından tek seferde alın." },
];

function delay(ms: number) {
  return { "--d": `${ms}ms` } as React.CSSProperties;
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
      {children}
    </p>
  );
}

function SectionHeading({
  label,
  title,
  text,
  center,
}: {
  label: string;
  title: string;
  text?: string;
  center?: boolean;
}) {
  return (
    <Reveal className={cn("max-w-2xl", center && "mx-auto text-center")}>
      <Eyebrow>{label}</Eyebrow>
      <h2 className={cn("mt-3 text-[2rem] leading-[1.1] font-medium text-balance sm:text-[2.75rem]", styles.display)}>
        {title}
      </h2>
      {text && <p className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">{text}</p>}
    </Reveal>
  );
}

function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed">
          <CheckIcon className="mt-1 size-4 shrink-0 text-primary" strokeWidth={2.25} aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function LandingPage() {
  return (
    <div
      className={cn(
        "min-h-dvh bg-background text-foreground",
        libreBodoni.variable,
        publicSans.variable,
        styles.page
      )}
    >
      <SiteHeader />

      <main>
        {/* Açılış: değer önerisi, ardından ürünün kendisi */}
        <section className="relative -mt-16 overflow-hidden pt-16">
          <div className={cn("pointer-events-none absolute inset-0 opacity-50", styles.grid)} aria-hidden />
          <div className="relative mx-auto max-w-6xl px-4 pt-16 text-center sm:px-6 sm:pt-24">
            <div className={styles.rise} style={delay(0)}>
              <Eyebrow>
                Girişim ekipleri için Lean Canvas ve pivot takibi
              </Eyebrow>
            </div>
            <h1
              className={cn(
                "mx-auto mt-6 max-w-5xl text-[2.75rem] leading-[1.02] font-medium text-balance sm:text-[5.25rem]",
                styles.display
              )}
            >
              {HEADLINE.map((line, l) => (
                <span key={l} className={cn("block", l === 1 && "text-primary italic")}>
                  {line.split(" ").map((word, i) => (
                    <span key={i}>
                      <span className={styles.word}>
                        <span style={delay(80 + (l * 5 + i) * 55)}>{word}</span>
                      </span>{" "}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p
              className={cn(
                "mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl",
                styles.rise
              )}
              style={delay(450)}
            >
              Ekibinizle Lean Canvas&apos;ı birlikte doldurun. Her değişiklik bir versiyon olur; iki versiyonu
              blok blok karşılaştırın, pivotları ve vazgeçilen fikirleri gerekçeleriyle görün.
            </p>
            <div
              className={cn("mt-9 flex flex-wrap items-center justify-center gap-3", styles.rise)}
              style={delay(580)}
            >
              <GoogleSignInButton className="cursor-pointer rounded-md" />
              <a
                href="#problem"
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md border bg-card px-5 text-[0.9rem] font-medium transition-colors duration-200 hover:bg-card"
              >
                Nasıl çalıştığını görün
                <ArrowDownIcon className="size-4" />
              </a>
            </div>
            <p className={cn("mt-4 text-sm text-muted-foreground", styles.rise)} style={delay(640)}>
              Kurulum yok · Google hesabınızla tek tıkla giriş
            </p>

            <div className={cn("mt-14 text-left sm:mt-20", styles.rise)} style={delay(720)}>
              <div className={styles.tilt}>
                <CanvasDemo />
              </div>
            </div>
          </div>
        </section>

        {/* Taahhütler */}
        <section aria-label="Öne çıkanlar" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
          <ul className="grid grid-cols-2 gap-px overflow-hidden border-y bg-border lg:grid-cols-4">
            {PROMISES.map((item, i) => (
              <li key={item.title} className="bg-background">
                <Reveal delay={i * 60} className="h-full px-1 py-5 sm:px-5 sm:py-6">
                  <item.icon className="size-5 text-primary" strokeWidth={1.75} />
                  <p className={cn("mt-3 font-semibold", styles.display)}>{item.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{item.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Problem */}
          <section id="problem" className="scroll-mt-24 py-24 sm:py-32">
            <SectionHeading
              center
              label="Problem"
              title="Fikir değişir, kanvas eskir, karar unutulur"
              text="Erken aşamadaki ekipler haftada birkaç kez fikrini değiştirir. Sorun değişmek değil; neyin, neden değiştiğinin kaybolması."
            />
            <ul className="mt-14 grid gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-3">
              {PROBLEMS.map((item, i) => (
                <li key={item.title} className="bg-card">
                  <Reveal delay={i * 60} className="h-full p-6 sm:p-8">
                    <item.icon className="size-5 text-primary" strokeWidth={1.75} />
                    <h3 className={cn("mt-5 text-lg font-semibold", styles.display)}>{item.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{item.text}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>

          {/* Değer önerisi: versiyonlama ve karşılaştırma */}
          <section
            id="nasil-calisir"
            className="grid scroll-mt-24 items-center gap-12 py-16 sm:py-24 lg:grid-cols-[5fr_6fr] lg:gap-20"
          >
            <div>
              <SectionHeading label="Kanvas versiyonlama" title="Kanvas her değiştiğinde eskisi kaybolmaz" />
              <Reveal delay={80} className="mt-6 space-y-6 text-muted-foreground">
                <p className="text-lg leading-relaxed">
                  Kanvası her kaydettiğinizde yeni bir versiyon oluşur. Müşteri görüşmesi segmenti değiştirir,
                  değer önerisi keskinleşir; hepsi sırasıyla saklanır.
                </p>
                <Checklist
                  items={[
                    "İki versiyon seçilir, dokuz blok yan yana karşılaştırılır; eklenen ve silinen kelimeler işaretlenir.",
                    "Kaydederken “neden değiştirdiniz?” sorulur; not versiyonla birlikte kalır.",
                    "Yön değiştiren kararlar pivot olarak işaretlenir ve zaman çizelgesinde öne çıkar.",
                  ]}
                />
              </Reveal>
            </div>
            <Reveal delay={120}>
              <VersionDemo />
            </Reveal>
          </section>

          {/* Rekabet avantajı: karar izi */}
          <section
            id="karar-izi"
            className="grid scroll-mt-24 items-center gap-12 py-16 sm:py-24 lg:grid-cols-[6fr_5fr] lg:gap-20"
          >
            <Reveal delay={120} className="order-last lg:order-first">
              <DecisionTrail />
            </Reveal>
            <div>
              <SectionHeading label="Karar izi" title="Hangi kararın sizi bugüne getirdiği tek çizelgede" />
              <Reveal delay={80} className="mt-6 space-y-6 text-muted-foreground">
                <p className="text-lg leading-relaxed">
                  Versiyonlar içeriği, aşama geçişleri yolculuğu anlatır. {SITE_NAME} ikisini aynı zaman
                  çizelgesinde birleştirir.
                </p>
                <Checklist
                  items={[
                    "Bir fikirden vazgeçerken gerekçe zorunludur; hangi aşamada bırakıldığıyla birlikte saklanır.",
                    "Vazgeçilen fikir yeniden ele alındığında bu da kayda geçer; eski gerekçe silinmez.",
                    "Kayıtlar elle eklenemez ya da değiştirilemez; çizelge ne olduysa onu gösterir.",
                  ]}
                />
              </Reveal>
            </div>
          </section>

          {/* Çözüm: ekipçe tek pano */}
          <section id="ekip" className="scroll-mt-24 py-16 sm:py-24">
            <SectionHeading
              label="Ekipçe"
              title="Bütün fikirler tek panoda, doğrulama aşamalarıyla"
              text="Ekip yorum yapar, oy verir, @ ile birbirini çağırır; kim neyi düzenliyor anlık görünür. Doğrulanan fikir projeye dönüşür."
            />
            <Reveal className="mt-12 rounded-lg border bg-card p-5 sm:mt-14 sm:p-8" delay={80}>
              <FlowDemo />
            </Reveal>
          </section>

          {/* Müşteri segmentleri */}
          <section id="kimler-icin" className="scroll-mt-24 py-24 sm:py-32">
            <SectionHeading center label="Kimler için" title="Fikrini doğrulamaya çalışan herkes için" />
            <ul className="mt-14 grid gap-4 md:grid-cols-3">
              {SEGMENTS.map((item, i) => (
                <li key={item.title}>
                  <Reveal delay={i * 60} className="h-full border-t-2 border-foreground pt-5">
                    <item.icon className="size-5 text-primary" strokeWidth={1.75} />
                    <h3 className={cn("mt-5 text-lg font-semibold", styles.display)}>{item.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{item.text}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
            <Reveal delay={150} className="mt-12 rounded-lg border border-dashed bg-card p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className={cn("font-semibold", styles.display)}>Hazır şablon: Girişim Doğrulama</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Yeni çalışma alanı bu aşamalarla gelir; isterseniz değiştirirsiniz.
                  </p>
                </div>
                <ol className="flex flex-wrap items-center gap-1.5 text-sm" aria-label="Şablon aşamaları">
                  {TEMPLATE_STAGES.map((stage, i) => (
                    <li key={stage} className="flex items-center gap-1.5">
                      <span className="rounded-full border bg-card px-3 py-1">{stage}</span>
                      {i < TEMPLATE_STAGES.length - 1 && (
                        <ArrowRightIcon className="size-3.5 text-muted-foreground" aria-hidden />
                      )}
                    </li>
                  ))}
                  <li className="ml-1.5 rounded-full border border-rose-500/40 bg-rose-500/8 px-3 py-1 text-rose-700 dark:text-rose-300">
                    Vazgeçildi
                  </li>
                </ol>
              </div>
            </Reveal>
          </section>

          {/* Ayrıca */}
          <section className="border-t py-16 sm:py-20">
            <h2 className="sr-only">Diğer özellikler</h2>
            <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {EXTRAS.map((item, i) => (
                <li key={item.title}>
                  <Reveal delay={i * 60}>
                    <item.icon className="size-5 text-primary" strokeWidth={1.75} />
                    <h3 className={cn("mt-4 font-semibold", styles.display)}>{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>

          {/* Kapanış */}
          <section className="pb-24 sm:pb-32">
            <Reveal
              className={cn(
                "relative overflow-hidden rounded-lg bg-(--ink) px-6 py-16 text-center text-(--ink-foreground) sm:px-14 sm:py-20"
              )}
            >
              <div className="relative mx-auto max-w-xl">
                <h2 className={cn("text-[2rem] leading-[1.1] font-medium text-balance sm:text-[2.75rem]", styles.display)}>
                  İlk kanvasınızı bugün doldurun.
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-pretty opacity-80">
                  Girişim Doğrulama şablonuyla çalışma alanınızı açın, ekibinizi davet linkiyle çağırın. Bir
                  sonraki pivotunuz nedeniyle birlikte kayda geçsin.
                </p>
                <div className="mt-9 flex justify-center">
                  <GoogleSignInButton className="cursor-pointer rounded-md" />
                </div>
              </div>
            </Reveal>
          </section>
        </div>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <PivotizMark className="size-6 rounded-md" />
            <span>
              <span className="font-medium text-foreground">{SITE_NAME}</span> bir {COMPANY_NAME} ürünüdür.
            </span>
          </div>
          <span>
            © {new Date().getFullYear()} {COMPANY_NAME}
          </span>
        </div>
      </footer>
    </div>
  );
}

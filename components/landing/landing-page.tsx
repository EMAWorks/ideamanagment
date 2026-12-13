import { ArrowDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { COMPANY_NAME, SITE_NAME } from "@/lib/site";
import { GoogleSignInButton } from "./google-sign-in-button";
import { SiteHeader } from "./site-header";
import { PivotizMark } from "@/components/brand/pivotiz-mark";
import { Reveal } from "./reveal";
import { CanvasDemo } from "./canvas-demo";
import { DecisionTrail } from "./decision-trail";
import { BoardPreview } from "./board-preview";
import styles from "./landing.module.css";

function delay(ms: number) {
  return { "--d": `${ms}ms` } as React.CSSProperties;
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-medium text-primary">{children}</p>;
}

function SectionHeading({ label, title, text }: { label?: string; title: string; text?: string }) {
  return (
    <Reveal className="max-w-2xl">
      {label && <Eyebrow>{label}</Eyebrow>}
      <h2 className={cn("mt-2 text-[2rem] leading-[1.1] font-medium text-balance sm:text-[2.6rem]", styles.display)}>
        {title}
      </h2>
      {text && <p className="mt-3 text-lg leading-relaxed text-pretty text-muted-foreground">{text}</p>}
    </Reveal>
  );
}

function SignInNote() {
  return <p className="text-sm text-muted-foreground">Kurulum yok · Google hesabınızla giriş</p>;
}

export function LandingPage() {
  return (
    <div className={cn("min-h-dvh bg-background text-foreground", styles.page)}>
      <SiteHeader />

      <main>
        {/* Açılış: değer önerisi ve hemen ardından ürünün kendisi */}
        <section className="relative -mt-16 overflow-hidden pt-16">
          <div className={cn("pointer-events-none absolute inset-0 opacity-25", styles.grid)} aria-hidden />
          <div className="relative mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
            <div className="mx-auto max-w-3xl text-center">
              <div className={styles.rise} style={delay(0)}>
                <Eyebrow>Girişim ekipleri için Lean Canvas</Eyebrow>
              </div>
              <h1
                className={cn(
                  "mt-4 text-[2.6rem] leading-[1.05] font-medium text-balance sm:text-[4.25rem]",
                  styles.display,
                  styles.rise
                )}
                style={delay(60)}
              >
                Fikriniz nasıl <span className="text-primary italic">değişti?</span>
              </h1>
              <p
                className={cn("mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground", styles.rise)}
                style={delay(140)}
              >
                Lean Canvas&apos;ın iki sürümünü karşılaştırın. Hangi varsayımın değiştiğini ve ekibin bu kararı neden
                aldığını görün.
              </p>
              <div className={cn("mt-6", styles.rise)} style={delay(220)}>
                <a
                  href="#karsilastirma"
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-primary px-5 text-[0.9rem] font-medium text-primary-foreground transition-colors duration-200 hover:bg-primary/90"
                >
                  Örnek pivotu incele
                  <ArrowDownIcon className="size-4" aria-hidden />
                </a>
              </div>
            </div>

            <div
              id="karsilastirma"
              className={cn("mt-8 scroll-mt-20 text-left sm:mt-10", styles.rise)}
              style={delay(300)}
            >
              <CanvasDemo />
              <div className="mt-5 flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-4">
                <GoogleSignInButton className="cursor-pointer rounded-md" />
                <SignInNote />
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Karar geçmişi */}
          <section id="karar-gecmisi" className="scroll-mt-20 pt-20 sm:pt-24">
            <Reveal className="max-w-2xl">
              <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
                Üç hafta sonra biri &ldquo;Öğrenci kiralama fikrini neden bırakmıştık?&rdquo; diye sorarsa eski kanvası,
                görüşmelerden çıkan bulguyu ve alınan kararı aynı yerde görebilirsiniz.
              </p>
            </Reveal>
            <div className="mt-10">
              <SectionHeading label="Karar geçmişi" title="Bu kararı neden aldık?" />
            </div>
            <Reveal delay={80} className="mt-6">
              <DecisionTrail />
            </Reveal>
          </section>

          {/* Ekip kullanımı */}
          <section
            id="ekip"
            className="grid scroll-mt-20 items-center gap-8 pt-20 sm:pt-24 lg:grid-cols-[5fr_7fr] lg:gap-14"
          >
            <div>
              <SectionHeading
                label="Ekiple"
                title="Aynı kanvas, aynı karar kaydı"
                text="Fikri panoya ekleyin, kanvası güncelleyin, kararın gerekçesini kaydedin."
              />
              <Reveal delay={60}>
                <p className="mt-4 text-sm text-muted-foreground">
                  Roller: sahip, yönetici, üye, izleyici · Uygulama içi bildirimler · Davet linkiyle katılım
                </p>
              </Reveal>
            </div>
            <Reveal delay={100}>
              <BoardPreview />
            </Reveal>
          </section>

          {/* Hedef kitle: kuluçka ve hızlandırma programları */}
          <section id="mentorluk" className="scroll-mt-20 pt-20 sm:pt-24">
            <div className="border-t pt-10 sm:pt-12">
              <SectionHeading
                label="Kuluçka ve hızlandırma programları"
                title="Mentorluk görüşmesine kaldığınız yerden başlayın."
                text="Ekibin son kanvas değişikliğini ve kararın gerekçesini görüşmeden önce görün."
              />
              <Reveal delay={60}>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Mentoru çalışma alanına izleyici olarak davet edin; kanvası ve geçmişi görür, değiştiremez.
                  Girişim ekipleri ve girişimcilik kulüpleri de aynı şekilde kullanır.
                </p>
              </Reveal>
            </div>
          </section>

          {/* Kapanış */}
          <section className="py-20 sm:py-24">
            <Reveal className="rounded-lg bg-(--ink) px-6 py-12 text-center text-(--ink-foreground) sm:px-14 sm:py-14">
              <h2 className={cn("text-[1.9rem] leading-[1.1] font-medium text-balance sm:text-[2.4rem]", styles.display)}>
                Bir sonraki pivotunuz nedeniyle birlikte kayda geçsin.
              </h2>
              <div className="mt-7 flex flex-col items-center gap-3">
                <GoogleSignInButton className="cursor-pointer rounded-md" />
                <p className="text-sm opacity-70">Kurulum yok · Google hesabınızla giriş</p>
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

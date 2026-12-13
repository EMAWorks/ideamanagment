import Link from "next/link";
import { PivotizMark } from "@/components/brand/pivotiz-mark";
import { SITE_NAME } from "@/lib/site";

/** Giriş ekranı. Buraya genellikle davet linkiyle gelen ya da oturumu
 * düşen kullanıcı düşüyor; amaç tanıtmak değil, hızlıca giriş. Ürünü
 * anlatan sayfa kök adreste (bkz. components/landing/landing-page.tsx). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-heading text-lg font-medium">
          <PivotizMark className="rounded-md" />
          {SITE_NAME}
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}

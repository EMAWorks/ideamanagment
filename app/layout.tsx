import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Libre_Bodoni, Public_Sans, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { COMPANY_NAME, SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";
import "./globals.css";

// design-system/pivotiz: başlık Libre Bodoni, metin Public Sans.
// Türkçe karakterler (ğ, ş, ı, İ) için latin-ext şart.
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

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: COMPANY_NAME }],
  creator: COMPANY_NAME,
  publisher: COMPANY_NAME,
  openGraph: { type: "website", locale: "tr_TR", siteName: SITE_NAME },
  twitter: { card: "summary_large_image" },
  // Uygulamanın içi giriş istiyor; dizine yalnızca tanıtım sayfası girsin
  // (app/page.tsx bunu kendi metadata'sında açıyor).
  robots: { index: false, follow: false },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ec" },
    { media: "(prefers-color-scheme: dark)", color: "#f7f4ec" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // CSP nonce'ı proxy.ts'te üretilip istek başlığına yazılıyor; satır içi
  // script basan tek bileşenimiz (next-themes) buna ihtiyaç duyuyor.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="tr"
      // globals.css'teki scroll-behavior: smooth sayfa geçişlerinde kapansın.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${libreBodoni.variable} ${publicSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider nonce={nonce}>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

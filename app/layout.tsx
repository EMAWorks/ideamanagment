import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Libre_Bodoni, Public_Sans, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { parseTheme, THEME_BACKGROUND, THEME_COOKIE } from "@/lib/theme";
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

async function currentTheme() {
  return parseTheme((await cookies()).get(THEME_COOKIE)?.value);
}

export async function generateViewport(): Promise<Viewport> {
  const theme = await currentTheme();
  return { themeColor: THEME_BACKGROUND[theme], colorScheme: theme };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Tema çerezden okunup sınıf olarak basılıyor (bkz. lib/theme.ts).
  const theme = await currentTheme();

  return (
    <html
      lang="tr"
      // globals.css'teki scroll-behavior: smooth sayfa geçişlerinde kapansın.
      data-scroll-behavior="smooth"
      className={`${libreBodoni.variable} ${publicSans.variable} ${geistMono.variable} h-full antialiased${theme === "dark" ? " dark" : ""}`}
      // Tema değişince sınıf istemcide güncelleniyor (theme-provider.tsx).
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider initialTheme={theme}>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

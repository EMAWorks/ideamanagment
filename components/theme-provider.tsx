"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/** `nonce`, next-themes'in temayı ilk boyamadan önce uygulamak için
 * bastığı satır içi script'e geçiyor — CSP script-src nonce tabanlı
 * olduğu için bu olmadan script bloklanır ve sayfa tema flash'ı yaşar
 * (bkz. proxy.ts). */
export function ThemeProvider({
  children,
  nonce,
}: {
  children: React.ReactNode;
  nonce?: string;
}) {
  return (
    // Koyu tema geçici olarak kapalı: yeni palet (design-system/pivotiz)
    // önce açık temada oturuyor. .dark değişkenleri globals.css'te hazır;
    // açmak için forcedTheme'i kaldırıp ayarlardaki tema seçimini geri getirin.
    <NextThemesProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false} nonce={nonce}>
      {children}
    </NextThemesProvider>
  );
}

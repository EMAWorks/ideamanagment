/** Koyu tema geçici olarak kapalı: yeni palet (design-system/pivotiz) önce
 * açık temada oturuyor. Bu süre boyunca next-themes kullanılmıyor; çünkü
 * temayı ilk boyamadan önce uygulamak için bastığı satır içi script, React 19
 * istemci render'ında "Encountered a script tag" konsol hatası üretiyor ve
 * tek tema varken hiçbir işe yaramıyor.
 *
 * Koyu temayı açmak için: next-themes'in ThemeProvider'ını
 * (attribute="class", nonce={nonce}) buraya geri koyun, components/ui/sonner.tsx'te
 * useTheme'i geri getirin ve ayarlardaki tema seçimini açın. .dark değişkenleri
 * globals.css'te hazır. `nonce` CSP için (bkz. proxy.ts) o zaman gerekecek. */
export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
  nonce?: string;
}) {
  return <>{children}</>;
}

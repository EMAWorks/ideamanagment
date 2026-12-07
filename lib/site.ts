/** Sitenin adı, şirketi ve kök adresi: metadata, robots, sitemap ve
 * manifest aynı değerleri buradan okuyor. */
export const SITE_NAME = "Fikir Kuluçkası";
export const COMPANY_NAME = "Ema Software";
export const SITE_TAGLINE = "Girişim ekipleri için fikir ve Lean Canvas yönetimi";
export const SITE_DESCRIPTION =
  "Girişim fikirlerinizi tek panoda toplayın, her fikrin Lean Canvas'ını versiyonlayın ve pivot kararlarınızı gerekçeleriyle izleyin. Doğrulanan fikir projeye dönüşür.";

/** Canlıda NEXT_PUBLIC_APP_URL (ör. https://alanadiniz.com) olmalı; yoksa
 * paylaşım görseli ve canonical adresler localhost'u gösterir. */
export function getSiteUrl() {
  return new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
}

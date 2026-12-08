/** Sitenin adı, şirketi ve kök adresi: metadata, robots, sitemap ve
 * manifest aynı değerleri buradan okuyor. */
export const SITE_NAME = "Pivotiz";
export const COMPANY_NAME = "Ema Software";
export const SITE_TAGLINE = "Girişim ekipleri için Lean Canvas ve pivot takibi";
export const SITE_DESCRIPTION =
  "Lean Canvas'ı ekibinizle birlikte doldurun, her değişikliği versiyonlayın ve iki versiyonu blok blok karşılaştırın. Pivotlar ve vazgeçilen fikirler gerekçeleriyle kayıtlı kalır.";

/** Canlıda NEXT_PUBLIC_APP_URL (ör. https://alanadiniz.com) olmalı; yoksa
 * paylaşım görseli ve canonical adresler localhost'u gösterir. */
export function getSiteUrl() {
  return new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
}

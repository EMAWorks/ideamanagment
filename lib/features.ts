/** Özellik bayrakları.
 *
 * Bir özelliği kapatmak kodu silmek anlamına gelmiyor: bayrak `false` iken
 * arayüz gizleniyor, yazma yapan server action'lar isteği reddediyor.
 * Veritabanı ve mevcut kayıtlar SİLİNMEZ — bayrak açılınca aynen geri gelir.
 *
 * Sade ilk deneyim (docs/kararlar/sade-ilk-deneyim.md): yeni gelen kullanıcı
 * kanvas → kayıt (neden?) → aşama → vazgeç/pivot → geçmiş akışını karmaşasız
 * yaşasın diye bu akışa ait olmayan özellikler geçici olarak kapalı.
 */
export const FEATURES = {
  /** Fikir arşivleme ve Arşiv sekmesi. Canlıda arşivde neredeyse kayıt yok;
   * fikirden vazgeçmek "Vazgeçildi" aşamasıyla, gerekçesiyle yapılıyor.
   * Arşivdeki mevcut kayıtlar silinmez; geri yükleme action'ı açık kalır. */
  archive: false,
  /** Fikirlere dosya/ek yükleme. */
  attachments: false,
  /** Projeler: sayfalar, "Projeye dönüştür", kart çipi/şeridi, filtre, ayar sekmesi.
   * Projeden miras kalan kanvas içeriği gösterilmeye devam eder. */
  projects: false,
  /** Etiketler: seçici, kart üzerindeki etiketler, filtre, ayar sekmesi. */
  tags: false,
  /** Etki / efor alanları. Gizliyken mevcut değerler yeni versiyona aynen taşınır. */
  impactEffort: false,
  /** Fikirlere oy verme. */
  votes: false,
  /** Fikri bir üyeye atama (seçici, avatar, filtre, atama bildirimi). */
  assignment: false,
  /** Pano üzerindeki aktivite paneli. Karar izi versiyon geçmişinde. */
  activityPanel: false,
  /** Genel Bakış metrik sayfası. */
  overview: false,
  /** Panoyu PNG / PDF olarak dışa aktarma. İlk gün kimse sunum
   * hazırlamıyor; tanıtım sayfasındaki maddesi de kaldırıldı. */
  export: false,
  /** Not editöründe .md dosyası içe aktarma ("MD İçe Aktar"). Vaatte yok,
   * ilk ekranı kalabalıklaştırıyor (konsey kararı). Açılırsa dolu notu
   * değiştirmeden önce onay sorar. */
  markdownImport: false,
  /** Kolon şablonu kaydetme ve çalışma alanı açarken şablon seçimi.
   * Kapalıyken yeni alanlar "Girişim Doğrulama" aşamalarıyla açılır. */
  columnTemplates: false,
} as const;

export type FeatureKey = keyof typeof FEATURES;

export function isFeatureOn(key: FeatureKey): boolean {
  return FEATURES[key];
}

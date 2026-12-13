/** Uygulama turunun içeriği.
 *
 * Metinleri değiştirmek için yalnızca bu dosyayı düzenlemek yeterli.
 * Her adımın görseli `components/layout/product-tour-illustrations.tsx`
 * içinde, `illustration` anahtarıyla eşleşen sahnedir.
 *
 * Bir adım yalnızca bir özelliği anlatıyorsa `feature` alanına o özelliğin
 * bayrağını yaz (bkz. lib/features.ts): bayrak kapalıyken adım turdan düşer,
 * açılınca kendiliğinden geri gelir.
 *
 * Tura yeni bir özellik adımı eklediğinde PRODUCT_TOUR_VERSION'ı bir
 * artır: turu daha önce tamamlamış herkese güncel tur bir kez daha
 * sunulur. Yalnızca yazım düzeltmesi yapıyorsan artırma.
 */
import { FEATURES, type FeatureKey } from "@/lib/features";

export const PRODUCT_TOUR_VERSION = 1;

export type TourIllustration =
  | "welcome"
  | "workspaces"
  | "board"
  | "new-idea"
  | "collaborate"
  | "projects"
  | "live"
  | "find-share"
  | "archive"
  | "done";

export type TourStep = {
  id: string;
  title: string;
  body: string;
  illustration: TourIllustration;
  /** Adım yalnızca bu özellik açıkken gösterilir. */
  feature?: FeatureKey;
};

/** Turun ana hattı, ürünün vaadiyle aynı sırada:
 * kanvas → kayıt nedeni / pivot → aşama → vazgeç → geçmiş. */
const ALL_TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Pivotiz'e hoş geldin",
    body: "Girişim fikrini kanvasla yazıp her kararın nedenini kaydederek doğruladığın yer. Akışı birkaç adımda gösterelim.",
    illustration: "welcome",
  },
  {
    id: "workspaces",
    title: "Çalışma alanı",
    body: "Her girişim kendi çalışma alanında yürür. Yeni bir alan aç ya da davet linkiyle katıl. Yöneticiler alanı düzenler, üyeler fikir ekler, izleyiciler yalnızca görüntüler.",
    illustration: "workspaces",
  },
  {
    id: "new-idea",
    title: "Kanvası yaz",
    body: "Kolonun altındaki “Fikir Ekle” ile başla. Başlık yeterli; Lean Canvas bloklarını (problem, müşteri, çözüm…) bildikçe doldur.",
    illustration: "new-idea",
  },
  {
    id: "reason",
    title: "Kaydet, nedenini yaz",
    body: "Fikri her düzenlediğinde yeni bir versiyon oluşur. “Bu değişikliğin nedeni” alanına kararını not et; yön değiştirdiysen “Bu bir pivot” kutusunu işaretle.",
    illustration: "collaborate",
  },
  {
    id: "board",
    title: "Aşamada ilerlet",
    body: "Pano kolonları doğrulama aşamalarıdır. Kartı sürükleyip başka bir kolona bıraktığında fikrin aşaması değişir.",
    illustration: "board",
  },
  {
    id: "cancel",
    title: "Vazgeçmek de bir karar",
    body: "Fikir tutmadıysa kartı İptal kolonuna taşı; Pivotiz gerekçesini sorar. Gerekçe kartta ve geçmişte kalır, fikri sonra yeniden ele alabilirsin.",
    illustration: "board",
  },
  {
    id: "history",
    title: "Geçmişte karşılaştır",
    body: "Fikrin detayındaki “Geçmiş” ile versiyonları blok blok karşılaştır. Karar notları, pivotlar ve vazgeçmeler tek bir zaman çizelgesinde.",
    illustration: "collaborate",
  },
  {
    id: "projects",
    title: "Projeler",
    body: "Olgunlaşan bir fikri “Projeye Dönüştür” ile projeye çevir. Sonraki fikirleri o projeye bağlayarak projenin özelliklerini birlikte geliştirin.",
    illustration: "projects",
    feature: "projects",
  },
  {
    id: "live",
    title: "Ekiple birlikte",
    body: "Fikrin detayında yorum yap, @ ile ekip arkadaşını çağır. Biri bir kartı düzenliyorsa adını kartın üzerinde görürsün; bildirimler zilde toplanır.",
    illustration: "live",
  },
  {
    id: "find-share",
    title: "Bul ve paylaş",
    body: FEATURES.export
      ? "Aramayla panoyu daralt; panoyu PNG ya da PDF olarak dışa aktar."
      : "Aramayla panoyu daralt: başlıkta ya da içerikte geçen her kelime bulunur.",
    illustration: "find-share",
  },
  {
    id: "archive",
    title: "Arşiv ve geri alma",
    body: "Sildikten hemen sonra çıkan “Geri Al” ile işlemi geri çevirebilirsin. Biten işleri silmek yerine arşivle; Arşiv'den istediğin zaman geri getir.",
    illustration: "archive",
  },
  {
    id: "done",
    title: "Hazırsın",
    body: "Hepsi bu kadar. Turu istediğin zaman sağ üstteki ? simgesinden yeniden açabilirsin.",
    illustration: "done",
  },
];

/** Gösterilecek adımlar: kapalı özellikleri anlatanlar süzülmüş hâli. */
export const TOUR_STEPS: TourStep[] = ALL_TOUR_STEPS.filter((step) => !step.feature || FEATURES[step.feature]);

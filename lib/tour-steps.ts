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
 * Görünen tur en fazla üç adım: yalnızca `core: true` işaretli adımlar
 * gösterilir (sade ilk deneyim, docs/kararlar/sade-ilk-deneyim.md). Diğer
 * adımlar silinmedi; işaret verilince geri gelirler.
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
  | "compare"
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
  /** Görünen turun parçası. İşaretsiz adımlar ALL_TOUR_STEPS'te bekler. */
  core?: boolean;
};

/** Turun ana hattı, ürünün vaadiyle aynı sırada:
 * kanvas → kayıt nedeni / pivot → aşama → vazgeç → geçmiş. */
export const ALL_TOUR_STEPS: TourStep[] = [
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
    title: "Fikrini Lean Canvas'la yaz",
    body: "“Fikir ekle” ile başla. Başlık yeterli; problem, müşteri, değer önerisi ve çözüm bloklarından bildiğin kadarını doldur, gerisini öğrendikçe eklersin.",
    illustration: "new-idea",
    core: true,
  },
  {
    id: "reason",
    title: "Her kayıt bir versiyon",
    body: "Kaydederken nedenini yaz; yön değiştirdiysen “Bu bir pivot” kutusunu işaretle. Kartı sürükleyerek aşamada ilerlet; vazgeçtiğinde İptal'e taşı ve gerekçeni yaz.",
    illustration: "board",
    core: true,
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
    body: "Fikrin detayındaki “Geçmiş”te iki versiyonu seç, blok blok karşılaştır. Karar notları, pivotlar ve vazgeçmeler tek bir zaman çizelgesinde.",
    illustration: "compare",
    core: true,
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
    feature: "archive",
  },
  {
    id: "done",
    title: "Hazırsın",
    body: "Hepsi bu kadar. Turu istediğin zaman sağ üstteki ? simgesinden yeniden açabilirsin.",
    illustration: "done",
  },
];

/** Gösterilecek adımlar: yalnız çekirdek (`core`) adımlar, kapalı
 * özellikleri anlatanlar süzülmüş hâlde. En fazla üç adım. */
export const TOUR_STEPS: TourStep[] = ALL_TOUR_STEPS.filter(
  (step) => step.core === true && (!step.feature || FEATURES[step.feature])
);

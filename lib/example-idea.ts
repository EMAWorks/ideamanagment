import type { IdeaVersionData } from "@/app/actions/ideaActions";

/** Boş panoda "Örnek fikirle başla": tanıtım sayfasındaki ekipman
 * hikâyesi (components/landing/canvas-demo.tsx). v1 olarak oluşturulup
 * gerekçeli bir pivotla v2'ye taşınır; böylece yeni kullanıcı versiyon
 * karşılaştırmasını ve karar notunu ilk dakikada görür. */
const TITLE = "Örnek: Kulüpler için ortak ekipman takibi";

export const EXAMPLE_IDEA_V1: IdeaVersionData = {
  title: TITLE,
  content: "Bu bir örnek fikir. Geçmiş'e bakıp v1 ile v2'yi karşılaştırabilir, işin bitince silebilirsin.",
  problemStatement: "Öğrenciler kamp ve kamera ekipmanını birkaç kez kullanmak için satın alıyor.",
  targetAudience: "Bireysel üniversite öğrencileri",
  canvas: {
    solution: "Öğrenciler arası kiralama ilanları ve ödeme.",
    key_metrics: "Aylık kiralama sayısı",
    value_proposition: "Komşundan kirala, ucuza kullan.",
    unfair_advantage: "Kampüs topluluklarıyla doğrudan ilişki",
    channels: "Instagram, kampüs panoları",
    cost_structure: "Geliştirme, kampüs başına kurulum desteği",
    revenue_streams: "Kiralama başına %10 komisyon",
  },
};

export const EXAMPLE_IDEA_V2: IdeaVersionData = {
  ...EXAMPLE_IDEA_V1,
  problemStatement: "Kulüplerin ekipmanı dönem boyunca depoda bekliyor, kimde olduğu defterle takip ediliyor.",
  targetAudience: "Üniversite kulüpleri",
  canvas: {
    ...EXAMPLE_IDEA_V1.canvas,
    solution: "Ortak envanter, rezervasyon takvimi, teslim kontrol listesi.",
    key_metrics: "Aylık rezervasyon, paylaşılan ekipman oranı",
    value_proposition: "Ekipmanınız kimde, ne zaman dönecek: tek ekranda.",
    channels: "Kulüp başkanları toplantısı, SKS birimi",
    revenue_streams: "Üniversiteye yıllık lisans",
  },
};

export const EXAMPLE_PIVOT_NOTE =
  "12 görüşmenin 9'unda asıl sorunun bireysel kiralama değil, kulüplerin ortak ekipmanı olduğu çıktı.";

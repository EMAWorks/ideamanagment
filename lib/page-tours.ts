/** Sayfa turları: "?" menüsündeki "Bu sayfayı tanıt" ile açılan, ekrandaki
 * gerçek butonları sırayla aydınlatıp anlatan turlar.
 *
 * Metinleri değiştirmek için yalnızca bu dosyayı düzenlemek yeterli.
 *
 * Her adımın `targets` listesi, aydınlatılacak elemanın `data-tour`
 * değeridir. Tur, listede EKRANDA GÖRÜNEN ilk elemanı seçer; hiçbiri
 * görünmüyorsa adım kendiliğinden atlanır. Böylece:
 *   - rolü gereği butonu görmeyen kullanıcıya o adım gösterilmez
 *     (ör. izleyici "Fikir Ekle"yi görmez),
 *   - masaüstünde ve mobilde farklı eleman aydınlatılabilir,
 *   - boş ekranda farklı bir anlatım yapılabilir.
 * Bir hedef kendi `title`/`body`'sini verirse adımın varsayılan metni
 * yerine o kullanılır.
 *
 * Bir adım ya da hedef kapalı bir özelliğe aitse `feature` alanına o
 * özelliğin bayrağını yaz (bkz. lib/features.ts): bayrak kapalıyken turdan
 * düşer.
 *
 * Yeni bir eleman eklerken bileşene `data-tour="..."` vermeyi unutma;
 * CSS sınıflarına bağlanmıyoruz ki tasarım değişince tur sessizce bozulmasın.
 */

import { FEATURES, type FeatureKey } from "@/lib/features";

export type PageTourId = "workspaces" | "board";

export type PageTourTarget = {
  id: string;
  title?: string;
  body?: string;
  /** Hedef yalnızca bu özellik açıkken kullanılır. */
  feature?: FeatureKey;
};

export type PageTourStep = {
  targets: PageTourTarget[];
  title: string;
  body: string;
  /** Adım yalnızca bu özellik açıkken gösterilir. */
  feature?: FeatureKey;
};

/** Bayrağı kapalı özelliğe ait adım ya da hedef turdan düşer. */
export function isPageTourItemEnabled(item: { feature?: FeatureKey }): boolean {
  return !item.feature || FEATURES[item.feature];
}

export const PAGE_TOURS: Record<PageTourId, { label: string; steps: PageTourStep[] }> = {
  workspaces: {
    label: "Çalışma alanları",
    steps: [
      {
        targets: [{ id: "ws-create" }],
        title: "Yeni çalışma alanı",
        body: FEATURES.columnTemplates
          ? "Yeni bir çalışma alanını buradan açarsın. Şablon seçersen kolonlar hazır gelir."
          : "Yeni bir çalışma alanını buradan açarsın. Kolonlar Girişim Doğrulama aşamalarıyla hazır gelir.",
      },
      {
        targets: [{ id: "ws-pending" }],
        title: "Bekleyen davetler",
        body: "Davet edildiğin çalışma alanları onayını bekler. “Kabul Et” ile katılır, istemiyorsan reddedersin.",
      },
      {
        targets: [
          { id: "ws-list" },
          {
            id: "ws-empty",
            body: "Henüz bir çalışma alanın yok. Yeni bir tane açtığında ya da bir davete katıldığında burada görünecek.",
          },
        ],
        title: "Çalışma alanların",
        body: "Üyesi olduğun alanlar burada. Bir karta tıklayınca o alanın panosuna geçersin.",
      },
      {
        targets: [{ id: "notifications" }],
        title: "Bildirimler",
        body: FEATURES.assignment
          ? "Sana atanan fikirler, yorumlar ve seni etiketleyen mesajlar burada toplanır."
          : "Fikirlerine gelen yorumlar ve seni @ ile çağıran mesajlar burada toplanır.",
      },
      {
        targets: [{ id: "account-menu" }],
        title: "Hesabın",
        body: "Ayarlar'dan hangi bildirimleri e-postayla alacağını seçebilirsin. Çıkış da buradan yapılır.",
      },
      {
        targets: [{ id: "help-button" }],
        title: "Yardım hep burada",
        body: "Bu sayfanın turunu ya da uygulamanın genel turunu buradan istediğin zaman yeniden açabilirsin.",
      },
    ],
  },
  board: {
    label: "Pano",
    steps: [
      {
        targets: [{ id: "board-filters" }],
        title: "Arama",
        body: "Fikirleri başlığa göre arayarak panoyu daralt.",
      },
      {
        targets: [{ id: "board-column" }],
        title: "Kolonlar",
        body: "Her kolon bir doğrulama aşaması. Başlıktaki renkli nokta aşamanın türünü (taslak, inceleme, onay, iptal, tamam) gösterir.",
      },
      {
        targets: [
          { id: "board-idea-card" },
          {
            id: "board-idea-card-readonly",
            body: "Karta tıklayınca detayı açılır; kanvası, yorumları ve fikrin geçmişini orada görürsün.",
          },
        ],
        title: "Fikir kartları",
        body: "Karta tıklayınca detayı açılır; kanvas, yorumlar ve versiyon geçmişi orada. Kartı sürükleyip başka bir kolona bırakarak aşamasını değiştirirsin.",
      },
      {
        targets: [{ id: "board-add-idea" }],
        title: "Fikir ekle",
        body: "Bu kolona yeni bir fikir ekler. Başlık yeterli; kanvası sonra bildikçe doldurursun.",
      },
      {
        targets: [{ id: "board-add-column" }],
        title: "Yeni kolon",
        body: "Akışına yeni bir aşama ekler. Kolonları Ayarlar'dan yeniden sıralayabilirsin.",
      },
      {
        targets: [{ id: "board-new-idea" }],
        title: "Yeni fikir",
        body: "Fikir her zaman ilk aşamaya eklenir. Başlık yeterli; kanvası bildikçe doldurursun.",
      },
      {
        targets: [{ id: "board-tabs" }, { id: "board-switcher", body: "Alan adına tıklayınca diğer alanlara ve bu alanın bölümlerine geçersin." }],
        title: "Bölümler",
        body: FEATURES.archive
          ? "Pano, arşiv ve alan ayarları arasında buradan geçersin. Alan adına tıklayınca diğer çalışma alanların listelenir."
          : "Pano ve alan ayarları arasında buradan geçersin. Alan adına tıklayınca diğer çalışma alanların listelenir.",
      },
      {
        targets: [{ id: "board-activity" }],
        title: "Aktivite akışı",
        body: "Alanda kim ne yaptı, buradan takip edersin. Kişiye ve işlem türüne göre filtreleyebilirsin.",
        feature: "activityPanel",
      },
    ],
  },
};

/** Sayfa yolundan o sayfanın turunu bulur. Pano turu yalnızca panonun
 * kendisinde (`/workspace/<id>`) geçerli; alt sayfalarda (overview,
 * projects, archive, settings) henüz tur yok. */
export function pageTourIdForPath(pathname: string): PageTourId | null {
  if (pathname === "/workspaces") return "workspaces";
  if (/^\/workspace\/[^/]+\/?$/.test(pathname)) return "board";
  return null;
}

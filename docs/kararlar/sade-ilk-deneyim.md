# Karar: Sade ilk deneyim (Aralık 2026)

**Bağlam.** Pivotiz'i paylaşılan bir linkten ya da tanıtım sayfasından ilk kez
açan biri, giriş yaptıktan sonra ekranda karmaşa yaşamadan ürünün vaadini
yaşayabilmeli: *kanvas yaz → kaydet ve nedenini not et → aşamada ilerlet →
vazgeç ya da pivot et → geçmişte karşılaştır.*

**Konsey.** Dört bakış açısı ayrı ayrı inceledi: ilk kez gelen kullanıcı, ürün
sahibi, arayüz tasarımcısı, mühendislik lideri. Kararlar aşağıda; ayrıştıkları
yerde gerekçe yazılı.

## Geçici olarak kapatılanlar (`lib/features.ts`)
| Özellik | Gerekçe |
|---|---|
| Projeler | Doğrulama sonrasının işi; ilk gün ikinci bir kavram. |
| Etiketler | Güzel ama şimdi değil; filtre satırını kalabalıklaştırıyor. |
| Etki / Efor | Vaatte yok, formu uzatıyor. Değerler korunur, yeni versiyona taşınır. |
| Oylar | Tek kişilik alanda "0/1 oy" anlamsız; önceliklendirme aracı, karar izi değil. |
| Atama | Görev takibine kayıyor; vaatle ilgisiz. |
| Aktivite paneli | Karar izi zaten versiyon geçmişinde; ikinci zaman çizelgesi kafa karıştırıyor. |
| Genel Bakış | Metriklerinin çoğu kapanan özelliklere dayanıyor; boş alanda %0 kartları. |
| Kolon şablonları | Varsayılan "Boş board" kolonsuz pano açıyordu. Yeni alan artık doğrudan Girişim Doğrulama aşamalarıyla açılır. |
| Ekler | Zaten kapalıydı. |
| Arşiv | Canlıda neredeyse kayıt yok; fikirden vazgeçmek "Vazgeçildi" aşamasıyla, gerekçesiyle yapılıyor. Üçüncü bir "kaldırma" yolu kafa karıştırıyordu. Arşivdeki kayıtlar silinmedi, geri yükleme açık. Pano kalabalıklaşırsa önce Vazgeçildi kolonunda eski kartları katlamak düşünülecek. |
| MD içe aktarma | Vaatte yok, dolu notun üstüne uyarısız yazıyordu. Dördüncü turda kapatıldı (`markdownImport`); açılırsa onay sorar. |
| Dışa aktarma | İlk gün kimse sunum hazırlamıyor. İkinci turda kapatıldı; tanıtım sayfasındaki maddesi de kaldırıldı. |

## Açık kalanlar
Lean Canvas, versiyon geçmişi ve kelime farkı, vazgeçme gerekçesi ve aşama
olayları, pano ve sürükle-bırak, yorumlar ve @, bildirim zili, davet ve üyeler,
kolon ayarları ve **arşiv**.

- *Arşiv:* mühendislik "arşiv kapanırsa arşivlenen fikre dönüş yolu kalmaz"
  dedi → açık, ama ikincil menüde.
- *Dışa aktarma:* ilk turda tanıtım sayfası vaat ettiği için açık bırakıldı;
  ikinci turda kapatıldı ve vaat sayfadan çıkarıldı.

## Yerleşim
- **Sol bar kaldırıldı.** İçindeki iki ikonun biri her zaman devre dışıydı, logo
  başlıkta zaten vardı; tıklanamayan ikonlar "bir şey bozuk" hissi veriyordu.
- **Pano başlığı:** geri ok + alan adı + tek "⋯" menüsü (Arşiv, Dışa aktar,
  Ayarlar). Altı eşit ağırlıklı buton kalktı. Fikir eklemenin birincil yolu
  boş panodaki "İlk fikrini yaz" bloğu ve kolon altındaki "Fikir ekle".
- **Filtre satırı:** yalnızca arama.
- **Fikir detayı:** "Düzenle" ve "Geçmiş" görünür; Link kopyala, Arşivle, Sil "⋯"
  menüsünde. Sil artık kırmızı dolu buton değil.
- **Boş pano:** her kolonda tekrar eden "fikir yok" yerine tek, net bir ilk adım.
  Pano dolmaya başlayınca boş kolonlar metinsiz kesik çizgi; "eşleşen yok"
  yazısı yalnız arama yapılırken.
- **Fikir formu:** başlık + dört temel kanvas bloğu (Problem, Müşteri, Değer
  önerisi, Çözüm); kalan bloklar "Kanvasın tamamını göster" ile açılır, notlar
  katlanır. Değişiklik nedeni ve pivot işareti olduğu gibi duruyor.
- **Yeni çalışma alanı:** yalnız ad; açıklama isteğe bağlı ve katlanır.
- **Dil:** arayüzdeki "Workspace" ifadeleri "çalışma alanı" oldu.
- **Tur:** ilk girişte kendiliğinden açılmıyor; "?" menüsünde duruyor.
  Kapalı özellikleri anlatan adımlar bayrakla süzülüyor.

## Geri açma
`lib/features.ts` içinde ilgili satırı `true` yapmak yeterli. Veri, tablo ve
migration'lara dokunulmadı.

## İkinci tur (konseyin kalan önerileri)
- **Değeri keşfettirmek:** kayıttan sonra "Yeni versiyon oluştu" bildirimi ve
  "Geçmişe bak" eylemi; aşama değişince "Detayı aç". Bildirim eylemine
  tıklamak açık pencereyi kapatmaz (components/ui/dialog.tsx).
- **Örnekle başla:** boş panoda ikincil yol. Tanıtım sayfasındaki ekipman
  hikâyesi v1 olarak oluşturulur, gerekçeli bir pivotla v2'ye taşınır
  (lib/example-idea.ts); kullanıcı karşılaştırmayı ilk dakikada görür.
- **Yorumlar** fikir detayında sağda; yorum yoksa kapalı gelir, kanvas tam
  genişlikte açılır. Aç/kapa başlıktaki "Yorumlar" düğmesinde.
- **Kolon altındaki "Fikir ekle"** ilk kolonda hep, diğerlerinde üzerine
  gelince görünür.
- **Tutarlılık:** formdaki "N blok daha" sayımı alt alanları saymıyor (kanvas 9
  blok); üst başlıktaki bulanıklık kaldırıldı.
- **Koruma testi:** tests/features.test.ts — kapalı sayfalar yönlendiriyor,
  yazma action'ları korunuyor, fikir kaydetme ve geri alma yolları hiçbir
  bayrağa takılmıyor, turlar kapalı özelliği anlatmıyor.

## Üçüncü tur (ertelenen yedi karar)
1. **Tek başlık:** pano başlığı uygulama başlığıyla birleşti. Logonun yanında
   alan değiştirici (diğer alanlar, "Tüm çalışma alanları"), yanında sekmeler:
   Pano, Arşiv, yetkiye göre Ayarlar; bayrak açılınca Genel Bakış ve Projeler
   kendiliğinden eklenir. Mobilde sekmeler değiştiricinin içinde. Eski "⋯"
   pano menüsü kaldırıldı (components/layout/workspace-header-nav.tsx).
2. **"+ Yeni fikir"** başlıkta, yalnız panoda ve yazma yetkisi olana; fikri
   ilk aşamaya ekler.
3. **Bilgiler listesi:** fikir detayında aşama, versiyon, oluşturan, son
   düzenleme ve bayrak açıkken atanan/proje/etiket/etki-efor tek listede;
   geniş ekranda solda sütun, dar ekranda kanvasın üstünde.
4. **"Fikrini ekibinle tartış":** tek üyeli alanda ilk fikirden sonra panoda
   davet linkini kopyalatan öneri; "Sonra" ile kapanır (tarayıcıda hatırlanır).
5. **Ürün turu 3 adım:** kanvasla yaz, her kayıt bir versiyon, geçmişte
   karşılaştır. Diğer adımlar silinmedi, `core` işaretiyle dışarıda.
6. **"Davet linkim var":** çalışma alanları sayfasında; link ya da kod
   yapıştırılır (lib/invite-code.ts).
7. **Bildirimler yalnız yorum ve @:** atama, aşama değişikliği ve "alana
   katıldı" bildirimleri geçici olarak üretilmiyor ("alana katıldı" dördüncü
   turda yalnız sahip/yöneticiye geri açıldı); kayıt defterinde `active`
   alanıyla tek yerden açılır. Kayıtlı tercihler silinmedi.

## Dördüncü tur (konsey: ertelenen kararlar ve kapalı özellikler)
- **"Alana katıldı" bildirimi açık, dar:** yalnız sahip ve yöneticilere gider;
  daveti gönderenin döngüsünü kapatır. E-posta varsayılanı kapalı.
- **Fikir detayı:** Bilgiler sütunu yalnız 2xl'de (≥1536px) solda; altında
  kanvasın üstünde satır. Pencere lg'de 5xl, 2xl'de 76rem.
- **MD içe aktarma** bayrakla kapalı.
- **Tutarlılık:** Arşiv ve Ayarlar'da geri oku ve tekrar eden alan adı
  kaldırıldı (alan adı ve sekmeler üst başlıkta). Ürün turunun "Geçmişte
  karşılaştır" adımı kendi görselini aldı (v1 → v2, pivot, gerekçe).
- **Paylaşım görseli** (app/opengraph-image.png) yeni ad ve kâğıt-mürekkep
  paletiyle yenilendi.

| Kapalı olan | Karar | Koşul / nasıl açılır |
|---|---|---|
| projects | Sonra | Fikirler son aşamaya ulaşmaya başlayınca; "Projeye dönüştür" yalnız son kolondaki fikrin menüsünde. |
| tags | Kapalı | Arama yetiyor; alan 25+ fikre çıkarsa ayarlardan isteğe bağlı. |
| impactEffort | Kapalı | Vaatte yok, formu uzatıyor. |
| votes | Kapalı | Önceliklendirme, karar izi değil; istenirse 3+ üyeli alanlarda ayar. |
| assignment (+ idea_assigned) | Sonra | 2+ üyeli alanlarda talep gelince; seçici yalnız Bilgiler listesinde, bildirimiyle birlikte. |
| activityPanel | Kapalı | Versiyon geçmişiyle çakışan ikinci zaman çizelgesi. |
| overview | Sonra | Metrikler kapalı özelliklerden bağımsızlaşınca (pivot sayısı, vazgeçme gerekçeleri); 5+ fikirli alanlarda. |
| export | Sonra | Jüri/mentör sunumu için tek fikrin kanvas PDF'i, fikir menüsünde. |
| columnTemplates, attachments | Kapalı | Varsayılan aşamalar yetiyor; ekler vaatte yok. |
| idea_moved bildirimi | Kapalı | Karar izinde ve "Detayı aç" mesajında zaten görünüyor. |
| Koyu tema | Sonra | Ham renkler temizlenince; bkz. components/theme-provider.tsx. |

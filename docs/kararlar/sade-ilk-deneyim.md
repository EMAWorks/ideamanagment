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

## Açık kalanlar
Lean Canvas, versiyon geçmişi ve kelime farkı, vazgeçme gerekçesi ve aşama
olayları, pano ve sürükle-bırak, yorumlar ve @, bildirim zili, davet ve üyeler,
kolon ayarları, **arşiv** ve **dışa aktarma**.

- *Arşiv:* mühendislik "arşiv kapanırsa arşivlenen fikre dönüş yolu kalmaz"
  dedi → açık, ama ikincil menüde.
- *Dışa aktarma:* tanıtım sayfası vaat ediyor → açık, ikincil menüde; oy, etiket
  ve proje seçenekleri bayraklara bağlı.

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

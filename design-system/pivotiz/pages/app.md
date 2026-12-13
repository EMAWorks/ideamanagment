# Pivotiz — uygulama içi (override)

`MASTER.md`'deki indigo / Space Grotesk önerisi geçersiz. Tanıtım sayfasıyla
aynı kâğıt-mürekkep sistemi uygulamanın tamamında geçerli (`pages/landing.md`).

## Tema
- Açık (varsayılan) ve koyu tema. Seçim Ayarlar › Görünüm'de, `pivotiz-theme`
  çerezinde tutuluyor; kök layout çerezi okuyup `<html>`'e `dark` sınıfını
  basıyor (`lib/theme.ts`). Satır içi script yok, sistem tercihine bakılmıyor.
- `.dark` değişkenleri `app/globals.css`'te (sıcak koyu, birincil `#FB923C`).
  Ham Tailwind rengi kullanan yerde `dark:` karşılığı da yazılır.
- Tanıtım sayfası `.light` kapsamında: koyu temada da krem kalır.
- Tokenlar `app/globals.css` `:root` içinde. Bileşenlerde ham hex yok;
  istisnalar: kullanıcı verisi renkleri (etiket, proje), e-posta HTML'i ve
  dışa aktarma kanvası (aynı paletin hex karşılıkları).

## Tipografi
- `--font-heading`: Libre Bodoni 500/600 — sayfa h1, diyalog/sheet başlıkları,
  büyük kart başlıkları, logotip.
- `--font-sans`: Public Sans — metin, yoğun alanlar. `size="sm"` kart
  başlıkları (pano kartları) okunurluk için sans kalır.
- Fontlar `app/layout.tsx`'te latin-ext ile yüklenir.

## Yüzeyler
- Kâğıt zemin `#F7F4EC`, kart `#FFFDF8`, kıl çizgi kenar `#E2DCCF`.
- `--radius: 0.5rem`. Gölge yok ya da `shadow-sm`; hover'da kalkma yok.
- Kaçınılanlar: degrade zeminler, üst kenarda parlayan çizgiler, radyal
  parlamalar, `backdrop-blur` kartlar, `rounded-2xl`, renkli gölgeler.

## Marka
- `components/brand/pivotiz-mark.tsx` — başlık, yan menü, giriş ekranı,
  tur karşılama sahnesi, tanıtım sayfası. Favicon ve uygulama ikonları aynı
  işaret.

## Durum renkleri (açık zeminde okunur)
- Onaylandı → birincil, Tamamlandı → `green-600/700`, İncelemede →
  `amber-500/700`, İptal → destructive, Taslak → muted-foreground.

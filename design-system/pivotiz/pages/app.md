# Pivotiz — uygulama içi (override)

`MASTER.md`'deki indigo / Space Grotesk önerisi geçersiz. Tanıtım sayfasıyla
aynı kâğıt-mürekkep sistemi uygulamanın tamamında geçerli (`pages/landing.md`).

## Tema
- Yalnızca açık tema. Koyu tema geçici olarak kapalı:
  `components/theme-provider.tsx` → `forcedTheme="light"`; ayarlardaki
  "Görünüm" seçimi kaldırıldı. `.dark` değişkenleri `app/globals.css`'te
  hazır (sıcak koyu, birincil `#FB923C`); açarken ikisini geri alın.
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

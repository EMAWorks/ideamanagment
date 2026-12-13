<div align="center">

<img src="app/icon.svg" width="56" alt="" />

# Pivotiz

**Girişim ekipleri için Lean Canvas ve pivot takibi. Her pivotun bir nedeni var; Pivotiz onu kaybetmez.**

[![CI](https://github.com/EmaHOLDING/ideamanagment/actions/workflows/ci.yml/badge.svg)](https://github.com/EmaHOLDING/ideamanagment/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)

</div>

<img src="app/opengraph-image.png" alt="Pivotiz: bir fikrin v1 ve v2 kanvası yan yana; müşteri segmenti 'Bireysel öğrenciler'den 'Üniversite kulüpleri'ne değişmiş, pivot gerekçesi notta" />

## Neden?

Girişim ekipleri fikirlerini sık değiştirir; değiştirmeleri de gerekir. Sorun, değişikliğin nedeninin kaybolması: üç ay sonra "müşteri segmentini neden değiştirmiştik, bu fikirden neden vazgeçmiştik?" sorusunun cevabı kimsede olmaz.

Pivotiz her fikri bir Lean Canvas olarak tutar, her kaydı yeni bir versiyon yapar ve pivotları, vazgeçmeleri gerekçeleriyle saklar.

## Özellikler

- **Lean Canvas:** Her fikir 9 bloklu bir kanvasla yazılır; bildiğin kadarını doldurursun, gerisi sonra gelir.
- **Aşama panosu:** Fikirler sürükle-bırak veya klavyeyle doğrulama aşamaları arasında ilerler. Yeni alan "Girişim Doğrulama" aşamalarıyla açılır; kolonlar alan ayarlarından düzenlenir.
- **Versiyon geçmişi:** Her kayıt yeni bir versiyondur, eskisinin üzerine yazılmaz. İki versiyon blok blok, kelime düzeyinde karşılaştırılır; değişikliğin nedeni ve pivot işareti versiyonla birlikte saklanır.
- **Karar izi:** Vazgeçerken gerekçe zorunludur; aşama geçişleri, vazgeçme ve yeniden ele alma kayıtları değiştirilemez.
- **Ekip çalışması:** Yorumlar ve @etiketleme; biri bir kartı düzenlerken adı kartın üzerinde görünür.
- **Roller:** Sahip, yönetici, üye ve izleyici. Ekip arkadaşları davet linkiyle katılır.
- **Geri alma:** Silinen öğe hemen geri alınabilir.
- **Bildirimler:** Uygulama içi bildirimler (bahsedilme, yorum, alana katılım) ve tercihe bağlı e-posta.
- **Tanıtım turları:** Üç adımlık ürün turu ve sayfa bazında kısa turlar.
- **Koyu tema:** Ayarlar › Görünüm'den seçilir; varsayılan açık. Tanıtım sayfası her zaman açık.

**Geçici olarak kapalı özellikler.** İlk deneyimi sade tutmak için projeler, etiketler,
etki/efor, oylama, atama, aktivite paneli, Genel Bakış, kolon şablonları, dışa aktarma,
ekler, arşiv ve Markdown içe aktarma şimdilik kapalı. Kod ve veri yerinde duruyor; [`lib/features.ts`](lib/features.ts)
içinde ilgili bayrağı `true` yapmak yeterli. Gerekçeler:
[`docs/kararlar/sade-ilk-deneyim.md`](docs/kararlar/sade-ilk-deneyim.md); hangi özelliğin
hangi koşulda açılacağı da orada.


## Teknoloji

| Alan | Kullanılan |
|---|---|
| Uygulama | Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript |
| Veri ve kimlik | Supabase: PostgreSQL, Auth (Google OAuth), Realtime |
| Arayüz | Tailwind CSS 4, shadcn/ui (Base UI), lucide-react, sonner |
| Editör | Tiptap 3; içerik Markdown olarak saklanır |
| Sürükle-bırak | @hello-pangea/dnd |
| Doğrulama | Zod |
| E-posta | Resend |
| Test | Vitest (birim), pgTAP (veritabanı ve yetki) |
| CI | GitHub Actions |

## Mimari

```mermaid
flowchart LR
  B[Tarayıcı] -->|istek| P[proxy.ts<br/>oturum + CSP nonce]
  P --> RSC[Server Components<br/>okuma]
  P --> SA[Server Actions<br/>yazma + hız sınırı]
  RSC --> DB[(PostgreSQL<br/>RLS + RPC)]
  SA --> DB
  DB -->|Realtime| B
```

Öne çıkan kararlar:

- **Yetki sınırı veritabanında.** Erişim kuralları uygulama kodunda değil, PostgreSQL'de satır düzeyinde güvenlik (RLS) politikaları ve `SECURITY DEFINER` fonksiyonlarıyla tanımlı. Bu kurallar pgTAP testleriyle CI'da her push'ta doğrulanıyor; bir politikanın sessizce gevşemesi testleri kırar.
- **Ayrı bir API katmanı yok.** Okumalar Server Component'lerde, yazmalar `app/actions/` altındaki Server Action'larda. Her yazma işlemi veritabanı tabanlı hız sınırından geçiyor.
- **Versiyonlu fikirler.** `ideas` tablosu güncel versiyona doğrudan işaretçi (`current_version_id`) tutuyor; geçmiş `idea_versions` tablosunda. Böylece panoyu çizmek için tüm geçmişi çekmek gerekmiyor.
- **Gerçek zamanlı ortak çalışma.** Supabase Realtime ile pano değişiklikleri ve bildirimler anında yansıyor; presence ile kimin hangi kartla çalıştığı görünüyor ve aynı kartı iki kişi aynı anda taşıyamıyor.
- **Güvenlik başlıkları.** İstek başına nonce'lu Content Security Policy, HSTS, `X-Frame-Options`, `nosniff`, Referrer ve Permissions Policy.
- **Gözlemlenebilirlik.** Sunucu ve tarayıcı hataları `instrumentation` kancalarıyla tek bir raporlayıcıda toplanıp e-posta veya webhook ile bildiriliyor.
- **Yerel saat kayması.** Windows'ta Docker'daki Supabase'in saati ara sıra geri sıçrıyor ve yeni oturum token'ları "gelecekte verilmiş" sayılıyor (PGRST303). `next dev` açıkken bir bekçi bunu birkaç saniyede düzeltiyor ([`lib/dev/clock-guard.ts`](lib/dev/clock-guard.ts)); arada kalan istekleri Supabase istemcisi yeniden deniyor ([`lib/supabase/iat-retry-fetch.ts`](lib/supabase/iat-retry-fetch.ts)). Canlıda ikisi de devreye girmez.

## Proje yapısı

```
app/
  (app)/           Giriş gerektiren sayfalar: çalışma alanları, pano, ayarlar (ve bayrakla kapalı sayfalar)
  (auth)/          Giriş sayfası
  actions/         Server Action'lar (fikir, yorum, alan, bildirim…)
  join/            Davet linkiyle katılım
  page.tsx         Tanıtım sayfası
components/
  landing/         Tanıtım sayfası ve animasyonlu demolar
  layout/          Başlık, menüler, bildirimler, ürün ve sayfa turları
  editor/          Tiptap editörü
  ui/              shadcn/ui bileşenleri
lib/
  features.ts      Özellik bayrakları
  supabase/        Tarayıcı, sunucu ve yönetici istemcileri; oturum yenileme
  hooks/           Realtime abonelikleri ve presence
supabase/
  migrations/      Şema, RLS politikaları ve fonksiyonlar
  tests/           pgTAP testleri
docs/kararlar/     Ürün kararları ve gerekçeleri
tests/             Vitest birim testleri
proxy.ts           Oturum kontrolü ve CSP
```

---

<div align="center">
<sub><b>Pivotiz</b>, Ema Software tarafından geliştirilmiştir. © 2026 Ema Software, tüm hakları saklıdır. Ayrıntılar için <a href="LICENSE">LICENSE</a>.</sub>
</div>

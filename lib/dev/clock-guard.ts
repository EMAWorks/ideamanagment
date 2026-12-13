/** Yerel geliştirmede Supabase'in saatini bilgisayarın saatiyle eşit tutar.
 *
 * Windows'ta Docker Desktop, Supabase'i bir WSL sanal makinesinde çalıştırır.
 * Bu makinenin saati ara sıra geri sıçrıyor ve Docker kendi eşitlemesiyle
 * düzeltene kadar (gözlenen: 5 ile 50 sn arası) az önce verilmiş oturum
 * token'ları PostgREST'e "gelecekte verilmiş" görünüyor (PGRST303). Sayfa
 * hata veriyor, oturum düşmüş gibi görünüyordu.
 *
 * Bekçi, geliştirme sunucusu açıkken birkaç saniyede bir Supabase'in Date
 * başlığını yerel saatle karşılaştırır; fark eşiği aşarsa zaten çekilmiş
 * auth imajından yetkili, tek kullanımlık bir konteynerle sanal makinenin
 * saatini ayarlar (konteynerler çekirdek saatini paylaşır).
 *
 * Yalnız `next dev` + yerel Supabase'te çalışır (bkz. instrumentation.ts);
 * canlıya, CI'ya ve uzak Supabase'e dokunmaz. Hiçbir hatası uygulamayı
 * durdurmaz. Arada kalan birkaç saniyeyi lib/supabase/iat-retry-fetch.ts
 * yeniden denemeyle karşılar. */
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

const ESIK_SN = 5;
const ARALIK_MS = 3_000;

export function isLocalSupabase(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const { hostname } = new URL(url);
    return hostname === "127.0.0.1" || hostname === "localhost";
  } catch {
    return false;
  }
}

/** Supabase saati − yerel saat, saniye. Date başlığı saniyeye yuvarlandığı
 * için isteğin ortası yerel karşılık sayılır. */
export async function measureSkewSeconds(url: string, fetchImpl: typeof fetch = fetch) {
  const before = Date.now();
  const res = await fetchImpl(new URL("/auth/v1/health", url), { signal: AbortSignal.timeout(3000) });
  const after = Date.now();
  const date = res.headers.get("date");
  if (!date) return undefined;
  return Math.round((new Date(date).getTime() - (before + after) / 2) / 1000);
}

async function resyncDockerClock() {
  const { stdout } = await run("docker", ["ps", "--format", "{{.Image}}"], { timeout: 10_000 });
  const image = stdout.split(/\r?\n/).find((i) => i.includes("supabase/gotrue"));
  if (!image) throw new Error("Supabase auth konteyneri bulunamadı");
  const now = Math.round(Date.now() / 1000);
  await run("docker", ["run", "--rm", "--privileged", "--user", "root", "--entrypoint", "date", image, "-u", "-s", `@${now}`], {
    timeout: 30_000,
  });
}

let started = false;

export function startClockGuard(url = process.env.NEXT_PUBLIC_SUPABASE_URL) {
  if (started || !isLocalSupabase(url)) return;
  started = true;

  let busy = false;
  let warnedFailure = false;

  const check = async () => {
    if (busy) return;
    busy = true;
    try {
      const skew = await measureSkewSeconds(url);
      if (skew === undefined || Math.abs(skew) <= ESIK_SN) return;
      console.warn(`[saat-bekçisi] Yerel Supabase'in saati ${Math.abs(skew)} sn ${skew > 0 ? "ileride" : "geride"}; düzeltiliyor.`);
      await resyncDockerClock();
      warnedFailure = false;
    } catch (err) {
      // Supabase kapalıyken (ör. `supabase start` öncesi) ölçüm başarısız
      // olur; bu normal, sessiz geç. Düzeltme hatasını bir kez yaz.
      if (err instanceof Error && err.name !== "TimeoutError" && !String(err.message).includes("fetch failed") && !warnedFailure) {
        warnedFailure = true;
        console.warn(
          `[saat-bekçisi] Saat düzeltilemedi (${err.message}). Oturum düşerse Docker Desktop'ı yeniden başlatın.`
        );
      }
    } finally {
      busy = false;
    }
  };

  void check();
  setInterval(check, ARALIK_MS).unref();
}

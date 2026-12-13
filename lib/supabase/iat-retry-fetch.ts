/** PostgREST "JWT issued at future" (PGRST303) hatasında isteği tekrarlayan fetch.
 *
 * Yerel geliştirmede Supabase, Docker Desktop'ın WSL sanal makinesinde
 * çalışıyor. Bu makinenin saati ara sıra birkaç saniyeliğine geri sıçrıyor
 * (lib/dev/clock-guard.ts birkaç saniye içinde düzeltiyor). O pencerede
 * az önce verilmiş bir token PostgREST'e "gelecekte verilmiş" görünür ve
 * sorgu 401 döner; sayfa hata verir ya da oturum düşmüş gibi görünür.
 *
 * Bu hatada PostgREST isteği çalıştırmadan reddettiği için tekrar denemek
 * güvenli; yazma istekleri de iki kez işlenmez. Yalnız bu hata kodu
 * tekrarlanır, gerçek yetki hataları (süresi dolmuş token, RLS) olduğu gibi
 * döner. Canlıda saatler eşit olduğundan bu katman pratikte hiç devreye
 * girmez. */
export const IAT_RETRY_DELAYS_MS = [500, 1000, 2000, 4000];

function isRetryableBody(body: BodyInit | null | undefined) {
  // Akış gövdeleri bir kez okunabilir; supabase-js JSON'u string gönderir.
  return body == null || typeof body === "string" || body instanceof URLSearchParams;
}

export function createIatRetryFetch(
  baseFetch: typeof fetch = fetch,
  delays: readonly number[] = IAT_RETRY_DELAYS_MS,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
): typeof fetch {
  return async (input, init) => {
    let response = await baseFetch(input, init);
    if (!isRetryableBody(init?.body) || input instanceof Request) return response;

    for (const delay of delays) {
      if (response.status !== 401) return response;
      const text = await response.clone().text();
      if (!text.includes("PGRST303")) return response;
      await sleep(delay);
      response = await baseFetch(input, init);
    }
    return response;
  };
}

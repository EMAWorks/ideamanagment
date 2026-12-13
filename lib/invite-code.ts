/** Davet kodu: harf, rakam, "-" ve "_"; en fazla 50 karakter
 * (joinWorkspaceByInviteCode'daki sınırla aynı). */
const INVITE_CODE_PATTERN = /^[A-Za-z0-9_-]{1,50}$/;

/** Kullanıcının yapıştırdığı davet linkinden ya da kodundan kodu çıkarır.
 *
 * Kabul edilenler: `https://alan.com/join/KOD`, sonunda `/`, sorgu dizesi
 * ya da `#` olan linkler, `/join/KOD`, yalnız `KOD`. Baştaki ve sondaki
 * boşluklar yok sayılır. Geçersizse `null`. */
export function parseInviteCode(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  let candidate: string;
  const joinMatch = value.match(/(?:^|\/)join\/([^/?#\s]+)/i);
  if (joinMatch) {
    candidate = joinMatch[1];
  } else if (/[/?#:\s]/.test(value.replace(/\/+$/, ""))) {
    // /join/ içermeyen bir link ya da araya boşluk girmiş bir metin.
    return null;
  } else {
    candidate = value.replace(/\/+$/, "");
  }

  try {
    candidate = decodeURIComponent(candidate);
  } catch {
    return null;
  }

  return INVITE_CODE_PATTERN.test(candidate) ? candidate : null;
}

export type DiffSegment = { type: "same" | "added" | "removed"; text: string };

/** LCS tablosu bu boyutu aşarsa (çok uzun iki metin) kelime bazlı fark
 * yerine "tamamı silindi / tamamı eklendi" gösterilir; tarayıcıyı
 * kilitlememek için. 2000 karakterlik iki kanvas bloğu bunun çok altında. */
const MAX_CELLS = 400_000;

function tokenize(text: string): string[] {
  return text.split(/(\s+)/).filter((t) => t.length > 0);
}

function pushSegment(out: DiffSegment[], type: DiffSegment["type"], text: string) {
  const last = out[out.length - 1];
  if (last && last.type === type) last.text += text;
  else out.push({ type, text });
}

/** İki metin arasındaki kelime düzeyinde fark. Boşluklar ayrı token
 * olarak korunur, böylece segmentler birleştirildiğinde metin aynen
 * yeniden oluşur. */
export function diffWords(before: string, after: string): DiffSegment[] {
  if (before === after) return before ? [{ type: "same", text: before }] : [];
  if (!before) return [{ type: "added", text: after }];
  if (!after) return [{ type: "removed", text: before }];

  const a = tokenize(before);
  const b = tokenize(after);

  if ((a.length + 1) * (b.length + 1) > MAX_CELLS) {
    return [
      { type: "removed", text: before },
      { type: "added", text: after },
    ];
  }

  // lcs[i][j] = a[i..] ile b[j..] arasındaki en uzun ortak alt dizi uzunluğu
  const cols = b.length + 1;
  const lcs = new Uint32Array((a.length + 1) * cols);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i * cols + j] =
        a[i] === b[j]
          ? lcs[(i + 1) * cols + j + 1] + 1
          : Math.max(lcs[(i + 1) * cols + j], lcs[i * cols + j + 1]);
    }
  }

  const out: DiffSegment[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      pushSegment(out, "same", a[i]);
      i++;
      j++;
    } else if (lcs[(i + 1) * cols + j] >= lcs[i * cols + j + 1]) {
      pushSegment(out, "removed", a[i]);
      i++;
    } else {
      pushSegment(out, "added", b[j]);
      j++;
    }
  }
  while (i < a.length) pushSegment(out, "removed", a[i++]);
  while (j < b.length) pushSegment(out, "added", b[j++]);
  return out;
}

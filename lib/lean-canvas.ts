import { z } from "zod";

/** Kanvas JSON'unda (idea_versions.canvas) tutulan bloklar. Problem ve
 * müşteri segmenti ayrı kolonlarda (problem_statement, target_audience)
 * duruyor; projeler o iki alanı miras aldığı için yerlerinde bırakıldılar.
 * Liste, veritabanındaki sanitize_idea_canvas() ile birebir aynı olmalı. */
export const CANVAS_JSON_KEYS = [
  "existing_alternatives",
  "early_adopters",
  "value_proposition",
  "solution",
  "channels",
  "revenue_streams",
  "cost_structure",
  "key_metrics",
  "unfair_advantage",
] as const;

export type CanvasJsonKey = (typeof CANVAS_JSON_KEYS)[number];
export type IdeaCanvas = Partial<Record<CanvasJsonKey, string>>;

/** Arayüzün kullandığı tam blok listesi: iki kolon + kanvas JSON'u. */
export type CanvasBlockKey = "problem" | "customer_segments" | CanvasJsonKey;

export const CANVAS_MAX_LENGTH = 2000;

export const canvasSchema = z
  .object(
    Object.fromEntries(
      CANVAS_JSON_KEYS.map((key) => [key, z.string().trim().max(CANVAS_MAX_LENGTH).optional()])
    ) as Record<CanvasJsonKey, z.ZodOptional<z.ZodString>>
  )
  .partial()
  .default({});

export type CanvasBlock = {
  key: CanvasBlockKey;
  label: string;
  /** Alanın altında soru biçiminde ipucu. */
  hint: string;
  /** Kendi başına bir blok değil, üstteki bloğun alt alanı
   * (Lean Canvas'taki "Mevcut alternatifler", "Erken benimseyenler"). */
  sub?: boolean;
};

/** Doldurma sırası: Ash Maurya'nın önerdiği sıra (problem ve müşteriyle
 * başlayıp maliyet/gelirle biter). */
export const CANVAS_BLOCKS: CanvasBlock[] = [
  { key: "problem", label: "Problem", hint: "Çözdüğünüz en önemli 1–3 problem ne?" },
  { key: "existing_alternatives", label: "Mevcut alternatifler", hint: "Bugün bu problemi nasıl çözüyorlar?", sub: true },
  { key: "customer_segments", label: "Müşteri segmentleri", hint: "Bu problemi kim yaşıyor?" },
  { key: "early_adopters", label: "Erken benimseyenler", hint: "İlk kimler kullanır?", sub: true },
  { key: "value_proposition", label: "Değer önerisi", hint: "Neden farklı ve neden önemli? Tek cümle." },
  { key: "solution", label: "Çözüm", hint: "Her probleme karşılık gelen en basit çözüm." },
  { key: "channels", label: "Kanallar", hint: "Müşterilere nasıl ulaşacaksınız?" },
  { key: "revenue_streams", label: "Gelir akışları", hint: "Nasıl para kazanacaksınız?" },
  { key: "cost_structure", label: "Maliyet yapısı", hint: "Sabit ve değişken maliyetler neler?" },
  { key: "key_metrics", label: "Temel metrikler", hint: "Başarıyı hangi sayılar gösterir?" },
  { key: "unfair_advantage", label: "Rekabet avantajı", hint: "Kolayca kopyalanamayan ne var?" },
];

export const CANVAS_BLOCK_LABELS = Object.fromEntries(
  CANVAS_BLOCKS.map((b) => [b.key, b.label])
) as Record<CanvasBlockKey, string>;

/** Bir versiyonun bloklarını tek sözlükte toplar. */
export function canvasValues(source: {
  problem_statement?: string | null;
  target_audience?: string | null;
  canvas?: unknown;
}): Record<CanvasBlockKey, string> {
  const canvas = readCanvas(source.canvas);
  const values = {} as Record<CanvasBlockKey, string>;
  for (const block of CANVAS_BLOCKS) {
    if (block.key === "problem") values.problem = source.problem_statement?.trim() ?? "";
    else if (block.key === "customer_segments")
      values.customer_segments = source.target_audience?.trim() ?? "";
    else values[block.key] = canvas[block.key] ?? "";
  }
  return values;
}

/** Veritabanından gelen jsonb'yi güvenle okur; beklenmeyen değerleri yok sayar. */
export function readCanvas(raw: unknown): IdeaCanvas {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: IdeaCanvas = {};
  for (const key of CANVAS_JSON_KEYS) {
    const value = (raw as Record<string, unknown>)[key];
    if (typeof value === "string" && value.trim()) result[key] = value;
  }
  return result;
}

/** Ana bloklardan (alt alanlar hariç) kaçının dolu olduğu. */
export function canvasCompleteness(values: Record<CanvasBlockKey, string>) {
  const main = CANVAS_BLOCKS.filter((b) => !b.sub);
  return { filled: main.filter((b) => values[b.key]).length, total: main.length };
}

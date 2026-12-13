import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type IdeaMetaRow = {
  key: string;
  label: string;
  value: ReactNode;
};

/** Fikir detayındaki "Bilgiler" etiket–değer listesi.
 *
 * - `column`: geniş ekranda içerik alanının solundaki dar sütun (alt alta).
 * - `inline`: dar ekranda kanvasın üstünde kompakt, çok sütunlu liste.
 *
 * Değerler (seçiciler, bağlantılar) çağıran tarafta oluşturulur; bu bileşen
 * yalnızca yerleşimden sorumlu.
 */
export function IdeaMetaList({
  rows,
  variant,
  className,
}: {
  rows: IdeaMetaRow[];
  variant: "column" | "inline";
  className?: string;
}) {
  if (rows.length === 0) return null;
  return (
    <section aria-label="Bilgiler" className={cn("flex min-w-0 flex-col gap-3", className)}>
      {variant === "column" && (
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Bilgiler</h3>
      )}
      <dl
        className={cn(
          "min-w-0",
          variant === "column"
            ? "flex flex-col gap-4"
            : "grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border bg-card px-4 py-3 sm:grid-cols-3 lg:grid-cols-5"
        )}
      >
        {rows.map((row) => (
          <div key={row.key} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 text-sm text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

import { cn } from "@/lib/utils";

/** Pivotiz işareti: düz giden bir yol, bir noktada yön değiştirir (pivot). */
export function PivotizMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground", className)}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="size-[62%]">
        <circle cx="6" cy="18.5" r="2" fill="currentColor" stroke="none" />
        <path d="M6 15.5V12a5 5 0 0 1 5-5h7.5" />
        <path d="M15.5 4l3 3-3 3" />
      </svg>
    </span>
  );
}

import { BLOOM } from "./copy";
import type { BloomLevel } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";

/**
 * The Bloom lens as a tiny rising ladder: six steps, filled up to the level.
 * The label always sits beside it, so the shape is never the only signal.
 */
export function BloomLens({ level, className }: { level: BloomLevel; className?: string }) {
  const { label, blurb, rank } = BLOOM[level];
  return (
    <span className={cn("inline-flex items-center gap-2 text-[0.8125rem] text-ink-soft", className)} title={`${label} — ${blurb}`}>
      <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={i}
            className={cn("w-[3px] rounded-[1px]", i <= rank ? "bg-ink-soft" : "bg-rule")}
            style={{ height: `${28 + i * 12}%` }}
          />
        ))}
      </span>
      <span>
        <span className="sr-only">Bloom lens: </span>
        {label}
      </span>
    </span>
  );
}

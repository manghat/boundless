import type { ProgressState } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { STATE_COPY } from "./visual-language";

/**
 * A tiny static node, used in the legend and detail card so the key and the
 * map speak the same language. Fill level carries meaning, not just colour.
 */
export function StateGlyph({
  state,
  gap = false,
  partial = false,
  size = 18,
  className,
}: {
  state: ProgressState;
  gap?: boolean;
  partial?: boolean;
  size?: number;
  className?: string;
}) {
  const fill = STATE_COPY[state].fill;
  const body =
    gap && state !== "demonstrated"
      ? "fill-dusk-wash stroke-dusk"
      : state === "not-yet"
        ? "fill-paper-raised stroke-ink-faint"
        : state === "in-view"
          ? "fill-living-wash stroke-living/60"
          : state === "engaged"
            ? "fill-living-wash stroke-living"
            : "fill-living-wash stroke-living-bright";
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} className={cn("shrink-0", className)} aria-hidden>
      {gap && state !== "demonstrated" && (
        <circle r="10.2" fill="none" strokeWidth="1.3" strokeDasharray="2 3.2" strokeLinecap="round" className="stroke-dusk" />
      )}
      {partial && !gap && (
        <circle r="10" fill="none" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="34 80" transform="rotate(-200)" className="stroke-ember" />
      )}
      {state === "demonstrated" && <circle r="11" className="fill-living-bright/25" />}
      <circle r="7.6" strokeWidth="1.4" className={body} />
      {fill > 0 && <circle r={Math.max(2, 5.4 * fill)} className={state === "in-view" ? "fill-living/40" : "fill-living"} />}
    </svg>
  );
}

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
  heldUp = false,
  size = 18,
  className,
}: {
  state: ProgressState;
  gap?: boolean;
  partial?: boolean;
  /** A demonstrated node that held up in a Follow-up Challenge. */
  heldUp?: boolean;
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
      {heldUp && state === "demonstrated" && <HeldUpBadge x={7.4} y={-7.4} r={4.4} />}
    </svg>
  );
}

/**
 * "Held up": a small seal with a tick on a node's shoulder. The shape carries
 * it, not the colour, and wherever it appears the words "held up" go with it.
 */
export function HeldUpBadge({ x, y, r }: { x: number; y: number; r: number }) {
  const k = r / 4.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} aria-hidden>
      <circle r="4.4" strokeWidth="1.1" className="fill-paper-raised stroke-living" />
      <path d="M-2 0.1L-0.6 1.5L2.1 -1.4" fill="none" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className="stroke-living" />
    </g>
  );
}

/** The held-up seal on its own, for running text. */
export function HeldUpMark({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="-5 -5 10 10" width={size} height={size} className={cn("shrink-0", className)} aria-hidden>
      <HeldUpBadge x={0} y={0} r={4.4} />
    </svg>
  );
}

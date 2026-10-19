"use client";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { coveredFraction, formatTime } from "@/lib/learning/map";
import type { CoverageRanges, SegmentFit } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { FIT_COPY, isDemonstration, kindLabel, spanWords, timeRange, watchedWords, type StudySegment } from "./model";

/**
 * The fit ribbon: the whole video as a strip you can read at a glance.
 * Colour AND pattern say how much a stretch is worth to you (solid = core,
 * stripes = useful, dots = skippable); ◆ marks things you need to see, not
 * just hear; a bracket marks the window a focused attachment was added for;
 * the strip beneath fills in as you watch.
 */

const FIT_BASE: Record<SegmentFit, string> = {
  core: "bg-living hover:bg-living-bright",
  useful: "bg-ember-wash hover:bg-ember/25",
  skip: "bg-clay-wash hover:bg-clay/25",
};
const FIT_PATTERN: Record<SegmentFit, string | null> = {
  core: null,
  useful: "pattern-useful text-ember opacity-50",
  skip: "pattern-skip text-clay opacity-90",
};

export function FitSwatch({ fit, className }: { fit: SegmentFit; className?: string }) {
  return (
    <span aria-hidden className={cn("relative inline-block h-2.5 w-4 overflow-hidden rounded-[3px]", FIT_BASE[fit].split(" ")[0], className)}>
      {FIT_PATTERN[fit] && <span className={cn("absolute inset-0", FIT_PATTERN[fit])} />}
    </span>
  );
}

export function FitRibbon({
  segments,
  total,
  time,
  coverage,
  currentIndex,
  playing,
  focus,
  onSeek,
  className,
}: {
  segments: StudySegment[];
  /** Seconds the ribbon spans. */
  total: number;
  time: number;
  coverage: CoverageRanges;
  currentIndex: number;
  playing: boolean;
  /** The window this resource was added for, when it came from a Resource Candidate. */
  focus?: { start: number; end: number } | null;
  onSeek: (seconds: number) => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const barRef = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const dragging = useRef(false);
  const [hover, setHover] = useState<{ x: number; t: number } | null>(null);
  const [scrub, setScrub] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  // Only keyboard focus shows the tooltip; a mouse click also focuses the button.
  const [keyboardFocus, setKeyboardFocus] = useState(false);

  const span = Math.max(total, 1);
  const pct = (t: number) => `${Math.min(100, Math.max(0, (t / span) * 100))}%`;
  const shown = scrub ?? time;

  const timeAt = (clientX: number) => {
    const r = barRef.current?.getBoundingClientRect();
    if (!r || !r.width) return 0;
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * span;
  };
  const xAt = (clientX: number) => {
    const r = barRef.current?.getBoundingClientRect();
    return r ? Math.min(r.width, Math.max(0, clientX - r.left)) : 0;
  };
  const segmentFor = (t: number) => segments.find((s) => t >= s.start && t < s.end) ?? segments[segments.length - 1];

  // Tooltip follows the pointer, or the focused segment for keyboard users.
  const tip = useMemo(() => {
    if (scrub !== null && hover) return { seg: segmentFor(scrub), x: hover.x };
    if (hover) return { seg: segmentFor(hover.t), x: hover.x };
    if (keyboardFocus && focused !== null && segments[focused]) {
      const seg = segments[focused]!;
      const w = barRef.current?.getBoundingClientRect().width ?? 0;
      return { seg, x: ((seg.start + seg.end) / 2 / span) * w };
    }
    return null;
  }, [hover, scrub, focused, keyboardFocus, segments, span]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const from = focused ?? currentIndex;
    let to: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = Math.min(segments.length - 1, from + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = Math.max(0, from - 1);
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = segments.length - 1;
    if (to === null) return;
    e.preventDefault();
    buttons.current[to]?.focus();
  };

  return (
    <div className={cn("select-none", className)}>
      <div
        role="group"
        aria-label="Fit ribbon. The whole video, coloured by how worth your time each stretch is. Use the arrow keys to move between stretches and Enter to jump to one."
        onKeyDown={onKeyDown}
        className="relative pt-4"
      >
        {/* Demonstration markers sit above the bar so they're never clipped by it. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-4">
          {segments.filter(isDemonstration).map((s) => (
            <span
              key={s.index}
              className="absolute top-0.5 size-2 -translate-x-1/2 rotate-45 rounded-[1.5px] bg-ink ring-2 ring-paper"
              style={{ left: pct((s.start + s.end) / 2) }}
            />
          ))}
        </div>

        <div
          ref={barRef}
          className="relative h-8 cursor-pointer touch-pan-y overflow-hidden rounded-lg shadow-[inset_0_0_0_1px_var(--color-rule-soft)]"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setScrub(timeAt(e.clientX));
            setHover({ x: xAt(e.clientX), t: timeAt(e.clientX) });
          }}
          onPointerMove={(e) => {
            const t = timeAt(e.clientX);
            setHover({ x: xAt(e.clientX), t });
            if (dragging.current) setScrub(t);
          }}
          onPointerUp={(e) => {
            if (!dragging.current) return;
            dragging.current = false;
            setScrub(null);
            if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
            onSeek(timeAt(e.clientX));
          }}
          onPointerCancel={() => {
            dragging.current = false;
            setScrub(null);
            setHover(null);
          }}
          onPointerLeave={() => {
            if (!dragging.current) setHover(null);
          }}
        >
          {segments.map((s, i) => {
            const current = i === currentIndex;
            const watched = watchedWords(coveredFraction(coverage, s.start, s.end));
            const kind = kindLabel(s.kind);
            return (
              <button
                key={s.index}
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                type="button"
                tabIndex={(focused ?? currentIndex) === i ? 0 : -1}
                aria-current={current ? "true" : undefined}
                aria-label={`${i + 1}. ${s.title}. ${FIT_COPY[s.fit].label}${kind ? `, ${kind.toLowerCase()}` : ""}. ${timeRange(s)}. ${watched}.${current ? " Playing now." : ""}`}
                onFocus={(e) => {
                  setFocused(i);
                  setKeyboardFocus(e.currentTarget.matches(":focus-visible"));
                }}
                onBlur={() => setFocused((f) => (f === i ? null : f))}
                onClick={(e) => {
                  // Pointer clicks seek to where you pressed (handled above); Enter/Space land here with detail 0.
                  if (e.detail === 0) onSeek(s.start);
                }}
                className={cn(
                  "absolute inset-y-0 overflow-hidden outline-offset-[-3px] transition-[background-color,box-shadow] duration-200",
                  FIT_BASE[s.fit],
                  current && "shadow-[inset_0_0_0_2px_var(--color-ink)]",
                )}
                style={{
                  left: `calc(${pct(s.start)} + 1px)`,
                  width: `calc(${(Math.max(0, s.end - s.start) / span) * 100}% - 2px)`,
                }}
              >
                {FIT_PATTERN[s.fit] && <span aria-hidden className={cn("absolute inset-0", FIT_PATTERN[s.fit])} />}
              </button>
            );
          })}

          {/* Pointer ghost */}
          {hover && scrub === null && (
            <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-ink/25" style={{ left: hover.x }} />
          )}
        </div>

        {/* Playhead: a line through the bar with a head that clears the markers. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1.5 bottom-0">
          <div
            className={cn("absolute inset-y-0 w-0", scrub === null && playing && !reduce && "transition-[left] duration-[260ms] ease-linear")}
            style={{ left: pct(shown) }}
          >
            <span className="absolute inset-y-1.5 left-0 w-0.5 -translate-x-1/2 rounded-full bg-ink shadow-[0_0_0_1.5px_var(--color-paper)]" />
            <span className="absolute -top-0.5 left-0 size-3 -translate-x-1/2 rounded-full bg-ink shadow-[0_0_0_2px_var(--color-paper)]" />
          </div>
        </div>

        {/* The window this was added for: a bracket under the stretch that closes the gap. */}
        {focus && (
          <div className="relative mt-1 h-1.5">
            <span className="sr-only">
              You added this for {formatTime(focus.start)} to {formatTime(focus.end)}.
            </span>
            <span
              aria-hidden
              className="absolute inset-y-0 rounded-b-[3px] border-x-2 border-b-2 border-living"
              style={{ left: pct(focus.start), width: `${(Math.max(0, Math.min(focus.end, span) - focus.start) / span) * 100}%` }}
            />
          </div>
        )}

        {/* Watched */}
        <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-rule-soft" aria-hidden>
          {coverage.map(([a, b], i) => (
            <span
              key={i}
              className="absolute inset-y-0 rounded-full bg-living-bright transition-[width] duration-1000 ease-linear"
              style={{ left: pct(a), width: `${(Math.max(0, b - a) / span) * 100}%` }}
            />
          ))}
        </div>

        <AnimatePresence>
          {tip && tip.seg && (
            <Tooltip key="tip" seg={tip.seg} x={tip.x} width={barRef.current?.getBoundingClientRect().width ?? 0} coverage={coverage} reduce={!!reduce} />
          )}
        </AnimatePresence>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.75rem] text-ink-soft">
        <span className="inline-flex items-center gap-1.5"><FitSwatch fit="core" /> Core</span>
        <span className="inline-flex items-center gap-1.5"><FitSwatch fit="useful" /> Useful</span>
        <span className="inline-flex items-center gap-1.5"><FitSwatch fit="skip" /> Skippable</span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rotate-45 rounded-[1.5px] bg-ink" /> Shown on screen
        </span>
        {focus && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-1.5 w-4 rounded-b-[3px] border-x-2 border-b-2 border-living" /> What you added it for
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-1.5 w-4 rounded-full bg-living-bright" /> Watched
        </span>
        <span className="ml-auto font-mono text-[0.6875rem] tabular-nums text-ink-faint">
          {formatTime(shown)} / {formatTime(span)}
        </span>
      </div>
    </div>
  );
}

function Tooltip({
  seg,
  x,
  width,
  coverage,
  reduce,
}: {
  seg: StudySegment;
  x: number;
  width: number;
  coverage: CoverageRanges;
  reduce: boolean;
}) {
  const half = 112;
  const left = width ? Math.min(Math.max(x, half), Math.max(half, width - half)) : x;
  const kind = kindLabel(seg.kind);
  return (
    <motion.div
      aria-hidden
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      className="pointer-events-none absolute top-full z-30 mt-2 w-56 -translate-x-1/2 rounded-xl bg-ink px-3 py-2.5 text-paper shadow-float"
      style={{ left }}
    >
      <p className="flex items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-paper/60">
        <span>{seg.index + 1}</span>
        <span>·</span>
        <span>{FIT_COPY[seg.fit].label}</span>
        {kind && (
          <>
            <span>·</span>
            <span>{kind}</span>
          </>
        )}
      </p>
      <p className="mt-1 text-[0.8125rem] font-medium leading-snug">{seg.title}</p>
      <p className="mt-1 font-mono text-[0.6875rem] tabular-nums text-paper/65">
        {timeRange(seg)} · {spanWords(seg.end - seg.start)} · {watchedWords(coveredFraction(coverage, seg.start, seg.end)).toLowerCase()}
      </p>
    </motion.div>
  );
}

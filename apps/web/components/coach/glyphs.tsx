"use client";
import { motion, useReducedMotion } from "motion/react";
import type { ProgressState } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";

/**
 * Small shape-language glyphs. Meaning is always carried by shape (dashed /
 * outlined / half / filled), never by colour alone.
 */

/** A progress state as it appears on the map: outline → tinted → filled → glowing. */
export function StateGlyph({ state, className }: { state: ProgressState; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={cn("size-[1.125rem] shrink-0", className)} aria-hidden>
      {state === "not-yet" && (
        <circle cx="10" cy="10" r="6.5" fill="none" strokeWidth="1.5" strokeDasharray="2 2.6" strokeLinecap="round" className="stroke-ink-faint" />
      )}
      {state === "in-view" && <circle cx="10" cy="10" r="6.5" fill="none" strokeWidth="1.5" className="stroke-ink-soft" />}
      {state === "engaged" && <circle cx="10" cy="10" r="6.5" strokeWidth="1.5" className="fill-living-wash stroke-living" />}
      {state === "demonstrated" && (
        <>
          <circle cx="10" cy="10" r="9" fill="none" strokeWidth="1" className="stroke-living/35" />
          <circle cx="10" cy="10" r="6.5" className="fill-living" />
          <path d="M7 10.2l2.2 2.2L13.2 8" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="stroke-paper" />
        </>
      )}
    </svg>
  );
}

/** A rubric row's status: filled check / half circle / dashed ring. */
export function RubricGlyph({ status, className }: { status: "shown" | "partly" | "not-yet" | undefined; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={cn("size-5 shrink-0", className)} aria-hidden>
      {status === undefined && (
        <circle cx="10" cy="10" r="6.5" fill="none" strokeWidth="1.5" strokeDasharray="1.5 3" strokeLinecap="round" className="origin-center animate-spin stroke-ink-faint [animation-duration:3s]" />
      )}
      {status === "shown" && (
        <>
          <circle cx="10" cy="10" r="7.5" className="fill-living" />
          <path d="M6.8 10.2l2.2 2.2 4.2-4.6" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="stroke-paper" />
        </>
      )}
      {status === "partly" && (
        <>
          <circle cx="10" cy="10" r="7" fill="none" strokeWidth="1.5" className="stroke-ember-deep" />
          <path d="M10 3a7 7 0 0 0 0 14z" className="fill-ember" />
        </>
      )}
      {status === "not-yet" && (
        <circle cx="10" cy="10" r="6.5" fill="none" strokeWidth="1.5" strokeDasharray="2 2.6" strokeLinecap="round" className="stroke-ink-faint" />
      )}
    </svg>
  );
}

/** Three pips: one, two or three filled. Always shown beside its word. */
export function StrengthPips({ strength }: { strength: "emerging" | "solid" | "strong" | undefined }) {
  const filled = strength === "strong" ? 3 : strength === "solid" ? 2 : strength === "emerging" ? 1 : 0;
  return (
    <span className="inline-flex items-center gap-[3px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn("size-[7px] rounded-full border transition-colors", i < filled ? "border-living bg-living" : "border-rule bg-transparent")}
        />
      ))}
    </span>
  );
}

/** The coach's presence: a small living node that breathes while it thinks. */
export function CoachMark({ active = false, className }: { active?: boolean; className?: string }) {
  return (
    <span className={cn("relative grid size-7 shrink-0 place-items-center", className)} aria-hidden>
      <span className={cn("absolute inset-0 rounded-full border border-living/30", active && "animate-breathe")} />
      <span className="size-2.5 rounded-full bg-living" />
    </span>
  );
}

/**
 * A node that has just moved forward on the map: a ring blooms outward and the
 * check draws itself. Quiet, once, and absent under reduced motion.
 */
export function BloomGlyph({ delay = 0 }: { delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative grid size-6 shrink-0 place-items-center" aria-hidden>
      {!reduce && (
        <motion.span
          className="absolute inset-0 rounded-full border border-living"
          initial={{ scale: 0.5, opacity: 0.8 }}
          animate={{ scale: 2.4, opacity: 0 }}
          transition={{ duration: 1.2, delay: delay + 0.1, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
      <motion.span
        className="absolute inset-0 rounded-full bg-living"
        initial={reduce ? false : { scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 18, delay }}
      />
      <svg viewBox="0 0 20 20" className="relative size-6">
        <motion.path
          d="M6.3 10.4l2.5 2.5 4.9-5.3"
          fill="none"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-paper"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: delay + 0.18, ease: "easeOut" }}
        />
      </svg>
    </span>
  );
}

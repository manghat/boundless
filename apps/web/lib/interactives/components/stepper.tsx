"use client";
/** The stepper: one structure walked through its states, with Back and Next and the arrow keys. */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { StepMark, Stepper } from "../schema";

const MARK: Record<StepMark, string> = {
  focus: "border-living bg-living-wash text-ink ring-2 ring-living font-medium",
  done: "border-living/40 bg-paper-sunk text-ink-soft",
  out: "border-rule-soft bg-transparent text-ink-faint line-through decoration-clay",
  plain: "border-rule bg-paper-raised text-ink",
};
/** Marks said in words, so they never depend on colour alone. */
const MARK_WORD: Record<StepMark, string> = { focus: "now", done: "settled", out: "ruled out", plain: "" };

/** Where a key moves the stepper from state `i` of `count`; null for a key it ignores. */
export function stepperKey(key: string, i: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return Math.min(count - 1, i + 1);
    case "ArrowLeft":
    case "ArrowUp":
      return Math.max(0, i - 1);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

export function StepperView({ stepper: w }: { stepper: Stepper }) {
  const [i, setI] = useState(0);
  const s = w.states[i]!;
  const last = w.states.length - 1;
  return (
    <div
      tabIndex={0}
      role="group"
      aria-roledescription="stepper"
      aria-label={`${w.title}, state ${i + 1} of ${w.states.length}. Use the arrow keys to step.`}
      onKeyDown={(e) => {
        const to = stepperKey(e.key, i, w.states.length);
        if (to === null) return;
        e.preventDefault();
        setI(to);
      }}
      className="rounded-[var(--radius-control)]"
    >
      <ol
        className={w.layout === "grid" ? "grid gap-2" : "flex flex-wrap gap-1.5"}
        style={w.layout === "grid" ? { gridTemplateColumns: `repeat(${w.columns ?? 2}, minmax(0, 1fr))` } : undefined}
      >
        {s.items.map((it, k) => (
          <li
            key={k}
            className={cn("min-w-10 rounded-[var(--radius-control)] border px-2 py-1.5 text-center transition-colors duration-300 motion-reduce:transition-none", MARK[it.mark])}
            aria-label={[it.label, it.sub, MARK_WORD[it.mark]].filter(Boolean).join(", ")}
          >
            <div className="font-mono text-ui">{it.label}</div>
            {it.sub ? <div className="text-caption text-ink-faint">{it.sub}</div> : null}
          </li>
        ))}
      </ol>
      <p className="mt-3 min-h-10 text-body text-ink" aria-live="polite">
        {s.note}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <Button type="button" variant="secondary" className="h-11 motion-reduce:transition-none px-4" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0}>
          Back
        </Button>
        <Button type="button" className="h-11 motion-reduce:transition-none px-4" onClick={() => setI((v) => Math.min(last, v + 1))} disabled={i === last}>
          Next
        </Button>
        <span className="ml-auto font-mono text-small tabular-nums text-ink-faint">
          {i + 1} / {w.states.length}
        </span>
      </div>
      <p className="mt-2 flex flex-wrap gap-3 text-caption text-ink-faint" aria-hidden>
        <span>
          <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm ring-2 ring-living" />
          now
        </span>
        <span>
          <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm border border-living/40 bg-paper-sunk" />
          settled
        </span>
        <span className="line-through decoration-clay">ruled out</span>
      </p>
    </div>
  );
}

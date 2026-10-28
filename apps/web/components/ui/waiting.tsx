"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { LONG_WAIT_LINE, waitingLine, type WaitContext } from "./waiting-lines";

const TICK_MS = 400;

/** Calls `onElapsed` with the time since it started, every `tickMs`, until stopped. */
export function startWaitingClock(onElapsed: (ms: number) => void, tickMs = TICK_MS): () => void {
  const t0 = Date.now();
  const id = setInterval(() => onElapsed(Date.now() - t0), tickMs);
  return () => clearInterval(id);
}

/**
 * While Broadly waits on a model: a line naming what's happening, rotating
 * through a few phrasings, three small nodes tending in turn (still under
 * reduced motion), and a reassuring line if it runs long. Not a progress bar:
 * it never says how far along.
 */
export function Waiting({ context, className }: { context: WaitContext; className?: string }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => startWaitingClock(setElapsed), []);
  const { line, long } = waitingLine(context, elapsed);
  return (
    <div role="status" aria-live="polite" data-waiting={context} className={cn("flex items-start gap-2.5 text-ui text-ink-soft", className)}>
      <span aria-hidden className="mt-[0.45rem] flex shrink-0 items-center gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 rounded-full bg-living opacity-70 motion-safe:animate-tend"
            style={{ animationDelay: `${i * 0.22}s` }}
          />
        ))}
      </span>
      <span>
        <span key={line} className="block motion-safe:animate-rise">
          {line}
        </span>
        {long && <span className="mt-0.5 block text-small text-ink-faint">{LONG_WAIT_LINE}</span>}
      </span>
    </div>
  );
}

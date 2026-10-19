"use client";
/**
 * A slim, sticky note that Broadly is working — what it's on, and which
 * parts of the plan have landed. Attention, not a spinner.
 */
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { stagesOf } from "./derive";
import type { RunInfo } from "./plan-runner";
import { Pulse } from "./ui";

export type StripRun = { attachmentId: string; title: string; run: RunInfo };

export function PipelineStrip({ runs, unconfirmed, onCheckAgain }: { runs: StripRun[]; unconfirmed: boolean; onCheckAgain: () => void }) {
  const reduce = useReducedMotion();
  const active = runs.find((r) => r.run.status === "reading" || r.run.status === "planning");
  const more = runs.filter((r) => r.run.status === "reading" || r.run.status === "planning").length - 1;
  const stages = active?.run.status === "planning" ? stagesOf(active.run.plan, false) : null;
  const current = stages?.find((s) => s.state === "active");

  return (
    <div className="pointer-events-none sticky top-[4.25rem] z-20 -mx-1 px-1">
      <AnimatePresence initial={false}>
        {active ? (
          <motion.div
            key="working"
            role="status"
            initial={reduce ? false : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto mt-4 rounded-2xl bg-paper-raised px-4 py-3 shadow-[var(--shadow-float)] ring-1 ring-rule-soft sm:px-5"
          >
            <div className="flex items-center gap-3">
              <Pulse />
              <p className="min-w-0 flex-1 truncate text-sm">
                <span className="font-medium text-ink">
                  {active.run.status === "reading" ? "Reading" : "Planning"} “{active.title}”
                </span>
                <span className="text-ink-soft">
                  {active.run.status === "reading" ? " — watching it, not skimming a transcript" : " around your outcome"}
                  {more > 0 ? ` · +${more} more` : ""}
                </span>
              </p>
              {current ? <p className="shrink-0 text-xs text-ink-soft sm:hidden">{current.label}…</p> : null}
            </div>

            {stages ? (
              <ol className="mt-2.5 hidden flex-wrap gap-x-5 gap-y-1.5 sm:flex" aria-label="Plan progress">
                {stages.map((s) => (
                  <li
                    key={s.key}
                    aria-current={s.state === "active" ? "step" : undefined}
                    className={cn(
                      "flex items-center gap-1.5 text-xs transition-colors duration-500",
                      s.state === "done" && "text-ink-soft",
                      s.state === "active" && "font-medium text-ink",
                      s.state === "waiting" && "text-ink-faint",
                    )}
                  >
                    {s.state === "done" ? (
                      <Check className="size-3 text-living" aria-hidden />
                    ) : s.state === "active" ? (
                      <span className="size-1.5 rounded-full bg-living motion-safe:animate-breathe" aria-hidden />
                    ) : (
                      <span className="size-1.5 rounded-full border border-ink-faint" aria-hidden />
                    )}
                    {s.label}
                  </li>
                ))}
              </ol>
            ) : active.run.understanding?.oneLiner ? (
              <p className="display-italic mt-2 line-clamp-2 text-[0.9375rem] leading-snug text-ink-soft">{active.run.understanding.oneLiner}</p>
            ) : null}
          </motion.div>
        ) : unconfirmed ? (
          <motion.div
            key="unconfirmed"
            role="status"
            initial={reduce ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-paper-raised px-4 py-3 text-sm shadow-[var(--shadow-lift)] ring-1 ring-rule-soft"
          >
            <p className="min-w-0 flex-1 text-ink-soft">Your plan is on screen, but we couldn’t confirm it saved yet.</p>
            <Button size="sm" variant="secondary" onClick={onCheckAgain}>
              Check again
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

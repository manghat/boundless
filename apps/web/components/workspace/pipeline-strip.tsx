"use client";
/**
 * A slim pill in the workspace header while Broadly is working — what it's
 * on, and which parts of the plan have landed. Attention, not a spinner.
 * Renders nothing when there's nothing to say.
 */
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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

  const detail = active
    ? `${active.run.status === "reading" ? "Watching it, not skimming a transcript" : "Planning around your outcome"}${active.run.understanding?.oneLiner ? ` — ${active.run.understanding.oneLiner}` : ""}`
    : undefined;

  return (
    <AnimatePresence initial={false}>
      {active ? (
        <motion.div
          key="working"
          role="status"
          title={detail}
          initial={reduce ? false : { opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: 8 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-7 max-w-full min-w-0 items-center gap-2 rounded-full bg-paper-sunk/70 px-2.5 lg:max-w-[26rem]"
        >
          <Pulse />
          <p className="min-w-0 truncate text-small">
            <span className="font-medium text-ink">{active.run.status === "reading" ? "Reading" : "Planning"}</span>
            <span className="text-ink-soft">
              {" "}
              “{active.title}”{more > 0 ? ` · +${more} more` : ""}
            </span>
          </p>
          {stages ? (
            <ol className="flex shrink-0 items-center gap-1" aria-label="Plan progress">
              {stages.map((s) => (
                <li key={s.key} aria-current={s.state === "active" ? "step" : undefined} title={s.label} className="grid size-2 place-items-center">
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 rounded-full transition-colors duration-500",
                      s.state === "done" && "bg-living",
                      s.state === "active" && "bg-living motion-safe:animate-breathe",
                      s.state === "waiting" && "border border-ink-faint",
                    )}
                  />
                  <span className="sr-only">
                    {s.label}: {s.state === "done" ? "done" : s.state === "active" ? "in progress" : "waiting"}
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
          {current ? <span className="hidden shrink-0 text-caption text-ink-soft sm:inline">{current.label}…</span> : null}
        </motion.div>
      ) : unconfirmed ? (
        <motion.div
          key="unconfirmed"
          role="status"
          initial={reduce ? false : { opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          className="flex h-7 max-w-full min-w-0 items-center gap-2 rounded-full bg-paper-sunk/70 pr-0.5 pl-2.5 text-small"
        >
          <p className="min-w-0 truncate text-ink-soft" title="Your plan is on screen, but we couldn’t confirm it saved yet.">
            Couldn’t confirm your plan saved yet.
          </p>
          <Button size="sm" variant="secondary" className="h-6 rounded-full" onClick={onCheckAgain}>
            Check again
          </Button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

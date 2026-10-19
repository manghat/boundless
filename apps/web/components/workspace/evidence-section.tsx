"use client";
/**
 * Evidence: ways to show yourself what you can do, and the history of what
 * you've shown. Nothing here is a grade — it's a record of movement.
 */
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Challenge, EvidenceAssessment, MapNode } from "@/lib/learning/schemas";
import { CHALLENGE_KIND_WORDS } from "./derive";
import type { ProgressState } from "@/lib/learning/schemas";
import { LocalDate, SectionHeader, SkeletonLines, StateMark, STATE_WORDS } from "./ui";

export type ChallengeEntry = { challenge: Challenge; attachmentId: string; attempts: number };

export type EvidenceRow = {
  id: string;
  createdAt: string;
  challengeTitle: string | null;
  assessment: EvidenceAssessment | null;
  accepted: boolean;
  /** Nodes this evidence actually moved (from the learner's accepted progress), with their state now. */
  moved: { nodeId: string; label: string; state: ProgressState }[];
};

const STRENGTH_WORDS = { emerging: "emerging", solid: "solid", strong: "strong" } as const;

export function EvidenceSection({
  challenges,
  rows,
  nodes,
  working,
  onOpenChallenge,
}: {
  challenges: ChallengeEntry[];
  rows: EvidenceRow[];
  nodes: MapNode[];
  working: boolean;
  onOpenChallenge: (challenge: Challenge, attachmentId: string) => void;
}) {
  return (
    <section id="evidence" aria-labelledby="evidence-title" className="scroll-mt-24">
      <SectionHeader
        id="evidence-title"
        eyebrow="Evidence"
        title="Show yourself what you can do"
        lede="Short conversations with a coach who asks one question at a time. When you’re ready, you’ll see what you showed — and you decide what moves on your map."
      />

      <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div>
          <h3 className="eyebrow">Ways to show it</h3>
          {challenges.length === 0 ? (
            working ? (
              <SkeletonLines lines={3} className="mt-4" label="Choosing challenges" />
            ) : (
              <p className="mt-4 max-w-sm text-[0.9375rem] leading-relaxed text-ink-soft">
                Challenges arrive with the plan — a couple of short, worthwhile things to try once you’ve watched.
              </p>
            )
          ) : (
            <ul className="mt-2 divide-y divide-rule-soft">
              {challenges.map(({ challenge, attachmentId, attempts }) => (
                <li key={challenge.id} className="py-5 first:pt-3">
                  <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-ink-faint">
                    {CHALLENGE_KIND_WORDS[challenge.kind]}
                    {attempts > 0 ? <span className="text-living"> · tried {attempts === 1 ? "once" : `${attempts} times`}</span> : null}
                  </p>
                  <p className="display mt-1.5 text-[1.375rem] leading-snug">{challenge.title}</p>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{challenge.payoff}</p>
                  <Button size="sm" variant={attempts > 0 ? "secondary" : "primary"} className="mt-3.5" onClick={() => onOpenChallenge(challenge, attachmentId)}>
                    {attempts > 0 ? "Try it again" : "Start the conversation"}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="eyebrow">What you’ve shown</h3>
          {rows.length === 0 ? (
            <div className="mt-4 max-w-sm">
              <p className="display text-xl text-ink-soft">Nothing shown yet — and that’s fine.</p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
                Pick a challenge when something has clicked. It takes about ten minutes, and your map only moves if you say so.
              </p>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-rule-soft">
              {rows.map((row) => (
                <EvidenceItem key={row.id} row={row} nodes={nodes} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function EvidenceItem({ row, nodes }: { row: EvidenceRow; nodes: MapNode[] }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const a = row.assessment;
  const label = (id: string) => nodes.find((n) => n.id === id)?.label ?? id;
  const waiting = Boolean(a) && !row.accepted && (a?.proposedUpdates.length ?? 0) > 0;

  return (
    <li className="py-4 first:pt-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => a && setOpen((o) => !o)}
        disabled={!a}
        className={cn("group flex w-full items-start gap-3 rounded-xl text-left", a && "cursor-pointer")}
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ink-faint">
            <LocalDate iso={row.createdAt} />
            {row.challengeTitle ? (
              <>
                <span aria-hidden>·</span>
                <span className="normal-case tracking-normal">{row.challengeTitle}</span>
              </>
            ) : null}
          </span>
          <span className="display mt-1.5 block text-[1.1875rem] leading-snug">{a ? a.headline : "A conversation you didn’t finish"}</span>
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem]">
            {row.accepted ? (
              row.moved.length > 0 ? (
                <span className="inline-flex items-center gap-1 font-medium text-living">
                  <Check className="size-3.5" aria-hidden /> On your map
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-ink-soft">
                  <Check className="size-3.5 text-living" aria-hidden /> Read and kept — nothing moved on your map this time
                </span>
              )
            ) : waiting ? (
              <span className="inline-flex items-center gap-1.5 text-ember-deep">
                <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
                  <circle cx="6" cy="6" r="4.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" />
                </svg>
                Waiting for your call
              </span>
            ) : !a ? (
              <span className="text-ink-faint">No read yet — “See what I showed” wasn’t tapped.</span>
            ) : (
              <span className="text-ink-faint">Nothing proposed for your map</span>
            )}
            {row.accepted && row.moved.length > 0 ? (
              <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
                {row.moved.map((m) => (
                  <span key={m.nodeId} className="inline-flex items-center gap-1.5">
                    <StateMark state={m.state} className="size-3.5" />
                    {m.label} <span className="text-ink-faint">({STATE_WORDS[m.state].toLowerCase()})</span>
                  </span>
                ))}
              </span>
            ) : null}
            {!row.accepted && a && a.demonstrated.length > 0 ? (
              <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
                <span className="text-ink-faint">What you showed:</span>
                {a.demonstrated.map((d) => (
                  <span key={d.nodeId} className="inline-flex items-center gap-1.5">
                    <StateMark state="demonstrated" className="size-3.5" />
                    {label(d.nodeId)} <span className="text-ink-faint">({STRENGTH_WORDS[d.strength]})</span>
                  </span>
                ))}
              </span>
            ) : null}
          </span>
        </span>
        {a ? (
          <ChevronDown
            className={cn("mt-2 size-4 shrink-0 text-ink-faint transition-transform duration-300 ease-[var(--ease-out-soft)]", open && "rotate-180")}
            aria-hidden
          />
        ) : null}
      </button>

      <AnimatePresence initial={false}>
        {open && a ? (
          <motion.div
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-5 pt-4 text-[0.9375rem] leading-relaxed">
              {a.demonstrated.length > 0 ? (
                <ul className="space-y-3">
                  {a.demonstrated.map((d) => (
                    <li key={d.nodeId}>
                      <p className="display-italic text-[1.0625rem] leading-snug text-ink">“{d.quote}”</p>
                      <p className="mt-0.5 text-[0.8125rem] text-ink-faint">— on {label(d.nodeId)}</p>
                    </li>
                  ))}
                </ul>
              ) : null}

              {a.rubric.length > 0 ? (
                <ul className="space-y-2">
                  {a.rubric.map((r, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <RubricMark status={r.status} />
                      <span>
                        <span className="font-medium text-ink">{r.criterion}</span>
                        <span className="ml-2 text-[0.8125rem] text-ink-faint">{r.status === "shown" ? "Shown" : r.status === "partly" ? "Partly" : "Not yet"}</span>
                        <span className="block text-ink-soft">{r.note}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {a.misconceptions.length > 0 ? (
                <ul className="space-y-2">
                  {a.misconceptions.map((m, i) => (
                    <li key={i} className="rounded-xl bg-ember-wash px-3.5 py-3">
                      <p className="eyebrow !text-ember-deep">Worth a second look</p>
                      <p className="mt-1 text-ink">{m.belief}</p>
                      <p className="mt-1 text-ink-soft">
                        <span className="font-medium text-ink">Try:</span> {m.repair}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}

              <p className="text-ink">
                <span className="eyebrow mr-2">Next</span>
                {a.nextStep}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

function RubricMark({ status }: { status: "shown" | "partly" | "not-yet" }) {
  return (
    <svg viewBox="0 0 16 16" className="mt-1 size-3.5 shrink-0 text-living" aria-hidden>
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" className={status === "not-yet" ? "text-ink-faint" : undefined} />
      {status === "shown" ? <circle cx="8" cy="8" r="6" fill="currentColor" /> : null}
      {status === "partly" ? <path d="M8 2 A6 6 0 0 0 8 14 Z" fill="currentColor" /> : null}
    </svg>
  );
}

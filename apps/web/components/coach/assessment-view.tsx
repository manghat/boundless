"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { MapNode, ProgressState } from "@/lib/learning/schemas";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { humanizeId, type PartialAssessment, type ProgressUpdate } from "./assessment";
import { READING_STAGES, RUBRIC_LABEL, STATE_LABEL, STRENGTH_LABEL } from "./copy";
import { BloomGlyph, CoachMark, RubricGlyph, StateGlyph, StrengthPips } from "./glyphs";

export type AssessPhase = "idle" | "reading" | "done" | "failed";
export type SaveState = "pending" | "saved" | "failed";

type Props = {
  assessment: PartialAssessment | undefined;
  /** 'idle' means we're showing a saved read from an earlier visit. */
  phase: AssessPhase;
  /** Why the read failed; null means the learner stopped it. */
  error: string | null;
  nodes: MapNode[];
  nodeStates?: Record<string, ProgressState>;
  save: SaveState;
  /** Updates the learner can still choose to accept (already filtered to forward moves). */
  proposals: (ProgressUpdate & { reason: string })[];
  decisions: Record<string, boolean>;
  onToggle: (nodeId: string) => void;
  accepting: boolean;
  acceptError: string | null;
  /** null until the learner has decided. */
  accepted: ProgressUpdate[] | null;
  /** A previous visit already settled this read, so there's nothing left to ask. */
  alreadyDecided: boolean;
  /** Accepting this re-check cleared the repair it came from. */
  repairCleared?: boolean;
  onAccept: () => void;
  onRetryAssess: () => void;
  onRetrySave: () => void;
  onStop: () => void;
  onBack: () => void;
  onClose: () => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export function AssessmentView(props: Props) {
  const { assessment, phase, error, nodes, nodeStates, save, proposals, decisions, onToggle, accepting, acceptError, accepted, alreadyDecided } = props;
  const reduce = useReducedMotion();
  const done = phase === "done" || phase === "idle";
  const labelOf = (id: string) => nodes.find((n) => n.id === id)?.label ?? humanizeId(id);

  const demonstrated = (assessment?.demonstrated ?? []).filter((d) => d?.nodeId);
  const rubric = (assessment?.rubric ?? []).filter((r) => r?.criterion);
  const misconceptions = (assessment?.misconceptions ?? []).filter((m) => m?.belief);
  const chosen = proposals.filter((p) => decisions[p.nodeId] !== false);
  const decided = accepted !== null || alreadyDecided;
  // Suspected misconceptions become Repair Activities when the learner accepts the read.
  const hasRepairs = done && misconceptions.length > 0;
  const headline = assessment?.headline;

  // When the learner decides, bring the moment into view.
  const momentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (accepted) momentRef.current?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, [accepted, reduce]);

  const rise = (i = 0) =>
    reduce
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: Math.min(i, 5) * 0.05, duration: 0.45, ease: EASE },
        };

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="px-5 pb-8 pt-4">
          <button
            type="button"
            onClick={props.onBack}
            className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-[0.8125rem] text-ink-faint transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to the conversation
          </button>

          {phase === "failed" && (
            <div className="mt-6" role="alert">
              <p className="eyebrow">{error === null ? "Paused" : "Not this time"}</p>
              <p className="display mt-2 text-[1.25rem] leading-snug">{error === null ? "Stopped there." : "I couldn\u2019t finish reading that."}</p>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                {error === null ? "Pick it up whenever you\u2019re ready." : `${error} `}Your conversation is safe — nothing was lost.
              </p>
            </div>
          )}

          {phase === "reading" && !headline && <ReadingState />}

          {phase !== "failed" && headline && (
            <motion.header {...rise()} className="mt-6">
              <p className="eyebrow">Here&rsquo;s my read</p>
              <h2 className="display mt-2 text-[1.3125rem] leading-snug [text-wrap:pretty]">{headline}</h2>
            </motion.header>
          )}

          {phase !== "failed" && (
            <div className="mt-9 space-y-10" aria-live="polite" aria-busy={phase === "reading"}>
              {(demonstrated.length > 0 || (done && headline)) && (
                <Section title="What you showed">
                  {demonstrated.length > 0 ? (
                    <ul className="space-y-6">
                      {demonstrated.map((d, i) => (
                        <motion.li key={`${d!.nodeId}-${i}`} {...rise(i)}>
                          <figure>
                            <div className="flex items-center justify-between gap-3">
                              <figcaption className="text-[0.9375rem] font-medium text-ink">{labelOf(d!.nodeId!)}</figcaption>
                              {d!.strength && (
                                <span className="inline-flex shrink-0 items-center gap-2 text-[0.75rem] text-ink-soft">
                                  <StrengthPips strength={d!.strength} />
                                  <span className="font-mono uppercase tracking-[0.1em]">{STRENGTH_LABEL[d!.strength]}</span>
                                </span>
                              )}
                            </div>
                            {d!.quote && (
                              <blockquote className="display-italic mt-1.5 text-[1rem] leading-snug text-ink">
                                <span aria-hidden className="mr-0.5 text-living">&ldquo;</span>
                                {d!.quote}
                                <span aria-hidden className="ml-0.5 text-living">&rdquo;</span>
                              </blockquote>
                            )}
                          </figure>
                        </motion.li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[0.9375rem] leading-relaxed text-ink-soft">
                      Nothing to lock in just yet — and that&rsquo;s genuinely useful to know. The next step below is where I&rsquo;d go.
                    </p>
                  )}
                </Section>
              )}

              {rubric.length > 0 && (
                <Section title="How it lines up">
                  <ul className="divide-y divide-rule-soft">
                    {rubric.map((r, i) => (
                      <motion.li key={i} {...rise(i)} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                        <RubricGlyph status={r!.status} className="mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="text-[0.9375rem] leading-snug text-ink">{r!.criterion}</p>
                            {r!.status && (
                              <span className="shrink-0 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-soft">{RUBRIC_LABEL[r!.status]}</span>
                            )}
                          </div>
                          {r!.note && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{r!.note}</p>}
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </Section>
              )}

              {misconceptions.length > 0 && (
                <section className="-mx-5 bg-dusk-wash/70 px-5 py-4" aria-labelledby="second-look">
                  <h3 id="second-look" className="eyebrow !text-dusk">
                    Worth a second look
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    Not mistakes — places where your words sketch a slightly different picture than the video drew.
                    {accepted === null
                      ? " When you’re done here, each one goes to the top of your Next up: a quick look, then a two-minute re-check."
                      : " They’re at the top of your Next up now."}
                  </p>
                  <ul className="mt-5 space-y-6">
                    {misconceptions.map((m, i) => (
                      <motion.li key={i} {...rise(i)}>
                        {m!.nodeId && (
                          <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-dusk/40 px-2.5 py-0.5 text-xs text-dusk">
                            <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden>
                              <circle cx="6" cy="6" r="4.5" fill="none" strokeWidth="1.2" strokeDasharray="1.8 2" className="stroke-dusk" />
                            </svg>
                            {labelOf(m!.nodeId)}
                          </p>
                        )}
                        <p className="text-[0.9375rem] leading-relaxed text-ink">{m!.belief}</p>
                        {m!.repair && (
                          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
                            <span className="font-medium text-ink">Try this: </span>
                            {m!.repair}
                          </p>
                        )}
                      </motion.li>
                    ))}
                  </ul>
                </section>
              )}

              {done && (proposals.length > 0 || accepted !== null) && !alreadyDecided && (
                <div ref={momentRef} className="scroll-mt-6">
                  {accepted === null ? (
                    <Section title="Your map" lead="Want to move it?">
                      <p className="-mt-1 mb-5 text-sm leading-relaxed text-ink-soft">
                        These are offers, not verdicts. Only what you switch on will change.
                      </p>
                      <ul className="divide-y divide-rule-soft">
                        {proposals.map((p, i) => {
                          const on = decisions[p.nodeId] !== false;
                          const from = nodeStates?.[p.nodeId];
                          return (
                            <motion.li key={p.nodeId} {...rise(i)} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                              <div className="min-w-0 flex-1">
                                <p className="text-[0.9375rem] font-medium text-ink">{labelOf(p.nodeId)}</p>
                                <p className="mt-1 inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.8125rem] text-ink-soft">
                                  {from && (
                                    <>
                                      <StateGlyph state={from} className="size-3.5" />
                                      {STATE_LABEL[from]}
                                      <ArrowRight className="size-3 text-ink-faint" aria-hidden />
                                    </>
                                  )}
                                  <StateGlyph state={p.to} className="size-3.5" />
                                  <span className={cn(on && "font-medium text-ink")}>{STATE_LABEL[p.to]}</span>
                                </p>
                                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.reason}</p>
                              </div>
                              <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5">
                                <Switch checked={on} onChange={() => onToggle(p.nodeId)} label={`Move ${labelOf(p.nodeId)} to ${STATE_LABEL[p.to]} on my map`} />
                                <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-ink-faint" aria-hidden>
                                  {on ? "Add" : "Leave"}
                                </span>
                              </div>
                            </motion.li>
                          );
                        })}
                      </ul>
                    </Section>
                  ) : (
                    <GrowthMoment accepted={accepted} labelOf={labelOf} repairCleared={props.repairCleared ?? false} />
                  )}
                </div>
              )}

              {done && alreadyDecided && (
                <p className="text-sm leading-relaxed text-ink-soft">You&rsquo;ve already decided what to do with this read — your map reflects it.</p>
              )}

              {assessment?.nextStep && (
                <motion.section {...rise()} aria-labelledby="next-step">
                  <h3 id="next-step" className="eyebrow">
                    Where I&rsquo;d go next
                  </h3>
                  <p className="display-italic mt-2 text-[1.0625rem] leading-snug text-ink">{assessment.nextStep}</p>
                </motion.section>
              )}
            </div>
          )}
        </div>
      </div>

      <Actions
        phase={phase}
        save={save}
        decided={decided}
        hasProposals={proposals.length > 0}
        hasRepairs={hasRepairs}
        chosenCount={chosen.length}
        accepting={accepting}
        acceptError={acceptError}
        onAccept={props.onAccept}
        onRetryAssess={props.onRetryAssess}
        onRetrySave={props.onRetrySave}
        onStop={props.onStop}
        onBack={props.onBack}
        onClose={props.onClose}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

function Section({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="eyebrow">{title}</h3>
      {lead && <p className="display mt-1.5 text-[1.125rem] leading-snug">{lead}</p>}
      <div className={lead ? "mt-3" : "mt-4"}>{children}</div>
    </section>
  );
}

/** While the read is being written and no headline has landed yet. */
function ReadingState() {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStage((s) => Math.min(s + 1, READING_STAGES.length - 1)), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="mt-8" role="status">
      <CoachMark active className="mb-5" />
      <p className="eyebrow">Reading your conversation</p>
      <div className="relative mt-3 min-h-[4.5rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={stage}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="display text-[1.125rem] leading-snug text-ink-soft"
          >
            {READING_STAGES[stage]}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="mt-6 space-y-2.5" aria-hidden>
        {[92, 78, 56].map((w) => (
          <div key={w} className="relative h-3 overflow-hidden rounded-full bg-paper-sunk" style={{ width: `${w}%` }}>
            <div className="shimmer absolute inset-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative h-6 w-10 shrink-0 rounded-full border transition-colors duration-200",
        checked ? "border-living bg-living" : "border-rule bg-paper-sunk",
      )}
    >
      <span
        className={cn(
          "absolute left-0.5 top-0.5 size-[1.125rem] rounded-full shadow-sm transition-transform duration-300 ease-[var(--ease-spring)]",
          checked ? "translate-x-4 bg-paper" : "translate-x-0 bg-ink-faint",
        )}
      />
    </button>
  );
}

/** The earned moment: the map moved because the learner said so. */
function GrowthMoment({ accepted, labelOf, repairCleared }: { accepted: ProgressUpdate[]; labelOf: (id: string) => string; repairCleared: boolean }) {
  const none = accepted.length === 0;
  return (
    <section aria-labelledby="growth" role="status">
      <h3 id="growth" className="eyebrow !text-living">
        {none ? "Your map" : "Done"}
      </h3>
      <p className="display mt-2 text-[1.375rem] leading-snug">{none ? "Your map stays just as it is." : "Your map just grew."}</p>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
        {none ? "No pressure — the read is saved, and you can come back to it any time." : "Your words, your call. Here’s what moved:"}
      </p>
      {repairCleared && (
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink">That idea’s cleared up — it’s off your Next up.</p>
      )}
      {!none && (
        <ul className="mt-5 space-y-3.5">
          {accepted.map((u, i) => (
            <li key={u.nodeId} className="flex items-center gap-3.5">
              <BloomGlyph delay={0.15 + i * 0.22} />
              <div className="min-w-0">
                <p className="text-[0.9375rem] font-medium text-ink">{labelOf(u.nodeId)}</p>
                <p className="text-[0.8125rem] text-ink-soft">Now {STATE_LABEL[u.to].toLowerCase()}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Actions({
  phase,
  save,
  decided,
  hasProposals,
  hasRepairs,
  chosenCount,
  accepting,
  acceptError,
  onAccept,
  onRetryAssess,
  onRetrySave,
  onStop,
  onBack,
  onClose,
}: {
  phase: AssessPhase;
  save: SaveState;
  decided: boolean;
  hasProposals: boolean;
  hasRepairs: boolean;
  chosenCount: number;
  accepting: boolean;
  acceptError: string | null;
  onAccept: () => void;
  onRetryAssess: () => void;
  onRetrySave: () => void;
  onStop: () => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const shell = "border-t border-rule-soft bg-paper-raised px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3";

  if (phase === "reading") {
    return (
      <div className={cn(shell, "flex items-center justify-between gap-3")}>
        <p className="text-[0.8125rem] text-ink-faint">Reading takes a moment — your conversation is safe.</p>
        <Button size="sm" variant="ghost" onClick={onStop}>
          Stop
        </Button>
      </div>
    );
  }

  if (phase === "failed") {
    return (
      <div className={cn(shell, "flex items-center gap-2")}>
        <Button onClick={onRetryAssess} className="flex-1">
          <RotateCcw className="size-4" aria-hidden />
          Try the read again
        </Button>
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
      </div>
    );
  }

  if (decided) {
    return (
      <div className={cn(shell, "flex items-center gap-2")}>
        <Button onClick={onClose} className="flex-1">
          See it on the map
        </Button>
        <Button variant="ghost" onClick={onBack}>
          Keep talking
        </Button>
      </div>
    );
  }

  if (!hasProposals && !hasRepairs) {
    return (
      <div className={cn(shell, "flex items-center gap-2")}>
        <Button onClick={onBack} className="flex-1">
          Keep talking it through
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>
    );
  }

  return (
    <div className={shell}>
      {save === "pending" && (
        <p className="mb-2.5 flex items-center gap-2 text-[0.8125rem] text-ink-faint" role="status">
          <span className="size-1.5 animate-breathe rounded-full bg-living" aria-hidden />
          Saving this read…
        </p>
      )}
      {save === "failed" && (
        <p className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-ink-soft" role="alert">
          I couldn&rsquo;t save this read yet, so I can&rsquo;t move your map.
          <button type="button" onClick={onRetrySave} className="font-medium text-ink underline underline-offset-4">
            Check again
          </button>
        </p>
      )}
      {acceptError && (
        <p className="mb-2.5 text-[0.8125rem] text-ember-deep" role="alert">
          {acceptError}
        </p>
      )}
      <div className="flex items-center gap-2">
        <Button onClick={onAccept} disabled={save !== "saved" || accepting} className="flex-1">
          {accepting
            ? "Moving your map…"
            : chosenCount > 0
              ? `Add ${chosenCount} to my map`
              : hasProposals
                ? "Keep my map as it is"
                : "Add to my next steps"}
        </Button>
        <Button variant="ghost" onClick={onBack}>
          Keep talking
        </Button>
      </div>
    </div>
  );
}

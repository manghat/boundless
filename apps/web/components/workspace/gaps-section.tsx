"use client";
/**
 * Gaps, kindly: Exploration Pockets. What the resources you've added won't
 * give you, what would close it, and a one-paste way to go and find it.
 * A pocket closed by an attached Resource Candidate says so, and points at
 * the window worth watching.
 */
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Check, Compass, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { canFind, clock } from "@/lib/learning/finder";
import type { Challenge } from "@/lib/learning/schemas";
import { AddResourceForm } from "./add-resource";
import { CandidateFinder, gapFinderTarget } from "./candidate-finder";
import { GAP_TYPE_WORDS, type GapView } from "./derive";
import type { WorkspaceFind } from "./types";
import { SectionHeader, SkeletonLines } from "./ui";

/** A gap as the pockets know it: named by the plan that raised it, since gap ids are only unique within one plan. */
export type PocketGap = GapView & { attachmentId: string; key: string };

export type PocketEntry = {
  gap: PocketGap;
  /** The node this gap blocks has since been demonstrated. */
  shown: boolean;
  nodeLabel: string | null;
  challenge: { challenge: Challenge; attachmentId: string } | null;
  /** A resource the learner attached to close this gap, and the window worth watching. */
  coveredBy: { attachmentId: string; title: string; window: { start: number; end: number }; planned: boolean } | null;
};

export function GapsSection({
  pockets,
  finds,
  working,
  hasPlan,
  outcomeId,
  attachedResourceIds,
  focusedGapId,
  onAttached,
  onHighlight,
  onSelectNode,
  onOpenChallenge,
}: {
  pockets: PocketEntry[];
  finds: WorkspaceFind[];
  working: boolean;
  hasPlan: boolean;
  outcomeId: string;
  attachedResourceIds: string[];
  focusedGapId: string | null;
  onAttached: (attachmentId: string) => void;
  onHighlight: (nodeIds: string[]) => void;
  onSelectNode: (nodeId: string) => void;
  onOpenChallenge: (challenge: Challenge, attachmentId: string) => void;
}) {
  const [adding, setAdding] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const open = pockets.filter((p) => !p.shown && !p.coveredBy);
  const covered = pockets.filter((p) => !p.shown && p.coveredBy);
  const closed = pockets.filter((p) => p.shown);

  return (
    <section aria-labelledby="gaps-title" className="scroll-mt-24">
      <SectionHeader
        id="gaps-title"
        title="Exploration pockets"
        lede="What your resources won’t give you yet — and what kind of thing would. None of this is a shortcoming; it’s the edge of the map."
      />

      <div className="mt-4">
        {pockets.length === 0 ? (
          working ? (
            <div className="space-y-5">
              <SkeletonLines lines={3} label="Spotting gaps" />
              <SkeletonLines lines={3} label="Spotting gaps" />
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-lg border border-dashed border-dusk/40 bg-dusk-wash/40 p-4">
              <Compass className="mt-0.5 size-4 shrink-0 text-dusk" aria-hidden />
              <div>
                <p className="display text-[1rem]">{hasPlan ? "No gaps spotted — for now." : "Gaps show up once there’s a plan."}</p>
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-soft">
                  {hasPlan
                    ? "Everything on your map has something to learn from. The real test is the challenges below — that’s where gaps tend to reveal themselves."
                    : "Once Broadly has planned a resource for your outcome, anything it can’t teach lands here with a note on where to look."}
                </p>
              </div>
            </div>
          )
        ) : (
          <ul className="space-y-2.5">
            {[...open, ...covered, ...closed].map((p) => {
              const g = p.gap;
              const isAdding = adding === g.key;
              const focused = focusedGapId === g.key;
              return (
                <li
                  key={g.key}
                  id={`gap-${g.key}`}
                  onMouseEnter={() => g.nodeId && onHighlight([g.nodeId])}
                  onMouseLeave={() => onHighlight([])}
                  className={cn("scroll-mt-28 rounded-lg border border-dashed border-dusk/40 bg-dusk-wash/30 p-3.5 transition-colors duration-500", focused && "bg-dusk-wash", p.shown && "opacity-75")}
                >
                  <div className="grid gap-3">
                    <div>
                      <p className="flex items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-dusk">
                        {p.shown || p.coveredBy ? (
                          <Check className="size-3.5" aria-hidden />
                        ) : (
                          <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                            <circle cx="8" cy="8" r="5.6" fill="none" strokeWidth="1.5" strokeDasharray="2.8 2.4" className="stroke-current" />
                          </svg>
                        )}
                        {p.shown ? "You’ve shown this" : p.coveredBy ? "Something to close it" : g.type ? GAP_TYPE_WORDS[g.type] : "A gap"}
                      </p>
                      <h3 className="display mt-1 text-[1rem] leading-snug">{g.title}</h3>
                      {g.description ? <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-soft">{g.description}</p> : null}
                      {p.nodeLabel && g.nodeId ? (
                        <button
                          type="button"
                          onClick={() => onSelectNode(g.nodeId!)}
                          className="mt-1.5 rounded-md text-[0.75rem] font-medium text-dusk underline-offset-4 hover:underline"
                        >
                          Find “{p.nodeLabel}” on the map
                        </button>
                      ) : null}
                    </div>

                    {!p.shown && p.coveredBy ? (
                      <div className="rounded-md bg-paper-raised/60 px-3 py-2.5">
                        <p className="text-[0.8125rem] leading-relaxed text-ink">
                          You added <span className="font-medium">{p.coveredBy.title}</span> for this.{" "}
                          {p.coveredBy.planned ? "The part that closes it leads your queue." : "Broadly is planning it around the part that matters."}
                        </p>
                        {p.coveredBy.planned ? (
                          <Link
                            href={`/o/${outcomeId}/watch/${p.coveredBy.attachmentId}?t=${Math.round(p.coveredBy.window.start)}`}
                            className="mt-1.5 inline-flex items-center gap-1 rounded-md text-[0.75rem] font-medium text-living underline-offset-4 hover:underline"
                          >
                            Watch {clock(p.coveredBy.window.start)}–{clock(p.coveredBy.window.end)} <ArrowRight className="size-3" aria-hidden />
                          </Link>
                        ) : null}
                      </div>
                    ) : null}

                    {!p.shown && !p.coveredBy ? (
                      <div className="space-y-2.5">
                        {g.closureTarget ? (
                          <div>
                            <p className="eyebrow">What would close it</p>
                            <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-ink">{g.closureTarget}</p>
                          </div>
                        ) : null}
                        {g.resourceCriteria ? (
                          <div>
                            <p className="eyebrow">Look for</p>
                            <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-ink">{g.resourceCriteria}</p>
                          </div>
                        ) : null}
                        {canFind(g) && !working ? (
                          <CandidateFinder
                            target={gapFinderTarget(g as PocketGap & { closureTarget: string; resourceCriteria: string })}
                            saved={finds.find((f) => f.attachmentId === g.attachmentId && f.gapId === g.id)}
                            onAttached={onAttached}
                          />
                        ) : null}
                        <div className="flex flex-wrap gap-1.5">
                          {g.resourceCriteria ? (
                            <Button size="sm" variant={isAdding ? "ghost" : "secondary"} onClick={() => setAdding(isAdding ? null : g.key)} aria-expanded={isAdding}>
                              <Plus className={cn("size-3.5 transition-transform duration-300", isAdding && "rotate-45")} aria-hidden />
                              {isAdding ? "Not now" : canFind(g) ? "Paste a link instead" : "Add a resource for this"}
                            </Button>
                          ) : null}
                          {p.challenge ? (
                            <Button size="sm" variant="secondary" onClick={() => onOpenChallenge(p.challenge!.challenge, p.challenge!.attachmentId)}>
                              {g.resourceCriteria ? "Or try: " : "Close it: "}
                              {p.challenge.challenge.title}
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <AnimatePresence initial={false}>
                    {isAdding ? (
                      <motion.div
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pt-3">
                          <p className="mb-2 text-[0.75rem] text-ink-soft">Paste a link to something that fits. It joins this same map — nothing is replaced.</p>
                          <AddResourceForm
                            outcomeId={outcomeId}
                            attachedResourceIds={attachedResourceIds}
                            autoFocus
                            placeholder="Paste a YouTube link for this gap…"
                            onAttached={(id) => {
                              setAdding(null);
                              onAttached(id);
                            }}
                          />
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
            {working ? (
              <li className="py-2" aria-hidden>
                <SkeletonLines lines={2} />
              </li>
            ) : null}
          </ul>
        )}
      </div>
    </section>
  );
}

"use client";
/**
 * Next up: a short, ordered queue mixing watching, skipping, reflecting and
 * creating. Each item says why, in one warm sentence, with an honest time.
 * Open Repair Activities lead it; one with nothing attached that teaches its
 * idea offers the Gap-Closing Finder in place. Finished items settle below —
 * the queue reorders as you move.
 */
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Compass, FastForward, PenLine, Play, RotateCcw, Sparkles, MessageCircle, Route } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Challenge, ChallengeSource } from "@/lib/learning/schemas";
import { Button } from "@/components/ui/button";
import { CandidateFinder, type FinderTarget } from "./candidate-finder";
import { QUEUE_KIND_WORDS, type QueueView } from "./derive";
import type { WorkspaceRepairFind } from "./types";
import { SkeletonLines } from "./ui";
import { SectionHead } from "@/components/ui/section-head";

export type QueueAction =
  | { type: "watch"; href: string }
  | { type: "challenge"; challenge: Challenge; attachmentId: string | null; source?: ChallengeSource }
  | { type: "gap"; gapId: string };

export type QueueEntry = {
  key: string;
  item: QueueView;
  attachmentId: string | null;
  resourceTitle: string | null;
  done: boolean;
  action: QueueAction | null;
  /** Set on a repair's re-check step: the learner can settle the repair themselves. */
  repairId?: string;
  /** Set on a repair that nothing attached really teaches: the finder looks for a short one. */
  finder?: { target: FinderTarget; saved: WorkspaceRepairFind | undefined };
};

const KIND_ICON = {
  watch: Play,
  "skip-ahead": FastForward,
  reflect: MessageCircle,
  create: Sparkles,
  explore: Compass,
  repair: RotateCcw,
  continue: Route,
} as const;

const KIND_TONE: Record<QueueView["kind"], string> = {
  watch: "bg-living-wash text-living",
  "skip-ahead": "bg-clay-wash text-ink-soft",
  reflect: "bg-ember-wash text-ember-deep",
  create: "bg-living text-paper",
  explore: "bg-dusk-wash text-dusk",
  repair: "bg-ember-wash text-ember-deep",
  continue: "bg-living text-paper",
};

const VISIBLE = 4;

export function NextUp({
  entries,
  working,
  hasAttachments,
  multi,
  onHighlight,
  onOpenChallenge,
  onFocusGap,
  onClearRepair,
  onAttached,
}: {
  entries: QueueEntry[];
  working: boolean;
  hasAttachments: boolean;
  multi: boolean;
  onHighlight: (nodeIds: string[]) => void;
  onOpenChallenge: (challenge: Challenge, attachmentId: string | null, source?: ChallengeSource) => void;
  onFocusGap: (gapId: string) => void;
  onClearRepair: (repairId: string) => void;
  /** A finder candidate was attached; the host refreshes and its plan starts streaming. */
  onAttached: (attachmentId: string) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const reduce = useReducedMotion();
  const open = entries.filter((e) => !e.done);
  const done = entries.filter((e) => e.done);
  const shown = showAll ? open : open.slice(0, VISIBLE);
  const minutes = open.reduce((n, e) => n + (e.item.minutes ?? 0), 0);

  return (
    <section aria-labelledby="next-title" className="animate-rise [animation-delay:80ms]">
      <SectionHead
        label="Next up"
        meta={open.length > 0 ? `${open.length} ${open.length === 1 ? "step" : "steps"}${minutes > 0 ? ` · ~${minutes} min` : ""}` : undefined}
      />
      <h2 id="next-title" className="sr-only">
        What to do with your time
      </h2>

      {entries.length === 0 ? (
        working ? (
          <ul className="mt-2 divide-y divide-rule-soft" aria-label="Sequencing your steps">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-start gap-3 py-3">
                <div className="size-6 shrink-0 rounded-md bg-paper-deep/70" />
                <SkeletonLines lines={2} className="flex-1 pt-1" label="Sequencing your steps" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-ui leading-relaxed text-ink-soft">
            {hasAttachments
              ? "No steps yet. Once Broadly has planned a resource for this outcome, the best next moves land here."
              : "Add a resource and your best next moves land here — with a reason for each."}
          </p>
        )
      ) : (
        <>
          <ol className="mt-1">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((e, i) => (
                <motion.li
                  key={e.key}
                  layout={reduce ? false : "position"}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : Math.min(i, 6) * 0.05 }}
                  className="border-b border-rule-soft last:border-b-0"
                >
                  <Row entry={e} lead={i === 0} multi={multi} onHighlight={onHighlight} onOpenChallenge={onOpenChallenge} onFocusGap={onFocusGap} />
                  {e.finder ? (
                    <div className="mb-3 ml-9 space-y-2">
                      <p className="text-small leading-relaxed text-ink-soft">None of your resources really teach this. Want me to find a short one?</p>
                      <CandidateFinder target={e.finder.target} saved={e.finder.saved} onAttached={onAttached} />
                    </div>
                  ) : null}
                  {e.repairId ? (
                    <Button variant="ghost" size="sm" className="-mt-2 mb-2 ml-7 h-6 px-2" onClick={() => onClearRepair(e.repairId!)}>
                      <Check className="size-3" aria-hidden /> I’ve cleared this up
                    </Button>
                  ) : null}
                </motion.li>
              ))}
            </AnimatePresence>
            {working ? (
              <li className="py-3" aria-hidden>
                <div className="flex items-start gap-3">
                  <div className="size-6 shrink-0 rounded-md bg-paper-deep/60" />
                  <SkeletonLines lines={1} className="flex-1 pt-3" />
                </div>
              </li>
            ) : null}
          </ol>

          {open.length > VISIBLE ? (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="mt-1 rounded-md text-small font-medium text-ink-soft transition-colors hover:text-ink"
              aria-expanded={showAll}
            >
              {showAll ? "Show fewer" : `Show ${open.length - VISIBLE} more`}
            </button>
          ) : null}

          {open.length === 0 ? (
            <p className="mt-3 text-ui leading-relaxed text-ink-soft">
              You’ve been through everything Broadly queued up. The challenges below are the natural next move.
            </p>
          ) : null}

          {done.length > 0 ? (
            <div className="mt-4">
              <p className="eyebrow">Already seen</p>
              <ul className="mt-2 space-y-1.5">
                {done.map((e) => (
                  <li key={e.key} className="flex items-start gap-2 text-small text-ink-faint">
                    <Check className="mt-px size-3.5 shrink-0 text-living" aria-hidden />
                    <span>{e.item.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function Row({
  entry,
  lead,
  multi,
  onHighlight,
  onOpenChallenge,
  onFocusGap,
}: {
  entry: QueueEntry;
  lead: boolean;
  multi: boolean;
  onHighlight: (nodeIds: string[]) => void;
  onOpenChallenge: (challenge: Challenge, attachmentId: string | null, source?: ChallengeSource) => void;
  onFocusGap: (gapId: string) => void;
}) {
  const { item, action } = entry;
  const Icon = item.kind === "create" && !action ? PenLine : KIND_ICON[item.kind];

  const body = (
    <>
      <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-md", KIND_TONE[item.kind])}>
        <Icon className="size-3" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-1.5 font-mono text-label uppercase tracking-[0.12em] text-ink-faint">
          {lead ? <span className="text-living">Start here</span> : null}
          {lead ? <span aria-hidden>·</span> : null}
          <span>{QUEUE_KIND_WORDS[item.kind]}</span>
          {item.minutes ? (
            <>
              <span aria-hidden>·</span>
              <span>{item.minutes} min</span>
            </>
          ) : null}
        </span>
        <span className="mt-0.5 block text-ui font-medium leading-snug text-ink">{item.title}</span>
        {item.why ? <span className="mt-0.5 block text-small leading-relaxed text-ink-soft">{item.why}</span> : null}
        {multi && entry.resourceTitle ? <span className="mt-0.5 block truncate text-caption text-ink-faint">from {entry.resourceTitle}</span> : null}
      </span>
      {action ? (
        <ArrowRight className="mt-1.5 size-3.5 shrink-0 -translate-x-1 text-ink-faint opacity-0 transition-all duration-300 group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-visible/row:translate-x-0 group-focus-visible/row:opacity-100" aria-hidden />
      ) : null}
    </>
  );

  const shared = {
    className: cn(
      "group/row -mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-lg px-2 py-3 text-left transition-colors duration-200",
      action && "hover:bg-paper-sunk/70",
    ),
    onMouseEnter: () => onHighlight(item.nodeIds),
    onMouseLeave: () => onHighlight([]),
    onFocus: () => onHighlight(item.nodeIds),
    onBlur: () => onHighlight([]),
  };

  if (action?.type === "watch") {
    return (
      <Link href={action.href} {...shared}>
        {body}
      </Link>
    );
  }
  if (action?.type === "challenge") {
    return (
      <button type="button" onClick={() => onOpenChallenge(action.challenge, action.attachmentId, action.source)} {...shared}>
        {body}
      </button>
    );
  }
  if (action?.type === "gap") {
    return (
      <button type="button" onClick={() => onFocusGap(action.gapId)} {...shared}>
        {body}
      </button>
    );
  }
  return <div {...shared}>{body}</div>;
}

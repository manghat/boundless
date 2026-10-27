"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, FastForward, MonitorPlay, SkipBack, SkipForward, Sparkles } from "lucide-react";
import type { MapEdge, MapNode, ProgressState, ResourceConcept } from "@/lib/learning/schemas";
import { LivingMap } from "@/components/map/living-map";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { FitSwatch } from "./fit-ribbon";
import {
  CHALLENGE_READY_AT,
  FIT_COPY,
  kindLabel,
  listWords,
  spanWords,
  timeRange,
  type ChallengeReadiness,
  type StudySegment,
} from "./model";

/** The pieces of the guidance rail. StudyView composes them in order. */

export function FitChip({ fit, className }: { fit: StudySegment["fit"]; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border border-rule-soft bg-paper-raised px-1.5 py-0.5 text-caption font-medium text-ink-soft",
        className,
      )}
    >
      <FitSwatch fit={fit} />
      {FIT_COPY[fit].label}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Now
// ---------------------------------------------------------------------------

export function NowCard({
  segment,
  count,
  time,
  playing,
  onPrev,
  onNext,
}: {
  segment: StudySegment;
  count: number;
  time: number;
  playing: boolean;
  onPrev: () => void;
  onNext: () => void;
}) {
  const reduce = useReducedMotion();
  const left = Math.max(0, segment.end - time);
  const into = Math.min(1, Math.max(0, (time - segment.start) / Math.max(1, segment.end - segment.start)));
  const kind = kindLabel(segment.kind);
  return (
    <section aria-label="What you're watching now">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow flex items-center gap-2">
          <span aria-hidden className={cn("size-1.5 rounded-full", playing ? "animate-breathe bg-living" : "bg-ink-faint")} />
          {playing ? "Now" : "Here"} · Part {segment.index + 1} of {count}
        </p>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous part"
            aria-keyshortcuts="["
            className="grid size-8 place-items-center rounded-full text-ink-faint transition-colors hover:bg-paper-sunk hover:text-ink"
          >
            <SkipBack className="size-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next part"
            aria-keyshortcuts="]"
            className="grid size-8 place-items-center rounded-full text-ink-faint transition-colors hover:bg-paper-sunk hover:text-ink"
          >
            <SkipForward className="size-4" />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={segment.index}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="display mt-2 text-display leading-snug">{segment.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <FitChip fit={segment.fit} />
            {kind && (
              <span className="inline-flex items-center gap-1.5 rounded border border-rule-soft px-1.5 py-0.5 text-caption text-ink-soft">
                {(segment.kind === "demonstration" || segment.kind === "worked-example") && (
                  <span aria-hidden className="size-1.5 rotate-45 rounded-[1px] bg-ink" />
                )}
                {kind}
              </span>
            )}
            <span className="font-mono text-caption tabular-nums text-ink-faint">
              {timeRange(segment)} · {left > 1 ? `${spanWords(left)} left` : "nearly there"}
            </span>
          </div>

          <div aria-hidden className="mt-3 h-0.5 overflow-hidden rounded-full bg-rule-soft">
            <div className="h-full origin-left rounded-full bg-ink-faint/60 transition-transform duration-300 ease-linear" style={{ transform: `scaleX(${into})` }} />
          </div>

          <p className="eyebrow mt-4">{segment.fit === "skip" ? "Why it's safe to skip" : "What to notice"}</p>
          <p className="display-italic mt-1 text-lead leading-snug text-ink">{segment.guidance}</p>

          {segment.onScreen && (
            <div className="mt-4 flex gap-2.5 rounded-lg bg-paper-sunk px-3 py-2.5">
              <MonitorPlay className="mt-0.5 size-4 shrink-0 text-ink-faint" aria-hidden />
              <div className="min-w-0">
                <p className="eyebrow">On screen</p>
                <p className="mt-0.5 text-ui leading-relaxed text-ink-soft">{segment.onScreen}</p>
              </div>
            </div>
          )}

          <p className="mt-3 text-ui leading-relaxed text-ink-soft">{segment.summary}</p>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Skip
// ---------------------------------------------------------------------------

export function SkipNotice({
  seconds,
  toTitle,
  onSkip,
  onStay,
}: {
  seconds: number;
  toTitle: string | null;
  onSkip: () => void;
  onStay: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div className="mt-4 rounded-lg bg-clay-wash px-3 py-2.5">
        <p className="text-ui font-medium">You can skip {spanWords(seconds)} here.</p>
        <p className="mt-0.5 text-ui leading-snug text-ink-soft">
          {toTitle ? <>Next up that’s for you: “{toTitle}”.</> : "That's everything that's for you in this video."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={onSkip}>
            <FastForward className="size-3.5" aria-hidden />
            {toTitle ? `Skip ${spanWords(seconds)}` : "Skip to the end"}
          </Button>
          <Button size="sm" variant="ghost" onClick={onStay}>
            I’ll watch it anyway
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Up next
// ---------------------------------------------------------------------------

export function UpNext({ next, time, onJump }: { next: StudySegment; time: number; onJump: () => void }) {
  const until = next.start - time;
  return (
    <section aria-label="Coming up">
      <button
        type="button"
        onClick={onJump}
        className="group -mx-2 block w-[calc(100%+1rem)] rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-paper-sunk"
      >
        <p className="eyebrow">Coming up{until > 1 ? ` · in ${spanWords(until)}` : ""}</p>
        <div className="mt-2 flex items-start gap-3">
          <FitSwatch fit={next.fit} className="mt-1.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-ui font-medium leading-snug">{next.title}</p>
            <p className={cn("mt-0.5 text-ui leading-snug", next.fit === "skip" ? "text-ink-faint" : "text-ink-soft")}>
              {next.fit === "skip" ? `Skippable — ${lowerFirst(next.guidance)}` : next.guidance}
            </p>
          </div>
          <ArrowRight className="mt-1 size-4 shrink-0 text-ink-faint transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
        </div>
      </button>
    </section>
  );
}

function lowerFirst(s: string) {
  return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
}

// ---------------------------------------------------------------------------
// On your map
// ---------------------------------------------------------------------------

const STATE_WORDS: Record<ProgressState, string> = {
  "not-yet": "not yet",
  "in-view": "in view",
  engaged: "engaged",
  demonstrated: "demonstrated",
};
export const stateWords = (s: ProgressState) => STATE_WORDS[s];

export function MapGlance({
  nodes,
  edges,
  states,
  highlight,
  celebrate,
  gapNodeIds,
  concepts,
  mapNodeIds,
  note,
}: {
  nodes: MapNode[];
  edges: MapEdge[];
  states: Record<string, ProgressState>;
  highlight: string[];
  celebrate: string[];
  gapNodeIds: string[];
  /** The concepts this stretch teaches. */
  concepts: ResourceConcept[];
  mapNodeIds: Set<string>;
  note: string | null;
}) {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="study-map-h">
      <h3 id="study-map-h" className="eyebrow">On your map</h3>
      <div className="mt-2 h-40 overflow-hidden rounded-[var(--radius-card)] bg-paper-sunk/70">
        {nodes.length ? (
          <LivingMap
            variant="mini"
            nodes={nodes}
            edges={edges}
            states={states}
            highlight={highlight}
            celebrate={celebrate}
            gapNodeIds={gapNodeIds}
            className="size-full"
          />
        ) : (
          <p className="grid h-full place-items-center px-6 text-center text-body text-ink-faint">Your map will fill in here as you watch.</p>
        )}
      </div>

      {concepts.length > 0 ? (
        <>
          <p className="mt-3 text-ui text-ink-soft">Ideas in this stretch</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {concepts.map((c) => {
              const onMap = mapNodeIds.has(c.id);
              return (
                <li
                  key={c.id}
                  title={c.description}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-caption",
                    onMap ? "border-living/30 bg-living-wash text-ink" : "border-rule-soft text-ink-soft",
                  )}
                >
                  <span aria-hidden className={cn("size-1.5 rounded-full", onMap ? "bg-living" : "border border-ink-faint")} />
                  {c.label}
                  {onMap && <span className="sr-only"> (on your map)</span>}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-ui text-ink-faint">No new ideas in this stretch — it’s framing, not teaching.</p>
      )}

      <div aria-live="polite" className="min-h-6">
        <AnimatePresence mode="wait">
          {note && (
            <motion.p
              key={note}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center gap-2 text-ui font-medium text-living"
            >
              <Sparkles className="size-3.5 shrink-0" aria-hidden />
              {note}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Try it yourself
// ---------------------------------------------------------------------------

export function ChallengeOffers({
  offers,
  onOpen,
}: {
  offers: ChallengeReadiness[];
  onOpen: (offer: ChallengeReadiness) => void;
}) {
  const reduce = useReducedMotion();
  if (!offers.length) return null;
  const ordered = [...offers].sort((a, b) => Number(b.ready) - Number(a.ready));
  return (
    <section aria-labelledby="study-try-h">
      <h3 id="study-try-h" className="eyebrow">Try it yourself</h3>
      <div aria-live="polite" className="sr-only">
        {offers.filter((o) => o.ready).map((o) => `Ready when you are: ${o.challenge.title}.`).join(" ")}
      </div>
      <ul className="mt-3 space-y-2.5">
        {ordered.map((o) => (
          <motion.li
            key={o.challenge.id}
            layout={!reduce}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className={cn("rounded-lg px-3 py-2.5", o.ready ? "bg-living-wash" : "bg-paper-sunk/70")}
          >
            {o.ready ? (
              <>
                <p className="text-ui text-ink-soft">
                  {o.nodeLabels.length
                    ? `You've just spent time with ${listWords(o.nodeLabels.slice(0, 2))}.`
                    : "You've seen enough of this to put it to work."}
                </p>
                <p className="display mt-0.5 text-lead leading-snug">{o.challenge.title}</p>
                <p className="mt-1 text-ui leading-snug text-ink-soft">{o.challenge.payoff}</p>
                <Button size="sm" className="mt-2" onClick={() => onOpen(o)}>
                  Give it a go <ArrowRight className="size-3.5" aria-hidden />
                </Button>
              </>
            ) : (
              <>
                <p className="text-ui font-medium text-ink-soft">{o.challenge.title}</p>
                <p className="mt-0.5 text-ui leading-snug text-ink-faint">
                  {o.watched >= CHALLENGE_READY_AT * 0.5 ? "Getting close — " : "Opens up "}
                  {o.nodeLabels.length
                    ? `once you've watched the parts on ${listWords(o.nodeLabels.slice(0, 2))}.`
                    : "once you've watched most of the good parts."}
                </p>
              </>
            )}
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

/** A gentle nudge under the ribbon at a natural pause. */
/**
 * After watching, Broadly may offer engaged on what was watched. Watching
 * leaves only a watched mark; the learner decides whether it moves.
 */
export function EngagedOffer({
  labels,
  busy,
  onAccept,
  onDecline,
}: {
  labels: string[];
  busy: boolean;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const reduce = useReducedMotion();
  const named = labels.length > 3 ? `${listWords(labels.slice(0, 2))} and ${labels.length - 2} more` : listWords(labels);
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div role="group" aria-label="Mark as engaged" className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-paper-raised px-3 py-2.5">
        <div className="min-w-0 flex-1 basis-60">
          <p className="text-ui text-ink-soft">You&rsquo;ve watched {named}. Following along isn&rsquo;t the same as holding it, so it&rsquo;s your call.</p>
          <p className="display mt-0.5 text-lead leading-snug">Call {labels.length > 1 ? "them" : "it"} engaged on your map?</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" onClick={onAccept} disabled={busy}>
            Yes, engaged
          </Button>
          <Button size="sm" variant="ghost" onClick={onDecline} disabled={busy}>
            Not yet
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export function ChallengeNudge({
  offer,
  onOpen,
  onDismiss,
}: {
  offer: ChallengeReadiness;
  onOpen: () => void;
  onDismiss: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-living-wash px-3 py-2.5">
        <div className="min-w-0 flex-1 basis-60">
          <p className="text-ui text-ink-soft">
            {offer.nodeLabels.length
              ? `You've just spent time with ${listWords(offer.nodeLabels.slice(0, 2))}.`
              : "You've seen enough of this to put it to work."}
          </p>
          <p className="display mt-0.5 text-lead leading-snug">{offer.challenge.title}?</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" onClick={onOpen}>
            Give it a go <ArrowRight className="size-3.5" aria-hidden />
          </Button>
          <Button size="sm" variant="ghost" onClick={onDismiss}>
            Not now
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

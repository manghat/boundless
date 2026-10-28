"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { History } from "lucide-react";
import type { Learner } from "@/lib/learner";
import { deriveNodeStates, formatTime, resourceCoverage } from "@/lib/learning/map";
import type {
  Challenge,
  ConfidenceSignal,
  CoverageRanges,
  MapEdge,
  MapNode,
  MapProgress,
  OutcomePlan,
  ProgressState,
  ResourceConcept,
  ResourceSegment,
} from "@/lib/learning/schemas";
import { AppHeader } from "@/components/shell/app-header";
import { CoachPanel } from "@/components/coach/coach-panel";
import { cn } from "@/lib/cn";
import { FitRibbon } from "./fit-ribbon";
import type { EngagedOfferItem } from "@/lib/learning/watching";
import { PractiseOffer } from "@/components/practice/practise-offer";
import { ChallengeNudge, ChallengeOffers, EngagedOffer, MapGlance, NowCard, SkipNotice, stateWords, UpNext } from "./guidance-rail";
import {
  buildStudySegments,
  challengeReadiness,
  coveragePhrase,
  segmentAt,
  skipRun,
  spanWords,
  worthYourTime,
  type ChallengeReadiness,
} from "./model";
import { SegmentOutline } from "./segment-outline";
import { StudyHeader } from "./study-header";
import { Switch } from "./switch";
import { usePlaybackTracker } from "./use-playback-tracker";
import { GapOffer } from "./gap-offer";
import { gapsToOffer, type GapUntangle } from "@/lib/learning/gap-untangle";
import type { UntangleGap } from "@/lib/learning/untangle";
import { useYouTubePlayer } from "./use-youtube-player";
import { VideoStage } from "./video-stage";

export type StudyData = {
  learner: Learner;
  outcome: { id: string; label: string; nodes: MapNode[]; edges: MapEdge[]; progress: MapProgress };
  attachment: {
    id: string;
    plan: OutcomePlan;
    coverage: CoverageRanges;
    planStale: boolean;
    /** The window this was added for, when it came from a Resource Candidate. */
    focus: { start: number; end: number } | null;
  };
  resource: {
    id: string;
    title: string;
    author: string | null;
    url: string;
    externalId: string;
    thumbnailUrl: string | null;
    durationSeconds: number | null;
    segments: ResourceSegment[];
    concepts: ResourceConcept[];
  };
  /** What Broadly may offer to raise to engaged from what the learner has watched. */
  engagedOffer: EngagedOfferItem[];
  /** Signed in, so practice is on offer once the video is watched. Absent counts as no. */
  canPractise?: boolean;
  /** The outcome's gaps an Untangle can teach, and how those already in its Untangle link to it. */
  gaps: { all: UntangleGap[]; untangles: Record<string, GapUntangle>; hasUntangle: boolean };
  start: { at: number; source: "link" | "resume" | "top" };
};

const RANK: Record<ProgressState, number> = { "not-yet": 0, "in-view": 1, engaged: 2, demonstrated: 3 };
const CONFIDENCE_WORDS: Record<ConfidenceSignal, string> = {
  tentative: "A tentative read",
  "fairly-sure": "Fairly sure",
  confident: "Confident",
};
const AUTO_SKIP_KEY = "broadly-study-auto-skip";
/**
 * On large screens the video is sized by height as well as width, so the
 * stage never crowds the outline out of a short window. The 20rem is the top
 * bar, the ribbon and its legend, and a glimpse of what's beneath.
 */
const STAGE_WIDTH = "lg:mx-auto lg:w-full lg:max-w-[max(28rem,calc((100dvh-20rem)*16/9))]";

export function StudyView({ data }: { data: StudyData }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { learner, outcome, attachment, resource } = data;
  const plan = attachment.plan;

  const segments = useMemo(() => buildStudySegments(resource.segments, plan), [resource.segments, plan]);
  const lastEnd = segments[segments.length - 1]?.end ?? 0;

  const player = useYouTubePlayer({
    videoId: resource.externalId,
    startAt: data.start.at,
    autoplay: data.start.source === "link",
  });
  const { time, state } = player;
  const playing = state === "playing" || state === "buffering";
  const total = player.duration > 0 ? player.duration : Math.max(resource.durationSeconds ?? 0, lastEnd);

  // Watching never moves Progress State: only the learner accepting an offer does.
  const [progress, setProgress] = useState<MapProgress>(outcome.progress);
  const [engaged, setEngaged] = useState<EngagedOfferItem[]>(data.engagedOffer);
  const { coverage } = usePlaybackTracker({
    attachmentId: attachment.id,
    initialCoverage: attachment.coverage,
    time,
    state,
    duration: player.duration,
    storedDuration: resource.durationSeconds,
    onOffer: setEngaged,
  });
  const [answering, setAnswering] = useState(false);
  const answerEngaged = async (accept: boolean) => {
    if (!engaged.length || answering) return;
    setAnswering(true);
    try {
      const res = await fetch(`/api/outcomes/${outcome.id}/engaged-offer`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ nodeIds: engaged.map((o) => o.nodeId), accept }),
      });
      if (!res.ok) return;
      const reply = (await res.json()) as { progress: MapProgress; offer: EngagedOfferItem[] };
      setProgress(reply.progress);
      setEngaged(reply.offer);
      router.refresh();
    } finally {
      setAnswering(false);
    }
  };

  const current = segmentAt(segments, time)!;
  const next = segments[current.index + 1] ?? null;

  // --- Skipping ---------------------------------------------------------------
  const [holdRun, setHoldRun] = useState<number | null>(null);
  const [autoSkip, setAutoSkipState] = useState(false);
  const run = current.fit === "skip" ? skipRun(segments, current.index) : null;
  const skipOffered = run !== null && holdRun !== run.endsAt;

  useEffect(() => {
    try {
      setAutoSkipState(localStorage.getItem(AUTO_SKIP_KEY) === "1");
    } catch {}
  }, []);
  const setAutoSkip = (on: boolean) => {
    setAutoSkipState(on);
    try {
      localStorage.setItem(AUTO_SKIP_KEY, on ? "1" : "0");
    } catch {}
  };

  /** A deliberate seek: if it lands in skippable material, don't fight the learner about it. */
  const seekTo = useCallback(
    (t: number) => {
      const seg = segmentAt(segments, t);
      setHoldRun(seg && seg.fit === "skip" ? skipRun(segments, seg.index).endsAt : null);
      player.seek(t, { play: state !== "paused" });
    },
    [segments, player, state],
  );
  const jumpTo = useCallback(
    (index: number) => {
      const seg = segments[index];
      if (seg) seekTo(seg.start);
    },
    [segments, seekTo],
  );
  const goPrev = () => (time - current.start > 3 ? jumpTo(current.index) : jumpTo(Math.max(0, current.index - 1)));
  const goNext = () => jumpTo(Math.min(segments.length - 1, current.index + 1));

  const skipNow = () => {
    if (!run) return;
    player.seek(run.endsAt, { play: true });
    setHoldRun(null);
  };

  const [note, setNote] = useState<string | null>(null);
  const noteTimer = useRef<number | undefined>(undefined);
  const flashNote = useCallback((text: string) => {
    setNote(text);
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(null), 7000);
  }, []);

  useEffect(() => {
    if (!autoSkip || state !== "playing" || !run || holdRun === run.endsAt) return;
    flashNote(`Skipped ${spanWords(run.endsAt - time)} for you.`);
    player.seek(run.endsAt, { play: true });
  }, [autoSkip, state, run?.endsAt, holdRun]);

  // --- Keyboard: [ and ] move between parts ---------------------------------
  const keysRef = useRef({ goPrev, goNext });
  keysRef.current = { goPrev, goNext };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName))) return;
      if (e.key === "[") keysRef.current.goPrev();
      else if (e.key === "]") keysRef.current.goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // --- The map, alive while you watch ----------------------------------------
  const states = useMemo(
    () =>
      deriveNodeStates({ nodes: outcome.nodes, progress }),
    [outcome.nodes, progress],
  );
  const [celebrate, setCelebrate] = useState<string[]>([]);
  const celebrateTimer = useRef<number | undefined>(undefined);
  const flashCelebrate = useCallback((ids: string[]) => {
    setCelebrate(ids);
    window.clearTimeout(celebrateTimer.current);
    celebrateTimer.current = window.setTimeout(() => setCelebrate([]), 5200);
  }, []);
  useEffect(
    () => () => {
      window.clearTimeout(noteTimer.current);
      window.clearTimeout(celebrateTimer.current);
    },
    [],
  );

  const prevStates = useRef(states);
  useEffect(() => {
    const rose: string[] = [];
    for (const [id, st] of Object.entries(states)) {
      const before = prevStates.current[id];
      if (before && RANK[st] > RANK[before]) rose.push(id);
    }
    prevStates.current = states;
    if (!rose.length) return;
    flashCelebrate(rose);
    const first = outcome.nodes.find((n) => n.id === rose[0]);
    if (first) {
      flashNote(
        rose.length > 1
          ? `“${first.label}” and ${rose.length - 1} more moved forward on your map.`
          : `“${first.label}” moved to ${stateWords(states[first.id]!)} on your map.`,
      );
    }
  }, [states, outcome.nodes, flashCelebrate, flashNote]);

  const nodeIds = useMemo(() => new Set(outcome.nodes.map((n) => n.id)), [outcome.nodes]);
  const highlight = current.conceptIds.filter((id) => nodeIds.has(id));
  const gapNodeIds = useMemo(() => plan.gaps.map((g) => g.nodeId).filter((id): id is string => Boolean(id)), [plan.gaps]);
  const currentConcepts = current.conceptIds
    .map((id) => resource.concepts.find((c) => c.id === id))
    .filter((c): c is ResourceConcept => Boolean(c));

  // --- Challenges ------------------------------------------------------------
  const offers = useMemo(
    () => challengeReadiness({ plan, segments, coverage, nodes: outcome.nodes }),
    [plan, segments, coverage, outcome.nodes],
  );
  const [dismissed, setDismissed] = useState<Set<string>>(() => new Set());
  const [active, setActive] = useState<{ challenge: Challenge; segmentIndex: number } | null>(null);
  const [coachOpen, setCoachOpen] = useState(false);
  const nudge =
    !playing && state !== "unstarted" && !coachOpen ? offers.find((o) => o.ready && !dismissed.has(o.challenge.id)) ?? null : null;

  const openChallenge = (o: ChallengeReadiness) => {
    player.pause();
    setActive({ challenge: o.challenge, segmentIndex: o.segmentIndex ?? current.index });
    setCoachOpen(true);
  };

  // --- Where we started ------------------------------------------------------
  const [startNote, setStartNote] = useState(data.start.source !== "top");
  useEffect(() => {
    if (!startNote) return;
    const id = window.setTimeout(() => setStartNote(false), 12000);
    return () => window.clearTimeout(id);
  }, [startNote]);

  // --- Header ---------------------------------------------------------------
  const watchedShare = resourceCoverage(plan, resource.segments, coverage);

  const worth = worthYourTime(segments);

  // Untangle it: Prerequisite Gaps before watching, Coverage Gaps at the close.
  const gapMoment = state === "unstarted" ? "before" : state === "ended" || (!playing && lastEnd > 0 && time >= lastEnd - 2) ? "close" : null;
  const gapOffers = gapMoment ? gapsToOffer(data.gaps.all, gapMoment, data.gaps.untangles) : [];

  return (
    <>
      <AppHeader learner={learner}>
        <StudyHeader
          outcomeId={outcome.id}
          outcomeLabel={outcome.label}
          fraction={watchedShare}
          phrase={coveragePhrase(watchedShare)}
        />
      </AppHeader>

      {/* On large screens the view is a fixed frame: the stage holds still, the
          outline beneath it and the guidance beside it scroll on their own. */}
      <main className="mx-auto max-w-[88rem] px-4 pb-20 sm:px-6 lg:h-[calc(100dvh-3rem)] lg:pb-0">
        <div className="grid lg:h-full lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-8 xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-x-10">
          {/* The stage: on small screens it stays put while the guidance scrolls beneath. */}
          <div className="sticky top-12 z-20 -mx-4 bg-paper px-4 pt-3 pb-3 sm:-mx-6 sm:px-6 lg:static lg:col-start-1 lg:row-start-1 lg:mx-0 lg:bg-transparent lg:px-0 lg:pt-4 lg:pb-0 [@media(max-height:560px)]:static">
            <div className={cn(STAGE_WIDTH, "lg:border-b lg:border-rule-soft lg:pb-3")}>
              <VideoStage
                containerRef={player.containerRef}
                status={player.status}
                error={player.error}
                thumbnailUrl={resource.thumbnailUrl}
                title={resource.title}
                watchUrl={resource.url}
                onRetry={player.retry}
                skip={
                  skipOffered && run
                    ? {
                        label: run.targetIndex === null ? "Skip to the end" : `Skip ${spanWords(run.endsAt - time)}`,
                        onSkip: skipNow,
                        onStay: () => setHoldRun(run.endsAt),
                      }
                    : null
                }
              />
              <FitRibbon
                className="mt-3"
                segments={segments}
                total={total}
                time={time}
                coverage={coverage}
                currentIndex={current.index}
                playing={playing}
                focus={attachment.focus}
                onSeek={seekTo}
              />
            </div>
          </div>

          {/* Guidance follows the playhead. */}
          <aside
            aria-label="Guidance for what you're watching"
            className="pt-5 pb-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:relative lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:border-l lg:border-rule-soft lg:pt-4 lg:pb-0 lg:pl-6"
          >
            <div className="flex flex-col gap-5 lg:pr-1 lg:pb-6 [&>*+*]:border-t [&>*+*]:border-rule-soft [&>*+*]:pt-5">
              <div>
                <NowCard
                  segment={current}
                  count={segments.length}
                  time={time}
                  playing={playing}
                  onPrev={goPrev}
                  onNext={goNext}
                />
                <AnimatePresence initial={false}>
                  {skipOffered && run && (
                    <SkipNotice
                      key="skip"
                      seconds={Math.max(1, run.endsAt - time)}
                      toTitle={run.targetIndex === null ? null : (segments[run.targetIndex]?.title ?? null)}
                      onSkip={skipNow}
                      onStay={() => setHoldRun(run.endsAt)}
                    />
                  )}
                </AnimatePresence>
              </div>

              {next && <UpNext next={next} time={time} onJump={() => jumpTo(next.index)} />}

              <MapGlance
                nodes={outcome.nodes}
                edges={outcome.edges}
                states={states}
                highlight={highlight}
                celebrate={celebrate}
                gapNodeIds={gapNodeIds}
                concepts={currentConcepts}
                mapNodeIds={nodeIds}
                note={note}
              />

              <ChallengeOffers offers={offers} onOpen={openChallenge} />

              <Switch
                checked={autoSkip}
                onChange={setAutoSkip}
                label="Skip the skippable for me"
                hint="Jumps past parts marked skippable while you play. Seek into one yourself and it stays."
              />

              <p className="hidden text-caption text-ink-faint lg:block">
                <kbd className="rounded border border-rule bg-paper-raised px-1.5 font-mono">[</kbd>{" "}
                <kbd className="rounded border border-rule bg-paper-raised px-1.5 font-mono">]</kbd> hop between parts.
              </p>
            </div>
          </aside>

          {/* Everything beneath the video. */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:relative lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
            <div className={cn(STAGE_WIDTH, "lg:pb-10")}>
              <AnimatePresence initial={false}>
                {nudge && (
                  <ChallengeNudge
                    key={nudge.challenge.id}
                    offer={nudge}
                    onOpen={() => openChallenge(nudge)}
                    onDismiss={() => setDismissed((d) => new Set(d).add(nudge.challenge.id))}
                  />
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {!playing && !coachOpen && !nudge && engaged.length > 0 && (
                  <EngagedOffer
                    key="engaged"
                    labels={engaged.map((o) => o.label)}
                    busy={answering}
                    onAccept={() => void answerEngaged(true)}
                    onDecline={() => void answerEngaged(false)}
                  />
                )}
              </AnimatePresence>

              {gapMoment && gapOffers.length > 0 && !coachOpen ? (
                <GapOffer
                  outcomeId={outcome.id}
                  moment={gapMoment}
                  offered={gapOffers}
                  allGaps={data.gaps.all}
                  untangles={data.gaps.untangles}
                  hasUntangle={data.gaps.hasUntangle}
                />
              ) : null}

              {/* After watching: a few problems on what this video met, while it's fresh. */}
              {gapMoment === "close" && data.canPractise && !coachOpen && watchedShare > 0 ? (
                <PractiseOffer
                  className="mt-4"
                  outcomeId={outcome.id}
                  body={{ from: "video", resourceId: resource.id }}
                  eyebrow="Offered after the video"
                  title="Try a few problems on it while it's fresh?"
                  line="They won't copy the video's own example. What you just watched counts as met, so these are marked recent: we'll come back to them after a gap."
                />
              ) : null}

              <AnimatePresence initial={false}>
                {startNote && (
                  <motion.div
                    key="start"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-ink-soft">
                      <History className="size-3.5 text-ink-faint" aria-hidden />
                      {data.start.source === "resume"
                        ? `Picked up at ${formatTime(data.start.at)}, where you left off.`
                        : `Jumped to ${formatTime(data.start.at)} — where your queue pointed.`}
                      <button
                        type="button"
                        onClick={() => {
                          seekTo(0);
                          setStartNote(false);
                        }}
                        className="font-medium text-ink underline underline-offset-4 hover:text-living"
                      >
                        Start from the top
                      </button>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <header className="mt-6 border-t border-rule-soft pt-5 lg:mt-5 lg:border-t-0 lg:pt-0">
                <h1 className="display text-display leading-snug font-medium">{resource.title}</h1>
                <p className="mt-1 text-small text-ink-soft">
                  {resource.author && <span>{resource.author}</span>}
                  {resource.author && worth && <span aria-hidden> · </span>}
                  {worth && <span>{worth}</span>}
                </p>
                <p className="display-italic mt-3 max-w-2xl text-lead leading-snug">{plan.fit.headline}</p>
                <details className="group mt-2 max-w-2xl">
                  <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md text-small font-medium text-ink-soft transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
                    <span className="underline underline-offset-4">Why we think so</span>
                    <span aria-hidden className="transition-transform duration-200 group-open:rotate-90">›</span>
                  </summary>
                  <div className="mt-2 space-y-2 text-ui leading-relaxed text-ink-soft">
                    <p>{plan.fit.rationale}</p>
                    {plan.fit.salvage && <p>{plan.fit.salvage}</p>}
                    <p className="eyebrow">{CONFIDENCE_WORDS[plan.fit.confidence]}</p>
                  </div>
                </details>
                {attachment.planStale && (
                  <p className="mt-3 max-w-2xl text-small text-ink-soft">
                    This plan was made for your earlier wording of the outcome.{" "}
                    <Link href={`/o/${outcome.id}`} className="font-medium text-ink underline underline-offset-4 hover:text-living">
                      Refresh it from your workspace
                    </Link>
                    .
                  </p>
                )}
              </header>

              <div className="mt-8">
                <SegmentOutline
                  segments={segments}
                  coverage={coverage}
                  currentIndex={current.index}
                  playing={playing}
                  onJump={jumpTo}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {active && (
        <CoachPanel
          outcomeId={outcome.id}
          outcomeLabel={outcome.label}
          attachmentId={attachment.id}
          challenge={active.challenge}
          nodes={outcome.nodes}
          nodeStates={states}
          segmentIndex={active.segmentIndex}
          open={coachOpen}
          onOpenChange={setCoachOpen}
          onProgressAccepted={(updates) => {
            flashCelebrate(updates.map((u) => u.nodeId));
            flashNote("Your map just grew.");
            router.refresh();
          }}
        />
      )}
    </>
  );
}

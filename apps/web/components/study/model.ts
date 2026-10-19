/**
 * Pure Study View logic — no IO, no React. Shared by the ribbon, the guidance
 * rail and the challenge offers, and covered by model.test.ts.
 */
import { coveredFraction, formatTime } from "@/lib/learning/map";
import type {
  Challenge,
  CoverageRanges,
  MapNode,
  OutcomePlan,
  ResourceSegment,
  SegmentFit,
} from "@/lib/learning/schemas";

/** A resource segment joined with its outcome-specific fit and guidance. */
export type StudySegment = ResourceSegment & {
  index: number;
  fit: SegmentFit;
  guidance: string;
};

export function buildStudySegments(segments: ResourceSegment[], plan: OutcomePlan): StudySegment[] {
  const byIndex = new Map(plan.segments.map((s) => [s.index, s]));
  return segments.map((seg, index) => {
    const p = byIndex.get(index);
    return { ...seg, index, fit: p?.fit ?? "useful", guidance: p?.guidance?.trim() || seg.summary };
  });
}

/** The segment the playhead is in; before the first start / in a gap, the latest one that began. */
export function segmentAt(segments: StudySegment[], t: number): StudySegment | null {
  if (!segments.length) return null;
  let found = segments[0]!;
  for (const s of segments) {
    if (s.start <= t + 0.05) found = s;
    else break;
  }
  return found;
}

/**
 * Where a "skip ahead" lands: the start of the first worthwhile segment after
 * the current run of skippable ones (or the end of the resource).
 */
export function skipRun(segments: StudySegment[], index: number): { endsAt: number; targetIndex: number | null } {
  let i = index;
  while (segments[i]?.fit === "skip") i += 1;
  const target = segments[i];
  if (target) return { endsAt: target.start, targetIndex: i };
  const last = segments[segments.length - 1];
  return { endsAt: last?.end ?? 0, targetIndex: null };
}

export function isDemonstration(s: Pick<ResourceSegment, "kind">) {
  return s.kind === "demonstration" || s.kind === "worked-example";
}

export const FIT_COPY: Record<SegmentFit, { label: string; blurb: string }> = {
  core: { label: "Core", blurb: "Worth your full attention" },
  useful: { label: "Useful", blurb: "Worth a watch, with a lighter touch" },
  skip: { label: "Skippable", blurb: "Safe to skip for what you're after" },
};

const KIND_COPY: Partial<Record<ResourceSegment["kind"], string>> = {
  demonstration: "Demonstration",
  "worked-example": "Worked example",
  recap: "Recap",
  tangent: "Tangent",
  sponsor: "Sponsor",
  intro: "Intro",
  outro: "Outro",
};

/** A quiet label for the segment's kind; plain concept segments get none. */
export function kindLabel(kind: ResourceSegment["kind"]): string | null {
  return KIND_COPY[kind] ?? null;
}

/** "1m 34s", "48s", "2m" */
export function spanWords(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (!m) return `${r}s`;
  return r ? `${m}m ${r}s` : `${m}m`;
}

export function timeRange(seg: Pick<ResourceSegment, "start" | "end">) {
  return `${formatTime(seg.start)}–${formatTime(seg.end)}`;
}

/** How much of one segment the learner has watched, in words rather than percent. */
export function watchedWords(fraction: number): "Not yet" | "Part-way" | "Watched" {
  if (fraction >= 0.6) return "Watched";
  if (fraction >= 0.15) return "Part-way";
  return "Not yet";
}

/** Whole-resource coverage (0..1 of the non-skip segments) as a warm phrase. */
export function coveragePhrase(fraction: number): string {
  if (fraction <= 0.01) return "Not started yet";
  if (fraction < 0.25) return "Just getting going";
  if (fraction < 0.5) return "Getting somewhere";
  if (fraction < 0.75) return "About halfway through what matters";
  if (fraction < 0.97) return "Most of what matters";
  return "All of what matters, seen";
}

/** "14 of the 18 minutes are worth your time" — the candid summary of the fit. */
export function worthYourTime(segments: StudySegment[]): string {
  const total = segments.reduce((a, s) => a + (s.end - s.start), 0);
  const worth = segments.reduce((a, s) => a + (s.fit === "skip" ? 0 : s.end - s.start), 0);
  const tm = Math.max(1, Math.round(total / 60));
  const wm = Math.max(1, Math.round(worth / 60));
  if (!total) return "";
  if (worth >= total - 30) return `All ${tm} minutes earn their place`;
  if (worth < 30) return "Not much here is for you";
  return `${wm} of the ${tm} minutes are worth your time`;
}

// ---------------------------------------------------------------------------
// Challenge offers
// ---------------------------------------------------------------------------

/** Share of a challenge's teaching segments the learner must have watched. */
export const CHALLENGE_READY_AT = 0.6;

export type ChallengeReadiness = {
  challenge: Challenge;
  /** 0..1 — how much of what the challenge draws on has been watched. */
  watched: number;
  ready: boolean;
  /** The last segment that teaches the challenge's nodes (context for the coach). */
  segmentIndex: number | null;
  /** Labels of the map nodes it draws on, for warm copy. */
  nodeLabels: string[];
};

/**
 * A challenge is offered once the learner has watched most of the segments
 * that teach its nodes. When no segment names the nodes (ids can drift
 * between resource concepts and the merged map), we fall back to how much of
 * the worthwhile stretch has been seen overall.
 */
export function challengeReadiness(input: {
  plan: OutcomePlan;
  segments: StudySegment[];
  coverage: CoverageRanges;
  nodes: MapNode[];
}): ChallengeReadiness[] {
  const { plan, segments, coverage, nodes } = input;
  const labelOf = new Map(nodes.map((n) => [n.id, n.label]));
  const worthwhile = segments.filter((s) => s.fit !== "skip");
  const overall = weightedWatched(worthwhile, coverage);

  return plan.challenges.map((challenge) => {
    const wanted = new Set(challenge.nodeIds);
    const teaching = worthwhile.filter((s) => s.conceptIds.some((c) => wanted.has(c)));
    const watched = teaching.length ? weightedWatched(teaching, coverage) : overall;
    const segmentIndex = teaching.length ? teaching[teaching.length - 1]!.index : null;
    return {
      challenge,
      watched,
      ready: watched >= CHALLENGE_READY_AT,
      segmentIndex,
      nodeLabels: challenge.nodeIds.map((id) => labelOf.get(id)).filter((l): l is string => Boolean(l)),
    };
  });
}

function weightedWatched(segments: StudySegment[], coverage: CoverageRanges): number {
  let total = 0;
  let seen = 0;
  for (const s of segments) {
    const len = s.end - s.start;
    total += len;
    seen += len * coveredFraction(coverage, s.start, s.end);
  }
  return total ? seen / total : 0;
}

/** "weights and biases", "weights, biases and activation" */
export function listWords(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Where to begin playback. A link's `t` wins; otherwise resume, unless already finished. */
export function resolveStart(input: {
  linkT: number | null;
  lastPositionSeconds: number;
  duration: number;
}): { startAt: number; source: "link" | "resume" | "top" } {
  const { linkT, lastPositionSeconds, duration } = input;
  if (linkT !== null && Number.isFinite(linkT) && linkT >= 0) {
    return { startAt: Math.min(Math.floor(linkT), Math.max(0, duration - 1)), source: "link" };
  }
  const finished = duration > 0 && lastPositionSeconds >= duration - 8;
  if (lastPositionSeconds >= 5 && !finished) return { startAt: lastPositionSeconds, source: "resume" };
  return { startAt: 0, source: "top" };
}

/**
 * Pure derivations for the Outcome Workspace. No React, no IO — so the
 * trickiest part (turning a half-streamed plan into something safe to render)
 * is unit-tested.
 */
import type { DeepPartial } from "ai";
import {
  challenge as challengeSchema,
  mapEdge as mapEdgeSchema,
  mapNode as mapNodeSchema,
  gapType,
  queueItem,
  segmentFit,
  type Challenge,
  type ConfidenceSignal,
  type CoverageRanges,
  type GapType,
  type MapEdge,
  type MapNode,
  type MapProgress,
  type OutcomePlan,
  type QueueItem,
  type ResourceSegment,
  type SegmentFit,
} from "@/lib/learning/schemas";
import { coveredFraction } from "@/lib/learning/map";

export type PartialPlan = DeepPartial<OutcomePlan>;

// ---------------------------------------------------------------------------
// A plan as the UI sees it: safe to render at any moment of the stream
// ---------------------------------------------------------------------------

export type FitView = {
  verdict?: "strong" | "partial" | "low";
  headline?: string;
  rationale?: string;
  confidence?: ConfidenceSignal;
  salvage?: string | null;
};

/** `nodeIds`: the map nodes the plan says this segment teaches, once whole; absent on older plans. */
export type SegmentCall = { index: number; fit: SegmentFit; guidance?: string; nodeIds?: string[] };

export type QueueView = {
  id: string;
  /** "continue" is the outcome's one Untangle, never a planned item. */
  kind: QueueItem["kind"] | "continue";
  title: string;
  why?: string;
  segmentIndex: number | null;
  nodeIds: string[];
  gapId: string | null;
  challengeId: string | null;
  minutes?: number;
};

export type GapView = {
  id: string;
  nodeId: string | null;
  type?: GapType;
  title: string;
  description?: string;
  closureTarget?: string;
  resourceCriteria?: string | null;
};

export type PlanView = {
  fit: FitView | null;
  segments: SegmentCall[];
  queue: QueueView[];
  gaps: GapView[];
  challenges: Challenge[];
  nodes: MapNode[];
  edges: MapEdge[];
  /** Which top-level sections have begun to arrive (drives the stage tracker). */
  arrived: Record<PlanSection, boolean>;
};

export const PLAN_SECTIONS = ["fit", "segments", "map", "gaps", "queue", "challenges"] as const;
export type PlanSection = (typeof PLAN_SECTIONS)[number];

const str = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Elements of a streaming array, minus the half-typed tail unless the stream is over. */
function settled<T>(items: readonly (T | undefined)[] | undefined, done: boolean): (T | undefined)[] {
  if (!items) return [];
  return done ? [...items] : items.slice(0, -1);
}

function queueOf(items: PartialPlan["queue"]): QueueView[] {
  const out: QueueView[] = [];
  for (const q of items ?? []) {
    if (!q) continue;
    const kind = queueItem.shape.kind.safeParse(q.kind);
    const id = str(q.id);
    const title = str(q.title);
    if (!kind.success || !id || !title) continue;
    out.push({
      id,
      kind: kind.data,
      title,
      why: str(q.why),
      segmentIndex: typeof q.segmentIndex === "number" ? q.segmentIndex : null,
      nodeIds: strings(q.nodeIds),
      gapId: str(q.gapId) ?? null,
      challengeId: str(q.challengeId) ?? null,
      minutes: typeof q.minutes === "number" ? q.minutes : undefined,
    });
  }
  // A half-typed trailing item is shown on purpose: it types in.
  return out;
}

function gapsOf(items: PartialPlan["gaps"]): GapView[] {
  const out: GapView[] = [];
  for (const g of items ?? []) {
    if (!g) continue;
    const id = str(g.id);
    const title = str(g.title);
    if (!id || !title) continue;
    const type = gapType.safeParse(g.type);
    out.push({
      id,
      nodeId: str(g.nodeId) ?? null,
      type: type.success ? type.data : undefined,
      title,
      description: str(g.description),
      closureTarget: str(g.closureTarget),
      resourceCriteria: g.resourceCriteria === null ? null : str(g.resourceCriteria),
    });
  }
  return out;
}

/**
 * A segment's nodeIds stream before its guidance, so they are only whole once
 * guidance has begun (or the plan is saved or done); until then the last id may
 * be half-typed, and a prefix of one id can be another.
 */
function segmentsOf(items: PartialPlan["segments"], whole: boolean): SegmentCall[] {
  const out: SegmentCall[] = [];
  for (const s of items ?? []) {
    if (!s || typeof s.index !== "number") continue;
    const fit = segmentFit.safeParse(s.fit);
    if (!fit.success) continue;
    const call: SegmentCall = { index: s.index, fit: fit.data, guidance: str(s.guidance) };
    if ((whole || s.guidance !== undefined) && Array.isArray(s.nodeIds)) call.nodeIds = s.nodeIds.filter((id): id is string => typeof id === "string");
    out.push(call);
  }
  return out;
}

/**
 * Combine the saved plan with whatever has streamed so far. Per section, the
 * stream wins as soon as it has something to say; until then the saved plan
 * stays on screen (so refreshing a stale plan never blanks the page).
 */
export function viewOfPlan(input: { saved: OutcomePlan | null; streamed?: PartialPlan; done?: boolean }): PlanView {
  const { saved, streamed } = input;
  const done = input.done ?? false;
  const s: PartialPlan = streamed ?? {};

  const streamedFit = s.fit && (s.fit.headline !== undefined || !saved) ? s.fit : undefined;
  const fitSrc = streamedFit ?? saved?.fit;
  const fit: FitView | null = fitSrc
    ? {
        verdict: fitSrc.verdict,
        headline: str(fitSrc.headline),
        rationale: str(fitSrc.rationale),
        confidence: fitSrc.confidence,
        salvage: fitSrc.salvage === null ? null : str(fitSrc.salvage),
      }
    : null;

  const segments = s.segments?.length ? segmentsOf(s.segments, done) : segmentsOf(saved?.segments, true);
  const queue = queueOf(s.queue?.length ? s.queue : saved?.queue);
  const gaps = s.gaps?.length ? gapsOf(s.gaps) : gapsOf(saved?.gaps);

  const challengeSrc = s.challenges?.length ? s.challenges : saved?.challenges;
  const challenges = settled(challengeSrc, done || !s.challenges?.length)
    .map((c) => challengeSchema.safeParse(c))
    .flatMap((r) => (r.success ? [r.data] : []));

  const nodeSrc = s.map?.nodes?.length ? s.map.nodes : saved?.map.nodes;
  const edgeSrc = s.map?.edges?.length ? s.map.edges : saved?.map.edges;
  const nodes = (nodeSrc ?? []).flatMap((n) => {
    const r = mapNodeSchema.safeParse(n);
    return r.success ? [r.data] : [];
  });
  const edges = (edgeSrc ?? []).flatMap((e) => {
    const r = mapEdgeSchema.safeParse(e);
    return r.success ? [r.data] : [];
  });

  return {
    fit,
    segments,
    queue,
    gaps,
    challenges,
    nodes,
    edges,
    arrived: {
      fit: Boolean(fit),
      segments: segments.length > 0,
      map: nodes.length > 0,
      gaps: Boolean(s.gaps?.length) || (!streamed && Boolean(saved)),
      queue: queue.length > 0,
      challenges: challenges.length > 0,
    },
  };
}

// ---------------------------------------------------------------------------
// Stage tracker
// ---------------------------------------------------------------------------

export const STAGE_LABELS: Record<PlanSection, string> = {
  fit: "Judging the fit",
  segments: "Marking what to watch",
  map: "Drawing your map",
  gaps: "Spotting gaps",
  queue: "Sequencing what's next",
  challenges: "Choosing challenges",
};

export type StageState = "done" | "active" | "waiting";

/** Sections stream in schema order, so the last one that has appeared is the one being written. */
export function stagesOf(streamed: PartialPlan | undefined, done: boolean): { key: PlanSection; label: string; state: StageState }[] {
  const present = PLAN_SECTIONS.map((k) => {
    if (!streamed) return false;
    if (k === "map") return Boolean(streamed.map);
    const v = streamed[k];
    return Array.isArray(v) ? v.length > 0 : Boolean(v);
  });
  const last = present.lastIndexOf(true);
  return PLAN_SECTIONS.map((key, i) => ({
    key,
    label: STAGE_LABELS[key],
    state: done || i < last ? "done" : i === Math.max(last, 0) ? "active" : "waiting",
  }));
}

// ---------------------------------------------------------------------------
// The live map: what the server remembers + what is streaming in
// ---------------------------------------------------------------------------

/** Nodes and edges keyed by identity, so layout doesn't restart for every streamed character. */
export function mapSignature(nodes: MapNode[], edges: MapEdge[]): string {
  return `${nodes.map((n) => `${n.id}:${n.coverage}:${n.role}`).join("|")}#${edges.map((e) => `${e.from}>${e.to}:${e.type}`).join("|")}`;
}

/** Ids of nodes the learner moved in the last `windowMs` — the ones to celebrate on return. */
export function recentlyUpdated(progress: MapProgress, now: number, windowMs = 60_000): string[] {
  return Object.entries(progress)
    .filter(([, p]) => now - new Date(p.updatedAt).getTime() < windowMs)
    .map(([id]) => id);
}

// ---------------------------------------------------------------------------
// Queue
// ---------------------------------------------------------------------------

export type QueueContext = {
  segments: ResourceSegment[];
  coverage: CoverageRanges;
  lastPositionSeconds: number;
  evidence: { challengeId: string | null; assessed: boolean }[];
};

/** A queue item is "seen" once the learner has done what it asks. Never a score — just movement. */
export function isQueueItemDone(item: QueueView, ctx: QueueContext): boolean {
  if (item.challengeId && ctx.evidence.some((e) => e.challengeId === item.challengeId && e.assessed)) return true;
  if (item.segmentIndex === null) return false;
  const seg = ctx.segments[item.segmentIndex];
  if (!seg) return false;
  if (item.kind === "skip-ahead") return ctx.lastPositionSeconds >= seg.end;
  if (item.kind === "watch" || item.kind === "explore" || item.kind === "repair") {
    return coveredFraction(ctx.coverage, seg.start, seg.end) >= 0.6;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Words, not numbers
// ---------------------------------------------------------------------------

/** How much of the worthwhile material the learner has seen, as a phrase. */
/** An attachment that came from a Resource Candidate: marked apart from what the learner brought. */
export function foundByBroadly(attachment: { focus: { candidateId: string | null } | null }): boolean {
  return Boolean(attachment.focus?.candidateId);
}

export function coverageWords(fraction: number): string {
  if (fraction < 0.03) return "Not watched yet";
  if (fraction < 0.3) return "Just getting started";
  if (fraction < 0.6) return "A good way in";
  if (fraction < 0.9) return "Most of what matters, seen";
  return "All the good parts, seen";
}

/** "14 of 18 minutes are worth your time" — the candid arithmetic behind the fit ribbon. */
export function worthTime(calls: SegmentCall[], segments: ResourceSegment[]): { worth: number; total: number } | null {
  let worth = 0;
  let total = 0;
  for (const c of calls) {
    const seg = segments[c.index];
    if (!seg) continue;
    const len = Math.max(0, seg.end - seg.start);
    total += len;
    if (c.fit !== "skip") worth += len;
  }
  return total > 0 ? { worth, total } : null;
}

export function minutesPhrase(seconds: number): string {
  const m = Math.max(1, Math.round(seconds / 60));
  return `${m} min`;
}

export const CONFIDENCE_WORDS: Record<ConfidenceSignal, string> = {
  tentative: "A tentative read",
  "fairly-sure": "Fairly sure",
  confident: "Confident",
};

export const VERDICT_WORDS = { strong: "Strong fit", partial: "Partial fit", low: "Light fit" } as const;

export const CHALLENGE_KIND_WORDS: Record<Challenge["kind"], string> = {
  "explain-back": "Explain it back",
  apply: "Put it to work",
  create: "Make something",
  critique: "Critique it",
};

export const QUEUE_KIND_WORDS: Record<QueueView["kind"], string> = {
  continue: "Continue",
  watch: "Watch",
  "skip-ahead": "Skip ahead",
  reflect: "Reflect",
  create: "Create",
  explore: "Explore",
  repair: "Revisit",
};

export const GAP_TYPE_WORDS: Record<GapType, string> = {
  prerequisite: "Something to have first",
  coverage: "Not covered here",
  transfer: "Carrying it elsewhere",
  evidence: "Still to be shown",
  "next-level": "Beyond this outcome",
};

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

/** Route handlers answer `{ "error": "…" }`; `useObject` surfaces that body as the message. */
export function friendlyError(err: unknown, fallback = "Something slipped on our side. Try again in a moment."): string {
  const raw = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as { error?: unknown };
    if (typeof parsed.error === "string" && parsed.error) return parsed.error;
  } catch {
    // not JSON
  }
  if (/failed to fetch|networkerror|load failed/i.test(raw)) return "We couldn't reach Broadly. Check your connection and try again.";
  if (raw.length > 160) return fallback;
  return raw;
}

/**
 * Watching, pure — no IO. Watching a segment leaves a watched mark on its
 * concepts and makes its Facts met. It never sets Progress State: Broadly may
 * offer engaged, and only the learner accepting it moves the state.
 */
import type { MapFact } from "./learner-map";
import { coveredFraction } from "./map";
import type { OutcomeRegion } from "./learner-map-read";
import type { CoverageRanges, ProgressState, ResourceSegment } from "./schemas";

/** The share of a segment that counts as watched. */
export const WATCHED_AT = 0.6;

/** One concept watched in one segment of one resource. */
export type WatchedMark = { conceptId: string; resourceId: string; segmentIndex: number; watchedAt: string };

export const watchedKey = (m: Pick<WatchedMark, "conceptId" | "resourceId" | "segmentIndex">) => `${m.conceptId} ${m.resourceId} ${m.segmentIndex}`;

/** Indexes of the segments watched most of the way through. */
export function watchedSegments(segments: Pick<ResourceSegment, "start" | "end">[], coverage: CoverageRanges): number[] {
  return segments.flatMap((s, i) => (coveredFraction(coverage, s.start, s.end) >= WATCHED_AT ? [i] : []));
}

/**
 * The new watched marks a resource's coverage leaves: one per concept of each
 * watched segment, skipping concepts not on the learner's map and marks
 * already left.
 */
export function watchedMarksFor(input: {
  resourceId: string;
  segments: Pick<ResourceSegment, "start" | "end" | "conceptIds">[];
  coverage: CoverageRanges;
  /** The learner's concept ids by key (the slug a segment names). */
  conceptIdByKey: Map<string, string>;
  existing: Pick<WatchedMark, "conceptId" | "resourceId" | "segmentIndex">[];
  at: string;
}): WatchedMark[] {
  const done = new Set(input.existing.map(watchedKey));
  const out: WatchedMark[] = [];
  for (const segmentIndex of watchedSegments(input.segments, input.coverage)) {
    for (const slug of input.segments[segmentIndex]!.conceptIds) {
      const conceptId = input.conceptIdByKey.get(slug);
      if (!conceptId) continue;
      const mark = { conceptId, resourceId: input.resourceId, segmentIndex, watchedAt: input.at };
      if (done.has(watchedKey(mark))) continue;
      done.add(watchedKey(mark));
      out.push(mark);
    }
  }
  return out;
}

/** The learner said "not yet" to an engaged offer on this concept (named by key, as the region names it). */
export type EngagedOfferDecline = { conceptKey: string; at: string };

export type EngagedOfferItem = { nodeId: string; label: string };

const BELOW_ENGAGED = new Set<ProgressState | undefined>([undefined, "not-yet", "in-view"]);

/**
 * What Broadly may offer to raise to engaged after watching: each concept in
 * the region with a watched mark, held below engaged, and not turned down
 * since it was last watched. Only the learner accepting it moves the state.
 */
export function engagedOffer(input: {
  region: Pick<OutcomeRegion, "nodes" | "progress" | "conceptIds">;
  marks: Pick<WatchedMark, "conceptId" | "watchedAt">[];
  declined: EngagedOfferDecline[];
}): EngagedOfferItem[] {
  const lastWatched = new Map<string, string>();
  for (const m of input.marks) if ((lastWatched.get(m.conceptId) ?? "") < m.watchedAt) lastWatched.set(m.conceptId, m.watchedAt);
  const lastDeclined = new Map<string, string>();
  for (const d of input.declined) if ((lastDeclined.get(d.conceptKey) ?? "") < d.at) lastDeclined.set(d.conceptKey, d.at);

  return input.region.nodes.flatMap((n) => {
    if (n.role === "goal") return [];
    const conceptId = input.region.conceptIds[n.id];
    const watched = conceptId && lastWatched.get(conceptId);
    if (!watched || !BELOW_ENGAGED.has(input.region.progress[n.id]?.state)) return [];
    const declined = lastDeclined.get(n.id);
    if (declined && declined >= watched) return [];
    return [{ nodeId: n.id, label: n.label }];
  });
}

/**
 * The Facts the learner has met: a video's Facts from a segment they left a
 * watched mark in, and every Fact an Untangle taught (those are only written
 * once a check has taught them).
 */
export function metFactIds(facts: Pick<MapFact, "id" | "source">[], marks: Pick<WatchedMark, "resourceId" | "segmentIndex">[]): Set<string> {
  const watched = new Set(marks.map((m) => `${m.resourceId} ${m.segmentIndex}`));
  const out = new Set<string>();
  for (const f of facts) {
    if (f.source.kind === "untangle-step" || f.source.kind === "straight-to-practice") out.add(f.id);
    if (f.source.kind === "video-understanding" && watched.has(`${f.source.resourceId} ${f.source.segmentIndex}`)) out.add(f.id);
  }
  return out;
}

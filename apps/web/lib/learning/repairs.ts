/**
 * Pure Repair Activity logic. No IO — safe to use on server and client.
 *
 * A suspected misconception the learner accepted becomes a repair: first a
 * look at the segment that best teaches the idea, then a two-minute re-check.
 * Repairs are about revising an idea, never about having been wrong.
 */
import type { EvidenceAssessment, MapNode, OutcomePlan, QueueItem, ResourceSegment, SegmentFit } from "./schemas";

export type RepairLike = { id: string; nodeId: string | null; belief: string; activity: string };

/** At most this many repairs come out of one accepted read, so the queue never fills with them. */
export const MAX_REPAIRS_PER_READ = 3;

const sameBelief = (a: string, b: string) => a.trim().toLowerCase().replace(/\s+/g, " ") === b.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * The misconceptions from an accepted read that should become new repairs:
 * one open repair per node is enough, nodeless ones are deduped by belief,
 * and empty entries are dropped.
 */
export function repairsToCreate(
  misconceptions: EvidenceAssessment["misconceptions"],
  open: Pick<RepairLike, "nodeId" | "belief">[],
): EvidenceAssessment["misconceptions"] {
  const taken = [...open];
  const out: EvidenceAssessment["misconceptions"] = [];
  for (const m of misconceptions) {
    if (out.length >= MAX_REPAIRS_PER_READ) break;
    if (!m.belief.trim() || !m.repair.trim()) continue;
    const dup = m.nodeId ? taken.some((r) => r.nodeId === m.nodeId) : taken.some((r) => !r.nodeId && sameBelief(r.belief, m.belief));
    if (dup) continue;
    taken.push({ nodeId: m.nodeId, belief: m.belief });
    out.push(m);
  }
  return out;
}

/**
 * Whether a re-check read clears its repair. With a node, the read must show it
 * solidly; without one, the read must show something and raise no fresh suspicion.
 */
export function recheckClears(repair: Pick<RepairLike, "nodeId">, assessment: EvidenceAssessment): boolean {
  if (repair.nodeId) {
    return assessment.demonstrated.some((d) => d.nodeId === repair.nodeId && (d.strength === "solid" || d.strength === "strong"));
  }
  return assessment.misconceptions.length === 0 && assessment.rubric.some((r) => r.status === "shown");
}

// ---------------------------------------------------------------------------
// Where a repair sends the learner first
// ---------------------------------------------------------------------------

export type TeachingSource = {
  attachmentId: string;
  resourceTitle: string;
  /**
   * Only segment fits, the nodes each segment teaches and node coverage are
   * read, so a plan that is still streaming is fine. A segment's `nodeIds`
   * is the plan saying where it teaches a map node; older plans lack it, and
   * coverage only says the resource teaches it somewhere (segments are tagged
   * with the resource's own concept ids).
   */
  plan: { segments: { index: number; fit: SegmentFit; nodeIds?: string[] }[]; nodes?: Pick<MapNode, "id" | "coverage">[] } | null;
  segments: ResourceSegment[];
};

/** Attachments as the server loads them, seen as places a node might be taught. */
export function teachingSourcesOf(
  attachments: { id: string; plan: Pick<OutcomePlan, "segments" | "map"> | null; resource: { title: string; understanding: { segments: ResourceSegment[] } | null } }[],
): TeachingSource[] {
  return attachments.map((a) => ({
    attachmentId: a.id,
    resourceTitle: a.resource.title,
    plan: a.plan && { segments: a.plan.segments, nodes: a.plan.map.nodes },
    segments: a.resource.understanding?.segments ?? [],
  }));
}

export type TeachingSegment = { attachmentId: string; resourceTitle: string; index: number; segment: ResourceSegment };

const FIT_RANK = { core: 0, useful: 1 } as const;

/**
 * The attached segment that best teaches a node, chosen deterministically.
 * A skipped segment never does. Otherwise, in order of trust: the plan says the
 * segment teaches the node; the segment is tagged with the node's id in the
 * resource's concepts; or the resource's plan covers the node (fully or partly)
 * somewhere. Within each, core before useful, then the most focused segment
 * (fewest nodes or concepts), then attachment and timeline order.
 */
export function teachingSegment(nodeId: string | null, sources: TeachingSource[]): TeachingSegment | null {
  if (!nodeId) return null;
  let best: TeachingSegment | null = null;
  let bestRank: number[] = [];
  for (const [order, src] of sources.entries()) {
    const covered = src.plan?.nodes?.some((n) => n.id === nodeId && n.coverage !== "not-covered") ?? false;
    for (const call of src.plan?.segments ?? []) {
      if (call.fit === "skip") continue;
      const segment = src.segments[call.index];
      if (!segment) continue;
      const named = call.nodeIds?.includes(nodeId) ?? false;
      const tagged = segment.conceptIds.includes(nodeId);
      if (!named && !tagged && !covered) continue;
      const rank = named
        ? [0, FIT_RANK[call.fit], call.nodeIds!.length, order, call.index]
        : tagged
          ? [1, FIT_RANK[call.fit], segment.conceptIds.length, order, call.index]
          : [2, FIT_RANK[call.fit], 0, order, call.index];
      if (!best || compare(rank, bestRank) < 0) {
        best = { attachmentId: src.attachmentId, resourceTitle: src.resourceTitle, index: call.index, segment };
        bestRank = rank;
      }
    }
  }
  return best;
}

function compare(a: number[], b: number[]) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return 0;
}

/**
 * A repair falls through to the Gap-Closing Finder when nothing attached
 * really teaches its node — including when it has no node to look for.
 */
export function offersFinder(repair: Pick<RepairLike, "nodeId">, sources: TeachingSource[]): boolean {
  return teachingSegment(repair.nodeId, sources) === null;
}

/**
 * What the finder looks for on a repair's behalf, shaped like a gap. The
 * suspected belief only goes to the model, in the description; the learner
 * may see the criteria (when nothing passes), so they carry the way forward.
 */
export function repairFinderTarget(repair: Pick<RepairLike, "nodeId" | "belief" | "activity">, nodeLabel: string | null) {
  const idea = nodeLabel ?? "this idea";
  return {
    title: `A fresh look at ${idea}`,
    description: `The learner may be picturing it this way: "${repair.belief.trim()}". The right resource builds the accurate picture rather than dwelling on that one.`,
    closureTarget: repair.activity.trim(),
    resourceCriteria: `A short, clear explanation of ${idea} that shows it at work, not just states it.`,
    nodeId: repair.nodeId,
  };
}

// ---------------------------------------------------------------------------
// The queue
// ---------------------------------------------------------------------------

/** Re-checks are deliberately short. */
export const RECHECK_MINUTES = 2;

export type RepairQueueItem = QueueItem & { kind: "repair"; repairId: string; step: "look" | "recheck"; attachmentId: string | null };

/** A repair's queue steps: the teaching segment (when one exists), then the re-check. */
export function repairQueueItems(repair: Pick<RepairLike, "id" | "nodeId" | "activity">, nodeLabel: string | null, teaching: TeachingSegment | null): RepairQueueItem[] {
  const idea = nodeLabel ?? "this idea";
  const nodeIds = repair.nodeId ? [repair.nodeId] : [];
  const items: RepairQueueItem[] = [];
  if (teaching) {
    items.push({
      id: `${repair.id}:look`,
      kind: "repair",
      repairId: repair.id,
      step: "look",
      attachmentId: teaching.attachmentId,
      title: `Take another look at ${idea}`,
      why: repair.activity,
      segmentIndex: teaching.index,
      nodeIds,
      gapId: null,
      challengeId: null,
      minutes: Math.max(1, Math.round((teaching.segment.end - teaching.segment.start) / 60)),
    });
  }
  items.push({
    id: `${repair.id}:recheck`,
    kind: "repair",
    repairId: repair.id,
    step: "recheck",
    attachmentId: teaching?.attachmentId ?? null,
    title: `Put ${idea} in your own words`,
    why: teaching
      ? "A two-minute chat to try the refreshed idea out loud."
      : `${repair.activity} Then a two-minute chat to try it out loud.`,
    segmentIndex: null,
    nodeIds,
    gapId: null,
    challengeId: repair.id,
    minutes: RECHECK_MINUTES,
  });
  return items;
}

/** Open repairs lead the queue; the plan's own steps follow in their order. */
export function withRepairsFirst<T>(repairItems: T[], planItems: T[]): T[] {
  return [...repairItems, ...planItems];
}

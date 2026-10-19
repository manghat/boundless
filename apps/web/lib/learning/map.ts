/**
 * Pure Learning Map logic. No IO — safe to use on server and client.
 */
import type { CoverageRanges, MapEdge, MapNode, MapProgress, OutcomePlan, ProgressState, ResourceSegment } from "./schemas";

const COVERAGE_RANK = { "not-covered": 0, partial: 1, covered: 2 } as const;
const STATE_RANK: Record<ProgressState, number> = { "not-yet": 0, "in-view": 1, engaged: 2, demonstrated: 3 };

/**
 * Merge a freshly generated map into the outcome's existing map.
 * - Existing nodes keep their identity and label (the map evolves, it is not replaced).
 * - Coverage takes the best coverage across resources.
 * - Exactly one goal node survives: the existing one if present.
 */
export function mergeMaps(
  existing: { nodes: MapNode[]; edges: MapEdge[] },
  incoming: { nodes: MapNode[]; edges: MapEdge[] },
): { nodes: MapNode[]; edges: MapEdge[] } {
  const existingGoal = existing.nodes.find((n) => n.role === "goal");
  const incomingGoal = incoming.nodes.find((n) => n.role === "goal");
  const remap = new Map<string, string>();
  if (existingGoal && incomingGoal && existingGoal.id !== incomingGoal.id) remap.set(incomingGoal.id, existingGoal.id);
  const id = (x: string) => remap.get(x) ?? x;

  const byId = new Map(existing.nodes.map((n) => [n.id, { ...n }]));
  for (const raw of incoming.nodes) {
    const n = { ...raw, id: id(raw.id) };
    const prev = byId.get(n.id);
    if (!prev) {
      byId.set(n.id, n);
    } else if (COVERAGE_RANK[n.coverage] > COVERAGE_RANK[prev.coverage]) {
      byId.set(n.id, { ...prev, coverage: n.coverage });
    }
  }

  const edgeKey = (e: MapEdge) => `${e.from}->${e.to}`;
  const edges = new Map(existing.edges.map((e) => [edgeKey(e), e]));
  for (const raw of incoming.edges) {
    const e = { ...raw, from: id(raw.from), to: id(raw.to) };
    if (e.from === e.to || !byId.has(e.from) || !byId.has(e.to)) continue;
    if (!edges.has(edgeKey(e))) edges.set(edgeKey(e), e);
  }
  return { nodes: [...byId.values()], edges: [...edges.values()] };
}

/** Add a watched range, keeping ranges sorted and merged (gaps under 2s are bridged). */
export function addCoverage(ranges: CoverageRanges, next: [number, number]): CoverageRanges {
  const [a, b] = next[0] <= next[1] ? next : [next[1], next[0]];
  const all = [...ranges, [a, b] as [number, number]].sort((x, y) => x[0] - y[0]);
  const out: CoverageRanges = [];
  for (const r of all) {
    const last = out[out.length - 1];
    if (last && r[0] <= last[1] + 2) last[1] = Math.max(last[1], r[1]);
    else out.push([r[0], r[1]]);
  }
  return out;
}

/** Fraction (0..1) of [start, end] covered by ranges. */
export function coveredFraction(ranges: CoverageRanges, start: number, end: number): number {
  if (end <= start) return 0;
  let covered = 0;
  for (const [a, b] of ranges) covered += Math.max(0, Math.min(b, end) - Math.max(a, start));
  return Math.min(1, covered / (end - start));
}

/** Resource Coverage: how much of the non-skip segments the learner has engaged with. */
export function resourceCoverage(plan: OutcomePlan, segments: ResourceSegment[], ranges: CoverageRanges): number {
  let total = 0;
  let seen = 0;
  for (const s of plan.segments) {
    if (s.fit === "skip") continue;
    const seg = segments[s.index];
    if (!seg) continue;
    const len = seg.end - seg.start;
    total += len;
    seen += len * coveredFraction(ranges, seg.start, seg.end);
  }
  return total ? seen / total : 0;
}

/**
 * Derive each node's progress state. Learner-accepted progress always wins;
 * otherwise a node is 'engaged' once most of its teaching segments were
 * watched, 'in-view' when an attached resource covers it.
 */
export function deriveNodeStates(input: {
  nodes: MapNode[];
  progress: MapProgress;
  attachments: { plan: OutcomePlan | null; segments: ResourceSegment[]; coverage: CoverageRanges }[];
}): Record<string, ProgressState> {
  const out: Record<string, ProgressState> = {};
  for (const node of input.nodes) {
    let state: ProgressState = node.coverage === "not-covered" ? "not-yet" : "in-view";
    for (const a of input.attachments) {
      if (!a.plan) continue;
      const teaching = a.plan.segments.filter(
        (s) => s.fit !== "skip" && a.segments[s.index]?.conceptIds.includes(node.id),
      );
      if (!teaching.length) continue;
      const watched =
        teaching.reduce((acc, s) => {
          const seg = a.segments[s.index]!;
          return acc + coveredFraction(a.coverage, seg.start, seg.end);
        }, 0) / teaching.length;
      if (watched >= 0.6 && STATE_RANK[state] < STATE_RANK.engaged) state = "engaged";
    }
    const accepted = input.progress[node.id]?.state;
    if (accepted && STATE_RANK[accepted] > STATE_RANK[state]) state = accepted;
    out[node.id] = state;
  }
  return out;
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

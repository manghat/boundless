/**
 * The learner map module, read side: what a learner's one Learning Map looks
 * like from where they stand. Pure — no IO. The write side is learner-map.ts.
 *
 * An outcome's region is the concepts linked to it, laid out around the
 * outcome (its goal). Region nodes are named by concept key — the slug plans,
 * evidence, repairs and follow-ups already use — so the region reads like the
 * old per-outcome map. Progress State is per concept, learner-wide: a concept
 * held in one outcome is held in every outcome that links it. A concept
 * linked to other outcomes is marked as also in them.
 *
 * The goal is the outcome itself, not a concept: its node comes from the
 * outcome's plans, and its progress is the outcome's own history.
 */
import type { ConceptEdgeType, MapConcept, MapConceptEdge, OutcomeConceptLink } from "./learner-map";
import type { LedgerState, MapEdge, MapNode, MapProgress, OutcomePlan, ProgressState, RelationshipType } from "./schemas";

/** One concept's current accepted state. A reopen lowers it. */
export type ConceptProgress = {
  conceptId: string;
  state: ProgressState;
  evidenceIds: string[];
  updatedAt: string;
  /** The outcome it was accepted in, if any. */
  outcomeId: string | null;
  /** The latest Follow-up round a demonstrated concept held up at. */
  heldUp?: { round: number; at: string };
};

/** The goal node's accepted progress: the outcome's own history. */
export type GoalProgress = { nodeId: string; state: ProgressState; evidenceIds: string[]; updatedAt: string };

/** Everything the read side needs of one learner's map. */
export type LearnerMapView = {
  concepts: MapConcept[];
  edges: MapConceptEdge[];
  /** Every outcome↔concept link of the learner's outcomes. */
  links: OutcomeConceptLink[];
  progress: ConceptProgress[];
  outcomes: { id: string; label: string }[];
};

export type RegionOutcome = {
  id: string;
  label: string;
  /** The outcome's attachments' plans, oldest first: the first names the goal. */
  plans: OutcomePlan[];
  goalProgress?: GoalProgress | null;
};

export type AlsoIn = { outcomeId: string; label: string };

export type OutcomeRegion = {
  /** The goal first, then each linked concept, keyed by concept key. */
  nodes: MapNode[];
  edges: MapEdge[];
  progress: MapProgress;
  /** Concepts this outcome shares with other outcomes, by node id. */
  alsoIn: Record<string, AlsoIn[]>;
  /** Node id → stored concept id, for every concept in the region. */
  conceptIds: Record<string, string>;
  /** Held ideas from other outcomes just past the region's edge (see neighboursOf). */
  neighbours: RegionNeighbour[];
};

/** The goal when no plan named one: the outcome itself. */
export const FALLBACK_GOAL_ID = "goal";

/** How a concept ties to the goal by its role, when nothing else ties them. */
function roleEdge(node: MapNode, goalId: string): MapEdge {
  switch (node.role) {
    case "prerequisite":
      return { from: node.id, to: goalId, type: "prerequisite" };
    case "supporting":
      return { from: node.id, to: goalId, type: "supports" };
    case "next-level":
      return { from: goalId, to: node.id, type: "next-level" };
    default:
      return { from: node.id, to: goalId, type: "part-of" };
  }
}

export function regionOf(view: LearnerMapView, outcome: RegionOutcome): OutcomeRegion {
  const concepts = new Map(view.concepts.map((c) => [c.id, c]));
  const mine = view.links.filter((l) => l.outcomeId === outcome.id && concepts.has(l.conceptId));
  const planGoal = outcome.plans.flatMap((p) => p.map.nodes.filter((n) => n.role === "goal"))[0];
  if (!mine.length && !planGoal) return { nodes: [], edges: [], progress: {}, alsoIn: {}, conceptIds: {}, neighbours: [] };

  const goal: MapNode = planGoal ?? { id: FALLBACK_GOAL_ID, label: outcome.label, description: outcome.label, role: "goal", bloom: "apply", coverage: "covered" };
  const conceptIds: Record<string, string> = {};
  const keyOf = new Map<string, string>();
  const nodes: MapNode[] = [goal];
  for (const l of mine) {
    const c = concepts.get(l.conceptId)!;
    conceptIds[c.key] = c.id;
    keyOf.set(c.id, c.key);
    nodes.push({ id: c.key, label: c.label, description: l.wording, role: l.role, bloom: l.bloom, coverage: l.coverage });
  }

  // The map's own edges inside the region, then how the plans drew it, then a tie to the goal for any concept left loose.
  const edges = new Map<string, MapEdge>();
  const add = (e: MapEdge) => {
    if (e.from === e.to || edges.has(`${e.from}->${e.to}`) || edges.has(`${e.to}->${e.from}`)) return;
    edges.set(`${e.from}->${e.to}`, e);
  };
  for (const e of view.edges) {
    const from = keyOf.get(e.fromConceptId);
    const to = keyOf.get(e.toConceptId);
    if (from && to) add({ from, to, type: e.type as RelationshipType });
  }
  const inRegion = new Set(nodes.map((n) => n.id));
  for (const plan of outcome.plans) {
    const theirGoal = plan.map.nodes.find((n) => n.role === "goal")?.id;
    const id = (x: string) => (x === theirGoal ? goal.id : x);
    for (const e of plan.map.edges) {
      const edge = { from: id(e.from), to: id(e.to), type: e.type };
      if (inRegion.has(edge.from) && inRegion.has(edge.to)) add(edge);
    }
  }
  const tied = new Set([...edges.values()].flatMap((e) => (e.from === goal.id ? [e.to] : e.to === goal.id ? [e.from] : [])));
  for (const n of nodes.slice(1)) if (!tied.has(n.id)) add(roleEdge(n, goal.id));

  const progress: MapProgress = {};
  for (const p of view.progress) {
    const key = keyOf.get(p.conceptId);
    if (!key) continue;
    progress[key] = { state: p.state, evidenceIds: p.evidenceIds, updatedAt: p.updatedAt, ...(p.heldUp ? { heldUp: p.heldUp } : {}) };
  }
  if (outcome.goalProgress) {
    const g = outcome.goalProgress;
    progress[goal.id] = { state: g.state, evidenceIds: g.evidenceIds, updatedAt: g.updatedAt };
  }

  const labels = new Map(view.outcomes.map((o) => [o.id, o.label]));
  const alsoIn: Record<string, AlsoIn[]> = {};
  for (const l of view.links) {
    const key = keyOf.get(l.conceptId);
    const label = labels.get(l.outcomeId);
    if (!key || l.outcomeId === outcome.id || label === undefined) continue;
    (alsoIn[key] ??= []).push({ outcomeId: l.outcomeId, label });
  }

  return { nodes, edges: [...edges.values()], progress, alsoIn, conceptIds, neighbours: neighboursOf(view, outcome.id) };
}

/** About this many neighbours at most, so a region's edge stays quiet. */
export const NEIGHBOUR_LIMIT = 6;

/** A held idea from another outcome, one link past the region's edge. */
export type RegionNeighbour = {
  /** The concept's key. */
  nodeId: string;
  label: string;
  state: LedgerState;
  /** The other outcome it shows as "more in". */
  outcome: AlsoIn;
  /** The region node it links to. */
  linkedTo: string;
  type: ConceptEdgeType;
};

const isHeld = (s: ProgressState): s is LedgerState => s === "engaged" || s === "demonstrated";

/**
 * What lies just past an outcome's region: concepts the learner holds in their
 * other outcomes, one prerequisite or part-of link from a concept in the
 * region. Best-connected first, taken in turn from each outcome so one busy
 * outcome doesn't crowd the rest, and capped. A learner with one outcome has
 * no neighbours.
 */
export function neighboursOf(view: LearnerMapView, outcomeId: string): RegionNeighbour[] {
  if (view.outcomes.length < 2) return [];
  const concepts = new Map(view.concepts.map((c) => [c.id, c]));
  const labels = new Map(view.outcomes.map((o) => [o.id, o.label]));
  const order = new Map(view.outcomes.map((o, i) => [o.id, i]));
  const mine = new Set(view.links.filter((l) => l.outcomeId === outcomeId).map((l) => l.conceptId));
  const progress = new Map(view.progress.map((p) => [p.conceptId, p]));
  const outcomesOf = new Map<string, string[]>();
  for (const l of view.links) {
    if (l.outcomeId === outcomeId || !labels.has(l.outcomeId)) continue;
    outcomesOf.set(l.conceptId, [...(outcomesOf.get(l.conceptId) ?? []), l.outcomeId]);
  }

  const found = new Map<string, { n: number; linkedTo: string; type: ConceptEdgeType }>();
  for (const e of view.edges) {
    const fromIn = mine.has(e.fromConceptId);
    if (fromIn === mine.has(e.toConceptId)) continue;
    const far = fromIn ? e.toConceptId : e.fromConceptId;
    const near = concepts.get(fromIn ? e.fromConceptId : e.toConceptId);
    const p = progress.get(far);
    if (!near || !concepts.has(far) || !p || !isHeld(p.state) || !outcomesOf.has(far)) continue;
    const seen = found.get(far);
    if (seen) seen.n++;
    else found.set(far, { n: 1, linkedTo: near.key, type: e.type });
  }

  const all: RegionNeighbour[] = [...found]
    .map(([id, f]) => {
      const c = concepts.get(id)!;
      const p = progress.get(id)!;
      const theirs = outcomesOf.get(id)!;
      const home = p.outcomeId && theirs.includes(p.outcomeId) ? p.outcomeId : [...theirs].sort((a, b) => order.get(a)! - order.get(b)!)[0]!;
      return { n: f.n, nb: { nodeId: c.key, label: c.label, state: p.state as LedgerState, outcome: { outcomeId: home, label: labels.get(home)! }, linkedTo: f.linkedTo, type: f.type } };
    })
    .sort((a, b) => b.n - a.n || a.nb.label.localeCompare(b.nb.label))
    .map((x) => x.nb);

  const byOutcome = new Map<string, RegionNeighbour[]>();
  for (const nb of all) byOutcome.set(nb.outcome.outcomeId, [...(byOutcome.get(nb.outcome.outcomeId) ?? []), nb]);
  const picked: RegionNeighbour[] = [];
  for (let round = 0; picked.length < NEIGHBOUR_LIMIT && picked.length < all.length; round++) {
    for (const group of byOutcome.values()) if (group[round] && picked.length < NEIGHBOUR_LIMIT) picked.push(group[round]!);
  }
  return picked;
}

/** A concept the learner holds (engaged or demonstrated), named by key as plans name it. */
export type HeldConcept = { conceptId: string; label: string; state: LedgerState; outcomeLabel: string | null; reachedAt: string };

/** Everything the learner holds, latest first. Replaces the Concept Ledger. */
export function heldConcepts(view: LearnerMapView): HeldConcept[] {
  const concepts = new Map(view.concepts.map((c) => [c.id, c]));
  const labels = new Map(view.outcomes.map((o) => [o.id, o.label]));
  return view.progress
    .flatMap((p) => {
      const c = concepts.get(p.conceptId);
      if (!c || (p.state !== "engaged" && p.state !== "demonstrated")) return [];
      return [{ conceptId: c.key, label: c.label, state: p.state, outcomeLabel: (p.outcomeId && labels.get(p.outcomeId)) ?? null, reachedAt: p.updatedAt }];
    })
    .sort((a, b) => b.reachedAt.localeCompare(a.reachedAt));
}

export type Acceptance = {
  outcomeId: string;
  evidenceId: string;
  at: string;
  updates: { nodeId: string; to: ProgressState }[];
  /** A Follow-up round the read showed a demonstrated concept held up at. */
  heldUp?: { nodeId: string; round: number };
};

export type AcceptanceWrite = {
  /** The region's progress once accepted. */
  progress: MapProgress;
  /** Progress State rows to store, one per concept that changed. */
  concepts: ConceptProgress[];
  /** The goal's new progress, if it moved. */
  goal: GoalProgress | null;
};

/**
 * The learner accepts an offer: each update sets that concept's current state
 * (so a reopen lowers it), gathering the evidence. Only nodes in the region
 * move; the goal's progress stays the outcome's own.
 */
export function acceptInRegion(region: OutcomeRegion, input: Acceptance): AcceptanceWrite {
  const goalId = region.nodes.find((n) => n.role === "goal")?.id;
  const progress: MapProgress = { ...region.progress };
  const changed = new Map<string, ConceptProgress>();
  let goal: GoalProgress | null = null;

  const evidenceFor = (nodeId: string) => [...new Set([...(progress[nodeId]?.evidenceIds ?? []), input.evidenceId])];
  for (const u of input.updates) {
    if (u.nodeId === goalId) {
      goal = { nodeId: u.nodeId, state: u.to, evidenceIds: evidenceFor(u.nodeId), updatedAt: input.at };
      progress[u.nodeId] = { state: goal.state, evidenceIds: goal.evidenceIds, updatedAt: goal.updatedAt };
      continue;
    }
    const conceptId = region.conceptIds[u.nodeId];
    if (!conceptId) continue;
    const entry = { state: u.to, evidenceIds: evidenceFor(u.nodeId), updatedAt: input.at };
    progress[u.nodeId] = entry;
    changed.set(u.nodeId, { conceptId, ...entry, outcomeId: input.outcomeId });
  }

  const held = input.heldUp;
  const conceptId = held && region.conceptIds[held.nodeId];
  const entry = held && progress[held.nodeId];
  if (held && conceptId && entry?.state === "demonstrated") {
    const next = { ...entry, evidenceIds: [...new Set([...entry.evidenceIds, input.evidenceId])], heldUp: { round: held.round, at: input.at } };
    progress[held.nodeId] = next;
    const prev = changed.get(held.nodeId);
    changed.set(held.nodeId, { conceptId, ...next, outcomeId: prev?.outcomeId ?? input.outcomeId });
  }

  return { progress, concepts: [...changed.values()], goal };
}

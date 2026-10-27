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
import type { MapConcept, MapConceptEdge, OutcomeConceptLink } from "./learner-map";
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
  /** After `withAliases`: a merged-away concept's key → the concept it reads as, so old keys still resolve. */
  aliasKeys?: Record<string, string>;
};

/** A Same Idea merge: `aliasId` reads as `canonicalId`. Deleting it undoes the merge. */
export type ConceptAlias = { aliasId: string; canonicalId: string };

/** Follows an alias chain to its end; a loop resolves to the concept itself. */
export function canonicalOf(aliases: ReadonlyMap<string, string>, id: string): string {
  const seen = new Set([id]);
  let at = id;
  for (let next = aliases.get(at); next !== undefined; next = aliases.get(at)) {
    if (seen.has(next)) return id;
    seen.add(next);
    at = next;
  }
  return at;
}

/**
 * Same Idea merges resolve on read: an alias concept reads as its canonical.
 * Its links and edges follow it (the canonical's own win where both exist),
 * and the canonical keeps its own Progress State. Nothing stored changes, so
 * removing the alias reads the map exactly as before.
 */
export function withAliases(view: LearnerMapView, aliases: readonly ConceptAlias[]): LearnerMapView {
  if (!aliases.length) return view;
  const known = new Set(view.concepts.map((c) => c.id));
  const map = new Map(aliases.filter((a) => known.has(a.aliasId) && known.has(a.canonicalId)).map((a) => [a.aliasId, a.canonicalId]));
  const to = (id: string) => canonicalOf(map, id);
  const merged = view.concepts.filter((c) => to(c.id) !== c.id);
  if (!merged.length) return view;

  const own = <T,>(rows: T[], idOf: (r: T) => string) => [...rows.filter((r) => to(idOf(r)) === idOf(r)), ...rows.filter((r) => to(idOf(r)) !== idOf(r))];
  const links = new Map<string, OutcomeConceptLink>();
  for (const l of own(view.links, (l) => l.conceptId)) {
    const k = `${l.outcomeId} ${to(l.conceptId)}`;
    if (!links.has(k)) links.set(k, { ...l, conceptId: to(l.conceptId) });
  }
  const order = new Map(view.links.map((l, i) => [l.id, i]));
  const edges = new Map<string, MapConceptEdge>();
  for (const e of view.edges) {
    const from = to(e.fromConceptId);
    const toId = to(e.toConceptId);
    const k = `${from} ${e.type} ${toId}`;
    if (from !== toId && !edges.has(k)) edges.set(k, { ...e, fromConceptId: from, toConceptId: toId });
  }
  const progress = new Map<string, ConceptProgress>();
  for (const p of own(view.progress, (p) => p.conceptId)) if (!progress.has(to(p.conceptId))) progress.set(to(p.conceptId), { ...p, conceptId: to(p.conceptId) });
  const progressOrder = new Map(view.progress.map((p, i) => [p.conceptId, i]));

  return {
    ...view,
    concepts: view.concepts.filter((c) => to(c.id) === c.id),
    links: [...links.values()].sort((a, b) => order.get(a.id)! - order.get(b.id)!),
    edges: [...edges.values()],
    progress: [...progress.values()].sort((a, b) => (progressOrder.get(a.conceptId) ?? 0) - (progressOrder.get(b.conceptId) ?? 0)),
    aliasKeys: { ...view.aliasKeys, ...Object.fromEntries(merged.map((c) => [c.key, to(c.id)])) },
  };
}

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
  if (!mine.length && !planGoal) return { nodes: [], edges: [], progress: {}, alsoIn: {}, conceptIds: {} };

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
  // A merged-away concept's old key still names its canonical, so plans and evidence that use it land.
  for (const [key, id] of Object.entries(view.aliasKeys ?? {})) if (keyOf.has(id)) conceptIds[key] ??= id;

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

  return { nodes, edges: [...edges.values()], progress, alsoIn, conceptIds };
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

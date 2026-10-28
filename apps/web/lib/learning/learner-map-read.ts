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
import type { ConceptEdgeType, MapConcept, MapConceptEdge, MapRecordSource, OutcomeConceptLink, SameIdeaJudge } from "./learner-map";
import type { LedgerState, MapConfidence, MapEdge, MapNode, MapProgress, OutcomePlan, ProgressState, RelationshipType, Verdict } from "./schemas";
import type { PracticeMode } from "./practice";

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
  /** After `withAliases`: a merged-away concept's id → the concept it reads as (e.g. for its Facts). */
  aliasOf?: Record<string, string>;
  /** After `withAliases`: each merge in force, so the learner can see and undo it. */
  merged?: ConceptMerge[];
  /** Possible matches waiting as Stacks (see `stackPairs`), by stored concept id. */
  stacks?: { aId: string; bId: string; others?: OthersFound }[];
};

/** What other learners who watched the same video found about a pair: a shared fix, only ever offered. */
export type OthersFound = "same" | "different";

/** A Same Idea merge: `aliasId` reads as `canonicalId`. Deleting it undoes the merge. `by` is who said Same Idea. */
export type ConceptAlias = { aliasId: string; canonicalId: string; by?: SameIdeaJudge; others?: OthersFound };

/** A merge in force: the merged-away concept, the concept its alias names, and the one it finally reads as. */
export type ConceptMerge = { aliasId: string; intoId: string; canonicalId: string; label: string; by: SameIdeaJudge; others?: OthersFound };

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
  const labels = new Map(view.concepts.map((c) => [c.id, c.label]));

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
    aliasOf: { ...view.aliasOf, ...Object.fromEntries(merged.map((c) => [c.id, to(c.id)])) },
    merged: [
      ...(view.merged ?? []),
      ...aliases
        .filter((a) => map.get(a.aliasId) === a.canonicalId && to(a.aliasId) !== a.aliasId)
        .map((a) => ({ aliasId: a.aliasId, intoId: a.canonicalId, canonicalId: to(a.aliasId), label: labels.get(a.aliasId)!, by: a.by ?? ("model" as const), ...(a.others ? { others: a.others } : {}) })),
    ],
  };
}

/** The other concept in a Stack, as the learner would weigh it. */
export type StackSide = { conceptId: string; label: string; state: ProgressState; outcomes: AlsoIn[] };

/**
 * What a concept offers the learner about Same Idea. A Stack: it might be the
 * same idea as another; `pair` is (this, other), to say Same idea or Not the
 * same. A merge: another concept now reads as this one; `pair` is the alias
 * and the concept it names, to undo it.
 */
export type SameIdeaOffer =
  | { kind: "stack"; pair: [string, string]; with: StackSide; others?: OthersFound }
  | { kind: "merged"; pair: [string, string]; by: SameIdeaJudge; with: { conceptId: string; label: string }; others?: OthersFound };

/** Every concept's Stacks and merges, by concept id as it reads now (after `withAliases`). */
export function sameIdeaOf(view: LearnerMapView): Record<string, SameIdeaOffer[]> {
  const concepts = new Map(view.concepts.map((c) => [c.id, c]));
  const to = (id: string) => view.aliasOf?.[id] ?? id;
  const state = new Map(view.progress.map((p) => [p.conceptId, p.state]));
  const labels = new Map(view.outcomes.map((o) => [o.id, o.label]));
  const side = (id: string): StackSide => ({
    conceptId: id,
    label: concepts.get(id)!.label,
    state: state.get(id) ?? "not-yet",
    outcomes: [...new Set(view.links.filter((l) => l.conceptId === id).map((l) => l.outcomeId))].flatMap((o) => (labels.has(o) ? [{ outcomeId: o, label: labels.get(o)! }] : [])),
  });
  const out: Record<string, SameIdeaOffer[]> = {};
  const seen = new Set<string>();
  for (const s of view.stacks ?? []) {
    const a = to(s.aId);
    const b = to(s.bId);
    const key = a < b ? `${a} ${b}` : `${b} ${a}`;
    if (a === b || !concepts.has(a) || !concepts.has(b) || seen.has(key)) continue;
    seen.add(key);
    const others = s.others ? { others: s.others } : {};
    (out[a] ??= []).push({ kind: "stack", pair: [a, b], with: side(b), ...others });
    (out[b] ??= []).push({ kind: "stack", pair: [b, a], with: side(a), ...others });
  }
  for (const m of view.merged ?? []) {
    if (!concepts.has(m.canonicalId)) continue;
    (out[m.canonicalId] ??= []).push({ kind: "merged", pair: [m.aliasId, m.intoId], by: m.by, with: { conceptId: m.aliasId, label: m.label }, ...(m.others ? { others: m.others } : {}) });
  }
  return out;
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
  /** Held ideas from other outcomes just past the region's edge (see neighboursOf). */
  neighbours: RegionNeighbour[];
  /** Stacks and merges on the region's concepts, by node id (see sameIdeaOf). */
  sameIdea: Record<string, SameIdeaOffer[]>;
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
  if (!mine.length && !planGoal) return { nodes: [], edges: [], progress: {}, alsoIn: {}, conceptIds: {}, neighbours: [], sameIdea: {} };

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

  const sameIdea: Record<string, SameIdeaOffer[]> = {};
  for (const [id, offers] of Object.entries(sameIdeaOf(view))) if (keyOf.has(id)) sameIdea[keyOf.get(id)!] = offers;

  return { nodes, edges: [...edges.values()], progress, alsoIn, conceptIds, neighbours: neighboursOf(view, outcome.id), sameIdea };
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
  /** The evidence behind the offer; an engaged offer after watching has none. */
  evidenceId?: string;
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

  const added = input.evidenceId ? [input.evidenceId] : [];
  const evidenceFor = (nodeId: string) => [...new Set([...(progress[nodeId]?.evidenceIds ?? []), ...added])];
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
    const next = { ...entry, evidenceIds: [...new Set([...entry.evidenceIds, ...added])], heldUp: { round: held.round, at: input.at } };
    progress[held.nodeId] = next;
    const prev = changed.get(held.nodeId);
    changed.set(held.nodeId, { conceptId, ...next, outcomeId: prev?.outcomeId ?? input.outcomeId });
  }

  return { progress, concepts: [...changed.values()], goal };
}

// ---------------------------------------------------------------------------
// The whole map: every region at once, read through reasoning
// ---------------------------------------------------------------------------

/** What the whole map needs of a Fact and a reasoning chain. */
export type WholeMapFact = { id: string; conceptId: string; statement: string };
export type WholeMapChain = { id: string; premiseFactIds: string[]; conclusionFactId: string };

/**
 * How many steps of reasoning stand beneath each concept: the height of the
 * Pillars lens. Read from the chains seen at the concept level — a chain's
 * conclusion concept rests on the concepts its premises sit in. A root is a
 * concept nothing among `conceptIds` derives. Concepts that support each other
 * stand on equal footing, and reasoning among one concept's own Facts never
 * raises it.
 */
export function reasoningDepth(
  conceptIds: string[],
  facts: Pick<WholeMapFact, "id" | "conceptId">[],
  chains: Pick<WholeMapChain, "premiseFactIds" | "conclusionFactId">[],
): Record<string, number> {
  const here = new Set(conceptIds);
  const conceptOf = new Map(facts.filter((f) => here.has(f.conceptId)).map((f) => [f.id, f.conceptId]));
  const beneath = new Map<string, Set<string>>(conceptIds.map((id) => [id, new Set()]));
  for (const ch of chains) {
    const to = conceptOf.get(ch.conclusionFactId);
    if (!to) continue;
    for (const p of ch.premiseFactIds) {
      const from = conceptOf.get(p);
      if (from && from !== to) beneath.get(to)!.add(from);
    }
  }

  // Concepts that support each other (a cycle) form one group and share a height.
  // Tarjan numbers each group only after every group beneath it.
  const group = new Map<string, number>();
  const index = new Map<string, number>();
  const low = new Map<string, number>();
  const stack: string[] = [];
  const onStack = new Set<string>();
  let next = 0;
  let groups = 0;
  const visit = (v: string) => {
    index.set(v, next);
    low.set(v, next++);
    stack.push(v);
    onStack.add(v);
    for (const w of beneath.get(v)!) {
      if (!index.has(w)) {
        visit(w);
        low.set(v, Math.min(low.get(v)!, low.get(w)!));
      } else if (onStack.has(w)) low.set(v, Math.min(low.get(v)!, index.get(w)!));
    }
    if (low.get(v) !== index.get(v)) return;
    let w: string;
    do {
      w = stack.pop()!;
      onStack.delete(w);
      group.set(w, groups);
    } while (w !== v);
    groups++;
  };
  for (const id of conceptIds) if (!index.has(id)) visit(id);

  const members = new Map<number, string[]>();
  for (const [id, g] of group) members.set(g, [...(members.get(g) ?? []), id]);
  const height = new Map<number, number>();
  for (let g = 0; g < groups; g++) {
    let h = 0;
    for (const id of members.get(g)!) {
      for (const under of beneath.get(id)!) {
        const ug = group.get(under)!;
        if (ug !== g) h = Math.max(h, height.get(ug)! + 1);
      }
    }
    height.set(g, h);
  }
  return Object.fromEntries(conceptIds.map((id) => [id, height.get(group.get(id)!)!]));
}

/** The learner's map with its Facts and chains: what the whole-map view reads. */
export type WholeMapSnapshot = LearnerMapView & { facts: WholeMapFact[]; chains: WholeMapChain[] };

export type WholeMapConcept = {
  id: string;
  key: string;
  label: string;
  /** The outcomes whose region holds it, in the learner's outcome order. More than one = shared. */
  outcomeIds: string[];
  state: ProgressState;
  /** Steps of reasoning beneath it; 0 = a root. */
  depth: number;
  factIds: string[];
  /** Charted: evidence stands behind its Progress State. Sketched: a read without evidence. Foggy: no read yet. */
  confidence: MapConfidence;
};

/** A chain seen from the concept level: which concepts its premises sit in, and where it concludes. */
export type WholeMapChainView = WholeMapChain & {
  /** Concepts holding its premises, other than the conclusion's own. */
  premiseConceptIds: string[];
  conclusionConceptId: string;
  /** A premise sits in a concept that shares no outcome with the conclusion. */
  crossOutcome: boolean;
};

export type WholeMap = {
  outcomes: { id: string; label: string }[];
  concepts: WholeMapConcept[];
  facts: WholeMapFact[];
  chains: WholeMapChainView[];
  /** How many height levels the Pillars need: the deepest concept + 1, or 0 for an empty map. */
  levels: number;
  /** Stacks and merges on the map's concepts, by concept id (see sameIdeaOf). */
  sameIdea: Record<string, SameIdeaOffer[]>;
};

function confidenceOf(read: { state: ProgressState; evidenceIds: string[] } | undefined): MapConfidence {
  if (!read || read.state === "not-yet") return "foggy";
  return read.evidenceIds.length ? "charted" : "sketched";
}

/** Every region at once: each concept linked to an outcome, once, with its height and the reasoning between them. */
export function wholeMapOf(snapshot: WholeMapSnapshot): WholeMap {
  const order = new Map(snapshot.outcomes.map((o, i) => [o.id, i]));
  const outcomesOf = new Map<string, string[]>();
  for (const l of snapshot.links) if (order.has(l.outcomeId)) outcomesOf.set(l.conceptId, [...new Set([...(outcomesOf.get(l.conceptId) ?? []), l.outcomeId])]);
  const linked = snapshot.concepts.filter((c) => outcomesOf.has(c.id));
  const ids = new Set(linked.map((c) => c.id));

  const facts = snapshot.facts.filter((f) => ids.has(f.conceptId));
  const conceptOf = new Map(facts.map((f) => [f.id, f.conceptId]));
  const chains: WholeMapChainView[] = snapshot.chains.flatMap((ch) => {
    const conclusionConceptId = conceptOf.get(ch.conclusionFactId);
    if (!conclusionConceptId || !ch.premiseFactIds.length || !ch.premiseFactIds.every((p) => conceptOf.has(p))) return [];
    const premiseConceptIds = [...new Set(ch.premiseFactIds.map((p) => conceptOf.get(p)!))].filter((c) => c !== conclusionConceptId);
    const theirs = new Set(outcomesOf.get(conclusionConceptId));
    const crossOutcome = premiseConceptIds.some((p) => !outcomesOf.get(p)!.some((o) => theirs.has(o)));
    return [{ ...ch, premiseConceptIds, conclusionConceptId, crossOutcome }];
  });

  const depth = reasoningDepth([...ids], facts, chains);
  const read = new Map(snapshot.progress.map((p) => [p.conceptId, p]));
  const concepts = linked.map((c) => ({
    id: c.id,
    key: c.key,
    label: c.label,
    outcomeIds: outcomesOf.get(c.id)!.sort((a, b) => order.get(a)! - order.get(b)!),
    state: read.get(c.id)?.state ?? ("not-yet" as const),
    depth: depth[c.id]!,
    factIds: facts.filter((f) => f.conceptId === c.id).map((f) => f.id),
    confidence: confidenceOf(read.get(c.id)),
  }));
  const levels = concepts.length ? Math.max(...concepts.map((c) => c.depth)) + 1 : 0;
  const sameIdea = Object.fromEntries(Object.entries(sameIdeaOf(snapshot)).filter(([id]) => ids.has(id)));
  return { outcomes: snapshot.outcomes, concepts, facts, chains, levels, sameIdea };
}

/** A chain in words: its premises and conclusion as Facts. */
export type ChainInWords = { id: string; premises: WholeMapFact[]; conclusion: WholeMapFact };

export type ConceptReasoning = {
  facts: WholeMapFact[];
  /** Chains concluding in one of its Facts. */
  restsOn: ChainInWords[];
  /** Chains that use one of its Facts to conclude something elsewhere. */
  helpsExplain: ChainInWords[];
  /** It and every concept its chains run through: what opens with it. */
  concepts: string[];
};

/** A tapped concept opened into its Facts and the reasoning through them. */
export function conceptReasoning(whole: WholeMap, conceptId: string): ConceptReasoning | null {
  if (!whole.concepts.some((c) => c.id === conceptId)) return null;
  const fact = new Map(whole.facts.map((f) => [f.id, f]));
  const words = (ch: WholeMapChainView): ChainInWords => ({ id: ch.id, premises: ch.premiseFactIds.map((p) => fact.get(p)!), conclusion: fact.get(ch.conclusionFactId)! });
  const restsOn = whole.chains.filter((ch) => ch.conclusionConceptId === conceptId);
  const helpsExplain = whole.chains.filter((ch) => ch.conclusionConceptId !== conceptId && ch.premiseConceptIds.includes(conceptId));
  const concepts = new Set([conceptId]);
  for (const ch of [...restsOn, ...helpsExplain]) [ch.conclusionConceptId, ...ch.premiseConceptIds].forEach((c) => concepts.add(c));
  return {
    facts: whole.facts.filter((f) => f.conceptId === conceptId),
    restsOn: restsOn.map(words),
    helpsExplain: helpsExplain.map(words),
    concepts: [...concepts],
  };
}

// ---------------------------------------------------------------------------
// Practice: which Facts a session may set
// ---------------------------------------------------------------------------

export type PracticeFactRecord = { id: string; conceptId: string; statement: string; source: MapRecordSource; createdAt: string | Date };
export type PracticeWatchedMark = { resourceId: string; segmentIndex: number; watchedAt: string | Date };
export type MetPracticeFact = { id: string; conceptKey: string; conceptLabel: string; statement: string; metAt: string };

/**
 * The Facts a Practice Session on this region may set: only Facts the learner
 * has met (taught by an Untangle step, or in a segment they watched; the same
 * rule as `metFactIds`), on the concepts they chose (all of the region's when
 * none), each dated from when it was first met. A merged-away concept's Facts
 * read under the concept it is the Same Idea as. `alsoMet` names Facts known
 * met some other way (a Fact with a due date, such as a converted Follow-up's),
 * dated from when they were met.
 */
export function practiceEligible(
  region: Pick<OutcomeRegion, "nodes" | "conceptIds">,
  chosenKeys: string[],
  facts: PracticeFactRecord[],
  marks: PracticeWatchedMark[],
  aliasOf: Record<string, string> = {},
  alsoMet: Record<string, string> = {},
): MetPracticeFact[] {
  const iso = (d: string | Date) => new Date(d).toISOString();
  const firstWatched = new Map<string, string>();
  for (const m of marks) {
    const k = `${m.resourceId} ${m.segmentIndex}`;
    const at = iso(m.watchedAt);
    if (!firstWatched.has(k) || at < firstWatched.get(k)!) firstWatched.set(k, at);
  }
  const keys = chosenKeys.length ? chosenKeys : Object.keys(region.conceptIds);
  const keyOf = new Map(keys.flatMap((k) => (region.conceptIds[k] ? [[region.conceptIds[k]!, k] as const] : [])));
  const labelOf = new Map(region.nodes.map((n) => [n.id, n.label]));
  return facts.flatMap((f) => {
    const key = keyOf.get(aliasOf[f.conceptId] ?? f.conceptId);
    if (!key) return [];
    const s = f.source;
    const metAt =
      (s.kind === "untangle-step" || s.kind === "straight-to-practice" ? iso(f.createdAt) : s.kind === "video-understanding" && "segmentIndex" in s ? firstWatched.get(`${s.resourceId} ${s.segmentIndex}`) : undefined) ??
      alsoMet[f.id];
    return metAt ? [{ id: f.id, conceptKey: key, conceptLabel: labelOf.get(key) ?? key, statement: f.statement, metAt }] : [];
  });
}

// ---------------------------------------------------------------------------
// Practice: which mode each Fact is set in
// ---------------------------------------------------------------------------

/** What choosing a Fact's practice mode reads of the learner's map (concept ids as they read now). */
export type PracticeModeMap = {
  concepts: { id: string; label: string; definition: string | null }[];
  edges: MapConceptEdge[];
  /** Possible matches waiting as Stacks. */
  stacks: { aId: string; bId: string }[];
  /** Pairs the learner said are Not the same. */
  notSame: { aId: string; bId: string }[];
  chains: { premiseFactIds: string[]; conclusionFactId: string }[];
  /** Facts the learner has met: only these join a chain problem. */
  metFactIds: string[];
  /** The learner's evidence, oldest first. */
  evidence: { factId: string; mode: PracticeMode; verdict: Verdict; cameToMindUnprompted: boolean }[];
};

export type PracticeModePlan = {
  mode: PracticeMode;
  /** The concept a tell-apart problem sets this one beside. */
  contrast: { conceptId: string; label: string; definition: string | null } | null;
  /** The met Facts a chain problem joins it with. */
  withFactIds: string[];
};

/** A chain problem joins the Fact with at most this many others. */
const CHAIN_WITH = 2;

/**
 * Each Fact moves recall → tell apart → chain. Recall until it last came to
 * mind unprompted; then tell it apart from a concept beside it (one the
 * learner said is Not the same, else a Stack, else a sibling part of the same
 * whole) until that last held; then chain it with the met Facts its reasoning
 * chains join. A mode with nothing to work with is skipped; with nothing
 * further, the Fact stays on the last mode it can do.
 */
export function practiceModes(facts: { id: string; conceptId: string }[], map: PracticeModeMap): Record<string, PracticeModePlan> {
  const concept = new Map(map.concepts.map((c) => [c.id, c]));
  const met = new Set(map.metFactIds);
  const latest = new Map<string, PracticeModeMap["evidence"][number]>();
  for (const e of map.evidence) latest.set(`${e.factId} ${e.mode}`, e);
  const held = (factId: string, mode: PracticeMode) => {
    const e = latest.get(`${factId} ${mode}`);
    return !!e && (mode === "recall" ? e.cameToMindUnprompted : e.verdict === "it");
  };
  const other = (pairs: { aId: string; bId: string }[], id: string) => pairs.flatMap((p) => (p.aId === id ? [p.bId] : p.bId === id ? [p.aId] : []));
  const contrastOf = (id: string): PracticeModePlan["contrast"] => {
    const partOf = map.edges.filter((e) => e.type === "part-of");
    const wholes = new Set(partOf.filter((e) => e.fromConceptId === id).map((e) => e.toConceptId));
    const siblings = partOf.filter((e) => wholes.has(e.toConceptId)).map((e) => e.fromConceptId);
    const pick = [...other(map.notSame, id), ...other(map.stacks, id), ...siblings].find((c) => c !== id && concept.has(c));
    if (!pick) return null;
    const c = concept.get(pick)!;
    return { conceptId: c.id, label: c.label, definition: c.definition };
  };
  const chainedWith = (factId: string) => {
    const out: string[] = [];
    for (const c of map.chains) {
      const all = [...c.premiseFactIds, c.conclusionFactId];
      if (all.includes(factId)) for (const f of all) if (f !== factId && met.has(f) && !out.includes(f)) out.push(f);
    }
    return out.slice(0, CHAIN_WITH);
  };
  return Object.fromEntries(
    facts.map((f): [string, PracticeModePlan] => {
      const recall: PracticeModePlan = { mode: "recall", contrast: null, withFactIds: [] };
      if (!held(f.id, "recall")) return [f.id, recall];
      const contrast = contrastOf(f.conceptId);
      const tellApart: PracticeModePlan | null = contrast && { mode: "discrimination", contrast, withFactIds: [] };
      if (tellApart && !held(f.id, "discrimination")) return [f.id, tellApart];
      const chain = chainedWith(f.id);
      if (chain.length) return [f.id, { mode: "composition", contrast: null, withFactIds: chain }];
      return [f.id, tellApart ?? recall];
    }),
  );
}

// ---------------------------------------------------------------------------
// Due dates and Held Up: when each Fact comes back, read from practice
// ---------------------------------------------------------------------------

/**
 * Days until a Fact comes back, by the spacing step it is on. Round 1 is the
 * old first Follow-up round's three days, so a converted round keeps its
 * meaning; past the last step the gap stays at its widest.
 */
export const SPACING_DAYS = [3, 10, 30, 90] as const;
/** A missed or helped Fact comes back after the shortest gap that still counts as a gap. */
export const RETRY_DAYS = 1;
const DAY_MS = 24 * 60 * 60 * 1000;

/** One Fact's due date: `round` is the spacing step it is waiting on. */
export type FactDue = { factId: string; round: number; dueAt: string };
/** A practice answer on one Fact, as due dates read it. */
export type DueAnswer = { factId: string; cameToMindUnprompted: boolean; recent: boolean; at: string };

const daysAfter = (from: string | Date, days: number) => new Date(new Date(from).getTime() + days * DAY_MS).toISOString();
const spacing = (round: number) => SPACING_DAYS[Math.min(round, SPACING_DAYS.length) - 1]!;

/**
 * A Fact's next due date after one answer. Coming to mind unprompted once it
 * was due earns the next, wider step; before it was due, it earns nothing. A
 * recent Fact is dated for after a gap if it has no date yet. A miss, or an
 * answer reached with help, starts the spacing again, soon.
 */
export function nextDue(current: FactDue | null, answer: DueAnswer): FactDue {
  const { factId } = answer;
  if (answer.cameToMindUnprompted) {
    if (current && answer.at < current.dueAt) return current;
    const round = Math.min((current?.round ?? 0) + 1, SPACING_DAYS.length);
    return { factId, round, dueAt: daysAfter(answer.at, spacing(round)) };
  }
  if (answer.recent) return current ?? { factId, round: 1, dueAt: daysAfter(answer.at, spacing(1)) };
  return { factId, round: 1, dueAt: daysAfter(answer.at, RETRY_DAYS) };
}

/** Answers applied in order: the due dates they changed, one per Fact. */
export function dueDatesAfter(current: FactDue[], answers: DueAnswer[]): FactDue[] {
  const original = new Map(current.map((d) => [d.factId, d]));
  const due = new Map(original);
  for (const a of answers) due.set(a.factId, nextDue(due.get(a.factId) ?? null, a));
  return [...due.values()].filter((d) => {
    const o = original.get(d.factId);
    return !o || o.round !== d.round || o.dueAt !== d.dueAt;
  });
}

/** A newly Demonstrated concept's Facts with no due date come back a few days on. */
export function firstDueDates(factIds: string[], current: FactDue[], at: Date): FactDue[] {
  const dated = new Set(current.map((d) => d.factId));
  return [...new Set(factIds)].filter((id) => !dated.has(id)).map((factId) => ({ factId, round: 1, dueAt: daysAfter(at, spacing(1)) }));
}

/**
 * Held Up, read from practice: a Demonstrated concept whose Facts keep coming
 * to mind unprompted. At least two such answers since it was Demonstrated,
 * the latest a gap after it, and the latest answer on it holding. The round
 * says how long on, in time (a few days, a couple of weeks, a month). Held Up
 * once marked is never taken back, and its round never lowers.
 */
export function heldUpFrom(progress: ConceptProgress | undefined, evidence: { cameToMindUnprompted: boolean; at: string | Date }[]): { round: number; at: string } | null {
  if (progress?.state !== "demonstrated") return null;
  const kept = progress.heldUp ?? null;
  const since = new Date(progress.updatedAt).getTime();
  const after = evidence
    .map((e) => ({ came: e.cameToMindUnprompted, at: new Date(e.at).toISOString() }))
    .filter((e) => new Date(e.at).getTime() > since)
    .sort((a, b) => a.at.localeCompare(b.at));
  const latest = after.at(-1);
  if (after.filter((e) => e.came).length < 2 || !latest?.came) return kept;
  const gapDays = (new Date(latest.at).getTime() - since) / DAY_MS;
  if (gapDays < SPACING_DAYS[0]) return kept;
  const round = gapDays >= SPACING_DAYS[2] ? 3 : gapDays >= SPACING_DAYS[1] ? 2 : 1;
  return { round: Math.max(round, kept?.round ?? 0), at: latest.at };
}

/** A Desk line in "Worth revisiting": due Facts on concepts of one outcome, to start practice on. */
export type RevisitGroup = { outcomeId: string; outcomeLabel: string; concepts: string[]; factIds: string[]; round: number };

/** The Desk shows at most this many, so it never reads like a backlog. */
export const DESK_REVISITS = 2;

/**
 * "Worth revisiting": Facts due by `now`, grouped under the first outcome
 * their concept (read through any Same Idea merge) sits on, earliest due
 * first. A gentle few, never a count of what's waiting.
 */
export function worthRevisiting(
  view: Pick<LearnerMapView, "concepts" | "links" | "outcomes" | "aliasOf">,
  facts: { id: string; conceptId: string }[],
  due: FactDue[],
  now: Date,
  limit = DESK_REVISITS,
): RevisitGroup[] {
  const conceptOf = new Map(facts.map((f) => [f.id, view.aliasOf?.[f.conceptId] ?? f.conceptId]));
  const label = new Map(view.concepts.map((c) => [c.id, c.label]));
  const outcomeLabel = new Map(view.outcomes.map((o) => [o.id, o.label]));
  const groups = new Map<string, RevisitGroup>();
  const ready = due.filter((d) => new Date(d.dueAt).getTime() <= now.getTime()).sort((a, b) => a.dueAt.localeCompare(b.dueAt) || a.factId.localeCompare(b.factId));
  for (const d of ready) {
    const conceptId = conceptOf.get(d.factId);
    const outcomeId = conceptId && view.links.find((l) => l.conceptId === conceptId && outcomeLabel.has(l.outcomeId))?.outcomeId;
    if (!conceptId || !outcomeId) continue;
    const g = groups.get(outcomeId) ?? { outcomeId, outcomeLabel: outcomeLabel.get(outcomeId)!, concepts: [], factIds: [], round: d.round };
    const name = label.get(conceptId);
    if (name && !g.concepts.includes(name)) g.concepts.push(name);
    g.factIds.push(d.factId);
    groups.set(outcomeId, g);
  }
  return [...groups.values()].slice(0, limit);
}

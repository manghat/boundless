/**
 * Same Idea, the learner map module's identity part: ranking a learner's
 * ideas by embedding to find each provisional idea's nearest matches. Pure:
 * no IO. Embeddings are plain arrays (stored as `real[]`) tagged with the
 * model that made them, ranked per learner in code; there is no vector store. Verdicts are written by
 * `writeSameIdeaVerdicts` (learner-map.ts) and resolved on read by
 * `withAliases` (learner-map-read.ts).
 *
 * A concept is provisional until a checkpoint has embedded it and judged its
 * nearest matches: provisional concepts are the to-do list, so a failed batch
 * simply runs again at the next checkpoint.
 */
import { canonicalOf, type ConceptAlias, type HeldConcept } from "./learner-map-read";
import type { SameIdeaJudgement, SameIdeaVerdict } from "./learner-map";
import { ledgerConceptsForPrompt, type PromptLedgerConcept } from "./ledger";

/**
 * Below this cosine similarity a pair is never sent to the model. Chosen from
 * the labelled pairs (`fixtures/same-idea-pairs.ts`, gemini-embedding-2): the
 * highest floor that keeps every true Same Idea pair is 0.84, lowered by
 * `SAME_IDEA_MARGIN` because real ideas often arrive with no definition and
 * score lower than the fixture's. Every unrelated pair stays below it (max
 * 0.72). Re-run `scripts/same-idea-thresholds.ts` when the pairs or the
 * embedding model change. There is no upper bound: the model always confirms
 * a merge, since near pairs include siblings and narrower ideas (up to 0.93).
 */
export const SAME_IDEA_FLOOR = 0.79;
/** The share of true Same Idea pairs the floor must keep. */
export const SAME_IDEA_RECALL = 1;
/** How far below the fixture's floor the live floor sits. A missed pair costs a duplicate; an extra one costs a cheap judgement. */
export const SAME_IDEA_MARGIN = 0.05;
/** Nearest matches judged per provisional idea. Selecting among a few beats judging many. */
export const SAME_IDEA_TOP_K = 4;
/** Identity's own allowance: provisional ideas handled per checkpoint. The rest wait for the next one. */
export const IDENTITY_BATCH = 40;

export type IdentityConcept = {
  id: string;
  label: string;
  definition: string | null;
  embedding: Embedding | null;
  /** False while provisional: not yet embedded and judged against its nearest matches. */
  checked: boolean;
  createdAt: string;
};

export type CandidatePair = { a: IdentityConcept; b: IdentityConcept; similarity: number };

/**
 * An embedding and the model that made it. Vectors from different models live
 * in different spaces, so similarity only compares embeddings that agree.
 */
export type Embedding = { model: string; vector: readonly number[] };

/**
 * Cosine similarity of two embeddings from the same model. Callers load only
 * current-model embeddings, so a mismatch here is a bug: it throws rather than
 * return a number that means nothing.
 */
export function cosine(x: Embedding, y: Embedding): number {
  if (x.model !== y.model) throw new Error(`cosine: embeddings from different models (${x.model} vs ${y.model})`);
  const a = x.vector;
  const b = y.vector;
  if (a.length !== b.length) throw new Error(`cosine: embeddings of different length (${a.length} vs ${b.length}, ${x.model})`);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i]! * b[i]!;
    na += a[i]! * a[i]!;
    nb += b[i]! * b[i]!;
  }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

const pairKey = (a: string, b: string) => (a < b ? `${a} ${b}` : `${b} ${a}`);
const newer = (x: IdentityConcept, y: IdentityConcept) => x.createdAt > y.createdAt || (x.createdAt === y.createdAt && x.id > y.id);

/**
 * Each provisional idea's nearest matches among the learner's other ideas:
 * at or above the floor, the top k, nearest first. A pair already judged,
 * an idea merged away, and an idea with no embedding are never asked about.
 * The newcomer is `a`.
 */
export function sameIdeaCandidates(
  state: { concepts: readonly IdentityConcept[]; aliases: readonly ConceptAlias[]; judgements: readonly SameIdeaJudgement[] },
  opts: { floor?: number; k?: number } = {},
): CandidatePair[] {
  const floor = opts.floor ?? SAME_IDEA_FLOOR;
  const k = opts.k ?? SAME_IDEA_TOP_K;
  const aliases = new Map(state.aliases.map((a) => [a.aliasId, a.canonicalId]));
  const judged = new Set(state.judgements.map((j) => pairKey(j.aId, j.bId)));
  const live = state.concepts.filter((c) => c.embedding && canonicalOf(aliases, c.id) === c.id);
  const asked = new Set<string>();
  const out: CandidatePair[] = [];
  for (const anchor of live.filter((c) => !c.checked).sort((x, y) => (newer(y, x) ? -1 : 1))) {
    const ranked = live
      .filter((c) => c.id !== anchor.id && !judged.has(pairKey(anchor.id, c.id)))
      .map((c) => ({ c, similarity: cosine(anchor.embedding!, c.embedding!) }))
      .filter((r) => r.similarity >= floor)
      .sort((x, y) => y.similarity - x.similarity)
      .slice(0, k);
    for (const { c, similarity } of ranked) {
      const key = pairKey(anchor.id, c.id);
      if (asked.has(key)) continue;
      asked.add(key);
      const [a, b] = !c.checked && newer(c, anchor) ? [c, anchor] : [anchor, c];
      out.push({ a, b, similarity });
    }
  }
  return out;
}

/**
 * A possible match the learner may settle as a Stack: the model said same or
 * unsure, nothing merged it, and the learner hasn't settled it (or undid what
 * they said, which leaves their latest word unsure). Judgements are oldest first.
 */
export type StackPair = { aId: string; bId: string; verdict: Exclude<SameIdeaVerdict, "different"> };

/** Pairs whose latest word from the learner is Not the same (judgements oldest first): practice tells them apart. */
export function notSamePairs(judgements: readonly SameIdeaJudgement[]): { aId: string; bId: string }[] {
  const latest = new Map<string, SameIdeaJudgement>();
  for (const j of judgements) if (j.by === "learner") latest.set(pairKey(j.aId, j.bId), j);
  return [...latest.values()].filter((j) => j.verdict === "different").map(({ aId, bId }) => ({ aId, bId }));
}

export function stackPairs(state: { aliases: readonly ConceptAlias[]; judgements: readonly SameIdeaJudgement[] }): StackPair[] {
  const aliases = new Map(state.aliases.map((a) => [a.aliasId, a.canonicalId]));
  const latest = { model: new Map<string, SameIdeaJudgement>(), learner: new Map<string, SameIdeaJudgement>() };
  const keys = new Set<string>();
  for (const j of state.judgements) {
    const key = pairKey(j.aId, j.bId);
    keys.add(key);
    latest[j.by].set(key, j);
  }
  const out: StackPair[] = [];
  for (const key of keys) {
    const learner = latest.learner.get(key);
    const model = latest.model.get(key);
    if (learner ? learner.verdict !== "unsure" : !model || model.verdict === "different") continue;
    const j = (model ?? learner)!;
    const a = canonicalOf(aliases, j.aId);
    const b = canonicalOf(aliases, j.bId);
    if (a === b) continue;
    // The learner may have settled the pair as it reads now, under the ids it was merged into.
    const settled = latest.learner.get(pairKey(a, b));
    if (settled && settled !== learner && settled.verdict !== "unsure") continue;
    out.push({ aId: j.aId, bId: j.bId, verdict: learner ? "unsure" : (model!.verdict as StackPair["verdict"]) });
  }
  return out;
}

/**
 * The held ideas nearest the incoming ones (top k each, at or above the
 * floor, up to `limit` in all), for the planner, in place of the most recent.
 * Null when no incoming idea is embedded yet.
 */
export function nearestHeld(
  concepts: readonly IdentityConcept[],
  held: ReadonlySet<string>,
  incomingIds: readonly string[],
  opts: { k: number; floor: number; limit: number },
): string[] | null {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const queries = incomingIds.map((id) => byId.get(id)).filter((c): c is IdentityConcept => Boolean(c?.embedding));
  if (!queries.length) return null;
  const pool = concepts.filter((c) => c.embedding && held.has(c.id));
  const best = new Map<string, number>();
  for (const q of queries) {
    pool
      .filter((c) => c.id !== q.id)
      .map((c) => ({ id: c.id, s: cosine(q.embedding!, c.embedding!) }))
      .filter((r) => r.s >= opts.floor)
      .sort((x, y) => y.s - x.s)
      .slice(0, opts.k)
      .forEach((r) => best.set(r.id, Math.max(best.get(r.id) ?? -1, r.s)));
  }
  // A held idea that is itself incoming is the strongest match of all.
  for (const q of queries) if (held.has(q.id)) best.set(q.id, 2);
  return [...best.entries()]
    .sort((x, y) => y[1] - x[1])
    .slice(0, opts.limit)
    .map(([id]) => id);
}

/** Held concepts the planner is told about, at most. */
export const PLANNER_HELD_LIMIT = 40;

/**
 * What the planner is told the learner holds: the held concepts nearest the
 * incoming ideas (by key, as plans name them), replacing the most recent 40.
 * While the incoming ideas aren't embedded yet, the most recent stand in.
 */
export function plannerHeldConcepts(
  held: HeldConcept[],
  concepts: readonly (IdentityConcept & { key: string })[],
  incomingKeys: readonly string[],
  existingNodeIds: string[],
): PromptLedgerConcept[] {
  const idOf = new Map(concepts.map((c) => [c.key, c.id]));
  const heldById = new Map(held.flatMap((h) => (idOf.has(h.conceptId) ? [[idOf.get(h.conceptId)!, h] as const] : [])));
  const nearest = nearestHeld(concepts, new Set(heldById.keys()), incomingKeys.flatMap((k) => (idOf.has(k) ? [idOf.get(k)!] : [])), {
    k: SAME_IDEA_TOP_K,
    floor: SAME_IDEA_FLOOR,
    limit: PLANNER_HELD_LIMIT,
  });
  if (!nearest) return ledgerConceptsForPrompt(held, existingNodeIds, PLANNER_HELD_LIMIT);
  return nearest.map((id) => heldById.get(id)!).map((h) => ({ id: h.conceptId, label: h.label, state: h.state }));
}

/** The highest floor (to two places, rounded down) that keeps at least `recall` of the same pairs. */
export function chooseSameIdeaFloor(pairs: readonly { similarity: number; same: boolean }[], recall: number): number {
  const same = pairs.filter((p) => p.same).map((p) => p.similarity).sort((a, b) => b - a);
  if (!same.length) return 1;
  const keep = Math.max(1, Math.ceil(same.length * recall));
  return Math.floor(same[keep - 1]! * 100) / 100;
}

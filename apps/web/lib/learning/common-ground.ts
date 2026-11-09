/**
 * Common Ground: the shared layer beside every learner's map that records
 * which video concepts, taught in different videos, are one Common Idea
 * (docs/adr/0001-common-ground.md). Pure: no IO. The store
 * (common-ground-store.ts) reads understandings and verdicts, calls the
 * model, and writes what these rules decide.
 *
 * Similarity nominates, the judge decides: a pair joins only on a judged
 * `same` at the same grain, and only directly with a centre. Never chained.
 */
import { cosine, SAME_IDEA_FLOOR, SAME_IDEA_TOP_K, type Embedding } from "./same-idea";

/** One concept of one video's shared understanding, keyed `externalId/slug`. */
export type VideoConcept = {
  key: string;
  externalId: string;
  slug: string;
  label: string;
  description: string;
  role: "core" | "supporting" | "assumed";
  /** When the video's earliest ready copy was made (ISO): the earliest video wins a tie. */
  videoAt: string;
  /** A current-model embedding, or null while it has none. */
  embedding: Embedding | null;
};

export type SameIdeaVerdictWord = "same" | "different" | "unsure";
export type SameIdeaGrain = "same" | "a-narrower" | "b-narrower";

/** The verdict that counts for a pair (keys sorted, `aKey < bKey`): the owner's newest word, else a reusable model one. */
export type PairVerdict = { aKey: string; bKey: string; verdict: SameIdeaVerdictWord; grain: SameIdeaGrain; by: "model" | "owner" };

export type CommonGroundFlag = "far-from-centre" | "two-centres" | "grew";

/** A Common Idea: a centre and every concept judged the same as it directly (the centre included). */
export type CommonIdea = { centre: string; members: string[] };

/** A member below this cosine to its centre is flagged for a look. */
export const FAR_FROM_CENTRE = 0.85;
/** A Common Idea that gains this many members in one rebuild is flagged. */
export const GREW_BY = 10;

export const conceptKey = (externalId: string, slug: string) => `${externalId}/${slug}`;
export const pairKey = (a: string, b: string) => (a < b ? `${a} ${b}` : `${b} ${a}`);
export const sortedPair = (a: string, b: string): [string, string] => (a < b ? [a, b] : [b, a]);

/** Labels compared for nomination: case, punctuation and spacing don't matter. */
export function normaliseLabel(label: string): string {
  return label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export type NominatedPair = { aKey: string; bKey: string; similarity: number };

/**
 * Pairs worth judging, from different videos only: each concept's top k
 * neighbours at or above the floor, plus every pair whose normalised labels
 * are equal. Keys sorted, strongest first.
 */
export function nominatePairs(concepts: readonly VideoConcept[], opts: { floor?: number; k?: number } = {}): NominatedPair[] {
  const floor = opts.floor ?? SAME_IDEA_FLOOR;
  const k = opts.k ?? SAME_IDEA_TOP_K;
  const embedded = concepts.filter((c) => c.embedding);
  const out = new Map<string, NominatedPair>();
  const add = (a: VideoConcept, b: VideoConcept, similarity: number) => {
    const [aKey, bKey] = sortedPair(a.key, b.key);
    const key = pairKey(aKey, bKey);
    if (!out.has(key)) out.set(key, { aKey, bKey, similarity });
  };
  const sim = (a: VideoConcept, b: VideoConcept) => (a.embedding && b.embedding ? cosine(a.embedding, b.embedding) : 0);
  for (const c of embedded) {
    embedded
      .filter((o) => o.externalId !== c.externalId)
      .map((o) => ({ o, s: sim(c, o) }))
      .filter((r) => r.s >= floor)
      .sort((x, y) => y.s - x.s)
      .slice(0, k)
      .forEach((r) => add(c, r.o, r.s));
  }
  const byLabel = new Map<string, VideoConcept[]>();
  for (const c of concepts) {
    const l = normaliseLabel(c.label);
    if (l) byLabel.set(l, [...(byLabel.get(l) ?? []), c]);
  }
  for (const group of byLabel.values()) {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) if (group[i]!.externalId !== group[j]!.externalId) add(group[i]!, group[j]!, sim(group[i]!, group[j]!));
    }
  }
  return [...out.values()].sort((x, y) => y.similarity - x.similarity || pairKey(x.aKey, x.bKey).localeCompare(pairKey(y.aKey, y.bKey)));
}

/** A stored verdict row, as the store reads it back. */
export type StoredVerdict = PairVerdict & { pairHash: string; judgeModel: string | null; promptVersion: string | null; at: string };

/**
 * The verdict that counts for each pair: the owner's newest row wins over any
 * model row; otherwise the newest model row, but only while the pair's text,
 * the judge model and the prompt version all still match. Null-free: a pair
 * with nothing reusable is simply absent (and is judged again when nominated).
 */
export function effectiveVerdicts(rows: readonly StoredVerdict[], current: { pairHash: (aKey: string, bKey: string) => string | null; judgeModel: string; promptVersion: string }): Map<string, PairVerdict> {
  const owner = new Map<string, StoredVerdict>();
  const model = new Map<string, StoredVerdict>();
  for (const r of [...rows].sort((x, y) => x.at.localeCompare(y.at))) {
    const key = pairKey(r.aKey, r.bKey);
    if (r.by === "owner") owner.set(key, r);
    else if (r.judgeModel === current.judgeModel && r.promptVersion === current.promptVersion && r.pairHash === current.pairHash(r.aKey, r.bKey)) model.set(key, r);
  }
  const out = new Map<string, PairVerdict>();
  for (const [key, r] of [...model, ...owner]) out.set(key, { aKey: r.aKey, bKey: r.bKey, verdict: r.verdict, grain: r.grain, by: r.by });
  return out;
}

export type Clustering = {
  ideas: CommonIdea[];
  /** Flagged concepts (each with one flag); a flagged Common Idea stays in use. */
  flags: Record<string, CommonGroundFlag>;
  /** Concepts whose only `same` edges are to members, paired with that member's centre, with no verdict yet: one judge call each. */
  recheck: { aKey: string; bKey: string }[];
};

const roleRank = (c: VideoConcept) => (c.role === "core" ? 0 : 1);

/**
 * Greedy star clustering over the verdicts that count. The concept with the
 * most `same` edges (to concepts not yet placed) becomes a centre (ties: core
 * first, then the earliest understood video); its Common Idea is itself plus
 * every concept judged `same` with it directly, at most one per video (core
 * first, then closeness to the centre), and at least two videos. Repeat over
 * the rest. A concept whose only edges are to members joins a centre only
 * when judged `same` with that centre itself; with no verdict yet, it is
 * listed in `recheck`.
 *
 * `before` is each concept's Common Idea after the last rebuild (centre key),
 * or null on the first one, when nothing can have grown.
 */
export function clusterCommonIdeas(concepts: readonly VideoConcept[], verdicts: Iterable<PairVerdict> | ReadonlyMap<string, PairVerdict>, before: Record<string, string | null> | null = null): Clustering {
  const byKey = new Map(concepts.map((c) => [c.key, c]));
  const list = verdicts instanceof Map ? [...verdicts.values()] : [...(verdicts as Iterable<PairVerdict>)];
  const verdictOf = new Map(list.map((v) => [pairKey(v.aKey, v.bKey), v]));
  const edges = new Map<string, Set<string>>();
  for (const v of list) {
    const a = byKey.get(v.aKey);
    const b = byKey.get(v.bKey);
    if (!a || !b || a.externalId === b.externalId || v.verdict !== "same" || v.grain !== "same") continue;
    edges.set(a.key, (edges.get(a.key) ?? new Set()).add(b.key));
    edges.set(b.key, (edges.get(b.key) ?? new Set()).add(a.key));
  }
  const near = (x: VideoConcept, y: VideoConcept) => (x.embedding && y.embedding ? cosine(x.embedding, y.embedding) : 0);
  const order = (x: VideoConcept, y: VideoConcept) => roleRank(x) - roleRank(y) || x.videoAt.localeCompare(y.videoAt) || x.key.localeCompare(y.key);

  const placed = new Map<string, string>(); // concept → centre
  const ideas: { centre: VideoConcept; members: VideoConcept[] }[] = [];
  const open = () => concepts.filter((c) => !placed.has(c.key));
  const degree = (c: VideoConcept) => [...(edges.get(c.key) ?? [])].filter((k) => !placed.has(k)).length;

  for (;;) {
    const candidates = open().filter((c) => degree(c) > 0);
    if (!candidates.length) break;
    const centre = candidates.sort((x, y) => degree(y) - degree(x) || order(x, y))[0]!;
    const members = pickOnePerVideo(
      centre,
      [...edges.get(centre.key)!].filter((k) => !placed.has(k)).map((k) => byKey.get(k)!),
      near,
    );
    placed.set(centre.key, centre.key);
    for (const m of members) placed.set(m.key, centre.key);
    ideas.push({ centre, members: [centre, ...members] });
  }

  // Concepts whose only edges are to members: judged against those members' centres directly.
  const recheck: Clustering["recheck"] = [];
  for (const c of open()) {
    const centres = [...new Set([...(edges.get(c.key) ?? [])].map((k) => placed.get(k)).filter((k): k is string => Boolean(k)))];
    for (const centreKey of centres) {
      const v = verdictOf.get(pairKey(c.key, centreKey));
      if (!v) {
        const [aKey, bKey] = sortedPair(c.key, centreKey);
        recheck.push({ aKey, bKey });
      }
    }
  }

  // Concepts judged the same as two different centres.
  const centreKeys = new Set(ideas.map((i) => i.centre.key));
  const flags: Record<string, CommonGroundFlag> = {};
  for (const c of concepts) {
    const sameCentres = [...(edges.get(c.key) ?? [])].filter((k) => centreKeys.has(k));
    if (sameCentres.length >= 2) flags[c.key] = "two-centres";
  }
  for (const idea of ideas) {
    for (const m of idea.members.slice(1)) if (!flags[m.key] && near(m, idea.centre) < FAR_FROM_CENTRE) flags[m.key] = "far-from-centre";
    if (before && !flags[idea.centre.key]) {
      const gained = idea.members.filter((m) => before[m.key] !== idea.centre.key).length;
      if (gained >= GREW_BY) flags[idea.centre.key] = "grew";
    }
  }

  return { ideas: ideas.map((i) => ({ centre: i.centre.key, members: i.members.map((m) => m.key) })), flags, recheck };
}

/** At most one member per video, and never the centre's own: core first, then closeness to the centre. */
function pickOnePerVideo(centre: VideoConcept, candidates: VideoConcept[], near: (x: VideoConcept, y: VideoConcept) => number): VideoConcept[] {
  const best = new Map<string, VideoConcept>();
  for (const c of candidates) {
    if (c.externalId === centre.externalId) continue;
    const held = best.get(c.externalId);
    if (!held || roleRank(c) - roleRank(held) < 0 || (roleRank(c) === roleRank(held) && near(c, centre) > near(held, centre))) best.set(c.externalId, c);
  }
  return [...best.values()];
}

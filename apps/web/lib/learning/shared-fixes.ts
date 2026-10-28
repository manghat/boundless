/**
 * Shared fixes: an overlay beside a video's shared understanding. Learners
 * who imported the same video share its concept ids (slugs). When about five
 * or more of them agree, at about 80%, that two of those ids are the same
 * idea (or aren't), later learners are offered that as a Stack to confirm,
 * never an automatic change. Only learners' own verdicts count; the
 * aggregate holds counts, never learner ids. Pure: no IO (the store is
 * `shared-fixes-store.ts`).
 */
import type { ConceptSource, SameIdeaJudgement, SameIdeaVerdict } from "./learner-map";
import type { ConceptAlias } from "./learner-map-read";

/** Learners who must have settled a pair before it becomes a shared fix. */
export const SHARED_FIX_LEARNERS = 5;
/** The share of those learners who must agree. */
export const SHARED_FIX_AGREEMENT = 0.8;

export type SharedFixVerdict = Exclude<SameIdeaVerdict, "unsure">;

/** A pair of one video's shared concept ids, slugs in sorted order. */
export type VideoPair = { externalId: string; aSlug: string; bSlug: string };
export type SharedFix = VideoPair & { fix: SharedFixVerdict };
export type SharedTally = { same: number; different: number };

/** Two concepts that both arrived from the same video, as that video's pair of shared ids; null otherwise. */
export function videoPairOf(a: ConceptSource, b: ConceptSource): VideoPair | null {
  if (a.kind !== "video-understanding" || b.kind !== "video-understanding") return null;
  if (a.externalId !== b.externalId || a.conceptSlug === b.conceptSlug) return null;
  const [aSlug, bSlug] = [a.conceptSlug, b.conceptSlug].sort();
  return { externalId: a.externalId, aSlug: aSlug!, bSlug: bSlug! };
}

export const videoPairKey = (p: VideoPair) => `${p.externalId} ${p.aSlug} ${p.bSlug}`;

/**
 * Same and different, counting each voter once by their latest word. An undo
 * (unsure) counts for neither. `voter` only tells verdicts apart while
 * counting; it is never stored.
 */
export function tallyVerdicts(verdicts: readonly { voter: string; verdict: SameIdeaVerdict; at: string }[]): SharedTally {
  const latest = new Map<string, { verdict: SameIdeaVerdict; at: string }>();
  for (const v of verdicts) {
    const seen = latest.get(v.voter);
    if (!seen || v.at >= seen.at) latest.set(v.voter, v);
  }
  const tally = { same: 0, different: 0 };
  for (const { verdict } of latest.values()) if (verdict !== "unsure") tally[verdict]++;
  return tally;
}

/** The side agreed on, once enough learners agree strongly enough; null until then. */
export function sharedFixOf(tally: SharedTally): SharedFixVerdict | null {
  const voters = tally.same + tally.different;
  if (voters < SHARED_FIX_LEARNERS) return null;
  if (tally.same / voters >= SHARED_FIX_AGREEMENT) return "same";
  if (tally.different / voters >= SHARED_FIX_AGREEMENT) return "different";
  return null;
}

export type SharedFixSuggestion = { aId: string; bId: string; others: SharedFixVerdict };

const pairKey = (a: string, b: string) => (a < b ? `${a} ${b}` : `${b} ${a}`);

/**
 * The shared fixes on pairs of this learner's own concepts from the same
 * video, except where the learner has settled the pair themselves (an undo
 * leaves it open again). `aId` is the concept with the first slug.
 */
export function sharedFixSuggestions(state: {
  concepts: readonly { id: string; source: ConceptSource }[];
  judgements: readonly SameIdeaJudgement[];
  fixes: readonly SharedFix[];
}): SharedFixSuggestion[] {
  const bySlug = new Map<string, string>();
  for (const c of state.concepts) if (c.source.kind === "video-understanding") bySlug.set(`${c.source.externalId} ${c.source.conceptSlug}`, c.id);
  const learnerSaid = new Map<string, SameIdeaVerdict>();
  for (const j of state.judgements) if (j.by === "learner") learnerSaid.set(pairKey(j.aId, j.bId), j.verdict);
  const out: SharedFixSuggestion[] = [];
  for (const f of state.fixes) {
    const aId = bySlug.get(`${f.externalId} ${f.aSlug}`);
    const bId = bySlug.get(`${f.externalId} ${f.bSlug}`);
    if (!aId || !bId || aId === bId) continue;
    const said = learnerSaid.get(pairKey(aId, bId));
    if (said && said !== "unsure") continue;
    out.push({ aId, bId, others: f.fix });
  }
  return out;
}

export type StackWithOthers = { aId: string; bId: string; others?: SharedFixVerdict };
export type AliasWithOthers = ConceptAlias & { others?: SharedFixVerdict };

/**
 * Suggestions folded into what the learner can settle: a "same" suggestion on
 * two ideas kept apart becomes a Stack; a "different" one marks a merge in
 * force (which the learner may undo) or a Stack already waiting. Nothing is
 * merged or split here.
 */
export function withSharedFixes(
  current: { aliases: readonly ConceptAlias[]; stacks: readonly { aId: string; bId: string }[] },
  suggestions: readonly SharedFixSuggestion[],
): { aliases: AliasWithOthers[]; stacks: StackWithOthers[] } {
  const others = new Map(suggestions.map((s) => [pairKey(s.aId, s.bId), s.others]));
  const mergedPairs = new Set(current.aliases.map((a) => pairKey(a.aliasId, a.canonicalId)));
  const aliases = current.aliases.map((a) => {
    const o = others.get(pairKey(a.aliasId, a.canonicalId));
    return o === "different" ? { ...a, others: o } : { ...a };
  });
  const stacks: StackWithOthers[] = current.stacks.map((s) => {
    const o = others.get(pairKey(s.aId, s.bId));
    return o ? { ...s, others: o } : { ...s };
  });
  const stacked = new Set(current.stacks.map((s) => pairKey(s.aId, s.bId)));
  for (const s of suggestions) {
    const key = pairKey(s.aId, s.bId);
    if (s.others === "same" && !stacked.has(key) && !mergedPairs.has(key)) stacks.push({ ...s });
  }
  return { aliases, stacks };
}

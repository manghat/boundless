/**
 * The Nutshell: the learner's own one-sentence definition of a concept. A
 * Practice Session asks for one once every Fact they have met under the
 * concept has landed; one that lands can be kept, and then it is theirs. Pure
 * — no IO; the store is ./nutshell-store.
 *
 * *Worth another look* is derived from Grasp, never stored, so it lifts by
 * itself when the Facts land again. Same Idea resolves on read: both rows of
 * a merge are kept, the canonical concept's own shows, and undoing the merge
 * brings each back.
 */
import type { z } from "zod";
import type { Grasp } from "./learner-model";
import type { NutshellRead, PracticeProblem, storedJudgement } from "./schemas";

/** The most a kept Nutshell may hold, held by the server. */
export const NUTSHELL_MAX_CHARS = 300;
/** Past about this many words an answer is judged all the same, and told lightly it's more than a nutshell. */
export const NUTSHELL_WORDS = 40;
/** One Fact has nothing to pull together. */
export const NUTSHELL_MIN_FACTS = 2;

/** The fixed question: no model call, and no hints, since any hint would be the sentence. */
export const nutshellProblem = (conceptLabel: string): PracticeProblem => ({ question: `Put ${conceptLabel} in a nutshell: one sentence, your words.`, hints: [] });

export const isOverNutshell = (answer: string) => answer.trim().split(/\s+/).length > NUTSHELL_WORDS;

/** What keeping stores: the learner's own answer. Only an answer too long to fit takes their shortened words instead; null when neither fits. */
export function keptWords(answer: string, shortened?: string): string | null {
  const words = answer.trim();
  if (words.length <= NUTSHELL_MAX_CHARS) return words || null;
  const own = shortened?.trim();
  return own && own.length <= NUTSHELL_MAX_CHARS ? own : null;
}

/** A concept the session covers, as choosing its Nutshell reads it. */
export type NutshellCandidate = {
  key: string;
  kept: boolean;
  /** Its met Facts. `landedAt`: when its latest answer came; null when none has. */
  facts: { grasp: Grasp; landedAt: string | null }[];
};

/** Asked only of a concept with enough met Facts, every one landed, and no kept Nutshell. */
const eligible = (c: NutshellCandidate) => !c.kept && c.facts.length >= NUTSHELL_MIN_FACTS && c.facts.every((f) => f.grasp === "landed");

/** When the concept's Facts had all landed. */
const allLandedAt = (c: NutshellCandidate) => c.facts.reduce((at, f) => (f.landedAt && f.landedAt > at ? f.landedAt : at), "");

/** The session's Nutshell, if any concept is eligible: the one whose Facts landed longest ago. */
export function pickNutshell<C extends NutshellCandidate>(candidates: C[]): C | null {
  return candidates.filter(eligible).sort((a, b) => allLandedAt(a).localeCompare(allLandedAt(b)) || a.key.localeCompare(b.key))[0] ?? null;
}

/**
 * The judge's read as a stored judgement. Only Facts actually under the
 * concept count, a Fact called wrong was not stated, and a sentence that
 * contradicts a Fact or shows a wrong idea is never That's it.
 */
export function settleNutshellRead(read: NutshellRead, factIds: string[]): z.infer<typeof storedJudgement> {
  const wrongFactIds = factIds.filter((id) => read.wrong.includes(id));
  const statedFactIds = factIds.filter((id) => read.stated.includes(id) && !wrongFactIds.includes(id));
  const misconception = read.misconception?.trim() || null;
  const lowered = read.verdict === "it" && (wrongFactIds.length > 0 || !!misconception);
  return {
    verdict: lowered ? "partly" : read.verdict,
    held: [],
    missing: [],
    creditedMove: null,
    misconception,
    // The reply was written for a sentence that landed.
    reply: lowered ? "Most of that holds, but one part doesn't sit right yet." : read.reply,
    wrongFactIds,
    statedFactIds,
  };
}

/** Marked while any met Fact under the concept is shaky. A Fact met but not yet checked doesn't mark it. */
export const worthAnotherLook = (grasps: readonly Grasp[]) => grasps.includes("shaky");

/** One concept's row, as the read side needs it. */
export type NutshellRow = { id: string; conceptId: string; text: string; removedAt: Date | null; updatedAt: Date };

/** What a concept shows: a kept Nutshell, or a removed one to bring back. */
export type ResolvedNutshell = { kept: NutshellRow | null; removed: NutshellRow | null };

/**
 * The row that reads for each concept as it reads now: among a merge's rows,
 * a concept's own, then the latest touched. Removing it leaves it the one that
 * reads, as removed, so a merged row never steps in for what was just taken away.
 */
export function resolveNutshells(rows: readonly NutshellRow[], canonical: (conceptId: string) => string): Map<string, ResolvedNutshell> {
  const out = new Map<string, ResolvedNutshell>();
  for (const id of new Set(rows.map((r) => canonical(r.conceptId)))) {
    const [shown] = rows.filter((r) => canonical(r.conceptId) === id).sort((a, b) => Number(b.conceptId === id) - Number(a.conceptId === id) || b.updatedAt.getTime() - a.updatedAt.getTime());
    out.set(id, shown!.removedAt ? { kept: null, removed: shown! } : { kept: shown!, removed: null });
  }
  return out;
}

/** A concept's Nutshell on the map. A null `nutshell` with `canBringBack`: removed, and there to bring back. */
export type ConceptNutshell = { nutshell: { text: string; worthAnotherLook: boolean } | null; canBringBack: boolean };

/** Every concept with a Nutshell row, by concept id as it reads now. */
export function conceptNutshells(rows: readonly NutshellRow[], canonical: (conceptId: string) => string, graspsOf: (conceptId: string) => readonly Grasp[]): Record<string, ConceptNutshell> {
  return Object.fromEntries(
    [...resolveNutshells(rows, canonical)].map(([id, { kept, removed }]) => [
      id,
      { nutshell: kept && { text: kept.text, worthAnotherLook: worthAnotherLook(graspsOf(id)) }, canBringBack: !!removed },
    ]),
  );
}

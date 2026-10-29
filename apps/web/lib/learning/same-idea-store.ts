/**
 * Same Idea, stored: what a learner's identity verdicts add up to (aliases,
 * the verdict log, each concept's Progress State), and the learner's own
 * verdict on a Stack or a merge. The rules live in `writeSameIdeaVerdicts`.
 */
import { and, asc, eq, inArray } from "drizzle-orm";
import { learnerConcepts, mapAliases, mapIdentityVerdicts, progressStates } from "@/lib/db/schema";
import { storeIdentityWrite } from "./checkpoint";
import { writeSameIdeaVerdicts, type IdentityState, type IdentityWrite, type SameIdeaJudge, type SameIdeaJudgement, type SameIdeaVerdict } from "./learner-map";
import type { ConceptAlias } from "./learner-map-read";
import type { MapDb } from "./learner-map-store";
import { stackPairs } from "./same-idea";
import { sharedFixSuggestions, withSharedFixes } from "./shared-fixes";
import { loadSharedFixesFor } from "./shared-fixes-store";

const pairKey = (a: string, b: string) => (a < b ? `${a} ${b}` : `${b} ${a}`);

/** The learner's aliases (each naming who said Same Idea), verdict log (oldest first) and Progress States. */
export async function loadIdentityState(db: MapDb, learnerId: string): Promise<IdentityState & { aliases: ConceptAlias[] }> {
  const [aliases, verdicts, progress] = await Promise.all([
    db.select({ aliasId: mapAliases.aliasId, canonicalId: mapAliases.canonicalId }).from(mapAliases).where(and(eq(mapAliases.learnerId, learnerId), eq(mapAliases.kind, "concept"))),
    db
      .select()
      .from(mapIdentityVerdicts)
      .where(and(eq(mapIdentityVerdicts.learnerId, learnerId), eq(mapIdentityVerdicts.kind, "concept")))
      .orderBy(asc(mapIdentityVerdicts.createdAt), asc(mapIdentityVerdicts.id)),
    db.select({ conceptId: progressStates.conceptId, state: progressStates.state }).from(progressStates).where(eq(progressStates.learnerId, learnerId)),
  ]);
  const judgements: SameIdeaJudgement[] = verdicts.map((v) => ({ aId: v.aId, bId: v.bId, verdict: v.verdict, by: v.by, at: v.createdAt.toISOString() }));
  const saidSame = new Map<string, SameIdeaJudge>();
  for (const j of judgements) if (j.verdict === "same") saidSame.set(pairKey(j.aId, j.bId), j.by);
  return {
    aliases: aliases.map((a) => ({ ...a, by: saidSame.get(pairKey(a.aliasId, a.canonicalId)) ?? "model" })),
    judgements,
    states: Object.fromEntries(progress.map((p) => [p.conceptId, p.state])),
  };
}

/** The aliases to resolve on read, and the possible matches still waiting as Stacks. */
export async function loadSameIdea(db: MapDb, learnerId: string) {
  const [state, shared] = await Promise.all([loadIdentityState(db, learnerId), loadSharedFixesFor(db, learnerId)]);
  const suggestions = sharedFixSuggestions({ ...shared, judgements: state.judgements });
  // Other learners' agreement is only ever offered: as a Stack, or marked on a merge the learner may undo.
  return withSharedFixes({ aliases: state.aliases, stacks: stackPairs(state).map(({ aId, bId }) => ({ aId, bId })) }, suggestions);
}

export type LearnerSameIdea = { aId: string; bId: string; verdict: SameIdeaVerdict };

/**
 * The learner's word on a pair of their concepts: same merges (keeping the
 * one further along), different keeps them apart, unsure undoes either and
 * leaves a Stack. It overrides anything the model said, then or later.
 * Null when the two aren't both this learner's concepts.
 */
export async function judgeSameIdea(db: MapDb, learnerId: string, input: LearnerSameIdea, now = new Date()): Promise<IdentityWrite | null> {
  if (input.aId === input.bId) return null;
  return db.transaction(async (tx) => {
    const owned = await tx
      .select({ id: learnerConcepts.id })
      .from(learnerConcepts)
      .where(and(eq(learnerConcepts.learnerId, learnerId), inArray(learnerConcepts.id, [input.aId, input.bId])));
    if (owned.length !== 2) return null;
    const state = await loadIdentityState(tx, learnerId);
    const write = writeSameIdeaVerdicts(state, [{ ...input, by: "learner" }], now.toISOString());
    await storeIdentityWrite(tx, learnerId, write);
    return write;
  });
}

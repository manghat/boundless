/**
 * Stores what an Untangle step produced: Route stops joining the region, Facts
 * kept, evidence per Fact, and the engine's next state. Takes the database
 * handle (or a transaction) so the route stores one step atomically.
 */
import { and, eq, sql } from "drizzle-orm";
import { factEvidence, learnerFacts, untangles } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { taughtFactKey } from "./learner-map";
import { writeToLearnerMap, type MapDb } from "./learner-map-store";
import type { UntangleState, UntangleStore } from "./untangle";

export async function storeUntangleWrites(db: MapDb, learnerId: string, state: UntangleState, stores: UntangleStore[]) {
  for (const s of stores) {
    if (s.kind === "join-region") {
      await writeToLearnerMap(db, learnerId, { kind: "untangle-route", outcomeId: state.outcomeId, untangleId: state.id, stops: s.stops });
    } else if (s.kind === "keep-fact") {
      await writeToLearnerMap(db, learnerId, { kind: "untangle-step", untangleId: state.id, stopKey: s.stopKey, fact: s.fact });
    } else {
      const [fact] = await db
        .select({ id: learnerFacts.id })
        .from(learnerFacts)
        .where(and(eq(learnerFacts.learnerId, learnerId), eq(learnerFacts.key, taughtFactKey(state.id, s.evidence.factSlug))));
      if (!fact) continue;
      const e = s.evidence;
      await db.insert(factEvidence).values({
        id: newId("fev"),
        learnerId,
        factId: fact.id,
        outcomeId: e.outcomeId,
        sessionId: state.id,
        mode: e.mode,
        verdict: e.verdict,
        gut: e.gut,
        hintRung: e.hintRung,
        recent: e.recent,
        cameToMindUnprompted: e.cameToMindUnprompted,
        misconception: e.misconception,
      });
    }
  }
}

/** Save the engine's next state if nobody moved the session since it was read. Returns whether it saved. */
export async function saveUntangleState(db: MapDb, learnerId: string, row: { id: string; rev: number }, state: UntangleState): Promise<boolean> {
  const saved = await db
    .update(untangles)
    .set({ state, status: state.status, rev: sql`${untangles.rev} + 1`, lastActivityAt: new Date(), updatedAt: new Date() })
    .where(and(eq(untangles.id, row.id), eq(untangles.learnerId, learnerId), eq(untangles.rev, row.rev)))
    .returning({ id: untangles.id });
  return saved.length > 0;
}

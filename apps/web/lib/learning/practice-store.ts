/**
 * Stores what a Practice Session produced (evidence per Fact, and the engine's
 * next state), and loads what choosing its Facts needs. Takes the database
 * handle (or a transaction) so the route stores one step atomically.
 */
import { and, eq, sql } from "drizzle-orm";
import { factEvidence, learnerFacts, practiceSessions, watchedMarks } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import type { PracticeFactRecord, PracticeWatchedMark } from "./learner-map-read";
import type { PracticeState, PracticeStore } from "./practice";

export async function storePracticeWrites(db: MapDb, learnerId: string, state: PracticeState, stores: PracticeStore[]) {
  for (const { evidence: e } of stores) {
    await db.insert(factEvidence).values({
      id: newId("fev"),
      learnerId,
      factId: e.factId,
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

/** Save the engine's next state if nobody moved the session since it was read. Returns whether it saved. */
export async function savePracticeState(db: MapDb, learnerId: string, row: { id: string; rev: number }, state: PracticeState): Promise<boolean> {
  const saved = await db
    .update(practiceSessions)
    .set({ state, status: state.status, rev: sql`${practiceSessions.rev} + 1`, lastActivityAt: new Date(), updatedAt: new Date() })
    .where(and(eq(practiceSessions.id, row.id), eq(practiceSessions.learnerId, learnerId), eq(practiceSessions.rev, row.rev)))
    .returning({ id: practiceSessions.id });
  return saved.length > 0;
}

/** Every Fact, watched mark and evidence entry of the learner: what `practiceEligible` and `pickFacts` read. */
export async function loadPracticeCandidates(db: MapDb, learnerId: string) {
  const [facts, marks, evidence] = await Promise.all([
    db
      .select({ id: learnerFacts.id, conceptId: learnerFacts.conceptId, statement: learnerFacts.statement, source: learnerFacts.source, createdAt: learnerFacts.createdAt })
      .from(learnerFacts)
      .where(eq(learnerFacts.learnerId, learnerId)),
    db
      .select({ resourceId: watchedMarks.resourceId, segmentIndex: watchedMarks.segmentIndex, watchedAt: watchedMarks.watchedAt })
      .from(watchedMarks)
      .where(eq(watchedMarks.learnerId, learnerId)),
    db.select({ factId: factEvidence.factId }).from(factEvidence).where(eq(factEvidence.learnerId, learnerId)),
  ]);
  return {
    facts: facts as PracticeFactRecord[],
    marks: marks as PracticeWatchedMark[],
    evidence,
  };
}

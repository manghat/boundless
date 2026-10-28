/**
 * Watched marks, Facts met by watching, and the learner's answers to engaged
 * offers. Takes the database handle (or a transaction) so callers choose the
 * scope. Nothing here writes Progress State.
 */
import { and, eq, inArray } from "drizzle-orm";
import { learnerConcepts, learnerFacts, learningEvents, watchedMarks } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapFact } from "./learner-map";
import type { MapDb } from "./learner-map-store";
import type { CoverageRanges, ResourceSegment } from "./schemas";
import { metFactIds, watchedMarksFor, type EngagedOfferDecline, type WatchedMark } from "./watching";

/** The event a "not yet" to an engaged offer leaves. Payload names concepts by key, so it survives a guest's re-parenting. */
export const ENGAGED_OFFER_DECLINED = "EngagedOfferDeclined";
export const ENGAGED_OFFER_ACCEPTED = "EngagedOfferAccepted";

export async function loadWatchedMarks(db: MapDb, learnerId: string): Promise<WatchedMark[]> {
  const rows = await db.select().from(watchedMarks).where(eq(watchedMarks.learnerId, learnerId));
  return rows.map((r) => ({ conceptId: r.conceptId, resourceId: r.resourceId, segmentIndex: r.segmentIndex, watchedAt: r.watchedAt.toISOString() }));
}

/** Leave a watched mark on the concepts of each segment of a resource the learner has now watched. Returns the new marks. */
export async function leaveWatchedMarks(
  db: MapDb,
  learnerId: string,
  input: { resourceId: string; segments: Pick<ResourceSegment, "start" | "end" | "conceptIds">[]; coverage: CoverageRanges; at?: Date },
): Promise<WatchedMark[]> {
  const keys = [...new Set(input.segments.flatMap((s) => s.conceptIds))];
  if (!keys.length) return [];
  const [concepts, existing] = await Promise.all([
    db
      .select({ id: learnerConcepts.id, key: learnerConcepts.key })
      .from(learnerConcepts)
      .where(and(eq(learnerConcepts.learnerId, learnerId), inArray(learnerConcepts.key, keys))),
    db
      .select({ conceptId: watchedMarks.conceptId, resourceId: watchedMarks.resourceId, segmentIndex: watchedMarks.segmentIndex })
      .from(watchedMarks)
      .where(and(eq(watchedMarks.learnerId, learnerId), eq(watchedMarks.resourceId, input.resourceId))),
  ]);
  const marks = watchedMarksFor({
    resourceId: input.resourceId,
    segments: input.segments,
    coverage: input.coverage,
    conceptIdByKey: new Map(concepts.map((c) => [c.key, c.id])),
    existing,
    at: (input.at ?? new Date()).toISOString(),
  });
  if (marks.length) {
    await db
      .insert(watchedMarks)
      .values(marks.map((m) => ({ id: newId("wch"), learnerId, conceptId: m.conceptId, resourceId: m.resourceId, segmentIndex: m.segmentIndex, watchedAt: new Date(m.watchedAt) })))
      .onConflictDoNothing();
  }
  return marks;
}

/** The ids of the learner's Facts met by watching. */
export async function loadMetFactIds(db: MapDb, learnerId: string): Promise<Set<string>> {
  const [facts, marks] = await Promise.all([
    db.select({ id: learnerFacts.id, source: learnerFacts.source }).from(learnerFacts).where(eq(learnerFacts.learnerId, learnerId)),
    loadWatchedMarks(db, learnerId),
  ]);
  return metFactIds(facts as Pick<MapFact, "id" | "source">[], marks);
}

export async function loadEngagedOfferDeclines(db: MapDb, learnerId: string): Promise<EngagedOfferDecline[]> {
  const rows = await db
    .select({ payload: learningEvents.payload, createdAt: learningEvents.createdAt })
    .from(learningEvents)
    .where(and(eq(learningEvents.learnerId, learnerId), eq(learningEvents.type, ENGAGED_OFFER_DECLINED)));
  return rows.flatMap((r) => {
    const p = r.payload as { conceptKeys?: string[]; at?: string };
    const at = p.at ?? r.createdAt.toISOString();
    return (p.conceptKeys ?? []).map((conceptKey) => ({ conceptKey, at }));
  });
}

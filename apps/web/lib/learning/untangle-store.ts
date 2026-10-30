/**
 * Stores what an Untangle step produced: Route stops joining the region, Facts
 * kept, evidence per Fact, Repair Activities for repeated wrong ideas, and the
 * engine's next state. Takes the database
 * handle (or a transaction) so the route stores one step atomically.
 */
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { factEvidence, learnerConcepts, learnerFacts, learningEvents, outcomes, repairs, untangles } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { taughtFactKey } from "./learner-map";
import { writeToLearnerMap, type MapDb } from "./learner-map-store";
import type { DraftField, UntangleState, UntangleStore } from "./untangle";
import { untangleState } from "./schemas";
import { carryHtmlBuilds, withHtmlBuild, type HtmlBuildResult } from "./untangle-html";

export async function storeUntangleWrites(db: MapDb, learnerId: string, state: UntangleState, stores: UntangleStore[]) {
  for (const s of stores) {
    if (s.kind === "join-region") {
      await writeToLearnerMap(db, learnerId, { kind: "untangle-route", outcomeId: state.outcomeId, untangleId: state.id, stops: s.stops, ...(s.detour ? { detour: true } : {}) });
    } else if (s.kind === "keep-fact") {
      await writeToLearnerMap(db, learnerId, { kind: "untangle-step", untangleId: state.id, stopKey: s.stopKey, fact: s.fact, ...(s.detour ? { detour: true } : {}) });
    } else if (s.kind === "leave-region") {
      await leaveRegion(db, learnerId, state, s.stopKey);
    } else if (s.kind === "open-repair") {
      // One open repair per concept is enough.
      const [open] = await db
        .select({ id: repairs.id })
        .from(repairs)
        .where(and(eq(repairs.outcomeId, state.outcomeId), eq(repairs.nodeId, s.stopKey), eq(repairs.status, "open")));
      if (!open) await db.insert(repairs).values({ id: newId("rep"), outcomeId: state.outcomeId, nodeId: s.stopKey, belief: s.belief, activity: s.activity });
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
        diagnostic: !!e.diagnostic,
        misconception: e.misconception,
        angle: e.angle ?? null,
        movedOn: !!e.movedOn,
      });
    }
  }
}

/**
 * A cancelled detour's stop comes back off the map: only a concept this
 * Untangle's detour added, and only while no Fact sits under it. Its link to
 * the outcome goes with it (cascade). Anything else stays as it is.
 */
async function leaveRegion(db: MapDb, learnerId: string, state: UntangleState, stopKey: string) {
  const [concept] = await db
    .select({ id: learnerConcepts.id })
    .from(learnerConcepts)
    .where(
      and(
        eq(learnerConcepts.learnerId, learnerId),
        eq(learnerConcepts.key, stopKey),
        sql`${learnerConcepts.source}->>'kind' = 'untangle-route'`,
        sql`${learnerConcepts.source}->>'untangleId' = ${state.id}`,
        sql`(${learnerConcepts.source}->>'detour')::boolean is true`,
      ),
    );
  if (!concept) return;
  const [fact] = await db.select({ id: learnerFacts.id }).from(learnerFacts).where(eq(learnerFacts.conceptId, concept.id)).limit(1);
  if (fact) return;
  await db.delete(learnerConcepts).where(eq(learnerConcepts.id, concept.id));
  await db.insert(learningEvents).values({ id: newId("evt"), learnerId, outcomeId: state.outcomeId, type: "ConceptRemoved", payload: { conceptId: concept.id, key: stopKey, untangleId: state.id, why: "detour-cancelled" } });
}

/** The beliefs of Repairs still open on these concepts, in any of the learner's outcomes, oldest first. */
export async function loadOpenRepairBeliefs(db: MapDb, learnerId: string, conceptKeys: string[]): Promise<string[]> {
  if (!conceptKeys.length) return [];
  const rows = await db
    .select({ belief: repairs.belief })
    .from(repairs)
    .innerJoin(outcomes, eq(outcomes.id, repairs.outcomeId))
    .where(and(eq(outcomes.learnerId, learnerId), eq(repairs.status, "open"), inArray(repairs.nodeId, conceptKeys)))
    .orderBy(asc(repairs.createdAt));
  return rows.map((r) => r.belief);
}

/**
 * Keep one typed draft for the step in hand. A draft for another step starts
 * the drafts afresh; one for a step that isn't the latest keeps nothing.
 * Never touches `rev`. Returns whether it kept it.
 */
export async function saveUntangleDraft(db: MapDb, learnerId: string, untangleId: string, draft: { step: number; field: DraftField; text: string }): Promise<boolean> {
  const field = sql.raw(`'{fields,${draft.field}}'`);
  const saved = await db
    .update(untangles)
    .set({
      drafts: sql`case when (${untangles.drafts}->>'step')::int = ${draft.step}
        then jsonb_set(${untangles.drafts}, ${field}, to_jsonb(${draft.text}::text))
        else jsonb_build_object('step', ${draft.step}::int, 'fields', jsonb_build_object(${draft.field}::text, ${draft.text}::text)) end`,
    })
    .where(
      and(
        eq(untangles.id, untangleId),
        eq(untangles.learnerId, learnerId),
        sql`jsonb_array_length(${untangles.state}->'steps') - 1 = ${draft.step}`,
      ),
    )
    .returning({ id: untangles.id });
  return saved.length > 0;
}

/** A stored Untangle's state, checked against the contract. Older rows lack the later, optional fields and still load. */
export function readUntangleState(json: unknown): UntangleState {
  return untangleState.parse(json);
}

/** An untangles row with its state read through `readUntangleState`. */
export function readUntangleRow<R extends { state: unknown }>(row: R): R & { state: UntangleState } {
  return { ...row, state: readUntangleState(row.state) };
}

/**
 * Save the engine's next state if nobody moved the session since it was read.
 * Returns the state as stored (with any build carried over), or null when it
 * didn't save.
 */
export async function saveUntangleState(db: MapDb, learnerId: string, row: { id: string; rev: number }, next: UntangleState): Promise<UntangleState | null> {
  let state = next;
  // A generated-HTML build (#247) may have been stored since this state was read: carry it over, never lose it.
  // Only when a step waits on one, so with the fallback off this is the single update it always was.
  if (next.steps.some((s) => s.htmlPending)) {
    const [locked] = await db
      .select({ state: untangles.state })
      .from(untangles)
      .where(and(eq(untangles.id, row.id), eq(untangles.learnerId, learnerId), eq(untangles.rev, row.rev)))
      .for("update");
    if (!locked) return null;
    state = carryHtmlBuilds(readUntangleState(locked.state), next);
  }
  const saved = await db
    .update(untangles)
    .set({ state, status: state.status, rev: sql`${untangles.rev} + 1`, lastActivityAt: new Date(), updatedAt: new Date() })
    .where(and(eq(untangles.id, row.id), eq(untangles.learnerId, learnerId), eq(untangles.rev, row.rev)))
    .returning({ id: untangles.id });
  return saved.length > 0 ? state : null;
}

/**
 * Store a generated-HTML build (#247) on step `step`, if it still waits for
 * one. Leaves `rev` alone, so the learner's next step never 409s against a
 * background build; the row lock orders it against a step being saved, which
 * carries it over (`saveUntangleState`). Returns whether it stored it.
 */
export async function storeUntangleHtmlBuild(
  db: MapDb,
  learnerId: string,
  untangleId: string,
  step: number,
  result: HtmlBuildResult,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({ state: untangles.state })
      .from(untangles)
      .where(and(eq(untangles.id, untangleId), eq(untangles.learnerId, learnerId)))
      .for("update");
    const next = row && withHtmlBuild(readUntangleState(row.state), step, result);
    if (!next) return false;
    await tx.update(untangles).set({ state: next, updatedAt: new Date() }).where(and(eq(untangles.id, untangleId), eq(untangles.learnerId, learnerId)));
    return true;
  });
}

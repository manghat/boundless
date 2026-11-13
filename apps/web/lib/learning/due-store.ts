/**
 * Stores per-Fact due dates and Held Up, worked out by the learner map module
 * (`nextDue`, `firstDueDates`, `heldUpFrom` in ./learner-map-read). Practice
 * answers move due dates and may mark Held Up; a newly Demonstrated concept's
 * Facts get their first due date; a Fact an Untangle leaves shaky comes back
 * soon. Takes the database handle (or a
 * transaction) so it lands with the step that caused it.
 */
import { and, eq, gt, inArray, lte, min } from "drizzle-orm";
import { factDueDates, factEvidence, learnerFacts, progressStates } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { dueDatesAfter, firstDueDates, heldUpFrom, shakyDueDates, type DueAnswer, type FactDue } from "./learner-map-due";
import { loadLearnerMapView, type MapDb } from "./learner-map-store";
import { isAnswer } from "./practice-store";
import { taughtFactKey, type MapRecordSource } from "./learner-map";
import { untangleFactsToDate } from "./learner-model";
import type { UntangleState } from "./untangle";

export async function loadDueDates(db: MapDb, learnerId: string, opts: { factIds?: string[]; dueBy?: Date } = {}): Promise<FactDue[]> {
  if (opts.factIds && !opts.factIds.length) return [];
  const rows = await db
    .select({ factId: factDueDates.factId, round: factDueDates.round, dueAt: factDueDates.dueAt })
    .from(factDueDates)
    .where(
      and(
        eq(factDueDates.learnerId, learnerId),
        opts.factIds ? inArray(factDueDates.factId, opts.factIds) : undefined,
        opts.dueBy ? lte(factDueDates.dueAt, opts.dueBy) : undefined,
      ),
    );
  return rows.map((r) => ({ factId: r.factId, round: r.round, dueAt: r.dueAt.toISOString() }));
}

/** When the learner's next Fact comes due after `now`, or null when none is waiting. For Remind me. */
export async function loadNextDueAt(db: MapDb, learnerId: string, now: Date): Promise<string | null> {
  const [row] = await db
    .select({ at: min(factDueDates.dueAt) })
    .from(factDueDates)
    .where(and(eq(factDueDates.learnerId, learnerId), gt(factDueDates.dueAt, now)));
  return row?.at ? new Date(row.at).toISOString() : null;
}

async function upsertDueDates(db: MapDb, learnerId: string, due: FactDue[], source: MapRecordSource) {
  for (const d of due) {
    await db
      .insert(factDueDates)
      .values({ id: newId("due"), learnerId, factId: d.factId, round: d.round, dueAt: new Date(d.dueAt), source })
      .onConflictDoUpdate({ target: [factDueDates.learnerId, factDueDates.factId], set: { round: d.round, dueAt: new Date(d.dueAt), source, updatedAt: new Date() } });
  }
}

/**
 * After a practice step's evidence is stored: each answered Fact's due date
 * moves on, and a Demonstrated concept whose Facts keep coming to mind is
 * marked Held Up. Never moves Progress State itself.
 */
export async function storeDueAfterPractice(db: MapDb, learnerId: string, sessionId: string, answers: DueAnswer[]) {
  if (!answers.length) return;
  const factIds = [...new Set(answers.map((a) => a.factId))];
  await upsertDueDates(db, learnerId, dueDatesAfter(await loadDueDates(db, learnerId, { factIds }), answers), { kind: "practice", sessionId });

  const view = await loadLearnerMapView(db, learnerId);
  const canonical = (id: string) => view.aliasOf?.[id] ?? id;
  const answered = await db.select({ conceptId: learnerFacts.conceptId }).from(learnerFacts).where(and(eq(learnerFacts.learnerId, learnerId), inArray(learnerFacts.id, factIds)));
  const concepts = new Set(answered.map((f) => canonical(f.conceptId)));
  const demonstrated = view.progress.filter((p) => p.state === "demonstrated" && concepts.has(canonical(p.conceptId)));
  if (!demonstrated.length) return;
  const evidence = await db
    .select({ conceptId: learnerFacts.conceptId, cameToMindUnprompted: factEvidence.cameToMindUnprompted, at: factEvidence.createdAt })
    .from(factEvidence)
    .innerJoin(learnerFacts, eq(learnerFacts.id, factEvidence.factId))
    .where(and(eq(factEvidence.learnerId, learnerId), isAnswer));
  for (const p of demonstrated) {
    const held = heldUpFrom(
      p,
      evidence.filter((e) => canonical(e.conceptId) === canonical(p.conceptId)),
    );
    if (!held || (held.round === p.heldUp?.round && held.at === p.heldUp?.at)) continue;
    // Held Up isn't a Progress State move: keep `updated_at`, which dates the Demonstrated it rests on.
    await db
      .update(progressStates)
      .set({ heldUp: held, updatedAt: new Date(p.updatedAt) })
      .where(and(eq(progressStates.learnerId, learnerId), eq(progressStates.conceptId, p.conceptId)));
  }
}

/** A newly Demonstrated concept's Facts (and any merged into it) that have no due date come back a few days on. */
export async function storeFirstDueDates(db: MapDb, learnerId: string, conceptIds: string[], at: Date, evidenceId: string) {
  if (!conceptIds.length) return;
  const view = await loadLearnerMapView(db, learnerId);
  const canonical = (id: string) => view.aliasOf?.[id] ?? id;
  const wanted = new Set(conceptIds.map(canonical));
  const facts = (await db.select({ id: learnerFacts.id, conceptId: learnerFacts.conceptId }).from(learnerFacts).where(eq(learnerFacts.learnerId, learnerId))).filter((f) =>
    wanted.has(canonical(f.conceptId)),
  );
  const ids = facts.map((f) => f.id);
  const fresh = firstDueDates(ids, await loadDueDates(db, learnerId, { factIds: ids }), at);
  if (!fresh.length) return;
  await db
    .insert(factDueDates)
    .values(fresh.map((d) => ({ id: newId("due"), learnerId, factId: d.factId, round: d.round, dueAt: new Date(d.dueAt), source: { kind: "demonstrated" as const, evidenceId } })))
    .onConflictDoNothing({ target: [factDueDates.learnerId, factDueDates.factId] });
}

/**
 * Due dates from an Untangle's learner model. Facts held shaky (a check that
 * didn't land, or Move on anyway) come back a day on, unless already due
 * sooner. Facts that landed come back after the first spacing gap (three
 * days) if they have no date yet: without this, what an Untangle taught
 * never came back for practice until its concept was Demonstrated, which
 * itself needs practice. Safe to run after every step.
 */
export async function storeUntangleShakyDue(db: MapDb, learnerId: string, state: UntangleState, at: Date) {
  const settled = untangleFactsToDate(state);
  const keysWith = (grasp: "shaky" | "landed") => settled[grasp].map((slug) => taughtFactKey(state.id, slug));
  const idsFor = async (keys: string[]) =>
    keys.length ? (await db.select({ id: learnerFacts.id }).from(learnerFacts).where(and(eq(learnerFacts.learnerId, learnerId), inArray(learnerFacts.key, keys)))).map((f) => f.id) : [];
  const source = { kind: "untangle" as const, untangleId: state.id };
  const shaky = await idsFor(keysWith("shaky"));
  if (shaky.length) await upsertDueDates(db, learnerId, shakyDueDates(shaky, await loadDueDates(db, learnerId, { factIds: shaky }), at), source);
  const landed = await idsFor(keysWith("landed"));
  if (landed.length) await upsertDueDates(db, learnerId, firstDueDates(landed, await loadDueDates(db, learnerId, { factIds: landed }), at), source);
}

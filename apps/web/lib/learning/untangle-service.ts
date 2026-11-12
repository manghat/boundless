import "server-only";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db, outcomes, untangles, practiceSessions } from "@/lib/db";
import { newId } from "@/lib/id";
import type { ProgressState } from "./schemas";
import { loadLearnerMapView, storeAcceptance } from "./learner-map-store";
import { acceptInRegion } from "./learner-map-read";
import { landedConceptKeys, loadUntangleFactModels } from "./learner-model-store";
import { currentRoute, offerAtClose, startUntangle, type DraftField, type UntangleGap, type UntangleState, type UntangleStore } from "./untangle";
import { loadOpenRepairBeliefs, readUntangleRow, saveUntangleDraft, saveUntangleState, storeUntangleHtmlBuild, storeUntangleWrites } from "./untangle-store";
import type { HtmlBuildResult } from "./untangle-html";
import { storeUntangleShakyDue } from "./due-store";
import { heldCold, type PracticeState } from "./practice";
import { readPracticeRow } from "./practice-store";
import { LearningError, recordEvent, getOutcome } from "./service";
import { outcomeStatement } from "./outcome-statement";

/** Untangle, server side (engine: ./untangle.ts; stores: ./untangle-store.ts). Always scoped by learnerId. */

export type UntangleRow = typeof untangles.$inferSelect;

/** Concepts the planner may reuse, latest first. */
const KNOWN_CONCEPTS = 40;

export async function getUntangle(learnerId: string, untangleId: string): Promise<UntangleRow> {
  const row = await db.query.untangles.findFirst({ where: and(eq(untangles.id, untangleId), eq(untangles.learnerId, learnerId)) });
  if (!row) throw new LearningError("That Untangle isn't here anymore.", 404);
  return readUntangleRow(row);
}

/** The outcome's Untangle, if it has one (one per outcome). One that found no solid ground doesn't count: the outcome may try again. */
export async function getOutcomeUntangle(learnerId: string, outcomeId: string): Promise<UntangleRow | null> {
  const row = await db.query.untangles.findFirst({
    where: and(eq(untangles.outcomeId, outcomeId), eq(untangles.learnerId, learnerId), sql`${untangles.state}->>'groundless' is null`),
    orderBy: desc(untangles.createdAt),
  });
  return row ? readUntangleRow(row) : null;
}

/** What an Untangle (or Straight to practice's planning) starts from: the outcome, what the learner holds, and concepts the Route may reuse. */
export async function untangleStart(learnerId: string, outcomeId: string) {
  const outcome = await getOutcome(learnerId, outcomeId);
  const view = await loadLearnerMapView(db, learnerId);
  const keyOf = new Map(view.concepts.map((c) => [c.id, c.key]));
  const held: Record<string, ProgressState> = {};
  for (const p of view.progress) {
    const key = keyOf.get(p.conceptId);
    if (key) held[key] = p.state;
  }
  const known = [...view.concepts].reverse().slice(0, KNOWN_CONCEPTS).map((c) => ({ key: c.key, label: c.label }));
  return { outcome, held, known };
}

/** The outcome's latest Straight to practice session, whose planned Route and cold answers set where an Untangle begins. */
async function latestStraightPractice(learnerId: string, outcomeId: string): Promise<PracticeState | null> {
  const row = await db.query.practiceSessions.findFirst({
    where: and(eq(practiceSessions.outcomeId, outcomeId), eq(practiceSessions.learnerId, learnerId), sql`${practiceSessions.state}->'entry'->>'kind' = 'straight'`),
    orderBy: desc(practiceSessions.createdAt),
  });
  const state = row ? readPracticeRow(row).state : null;
  return state?.plan?.length ? state : null;
}

/**
 * A fresh Untangle for the outcome, knowing what the learner already holds.
 * After Straight to practice, it begins from the Route practice planned, past
 * what held cold. Admission is the caller's.
 */
export async function createUntangle(learnerId: string, outcomeId: string, opts: { findEdge?: boolean; gaps?: UntangleGap[] } = {}): Promise<UntangleRow> {
  const { outcome, held, known } = await untangleStart(learnerId, outcomeId);
  const straight = !opts.findEdge && !opts.gaps?.length ? await latestStraightPractice(learnerId, outcomeId) : null;
  const planned = straight?.plan ? { stops: straight.plan, heldCold: heldCold(straight), sources: straight.planSources } : undefined;
  const state = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: outcome.label, statement: outcomeStatement(outcome), held, known }, { ...opts, planned });
  const [row] = await db.insert(untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status }).returning();
  await recordEvent(learnerId, "UntangleStarted", { untangleId: state.id }, outcomeId);
  return row!;
}

/**
 * Store one step: what it wrote to the map and evidence, and the next state.
 * Returns the state as stored, which may carry a background build that landed
 * meanwhile. 409 if another tab moved it first.
 */
export async function saveUntangle(learnerId: string, row: Pick<UntangleRow, "id" | "rev">, next: UntangleState, stores: UntangleStore[]): Promise<UntangleState> {
  return db.transaction(async (tx) => {
    await storeUntangleWrites(tx, learnerId, next, stores);
    // Due dates move only when a step settles or is moved past: that is when evidence is written.
    if (stores.some((s) => s.kind === "write-evidence")) await storeUntangleShakyDue(tx, learnerId, next, new Date());
    const stored = await saveUntangleState(tx, learnerId, row, next);
    if (!stored) throw new LearningError("This Untangle moved on in another tab. Reload to pick it up.", 409);
    if (stores.some((s) => s.kind === "join-region")) await tx.update(outcomes).set({ updatedAt: new Date() }).where(eq(outcomes.id, next.outcomeId));
    return stored;
  });
}

/** The beliefs of Repairs still open on these concepts, in any of the learner's outcomes: the Untangle's tutor sees them as open wrong ideas. */
export async function openRepairBeliefs(learnerId: string, conceptKeys: string[]) {
  return loadOpenRepairBeliefs(db, learnerId, conceptKeys);
}

/** The learner model from before this session for the Route's Facts, by slug: what the teaching policy starts from. */
export async function priorFactModels(learnerId: string, state: UntangleState) {
  const slugs = currentRoute(state).flatMap((s) => s.facts.map((f) => f.slug));
  return loadUntangleFactModels(db, learnerId, state.id, slugs);
}

/** The concepts the learner model shows landed, in any outcome: a foundation detour onto one is skipped. */
export async function landedConcepts(learnerId: string, conceptKeys: string[]) {
  return landedConceptKeys(db, learnerId, conceptKeys);
}

/** Store a background generated-HTML build on its step (#247), without moving the session. */
export async function storeHtmlBuild(learnerId: string, untangleId: string, step: number, result: HtmlBuildResult) {
  return storeUntangleHtmlBuild(db, learnerId, untangleId, step, result);
}

/** Keep a typed draft for the step in hand, so a closed tab loses nothing. */
export async function keepUntangleDraft(learnerId: string, untangleId: string, draft: { step: number; field: DraftField; text: string }) {
  return saveUntangleDraft(db, learnerId, untangleId, draft);
}

/** Open Untangles by outcome, for the Desk's Continue tiles. */
export async function listOpenUntangles(learnerId: string): Promise<UntangleState[]> {
  const rows = await db.query.untangles.findMany({ where: and(eq(untangles.learnerId, learnerId), ne(untangles.status, "closed")), columns: { state: true } });
  return rows.map((r) => readUntangleRow(r).state);
}

/**
 * The learner accepted the close's offer: engaged, at most, for each stop
 * taught, never lowering a state they've reached since the Untangle began.
 */
export async function acceptUntangleOffer(learnerId: string, state: UntangleState) {
  const offer = offerAtClose(state);
  if (!offer || state.offerSettled !== "accepted") return;
  const outcome = await getOutcome(learnerId, state.outcomeId);
  const below = (k: string) => (outcome.region.progress[k]?.state ?? "not-yet") === "not-yet" || outcome.region.progress[k]?.state === "in-view";
  const updates = offer.stopKeys.filter(below).map((nodeId) => ({ nodeId, to: offer.to }));
  if (!updates.length) return;
  const write = acceptInRegion(outcome.region, { outcomeId: outcome.id, evidenceId: state.id, at: new Date().toISOString(), updates });
  await db.transaction(async (tx) => {
    await storeAcceptance(tx, learnerId, outcome.id, write);
    await tx.update(outcomes).set({ updatedAt: new Date() }).where(eq(outcomes.id, outcome.id));
  });
  await recordEvent(learnerId, "ProgressUpdateAccepted", { untangleId: state.id, updates }, outcome.id);
}

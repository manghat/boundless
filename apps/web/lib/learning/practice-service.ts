import "server-only";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { attachments, db, learnerFacts, outcomes, repairs, resources, practiceSessions } from "@/lib/db";
import { newId } from "@/lib/id";
import { loadLearnerMapView, storeAcceptance, writeToLearnerMap, type MapDb } from "./learner-map-store";
import { acceptInRegion, type LearnerMapView, type OutcomeRegion } from "./learner-map-read";
import type { OutcomePracticeWayIn } from "./schemas";
import { untangleTutor } from "@/lib/ai/untangle-tutor";
import { startUntangle, untangleContext } from "./untangle";
import { closeIfIdle, nutshellToKeep, pickFacts, PROBLEM_COUNT, startPractice, type PracticeEntry, type PracticeFact, type PracticeState, type PracticeStore } from "./practice";
import { loadBarEvidence, loadPracticeCandidates, readPracticeRow, savePracticeState, storePracticeWrites } from "./practice-store";
import { closeOffer, type CloseConcept, type CloseOffer } from "./demonstrated";
import { worthRevisiting, type RevisitGroup } from "./learner-map-due";
import { practiceEligible, practiceModes, type MetPracticeFact, type PracticeFactRecord } from "./learner-map-practice";
import { loadDueDates, loadNextDueAt, storeDueAfterPractice, storeFirstDueDates } from "./due-store";
import { loadFactModels, type MapFactModel } from "./learner-model-store";
import { NUTSHELL_MAX_CHARS, pickNutshell } from "./nutshell";
import { storeKeptNutshell } from "./nutshell-store";
import { LearningError, recordEvent, getOutcome, recordAiCall, regionMetFacts, searchRoomFor, type RegionalOutcome } from "./service";
import { untangleStart } from "./untangle-service";
import { outcomeStatement } from "./outcome-statement";
import { loadLearnerContext } from "./learner-context-service";

/** Practice Sessions and what's due, server side (engine: ./practice.ts; stores: ./practice-store.ts). Always scoped by learnerId. */

export type PracticeRow = typeof practiceSessions.$inferSelect;

export const NOTHING_TO_PRACTISE = "There's nothing here you've met yet. Watch a segment or untangle a stop first, then practise it.";

/** The region's concepts that have Facts the learner has met, for choosing what to practise. */
export async function listPracticeChoices(learnerId: string, outcomeId: string): Promise<{ key: string; label: string; facts: number }[]> {
  const [outcome, candidates, view] = await Promise.all([getOutcome(learnerId, outcomeId), loadPracticeCandidates(db, learnerId), loadLearnerMapView(db, learnerId)]);
  const met = practiceEligible(outcome.region, [], candidates.facts, candidates.marks, view.aliasOf);
  const counts = new Map<string, { key: string; label: string; facts: number }>();
  for (const f of met) {
    const c = counts.get(f.conceptKey) ?? { key: f.conceptKey, label: f.conceptLabel, facts: 0 };
    counts.set(f.conceptKey, { ...c, facts: c.facts + 1 });
  }
  return [...counts.values()];
}

/**
 * An open session idle about two hours is closed quietly on its next read;
 * every answer already wrote its evidence. It closes as any session does, so
 * the close's offer is worked out and stored then.
 */
async function closedIfIdle(learnerId: string, stored: PracticeRow): Promise<PracticeRow> {
  const row = readPracticeRow(stored);
  const next = closeIfIdle(row.state, row.lastActivityAt, new Date());
  if (next === row.state) return row;
  try {
    await savePractice(learnerId, row, next, []);
  } catch (err) {
    // Another tab moved it first: read what it left.
    if (!(err instanceof LearningError && err.status === 409)) throw err;
    const moved = await db.query.practiceSessions.findFirst({ where: eq(practiceSessions.id, row.id) });
    return moved ? readPracticeRow(moved) : row;
  }
  await recordEvent(learnerId, "PracticeClosedIdle", { practiceId: row.id }, row.outcomeId ?? undefined);
  const saved = await db.query.practiceSessions.findFirst({ where: eq(practiceSessions.id, row.id) });
  return saved ? readPracticeRow(saved) : row;
}

export async function getPractice(learnerId: string, sessionId: string): Promise<PracticeRow> {
  const row = await db.query.practiceSessions.findFirst({ where: and(eq(practiceSessions.id, sessionId), eq(practiceSessions.learnerId, learnerId)) });
  if (!row) throw new LearningError("That practice session isn't here anymore.", 404);
  return closedIfIdle(learnerId, row);
}

/** The outcome's open Practice Session (the Desk's, with no outcome), if one is under way and not idle past closing. */
export async function getOpenPractice(learnerId: string, outcomeId: string | null): Promise<PracticeRow | null> {
  const row = await db.query.practiceSessions.findFirst({
    where: and(
      outcomeId ? eq(practiceSessions.outcomeId, outcomeId) : isNull(practiceSessions.outcomeId),
      eq(practiceSessions.learnerId, learnerId),
      eq(practiceSessions.status, "open"),
    ),
    orderBy: desc(practiceSessions.createdAt),
  });
  if (!row) return null;
  const now = await closedIfIdle(learnerId, row);
  return now.status === "open" ? now : null;
}

/** Where a session's Facts may come from: an outcome's region, or (from the Desk) the learner's whole map. */
type PracticeScope = Pick<OutcomeRegion, "nodes" | "conceptIds">;

/** The learner's whole map as one region, keyed by concept id, for a Desk session. */
function wholeMapScope(view: LearnerMapView): PracticeScope {
  return {
    nodes: view.concepts.map((c) => ({ id: c.id, label: c.label })) as PracticeScope["nodes"],
    conceptIds: Object.fromEntries(view.concepts.map((c) => [c.id, c.id])),
  };
}

/**
 * The session's Nutshell, if a concept it covers is eligible (see
 * `pickNutshell`): a slot on the concept, targeting every met Fact under it.
 * A Nutshell never brings in a new concept.
 */
function nutshellSlot(input: {
  /** The Facts the session may set: what says which concepts it covers. */
  eligible: MetPracticeFact[];
  met: Map<string, MetPracticeFact>;
  models: MapFactModel[];
  scope: PracticeScope;
  view: LearnerMapView;
  evidence: { factId: string; at: Date }[];
  now: Date;
}): PracticeFact | null {
  const { eligible, met, models, scope, view, evidence, now } = input;
  const graspOf = new Map(models.map((m) => [m.factId, m.grasp]));
  const answeredAt = new Map(evidence.map((e) => [e.factId, e.at.toISOString()]));
  const chosen = pickNutshell(
    [...new Set(eligible.map((f) => f.conceptKey))].map((key) => {
      const conceptId = scope.conceptIds[key] ?? key;
      // A merged-away key has no node of its own: the question names the concept as it reads now.
      const label = scope.nodes.find((n) => scope.conceptIds[n.id] === conceptId)?.label;
      const under = [...met.values()].filter((f) => f.conceptKey === key && graspOf.has(f.id)).map((f) => ({ ...f, conceptLabel: label ?? f.conceptLabel }));
      const facts = under.map((f) => ({ grasp: graspOf.get(f.id)!, landedAt: answeredAt.get(f.id) ?? null }));
      return { key, conceptId, under, facts, kept: !!view.nutshells?.[conceptId]?.nutshell };
    }),
  );
  if (!chosen) return null;
  const [head, ...rest] = pickFacts(chosen.under, [], now, chosen.under.length);
  return { ...head!, mode: "nutshell", conceptId: chosen.conceptId, with: rest };
}

/**
 * Broadly picks about six met Facts in scope (on the chosen concepts, when
 * any), keeping to those `only` allows, and the learner map picks each one's
 * mode. An eligible concept's Nutshell takes the last of the slots. 400 when
 * nothing there has been met.
 */
async function pickPracticeFacts(
  learnerId: string,
  scope: PracticeScope,
  conceptKeys: string[],
  only: (f: PracticeFactRecord) => boolean = () => true,
): Promise<PracticeFact[]> {
  const now = new Date();
  const [candidates, view, dated] = await Promise.all([loadPracticeCandidates(db, learnerId), loadLearnerMapView(db, learnerId), loadDueDates(db, learnerId)]);
  const datedIds = new Set(dated.map((d) => d.factId));
  const alsoMet = Object.fromEntries(candidates.facts.filter((f) => datedIds.has(f.id)).map((f) => [f.id, new Date(f.createdAt).toISOString()]));
  const eligible = practiceEligible(scope, conceptKeys, candidates.facts.filter(only), candidates.marks, view.aliasOf, alsoMet);
  const met = new Map(practiceEligible(scope, [], candidates.facts, candidates.marks, view.aliasOf, alsoMet).map((f) => [f.id, f]));
  // The learner model, read across every outcome: Facts left shaky come first.
  const models = await loadFactModels(db, learnerId, { factIds: [...met.keys()] });
  const shaky = new Set(models.filter((m) => m.grasp === "shaky").map((m) => m.factId));
  const nutshell = nutshellSlot({ eligible, met, models, scope, view, evidence: candidates.evidence, now });
  const picked = pickFacts(eligible, candidates.evidence, now, nutshell ? PROBLEM_COUNT - 1 : PROBLEM_COUNT, shaky);
  if (!picked.length) throw new LearningError(NOTHING_TO_PRACTISE, 400);
  // The learner map chooses each Fact's mode: recall → spot the mistake → tell apart → chain.
  const canonical = (id: string) => view.aliasOf?.[id] ?? id;
  const pairs = (ps: { aId: string; bId: string }[]) => ps.map((p) => ({ aId: canonical(p.aId), bId: canonical(p.bId) }));
  const plans = practiceModes(
    picked.map((f) => ({ id: f.id, conceptId: scope.conceptIds[f.conceptKey] ?? f.conceptKey })),
    { concepts: view.concepts, edges: view.edges, stacks: pairs(view.stacks ?? []), notSame: pairs(candidates.notSame), chains: candidates.chains, metFactIds: [...met.keys()], evidence: candidates.evidence, wrongIdeas: Object.fromEntries(models.map((m) => [m.factId, { past: m.pastWrongIdeas, open: m.openWrongIdeas }])) },
  );
  const facts = picked.map((f): PracticeFact => {
    const plan = plans[f.id]!;
    const contrast = plan.contrast && { label: plan.contrast.label, definition: plan.contrast.definition };
    const withFacts = pickFacts(plan.withFactIds.flatMap((id) => met.get(id) ?? []), [], now, plan.withFactIds.length);
    return { ...f, mode: plan.mode, contrast, with: withFacts, plant: plan.plant };
  });
  return nutshell ? [...facts, nutshell] : facts;
}

async function insertPractice(learnerId: string, state: PracticeState, payload: Record<string, unknown>): Promise<PracticeRow> {
  const [row] = await db.insert(practiceSessions).values({ id: state.id, learnerId, outcomeId: state.outcomeId, state, status: state.status }).returning();
  await recordEvent(learnerId, "PracticeStarted", { practiceId: state.id, entry: state.entry?.kind ?? "workspace", ...payload, factIds: state.facts.map((f) => f.id) }, state.outcomeId ?? undefined);
  return row!;
}

/** The ways into practice on one outcome. A Desk session and Straight to practice have their own. */
export type OutcomePracticeFrom =
  /** `map`: concepts tapped on the map; `taught`: the Facts an Untangle taught; `due`: the outcome's due Facts. */
  | { kind: Exclude<OutcomePracticeWayIn, "video" | "straight"> }
  /** Right after watching: the Facts met in this video. */
  | { kind: "video"; resourceId: string };

/**
 * A fresh Practice Session on the concepts the learner chose (all the
 * region's when none): Broadly picks about six met Facts. Where the learner
 * came from narrows what it may set: a video's own Facts, the Facts an
 * Untangle taught, or the Facts that are due (a Fact with a due date counts as
 * met). 400 when nothing there has been met. Admission is the caller's.
 */
export async function createPractice(learnerId: string, outcomeId: string, conceptKeys: string[], from: OutcomePracticeFrom = { kind: "workspace" }): Promise<PracticeRow> {
  const outcome = await getOutcome(learnerId, outcomeId);
  let only: (f: PracticeFactRecord) => boolean = () => true;
  let entry: PracticeEntry | undefined;
  if (from.kind === "due") {
    const dueNow = new Set((await loadDueDates(db, learnerId, { dueBy: new Date() })).map((d) => d.factId));
    only = (f) => dueNow.has(f.id);
  } else if (from.kind === "video") {
    const [found] = await db
      .select({ title: resources.title })
      .from(attachments)
      .innerJoin(resources, eq(resources.id, attachments.resourceId))
      .where(and(eq(attachments.outcomeId, outcomeId), eq(attachments.resourceId, from.resourceId)))
      .limit(1);
    if (!found) throw new LearningError("That video isn't on this outcome.", 404);
    only = (f) => f.source.kind === "video-understanding" && f.source.resourceId === from.resourceId;
    entry = { kind: "video", title: found.title };
  } else if (from.kind === "taught") {
    only = (f) => f.source.kind === "untangle-step";
    entry = { kind: "taught" };
  } else if (from.kind === "map" && conceptKeys.length) {
    const label = new Map(outcome.region.nodes.map((n) => [n.id, n.label]));
    entry = { kind: "map", concepts: conceptKeys.map((k) => label.get(k) ?? k) };
  }
  const facts = await pickPracticeFacts(learnerId, outcome.region, conceptKeys, only);
  const state = startPractice({ id: newId("prc"), outcomeId, outcomeLabel: outcome.label, facts, entry });
  return insertPractice(learnerId, state, { conceptKeys, due: from.kind === "due" });
}

export const NOTHING_DUE = "Nothing's due just now. It'll be here when something is worth another look.";

/**
 * The Desk's way in: one session on what's due, mixed across outcomes. Each
 * Fact is practised under the first outcome its concept sits on, so its
 * evidence names it. Admission is the caller's.
 */
export async function createDeskPractice(learnerId: string): Promise<PracticeRow> {
  const now = new Date();
  const due = await loadDueDates(db, learnerId, { dueBy: now });
  if (!due.length) throw new LearningError(NOTHING_DUE, 400);
  const [view, facts] = await Promise.all([
    loadLearnerMapView(db, learnerId),
    db.select({ id: learnerFacts.id, conceptId: learnerFacts.conceptId }).from(learnerFacts).where(and(eq(learnerFacts.learnerId, learnerId), inArray(learnerFacts.id, due.map((d) => d.factId)))),
  ]);
  const outcomeOf = new Map(worthRevisiting(view, facts, due, now, Number.POSITIVE_INFINITY).flatMap((g) => g.factIds.map((id) => [id, g.outcomeId] as const)));
  const picked = await pickPracticeFacts(learnerId, wholeMapScope(view), [], (f) => outcomeOf.has(f.id));
  const state = startPractice({
    id: newId("prc"),
    outcomeId: null,
    outcomeLabel: "What's due across your outcomes",
    facts: picked.map((f) => {
      if (f.mode !== "nutshell") return { ...f, outcomeId: outcomeOf.get(f.id)! };
      // Only some of a Nutshell's Facts are due: all of them go under the first that is.
      const rest = f.with ?? [];
      const outcomeId = [f, ...rest].flatMap((g) => outcomeOf.get(g.id) ?? [])[0];
      return { ...f, outcomeId, with: rest.map((g) => ({ ...g, outcomeId })) };
    }),
    entry: { kind: "desk" },
  });
  return insertPractice(learnerId, state, { due: true });
}

/**
 * Straight to practice: plan the outcome first (the Untangle's Route
 * planner, through `plan`), keep the planned stops and Facts on the map as met
 * by being planned, then start a cold-start session on them. Its answers set
 * where an Untangle would begin. Admission is the caller's. The session's id
 * is chosen first so the planning call is metered against it.
 */
export async function createStraightPractice(learner: { id: string; isOwner: boolean }, outcomeId: string): Promise<PracticeRow> {
  const learnerId = learner.id;
  const id = newId("prc");
  // The search draws from the pool but not the session's ceiling, which is sized for the problems ahead.
  const planner = untangleTutor((call) => recordAiCall(learnerId, "practice", call, { sessionId: call.name === "routesearch" ? null : id }), { maySearch: () => searchRoomFor(learner), learnerContext: () => loadLearnerContext(learnerId) });
  const { outcome, held, known } = await untangleStart(learnerId, outcomeId);
  const { stops, sources } = await planner.planRoute(untangleContext(startUntangle({ id, outcomeId, outcomeLabel: outcome.label, statement: outcomeStatement(outcome), held, known })));
  if (!stops.length) throw new LearningError("Broadly couldn't find solid ground for this one. Find something to watch instead.", 422);
  await writeToLearnerMap(db, learnerId, { kind: "straight-to-practice", outcomeId, practiceId: id, stops });
  const planned = await getOutcome(learnerId, outcomeId);
  const facts = await pickPracticeFacts(learnerId, planned.region, [], (f) => f.source.kind === "straight-to-practice" && f.source.practiceId === id);
  const state = startPractice({ id, outcomeId, outcomeLabel: outcome.label, facts, entry: { kind: "straight" }, coldStart: true, plan: stops, planSources: sources });
  return insertPractice(learnerId, state, { stops: stops.map((s) => s.key) });
}

/**
 * Store one step: the evidence it wrote and the next state. 409 if another
 * tab moved it first. The step that closes the session also works out the
 * close's offer (the Demonstrated bar, "another pass?") from everything
 * stored so far, and records it. Returns the state as stored.
 */
export async function savePractice(learnerId: string, row: Pick<PracticeRow, "id" | "rev">, next: PracticeState, stores: PracticeStore[]): Promise<PracticeState> {
  const closing = next.status === "closed" && next.offer === undefined;
  // A Desk session crosses outcomes, so its close makes no per-outcome offer.
  const outcome = closing && next.outcomeId ? await getOutcome(learnerId, next.outcomeId) : null;
  let saved = next;
  await db.transaction(async (tx) => {
    await storePracticeWrites(tx, learnerId, next, stores);
    // Each answer moves its Fact's due date, and may mark its concept Held Up.
    const at = new Date().toISOString();
    await storeDueAfterPractice(tx, learnerId, next.id, stores.map(({ evidence: e }) => ({ factId: e.factId, cameToMindUnprompted: e.cameToMindUnprompted, recent: e.recent, at })));
    if (outcome) saved = { ...next, offer: await practiceCloseOffer(tx, learnerId, outcome, next) };
    if (!(await savePracticeState(tx, learnerId, row, saved))) throw new LearningError("This practice moved on in another tab. Reload to pick it up.", 409);
  });
  if (saved.offer) await recordEvent(learnerId, "PracticeOfferMade", { practiceId: saved.id, ...saved.offer }, saved.outcomeId ?? undefined);
  return saved;
}

/**
 * Keep the session's Nutshell as the learner's own, checked on the server
 * against the stored call and answer (`nutshellToKeep`).
 */
export async function keepPracticeNutshell(learnerId: string, practiceId: string, shortened?: string): Promise<PracticeState> {
  const row = await getPractice(learnerId, practiceId);
  const state = row.state;
  const keep = nutshellToKeep(state, shortened);
  if (keep.kind === "kept") return state;
  if (keep.kind === "not-landed") throw new LearningError("Only a nutshell that landed can be kept.", 400);
  if (keep.kind === "too-long") throw new LearningError(`That's a little long to keep. Bring it under ${NUTSHELL_MAX_CHARS} characters.`, 400);
  const kept: PracticeState = { ...state, items: state.items.map((it, i) => (i === keep.index ? { ...it, nutshellKept: true } : it)) };
  await db.transaction(async (tx) => {
    await storeKeptNutshell(tx, learnerId, { conceptId: keep.conceptId, text: keep.text, practiceId });
    if (!(await savePracticeState(tx, learnerId, row, kept))) throw new LearningError("This practice moved on in another tab. Reload to pick it up.", 409);
  });
  return kept;
}

/** What the Demonstrated bar reads of each concept a closing session touched, and the offer it makes. */
async function practiceCloseOffer(tx: MapDb, learnerId: string, outcome: RegionalOutcome, state: PracticeState): Promise<CloseOffer | null> {
  const { region } = outcome;
  const { met, view } = await regionMetFacts(tx, learnerId, region);
  const evidence = await loadBarEvidence(tx, learnerId);
  const open = await tx.select({ nodeId: repairs.nodeId, belief: repairs.belief }).from(repairs).where(and(eq(repairs.outcomeId, outcome.id), eq(repairs.status, "open")));
  const canonical = (id: string) => view.aliasOf?.[id] ?? id;
  const label = new Map(region.nodes.map((n) => [n.id, n.label]));
  const keys = [...new Set(state.facts.flatMap((f) => [f, ...(f.with ?? [])]).map((f) => f.conceptKey))];
  const concepts = keys.flatMap((key): CloseConcept[] => {
    const conceptId = region.conceptIds[key];
    if (!conceptId) return [];
    const progress = region.progress[key];
    return [
      {
        key,
        label: label.get(key) ?? key,
        state: progress?.state ?? "not-yet",
        stateSince: progress?.updatedAt ?? new Date(0).toISOString(),
        metFactIds: met.filter((f) => f.conceptKey === key).map((f) => f.id),
        evidence: evidence.filter((e) => canonical(e.conceptId) === canonical(conceptId)),
        openWrongIdeas: open.filter((r) => r.nodeId === key).map((r) => r.belief),
      },
    ];
  });
  return closeOffer(state.id, concepts);
}

/**
 * The learner answers the close's offer: Demonstrated on the concepts they
 * take it for, and another pass (back to engaged) on the ones they choose to
 * reopen. Only what the offer held, and only a real move, is applied. The
 * path that earned each Demonstrated and every reopen are recorded.
 */
export async function answerPracticeOffer(learnerId: string, practiceId: string, choice: { demonstrated: string[]; anotherPass: string[] }): Promise<PracticeState> {
  const row = await getPractice(learnerId, practiceId);
  const state = row.state;
  if (state.status !== "closed" || !state.offer || !state.outcomeId) throw new LearningError("There's nothing to decide on this practice.", 400);
  if (state.offerAnswer) throw new LearningError("You've already decided on this one.", 409);
  const outcome = await getOutcome(learnerId, state.outcomeId);
  const now = (k: string) => outcome.region.progress[k]?.state ?? "not-yet";
  const demonstrated = state.offer.demonstrated.filter((o) => choice.demonstrated.includes(o.key) && now(o.key) !== "demonstrated");
  const reopened = state.offer.anotherPass.filter((o) => choice.anotherPass.includes(o.key) && now(o.key) === "demonstrated");
  const updates = [...demonstrated.map((o) => ({ nodeId: o.key, to: "demonstrated" as const })), ...reopened.map((o) => ({ nodeId: o.key, to: "engaged" as const }))];
  const at = new Date();
  const write = updates.length ? acceptInRegion(outcome.region, { outcomeId: outcome.id, evidenceId: state.id, at: at.toISOString(), updates }) : null;
  const answered: PracticeState = { ...state, offerAnswer: { demonstrated: demonstrated.map((o) => o.key), anotherPass: reopened.map((o) => o.key) } };
  await db.transaction(async (tx) => {
    if (write) {
      await storeAcceptance(tx, learnerId, outcome.id, write);
      await tx.update(outcomes).set({ updatedAt: new Date() }).where(eq(outcomes.id, outcome.id));
    }
    if (!(await savePracticeState(tx, learnerId, row, answered))) throw new LearningError("This practice moved on in another tab. Reload to pick it up.", 409);
  });
  const conceptIds = demonstrated.flatMap((o) => (outcome.region.conceptIds[o.key] ? [outcome.region.conceptIds[o.key]!] : []));
  if (conceptIds.length) await storeFirstDueDates(db, learnerId, conceptIds, at, state.id);
  for (const o of demonstrated) await recordEvent(learnerId, "DemonstratedAccepted", { practiceId, conceptKey: o.key, path: o.path }, outcome.id);
  for (const o of reopened) await recordEvent(learnerId, "ConceptReopened", { practiceId, conceptKey: o.key, why: o.why }, outcome.id);
  await recordEvent(learnerId, "PracticeOfferAnswered", { practiceId, offered: state.offer, chosen: answered.offerAnswer }, outcome.id);
  return answered;
}

/**
 * "Worth revisiting" on the Desk: the learner's due Facts, grouped by an
 * outcome they sit on (a gentle few). Converted Follow-ups arrive here as the
 * due dates the cutover wrote.
 */
export async function listWorthRevisiting(learnerId: string, now = new Date()): Promise<RevisitGroup[]> {
  const due = await loadDueDates(db, learnerId, { dueBy: now });
  if (!due.length) return [];
  const [view, facts] = await Promise.all([
    loadLearnerMapView(db, learnerId),
    db.select({ id: learnerFacts.id, conceptId: learnerFacts.conceptId }).from(learnerFacts).where(and(eq(learnerFacts.learnerId, learnerId), inArray(learnerFacts.id, due.map((d) => d.factId)))),
  ]);
  return worthRevisiting(view, facts, due, now);
}

/** When practice next comes due (ISO), for the Desk's Remind me; null when nothing is waiting. */
export function nextPracticeDue(learnerId: string, now = new Date()): Promise<string | null> {
  return loadNextDueAt(db, learnerId, now);
}

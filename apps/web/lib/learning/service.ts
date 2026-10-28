import "server-only";
import { and, asc, desc, eq, gt, gte, inArray, isNotNull, isNull, lte, ne, sql, type SQL } from "drizzle-orm";
import {
  aiUsage,
  ownerAlerts,
  attachments,
  db,
  evidence,
  followUps,
  gapFinds,
  learnerConcepts,
  learnerFacts,
  learningEvents,
  outcomes,
  repairs,
  resourceCandidates,
  resources,
  untangles,
  practiceSessions,
  user,
  type Attachment,
  type FollowUp,
  type GapFind,
  type Outcome,
  type Repair,
  type Resource,
  type ResourceCandidateRow,
} from "@/lib/db";
import { newId } from "@/lib/id";
import {
  AI_WINDOW_MS,
  admitCall,
  admitSession,
  budgetMessage,
  GUEST_SESSION_MESSAGE,
  mayTakeNextStep,
  METERED_KINDS,
  roomLeftWords,
  spendFromTotals,
  systemAlertLineUsd,
  type AiCallKind,
  type AiUsageKind,
  type SessionKind,
} from "@/lib/learning/budget";
import type { AiCallRecord } from "@/lib/learning/cost";
import type {
  AttachmentFocus,
  Calibration,
  CandidateStatus,
  Challenge,
  ChallengeSource,
  EvidenceAssessment,
  LearningGap,
  MapProgress,
  OutcomeCandidate,
  OutcomePlan,
  ProgressState,
  RepairClearedBy,
  ResourceCandidate,
  ResourceUnderstanding,
} from "./schemas";
import { canFind, gapTargetHash, savedCandidates, type FindStore } from "./finder";
import { withoutKnownGaps } from "./ledger";
import { focusPlan } from "./focus";
import { laterDueAt, newlyDemonstrated, type FollowUpResult } from "./follow-ups";
import { addCoverage } from "./map";
import { loadGoalProgress, loadLearnerMapView, loadWholeMapSnapshot, storeAcceptance, writeToLearnerMap, type MapDb } from "./learner-map-store";
import { acceptInRegion, heldConcepts, regionOf, wholeMapOf, type HeldConcept, type LearnerMapView, type OutcomeRegion, type WholeMap } from "./learner-map-read";
import { plannerHeldConcepts as nearestHeldForPlanner } from "./same-idea";
import { judgeSameIdea, type LearnerSameIdea } from "./same-idea-store";
import { decideImport, GUEST_UNPROCESSED_MESSAGE, isOwnerEmail, type DenialReason } from "./allowance";
import { loadMapView, storeMapView } from "./map-view-store";
import type { MapView, OutcomePracticeWayIn } from "./schemas";
import { ensureFacts, type ExtractFacts } from "./facts-store";
import { extractFacts } from "@/lib/ai/facts";
import { untangleTutor } from "@/lib/ai/untangle-tutor";
import { pickReusable } from "./reuse";
import { recheckClears, repairFinderTarget, repairsToCreate } from "./repairs";
import { repairUnderstanding } from "./timestamps";
import { canonicalYouTubeUrl, fetchYouTubeMeta, parseYouTubeId } from "./youtube";
import { offerAtClose, startUntangle, untangleContext, type DraftField, type UntangleContext, type UntangleGap, type UntangleState, type UntangleStore } from "./untangle";
import { readUntangleRow, saveUntangleDraft, saveUntangleState, storeUntangleWrites } from "./untangle-store";
import { closeIfIdle, heldCold, pickFacts, startPractice, type PracticeEntry, type PracticeFact, type PracticeState, type PracticeStore } from "./practice";
import type { RouteStop } from "./schemas";
import { loadBarEvidence, loadPracticeCandidates, readPracticeRow, savePracticeState, storeConversationEvidence, storePracticeWrites } from "./practice-store";
import { closeOffer, conversationEvidence, type CloseConcept, type CloseOffer } from "./demonstrated";
import { practiceEligible, practiceModes, worthRevisiting, type PracticeFactRecord, type RevisitGroup } from "./learner-map-read";
import { loadDueDates, storeDueAfterPractice, storeFirstDueDates } from "./due-store";

export type UntangleRow = typeof untangles.$inferSelect;
export type PracticeRow = typeof practiceSessions.$inferSelect;
import { engagedOffer, type EngagedOfferItem } from "./watching";
import { ENGAGED_OFFER_ACCEPTED, ENGAGED_OFFER_DECLINED, leaveWatchedMarks, loadEngagedOfferDeclines, loadMetFactIds, loadWatchedMarks } from "./watching-store";

/**
 * All learner data access goes through here, always scoped by learnerId.
 */

export class LearningError extends Error {
  constructor(
    message: string,
    readonly status = 400,
    readonly reason?: DenialReason,
  ) {
    super(message);
  }
}

export async function recordEvent(learnerId: string, type: string, payload: Record<string, unknown> = {}, outcomeId?: string) {
  await db.insert(learningEvents).values({ id: newId("evt"), learnerId, type, payload, outcomeId: outcomeId ?? null });
}

// ---------------------------------------------------------------------------
// Resources
// ---------------------------------------------------------------------------

/** An understanding any learner already holds for this video, ready to copy. */
export async function findReusableUnderstanding(videoId: string) {
  const rows = await db.query.resources.findMany({
    where: and(eq(resources.provider, "youtube"), eq(resources.externalId, videoId), eq(resources.status, "ready"), isNotNull(resources.understanding)),
    limit: 1,
  });
  return pickReusable(rows);
}

/**
 * Which of these videos already have a reusable understanding. Answers only
 * for the ids asked about (the curated samples), never a library listing.
 */
export async function readyVideoIds(videoIds: string[]): Promise<string[]> {
  if (videoIds.length === 0) return [];
  const rows = await db
    .selectDistinct({ externalId: resources.externalId })
    .from(resources)
    .where(and(eq(resources.provider, "youtube"), inArray(resources.externalId, videoIds), eq(resources.status, "ready"), isNotNull(resources.understanding)));
  return rows.map((r) => r.externalId);
}

/**
 * If another learner's understanding of this video is ready, copy it onto the
 * learner's own row and return it; otherwise null (the caller watches).
 */
export async function reuseUnderstanding(learnerId: string, resource: Resource) {
  const reusable = await findReusableUnderstanding(resource.externalId);
  if (!reusable) return null;
  const durationSeconds = resource.durationSeconds ?? reusable.durationSeconds;
  await markUnderstanding(resource.id, "ready", { understanding: reusable.understanding, model: reusable.model, durationSeconds, error: null });
  await writeUnderstandingToMap(db, learnerId, resource, reusable.understanding);
  return reusable.understanding;
}

export async function importResource(learnerId: string, input: string): Promise<Resource> {
  const videoId = parseYouTubeId(input);
  if (!videoId) throw new LearningError("That doesn't look like a YouTube link. Try pasting the full video URL.");

  const existing = await db.query.resources.findFirst({
    where: and(eq(resources.learnerId, learnerId), eq(resources.provider, "youtube"), eq(resources.externalId, videoId)),
  });
  if (existing) return existing;

  const [account] = await db.select({ email: user.email, isAnonymous: user.isAnonymous }).from(user).where(eq(user.id, learnerId));
  const [counted] = await db.select({ held: sql<number>`count(*)::int` }).from(resources).where(eq(resources.learnerId, learnerId));
  const reusable = await findReusableUnderstanding(videoId);
  const decision = decideImport({
    isOwner: !account?.isAnonymous && isOwnerEmail(account?.email, process.env.BROADLY_OWNER_EMAILS),
    isGuest: Boolean(account?.isAnonymous),
    heldCount: counted?.held ?? 0,
    alreadyHeld: false,
    understoodElsewhere: Boolean(reusable),
  });
  if (decision.kind === "denied") throw new LearningError(decision.message, 403, decision.reason);

  const meta = await fetchYouTubeMeta(videoId);
  if (!meta) throw new LearningError("We couldn't open that video. It may be private or removed.", 404);

  const [row] = await db
    .insert(resources)
    .values({
      id: newId("res"),
      learnerId,
      provider: "youtube",
      externalId: videoId,
      url: canonicalYouTubeUrl(videoId),
      title: meta.title,
      author: meta.author,
      thumbnailUrl: meta.thumbnailUrl,
      durationSeconds: meta.durationSeconds ?? reusable?.durationSeconds ?? null,
      ...(reusable && { status: "ready" as const, understanding: reusable.understanding, model: reusable.model }),
    })
    .returning();
  if (reusable) await writeUnderstandingToMap(db, learnerId, row!, reusable.understanding);
  await recordEvent(learnerId, "LearningResourceImported", {
    resourceId: row!.id,
    provider: "youtube",
    ...(reusable && { reused: true }),
  });
  return row!;
}

export async function getResource(learnerId: string, resourceId: string) {
  const row = await db.query.resources.findFirst({
    where: and(eq(resources.id, resourceId), eq(resources.learnerId, learnerId)),
  });
  if (!row) throw new LearningError("Resource not found", 404);
  return row;
}

export async function listResources(learnerId: string) {
  return db.query.resources.findMany({ where: eq(resources.learnerId, learnerId), orderBy: desc(resources.createdAt), limit: 24 });
}

export async function markUnderstanding(resourceId: string, status: Resource["status"], patch: Partial<Resource> = {}) {
  await db.update(resources).set({ status, ...patch }).where(eq(resources.id, resourceId));
}

export async function saveUnderstanding(learnerId: string, resourceId: string, raw: ResourceUnderstanding, model: string) {
  const resource = await getResource(learnerId, resourceId);
  const understanding = repairUnderstanding(raw, resource.durationSeconds);
  const last = understanding.segments[understanding.segments.length - 1];
  await db
    .update(resources)
    .set({ status: "ready", understanding, model, error: null, durationSeconds: resource.durationSeconds ?? (last ? Math.round(last.end) : null) })
    .where(and(eq(resources.id, resourceId), eq(resources.learnerId, learnerId)));
  await writeUnderstandingToMap(db, learnerId, resource, understanding);
  await recordEvent(learnerId, "ResourceUnderstood", { resourceId, segments: understanding.segments.length, model });
}

/**
 * The learner's understanding of a resource with its Facts, extracting them
 * once per video if it was understood before Facts existed. Call it where
 * Facts are first needed (watched marks, practice, an Untangle step). Null
 * when the resource isn't understood yet. Guests never start an extraction.
 */
export async function understandingWithFacts(learner: { id: string; isGuest: boolean }, resourceId: string) {
  const extract: ExtractFacts = async (resource, understanding) => {
    if (learner.isGuest) throw new LearningError(GUEST_UNPROCESSED_MESSAGE, 403, "guest-unprocessed");
    const result = await extractFacts(resource, understanding);
    await recordAiCall(learner.id, "facts", result.call);
    return result;
  };
  return ensureFacts(db, learner.id, resourceId, extract);
}

/**
 * A video's concepts, neutral definitions and Facts join the learner's one
 * map. A failed write never fails reading the video: planning links the
 * concepts it needs anyway, and a later read retries. It runs in its own
 * savepoint, so a failure rolls back only itself.
 */
async function writeUnderstandingToMap(dbOrTx: MapDb, learnerId: string, resource: Pick<Resource, "id" | "externalId">, understanding: ResourceUnderstanding) {
  try {
    await writeToLearnerMap(dbOrTx, learnerId, { kind: "video-understanding", resourceId: resource.id, externalId: resource.externalId, understanding });
  } catch (error) {
    console.error("[learner-map] video understanding write failed", error);
  }
}

export async function setResourceDuration(learnerId: string, resourceId: string, durationSeconds: number) {
  await db
    .update(resources)
    .set({ durationSeconds: Math.round(durationSeconds) })
    .where(and(eq(resources.id, resourceId), eq(resources.learnerId, learnerId)));
}

// ---------------------------------------------------------------------------
// Outcomes & attachments
// ---------------------------------------------------------------------------

/** Open a Learning Outcome: from a resource, or goal-first with no resource (`resourceId` null). */
export async function openOutcome(
  learnerId: string,
  input: { resourceId: string | null; label: string; origin: OutcomeCandidate | null; calibration: Calibration },
) {
  if (input.resourceId) await getResource(learnerId, input.resourceId);
  const outcomeId = newId("out");
  const attachmentId = input.resourceId ? newId("att") : null;
  await db.transaction(async (tx) => {
    await tx.insert(outcomes).values({
      id: outcomeId,
      learnerId,
      label: input.label.trim(),
      origin: input.origin,
      calibration: input.calibration,
    });
    if (attachmentId && input.resourceId) await tx.insert(attachments).values({ id: attachmentId, outcomeId, resourceId: input.resourceId });
  });
  await recordEvent(
    learnerId,
    "PrimaryOutcomeSelected",
    { label: input.label, fromCandidate: input.origin?.id ?? null, calibration: input.calibration, goalFirst: !input.resourceId },
    outcomeId,
  );
  return { outcomeId, attachmentId };
}

/**
 * An outcome as the learner sees it: its map, edges and progress are its
 * region of the one Learning Map, read fresh every time. The old per-outcome
 * columns stay in the row only until they retire, and nothing reads them.
 */
export type RegionalOutcome = Omit<Outcome, "mapNodes" | "mapEdges" | "progress"> & {
  mapNodes: OutcomeRegion["nodes"];
  mapEdges: OutcomeRegion["edges"];
  progress: OutcomeRegion["progress"];
  region: OutcomeRegion;
};

async function regionalOutcomes(learnerId: string, rows: Outcome[], view?: LearnerMapView): Promise<RegionalOutcome[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [map, plans, goals] = await Promise.all([
    view ?? loadLearnerMapView(db, learnerId),
    db
      .select({ outcomeId: attachments.outcomeId, plan: attachments.plan })
      .from(attachments)
      .where(and(inArray(attachments.outcomeId, ids), isNotNull(attachments.plan)))
      .orderBy(asc(attachments.createdAt), asc(attachments.id)),
    loadGoalProgress(db, learnerId, ids),
  ]);
  return rows.map(({ mapNodes: _n, mapEdges: _e, progress: _p, ...o }) => {
    const region = regionOf(map, {
      id: o.id,
      label: o.label,
      plans: plans.flatMap((p) => (p.outcomeId === o.id && p.plan ? [p.plan] : [])),
      goalProgress: goals.get(o.id) ?? null,
    });
    return { ...o, mapNodes: region.nodes, mapEdges: region.edges, progress: region.progress, region };
  });
}

async function regionalOutcome(learnerId: string, row: Outcome): Promise<RegionalOutcome> {
  return (await regionalOutcomes(learnerId, [row]))[0]!;
}

export async function getOutcome(learnerId: string, outcomeId: string): Promise<RegionalOutcome> {
  const row = await db.query.outcomes.findFirst({ where: and(eq(outcomes.id, outcomeId), eq(outcomes.learnerId, learnerId)) });
  if (!row) throw new LearningError("Outcome not found", 404);
  return regionalOutcome(learnerId, row);
}

export type AttachmentWithResource = Attachment & { resource: Resource };

/** The full Outcome Workspace: outcome (with its region of the map), its attachments with resources, evidence and open repairs. */
export async function getOutcomeWorkspace(learnerId: string, outcomeId: string) {
  const outcome = await getOutcome(learnerId, outcomeId);
  const atts = await db
    .select()
    .from(attachments)
    .innerJoin(resources, eq(resources.id, attachments.resourceId))
    .where(eq(attachments.outcomeId, outcomeId))
    .orderBy(attachments.createdAt);
  const [ev, openRepairs] = await Promise.all([
    db.query.evidence.findMany({ where: eq(evidence.outcomeId, outcomeId), orderBy: desc(evidence.createdAt) }),
    listOpenRepairs(outcomeId),
  ]);
  return {
    outcome,
    attachments: atts.map((r) => ({ ...r.attachments, resource: r.resources })) as AttachmentWithResource[],
    evidence: ev,
    repairs: openRepairs,
  };
}

export async function listOutcomes(learnerId: string) {
  const rows = await regionalOutcomes(learnerId, await db.query.outcomes.findMany({ where: eq(outcomes.learnerId, learnerId), orderBy: desc(outcomes.updatedAt) }));
  if (!rows.length) return [];
  const atts = await db
    .select({ attachment: attachments, resource: resources })
    .from(attachments)
    .innerJoin(resources, eq(resources.id, attachments.resourceId))
    .where(inArray(attachments.outcomeId, rows.map((r) => r.id)));
  return rows.map((o) => {
    const mine = atts.filter((a) => a.attachment.outcomeId === o.id);
    return { ...o, resources: mine.map((a) => a.resource), attachments: mine.map((a) => a.attachment) };
  });
}

/** Just enough to list the learner's library in the sidebar — no maps, plans or understandings. */
export async function listLibraryNav(learnerId: string) {
  const [outcomeRows, resourceRows] = await Promise.all([
    db.query.outcomes
      .findMany({ where: eq(outcomes.learnerId, learnerId), orderBy: desc(outcomes.updatedAt) })
      .then((rows) => regionalOutcomes(learnerId, rows))
      .then((rows) =>
        rows.map((o) => ({
          id: o.id,
          label: o.label,
          nodeCount: o.mapNodes.length,
          demonstrated: Object.values(o.progress).some((p) => p.state === "demonstrated"),
        })),
      ),
    db
      .select({ id: resources.id, title: resources.title, thumbnailUrl: resources.thumbnailUrl, externalId: resources.externalId })
      .from(resources)
      .where(eq(resources.learnerId, learnerId))
      .orderBy(desc(resources.createdAt))
      .limit(6),
  ]);
  return { outcomes: outcomeRows, resources: resourceRows };
}

export async function getAttachment(learnerId: string, attachmentId: string) {
  const [row] = await db
    .select()
    .from(attachments)
    .innerJoin(outcomes, eq(outcomes.id, attachments.outcomeId))
    .innerJoin(resources, eq(resources.id, attachments.resourceId))
    .where(and(eq(attachments.id, attachmentId), eq(outcomes.learnerId, learnerId)));
  if (!row) throw new LearningError("Attachment not found", 404);
  return { attachment: row.attachments, outcome: await regionalOutcome(learnerId, row.outcomes), resource: row.resources };
}

export async function attachResource(learnerId: string, outcomeId: string, resourceId: string) {
  await getOutcome(learnerId, outcomeId);
  await getResource(learnerId, resourceId);
  const existing = await db.query.attachments.findFirst({
    where: and(eq(attachments.outcomeId, outcomeId), eq(attachments.resourceId, resourceId)),
  });
  if (existing) return existing;
  const [row] = await db.insert(attachments).values({ id: newId("att"), outcomeId, resourceId }).returning();
  await recordEvent(learnerId, "ResourceAttached", { resourceId }, outcomeId);
  return row!;
}

export async function detachResource(learnerId: string, attachmentId: string) {
  const { outcome } = await getAttachment(learnerId, attachmentId);
  await db.delete(attachments).where(eq(attachments.id, attachmentId));
  await recordEvent(learnerId, "ResourceDetached", { attachmentId }, outcome.id);
}

/** Persist a generated plan and link its concepts into the outcome's region of the map. */
export async function savePlan(learnerId: string, attachmentId: string, generated: OutcomePlan) {
  const [{ attachment, outcome, resource }, held] = await Promise.all([getAttachment(learnerId, attachmentId), listHeldConcepts(learnerId)]);
  const focused = attachment.focus ? focusPlan(generated, resource.understanding?.segments ?? [], attachment.focus) : generated;
  const plan = withoutKnownGaps(focused, held);
  await db.transaction(async (tx) => {
    await tx.update(attachments).set({ plan, planForLabel: outcome.label }).where(eq(attachments.id, attachmentId));
    await tx.update(outcomes).set({ updatedAt: new Date() }).where(eq(outcomes.id, outcome.id));
    if (resource.understanding) await writeUnderstandingToMap(tx, learnerId, resource, resource.understanding);
    // The region is what the learner sees, so linking the plan's concepts fails the save if it fails.
    await writeToLearnerMap(tx, learnerId, { kind: "planner-link", outcomeId: outcome.id, attachmentId, plan });
  });
  await recordEvent(learnerId, "ResourceFitComputed", { attachmentId, verdict: plan.fit.verdict, nodes: plan.map.nodes.length }, outcome.id);
}

export async function refineOutcome(learnerId: string, outcomeId: string, label: string) {
  const prev = await getOutcome(learnerId, outcomeId);
  await db.update(outcomes).set({ label: label.trim() }).where(eq(outcomes.id, outcomeId));
  await recordEvent(learnerId, "OutcomeRefined", { from: prev.label, to: label.trim() }, outcomeId);
}

/**
 * Fold watched ranges (and the resume position) into an attachment, and leave
 * a watched mark on the concepts of each segment now watched. Never moves
 * Progress State: the outcome's engaged offer comes back for the learner to
 * answer.
 */
export async function recordPlayback(learnerId: string, attachmentId: string, ranges: [number, number][], position?: number) {
  const { attachment, outcome, resource } = await getAttachment(learnerId, attachmentId);
  const coverage = ranges.reduce(addCoverage, attachment.coverage);
  await db
    .update(attachments)
    .set({ coverage, ...(position !== undefined ? { lastPositionSeconds: Math.round(position) } : {}) })
    .where(eq(attachments.id, attachmentId));
  const segments = resource.understanding?.segments ?? [];
  const marks = ranges.length ? await leaveWatchedMarks(db, learnerId, { resourceId: resource.id, segments, coverage }) : [];
  if (marks.length) await recordEvent(learnerId, "SegmentsWatched", { resourceId: resource.id, segments: [...new Set(marks.map((m) => m.segmentIndex))] }, outcome.id);
  return { coverage, offer: await engagedOfferIn(learnerId, outcome.region) };
}

async function engagedOfferIn(learnerId: string, region: OutcomeRegion): Promise<EngagedOfferItem[]> {
  const [marks, declined] = await Promise.all([loadWatchedMarks(db, learnerId), loadEngagedOfferDeclines(db, learnerId)]);
  return engagedOffer({ region, marks, declined });
}

/** What Broadly may offer to raise to engaged on this outcome, from what the learner watched. */
export async function getEngagedOffer(learnerId: string, outcomeId: string): Promise<EngagedOfferItem[]> {
  return engagedOfferIn(learnerId, (await getOutcome(learnerId, outcomeId)).region);
}

/**
 * The learner answers the engaged offer for some of its concepts. Accepting
 * raises each to engaged (no evidence; watching is the reason); "not yet"
 * quiets the offer until they watch the concept again. Concepts no longer on
 * offer are ignored, so this never lowers a state. Returns the region's
 * progress and what is still on offer.
 */
export async function answerEngagedOffer(learnerId: string, outcomeId: string, nodeIds: string[], accept: boolean) {
  const outcome = await getOutcome(learnerId, outcomeId);
  const offered = new Set((await engagedOfferIn(learnerId, outcome.region)).map((o) => o.nodeId));
  const chosen = [...new Set(nodeIds)].filter((id) => offered.has(id));
  let progress = outcome.region.progress;
  if (chosen.length && accept) {
    const write = acceptInRegion(outcome.region, { outcomeId, at: new Date().toISOString(), updates: chosen.map((nodeId) => ({ nodeId, to: "engaged" as const })) });
    await db.transaction(async (tx) => {
      await storeAcceptance(tx, learnerId, outcomeId, write);
      await tx.update(outcomes).set({ updatedAt: new Date() }).where(eq(outcomes.id, outcomeId));
    });
    await recordEvent(learnerId, ENGAGED_OFFER_ACCEPTED, { conceptKeys: chosen }, outcomeId);
    progress = write.progress;
  } else if (chosen.length) {
    await recordEvent(learnerId, ENGAGED_OFFER_DECLINED, { conceptKeys: chosen, at: new Date().toISOString() }, outcomeId);
  }
  return { progress, offer: await getEngagedOffer(learnerId, outcomeId) };
}

/** The ids of the learner's Facts met by watching, for practice to draw on. */
export async function listMetFactIds(learnerId: string): Promise<Set<string>> {
  return loadMetFactIds(db, learnerId);
}

// ---------------------------------------------------------------------------
// Gap-Closing Finder
// ---------------------------------------------------------------------------

/**
 * One gap from one attachment's plan, plus what the finder must not offer
 * again. Gap ids are only unique within a plan, so the attachment is part of
 * the gap's identity.
 */
export async function getFinderGap(learnerId: string, attachmentId: string, gapId: string) {
  const { attachment, outcome } = await getAttachment(learnerId, attachmentId);
  const gap = attachment.plan?.gaps.find((g) => g.id === gapId);
  if (!gap) throw new LearningError("That gap isn't on this outcome any more.", 404);
  if (!canFind(gap)) throw new LearningError("This gap is best closed by a challenge, not another resource.", 409);
  return {
    outcome,
    gap: gap as LearningGap & { resourceCriteria: string },
    hash: gapTargetHash(gap),
    avoid: await finderAvoid(outcome.id, and(eq(resourceCandidates.attachmentId, attachmentId), eq(resourceCandidates.gapId, gapId))!),
  };
}

/**
 * An open repair as the finder's target: the idea it revises, shaped like a
 * gap. Only offered when nothing attached teaches it, but the finder doesn't
 * re-check that — a learner who asks may look.
 */
export async function getFinderRepair(learnerId: string, repairId: string) {
  const { repair, outcome } = await getRepair(learnerId, repairId);
  if (repair.status !== "open") throw new LearningError("That repair is already cleared up.", 409);
  const node = repair.nodeId ? outcome.mapNodes.find((n) => n.id === repair.nodeId) : undefined;
  const gap = repairFinderTarget(repair, node?.label ?? null);
  return { outcome, repair, gap, hash: gapTargetHash(gap), avoid: await finderAvoid(outcome.id, eq(resourceCandidates.repairId, repairId)) };
}

/** Videos the finder must not offer again: already attached to the outcome, or turned down for this target. */
async function finderAvoid(outcomeId: string, target: SQL): Promise<string[]> {
  const [attached, dismissed] = await Promise.all([
    db
      .select({ externalId: resources.externalId })
      .from(attachments)
      .innerJoin(resources, eq(resources.id, attachments.resourceId))
      .where(eq(attachments.outcomeId, outcomeId)),
    db
      .select({ externalId: resourceCandidates.externalId })
      .from(resourceCandidates)
      .where(and(target, eq(resourceCandidates.status, "dismissed"))),
  ]);
  return [...new Set([...attached.map((r) => r.externalId), ...dismissed.map((d) => d.externalId)])];
}

export type StoredCandidate = ResourceCandidate & { status: CandidateStatus };
export type GapFindView = { attachmentId: string; gapId: string; gapTargetHash: string; searchedFor: string[]; createdAt: string; candidates: StoredCandidate[] };
export type RepairFindView = Omit<GapFindView, "attachmentId" | "gapId"> & { repairId: string };

function viewOfFind(find: GapFind, rows: { candidate: ResourceCandidate; status: CandidateStatus }[]) {
  return {
    gapTargetHash: find.gapTargetHash,
    searchedFor: find.searchedFor,
    createdAt: find.createdAt.toISOString(),
    candidates: savedCandidates(rows),
  };
}

/** The newest finished run per target (runs come newest first), each with its candidates. */
async function latestFinds<T extends GapFind>(all: T[], sameTarget: (a: T, b: T) => boolean) {
  // A run still checking — here or on another server — isn't a result yet.
  const runs = all.filter((f) => !f.inProgress);
  const latest = runs.filter((f, i) => runs.findIndex((x) => sameTarget(x, f)) === i);
  if (!latest.length) return [];
  const candidates = await db.query.resourceCandidates.findMany({
    where: inArray(resourceCandidates.findId, latest.map((f) => f.id)),
    orderBy: resourceCandidates.createdAt,
  });
  return latest.map((f) => ({ find: f, view: viewOfFind(f, candidates.filter((r) => r.findId === f.id)) }));
}

/** The most recent finder run for each gap of an outcome, with its candidates. */
export async function listGapFinds(learnerId: string, outcomeId: string): Promise<GapFindView[]> {
  await getOutcome(learnerId, outcomeId);
  const rows = await db.query.gapFinds.findMany({ where: eq(gapFinds.outcomeId, outcomeId), orderBy: desc(gapFinds.createdAt) });
  // Runs from before gaps were scoped by attachment can't be matched to a gap; repair runs have no attachment either.
  const finds = rows.filter((f): f is GapFind & { attachmentId: string } => f.attachmentId !== null);
  const latest = await latestFinds(finds, (a, b) => a.attachmentId === b.attachmentId && a.gapId === b.gapId);
  return latest.map(({ find, view }) => ({ attachmentId: find.attachmentId, gapId: find.gapId, ...view }));
}

/** The most recent finder run for each repair of an outcome, with its candidates. */
export async function listRepairFinds(learnerId: string, outcomeId: string): Promise<RepairFindView[]> {
  await getOutcome(learnerId, outcomeId);
  const rows = await db.query.gapFinds.findMany({ where: and(eq(gapFinds.outcomeId, outcomeId), isNotNull(gapFinds.repairId)), orderBy: desc(gapFinds.createdAt) });
  const finds = rows.filter((f): f is GapFind & { repairId: string } => f.repairId !== null);
  const latest = await latestFinds(finds, (a, b) => a.repairId === b.repairId);
  return latest.map(({ find, view }) => ({ repairId: find.repairId, ...view }));
}

/** The latest run for a gap, only if it was made for the gap's current target. */
export async function getFreshFind(learnerId: string, outcomeId: string, attachmentId: string, gapId: string, hash: string): Promise<GapFindView | null> {
  const finds = await listGapFinds(learnerId, outcomeId);
  const find = finds.find((f) => f.attachmentId === attachmentId && f.gapId === gapId);
  return find && find.gapTargetHash === hash ? find : null;
}

/** The latest run for a repair, only if it was made for the repair's current target. */
export async function getFreshRepairFind(learnerId: string, outcomeId: string, repairId: string, hash: string): Promise<RepairFindView | null> {
  const finds = await listRepairFinds(learnerId, outcomeId);
  const find = finds.find((f) => f.repairId === repairId);
  return find && find.gapTargetHash === hash ? find : null;
}

/**
 * Save a run as it streams (see `findStream`): the run when it opens, each
 * candidate as it passes, and the summary once it finishes — even an empty
 * one, so the pocket can say so without searching again. Until then the run
 * is in progress and never served as fresh. A repair's run has no attachment;
 * its `gapId` is the repair's id.
 */
export function gapFindStore(
  learnerId: string,
  target: { outcomeId: string; attachmentId: string | null; gapId: string; repairId?: string | null; gapTargetHash: string },
): FindStore {
  const { outcomeId, attachmentId, gapId, gapTargetHash } = target;
  const repairId = target.repairId ?? null;
  return {
    open: async (run) => {
      await getOutcome(learnerId, outcomeId);
      const findId = newId("find");
      await db.insert(gapFinds).values({ id: findId, outcomeId, attachmentId, gapId, repairId, gapTargetHash, ...run, inProgress: true });
      return findId;
    },
    add: async (findId, c) => {
      await db.insert(resourceCandidates).values({ id: c.id, findId, outcomeId, attachmentId, gapId, repairId, gapTargetHash, externalId: c.resource.externalId, candidate: c });
    },
    finish: async (findId, candidates) => {
      const [find] = await db.update(gapFinds).set({ inProgress: null }).where(eq(gapFinds.id, findId)).returning();
      await recordEvent(
        learnerId,
        "ResourceCandidatesFound",
        {
          attachmentId,
          gapId,
          repairId,
          searches: find?.searchedFor.length ?? 0,
          checked: find?.checked ?? 0,
          offered: candidates.length,
          closes: candidates.filter((c) => c.verdict === "closes").length,
          model: find?.model ?? null,
        },
        outcomeId,
      );
    },
  };
}

async function getCandidate(learnerId: string, candidateId: string) {
  const [row] = await db
    .select({ candidate: resourceCandidates, outcomeId: outcomes.id })
    .from(resourceCandidates)
    .innerJoin(outcomes, eq(outcomes.id, resourceCandidates.outcomeId))
    .where(and(eq(resourceCandidates.id, candidateId), eq(outcomes.learnerId, learnerId)));
  if (!row) throw new LearningError("That suggestion isn't here any more.", 404);
  return row;
}

/** What a candidate was found for — a gap in one plan, or a repair — as an attachment's focus. */
async function focusOf(learnerId: string, row: ResourceCandidateRow): Promise<AttachmentFocus> {
  const base = { gapId: row.gapId, candidateId: row.id, window: row.candidate.window };
  if (row.repairId) {
    // A repair cleared in the meantime still names the idea the video was found for.
    const { repair, outcome } = await getRepair(learnerId, row.repairId);
    const node = repair.nodeId ? outcome.mapNodes.find((n) => n.id === repair.nodeId) : undefined;
    const gap = repairFinderTarget(repair, node?.label ?? null);
    return { ...base, sourceAttachmentId: null, repairId: row.repairId, gap: { title: gap.title, closureTarget: gap.closureTarget, nodeId: gap.nodeId } };
  }
  if (!row.attachmentId) throw new LearningError("This suggestion was found for an older plan. Look again for this gap.", 409);
  const { attachment: source } = await getAttachment(learnerId, row.attachmentId);
  const gap = source.plan?.gaps.find((g) => g.id === row.gapId);
  if (!gap) throw new LearningError("That gap isn't on this outcome any more.", 404);
  return { ...base, sourceAttachmentId: row.attachmentId, gap: { title: gap.title, closureTarget: gap.closureTarget, nodeId: gap.nodeId } };
}

/**
 * Attach a Resource Candidate: import its video (or reuse it), attach it to
 * the outcome with a focus on the gap (or repair) and window it was found
 * for, and mark the candidate attached. The plan then streams in the
 * workspace as usual.
 */
export async function attachCandidate(learnerId: string, candidateId: string) {
  const { candidate: row, outcomeId } = await getCandidate(learnerId, candidateId);
  const focus = await focusOf(learnerId, row);
  const resource = await importResource(learnerId, row.candidate.resource.url);
  const existing = await db.query.attachments.findFirst({
    where: and(eq(attachments.outcomeId, outcomeId), eq(attachments.resourceId, resource.id)),
  });
  const attachment = await db.transaction(async (tx) => {
    let att = existing;
    if (!att) {
      [att] = await tx.insert(attachments).values({ id: newId("att"), outcomeId, resourceId: resource.id, focus }).returning();
    } else if (!att.focus && !att.plan) {
      [att] = await tx.update(attachments).set({ focus }).where(eq(attachments.id, att.id)).returning();
    }
    await tx.update(resourceCandidates).set({ status: "attached" }).where(eq(resourceCandidates.id, row.id));
    return att!;
  });
  await recordEvent(
    learnerId,
    "ResourceCandidateAttached",
    {
      candidateId: row.id,
      resourceId: resource.id,
      attachmentId: attachment.id,
      sourceAttachmentId: row.attachmentId,
      gapId: row.gapId,
      repairId: row.repairId,
      window: row.candidate.window,
      reused: Boolean(existing),
    },
    outcomeId,
  );
  return attachment;
}

/** "Not for me": the candidate is set aside and never offered again for this gap (or repair). */
export async function dismissCandidate(learnerId: string, candidateId: string) {
  const { candidate: row, outcomeId } = await getCandidate(learnerId, candidateId);
  await db.update(resourceCandidates).set({ status: "dismissed" }).where(eq(resourceCandidates.id, row.id));
  await recordEvent(learnerId, "ResourceCandidateDismissed", { candidateId: row.id, attachmentId: row.attachmentId, gapId: row.gapId, repairId: row.repairId, externalId: row.externalId }, outcomeId);
}

// ---------------------------------------------------------------------------
// Evidence
// ---------------------------------------------------------------------------

export async function saveEvidence(
  learnerId: string,
  input: { id?: string; outcomeId: string; attachmentId: string | null; challengeId: string; challengeSource: ChallengeSource; messages: { role: "coach" | "learner"; text: string }[]; assessment: EvidenceAssessment },
) {
  const { region } = await getOutcome(learnerId, input.outcomeId);
  const { id: givenId, ...rest } = input;
  const id = givenId ?? newId("evd");
  await db.insert(evidence).values({ id, ...rest });
  // The conversation is evidence: each met Fact of a concept it read gets an answer, like a practice answer.
  const { met } = await regionMetFacts(db, learnerId, region);
  const answers = conversationEvidence({ demonstrated: rest.assessment.demonstrated, misconceptions: rest.assessment.misconceptions }, met, new Date().toISOString());
  await storeConversationEvidence(db, learnerId, { outcomeId: rest.outcomeId, evidenceId: id, answers });
  await recordEvent(learnerId, "EvidenceAssessed", { evidenceId: id, challengeId: rest.challengeId, challengeSource: rest.challengeSource, demonstrated: rest.assessment.demonstrated.length }, rest.outcomeId);
  return id;
}

/**
 * The learner accepts some proposed map updates. Only their choice moves the
 * map: each sets that concept's current Progress State, learner-wide (so a
 * reopen lowers it). Returns the region's progress once accepted.
 */
export async function acceptProgress(learnerId: string, evidenceId: string, updates: { nodeId: string; to: ProgressState }[]) {
  const ev = await db.query.evidence.findFirst({ where: eq(evidence.id, evidenceId) });
  if (!ev) throw new LearningError("Evidence not found", 404);
  const outcome = await getOutcome(learnerId, ev.outcomeId);
  const write = acceptInRegion(outcome.region, { outcomeId: outcome.id, evidenceId, at: new Date().toISOString(), updates });
  await db.transaction(async (tx) => {
    await storeAcceptance(tx, learnerId, outcome.id, write);
    await tx.update(outcomes).set({ updatedAt: new Date() }).where(eq(outcomes.id, outcome.id));
    await tx.update(evidence).set({ acceptedAt: new Date() }).where(eq(evidence.id, evidenceId));
  });
  await recordEvent(learnerId, "ProgressUpdateAccepted", { evidenceId, updates }, outcome.id);
  return write.progress;
}

/** Every region of the learner's one Learning Map at once, for the whole-map view and the Desk glimpse. */
export async function getWholeMap(learnerId: string): Promise<WholeMap> {
  return wholeMapOf(await loadWholeMapSnapshot(db, learnerId));
}

/** How the learner likes to look at their whole map: lens and tuning drawer. Defaults until they change it. */
export async function getMapView(learnerId: string): Promise<MapView> {
  return loadMapView(db, learnerId);
}

/** Remember the learner's lens and drawer. Only the view preference is written; the map itself is untouched. */
export async function saveMapView(learnerId: string, view: MapView): Promise<MapView> {
  return storeMapView(db, learnerId, view);
}

/** The learner's Same idea / Not the same on a Stack, or undoing a merge (unsure). Their word overrides the model's. */
export async function settleSameIdea(learnerId: string, input: LearnerSameIdea): Promise<void> {
  const write = await judgeSameIdea(db, learnerId, input);
  if (!write) throw new LearningError("Those ideas aren't on your map any more.", 404);
}

/** What the learner holds across their whole map, latest first. Replaces the Concept Ledger. */
export async function listHeldConcepts(learnerId: string): Promise<HeldConcept[]> {
  return heldConcepts(await loadLearnerMapView(db, learnerId));
}

/**
 * What the planner is told the learner holds: the held concepts nearest the
 * video's ideas, by embedding, instead of the 40 most recent (which stand in
 * until the video's ideas are embedded at a checkpoint).
 */
export async function plannerHeldConcepts(learnerId: string, incomingKeys: string[], existingNodeIds: string[], embeddingModel: string) {
  const [held, rows] = await Promise.all([
    listHeldConcepts(learnerId),
    db
      .select({ id: learnerConcepts.id, key: learnerConcepts.key, label: learnerConcepts.label, definition: learnerConcepts.definition, embedding: learnerConcepts.embedding, embeddingModel: learnerConcepts.embeddingModel, createdAt: learnerConcepts.createdAt })
      .from(learnerConcepts)
      .where(eq(learnerConcepts.learnerId, learnerId)),
  ]);
  const concepts = rows.map((r) => ({
    id: r.id,
    key: r.key,
    label: r.label,
    definition: r.definition,
    embedding: r.embedding?.length && r.embeddingModel === embeddingModel ? r.embedding : null,
    checked: true,
    createdAt: r.createdAt.toISOString(),
  }));
  return nearestHeldForPlanner(held, concepts, incomingKeys, existingNodeIds);
}

// ---------------------------------------------------------------------------
// Untangle (engine: ./untangle.ts; stores: ./untangle-store.ts)
// ---------------------------------------------------------------------------

/** Concepts the planner may reuse, latest first. */
const KNOWN_CONCEPTS = 40;

export async function getUntangle(learnerId: string, untangleId: string): Promise<UntangleRow> {
  const row = await db.query.untangles.findFirst({ where: and(eq(untangles.id, untangleId), eq(untangles.learnerId, learnerId)) });
  if (!row) throw new LearningError("That Untangle isn't here anymore.", 404);
  return readUntangleRow(row);
}

/** The outcome's Untangle, if it has one (one per outcome). */
export async function getOutcomeUntangle(learnerId: string, outcomeId: string): Promise<UntangleRow | null> {
  const row = await db.query.untangles.findFirst({
    where: and(eq(untangles.outcomeId, outcomeId), eq(untangles.learnerId, learnerId)),
    orderBy: desc(untangles.createdAt),
  });
  return row ? readUntangleRow(row) : null;
}

/** What an Untangle (or Straight to practice's planning) starts from: the outcome, what the learner holds, and concepts the Route may reuse. */
async function untangleStart(learnerId: string, outcomeId: string) {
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
  const planned = straight?.plan ? { stops: straight.plan, heldCold: heldCold(straight) } : undefined;
  const state = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: outcome.label, held, known }, { ...opts, planned });
  const [row] = await db.insert(untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status }).returning();
  await recordEvent(learnerId, "UntangleStarted", { untangleId: state.id }, outcomeId);
  return row!;
}

/** Store one step: what it wrote to the map and evidence, and the next state. 409 if another tab moved it first. */
export async function saveUntangle(learnerId: string, row: Pick<UntangleRow, "id" | "rev">, next: UntangleState, stores: UntangleStore[]) {
  await db.transaction(async (tx) => {
    await storeUntangleWrites(tx, learnerId, next, stores);
    if (!(await saveUntangleState(tx, learnerId, row, next))) throw new LearningError("This Untangle moved on in another tab. Reload to pick it up.", 409);
    if (stores.some((s) => s.kind === "join-region")) await tx.update(outcomes).set({ updatedAt: new Date() }).where(eq(outcomes.id, next.outcomeId));
  });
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

// ---------------------------------------------------------------------------
// Practice Sessions (engine: ./practice.ts; stores: ./practice-store.ts)
// ---------------------------------------------------------------------------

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

/** An open session idle about two hours is closed quietly on its next read; every answer already wrote its evidence. */
async function closedIfIdle(learnerId: string, stored: PracticeRow): Promise<PracticeRow> {
  const row = readPracticeRow(stored);
  const next = closeIfIdle(row.state, row.lastActivityAt, new Date());
  if (next === row.state) return row;
  const [saved] = await db
    .update(practiceSessions)
    .set({ state: next, status: next.status, rev: sql`${practiceSessions.rev} + 1`, updatedAt: new Date() })
    .where(and(eq(practiceSessions.id, row.id), eq(practiceSessions.learnerId, learnerId), eq(practiceSessions.rev, row.rev)))
    .returning();
  if (!saved) {
    const moved = await db.query.practiceSessions.findFirst({ where: eq(practiceSessions.id, row.id) });
    return moved ? readPracticeRow(moved) : row;
  }
  await recordEvent(learnerId, "PracticeClosedIdle", { practiceId: row.id }, row.outcomeId ?? undefined);
  return saved;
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
 * Broadly picks about six met Facts in scope (on the chosen concepts, when
 * any), keeping to those `only` allows, and the learner map picks each one's
 * mode. 400 when nothing there has been met.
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
  const picked = pickFacts(eligible, candidates.evidence, now);
  if (!picked.length) throw new LearningError(NOTHING_TO_PRACTISE, 400);
  // The learner map chooses each Fact's mode: recall → tell apart → chain.
  const met = new Map(practiceEligible(scope, [], candidates.facts, candidates.marks, view.aliasOf, alsoMet).map((f) => [f.id, f]));
  const canonical = (id: string) => view.aliasOf?.[id] ?? id;
  const pairs = (ps: { aId: string; bId: string }[]) => ps.map((p) => ({ aId: canonical(p.aId), bId: canonical(p.bId) }));
  const plans = practiceModes(
    picked.map((f) => ({ id: f.id, conceptId: scope.conceptIds[f.conceptKey] ?? f.conceptKey })),
    { concepts: view.concepts, edges: view.edges, stacks: pairs(view.stacks ?? []), notSame: pairs(candidates.notSame), chains: candidates.chains, metFactIds: [...met.keys()], evidence: candidates.evidence },
  );
  return picked.map((f) => {
    const plan = plans[f.id]!;
    const contrast = plan.contrast && { label: plan.contrast.label, definition: plan.contrast.definition };
    const withFacts = pickFacts(plan.withFactIds.flatMap((id) => met.get(id) ?? []), [], now, plan.withFactIds.length);
    return { ...f, mode: plan.mode, contrast, with: withFacts };
  });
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
    facts: picked.map((f) => ({ ...f, outcomeId: outcomeOf.get(f.id)! })),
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
export async function createStraightPractice(learnerId: string, outcomeId: string): Promise<PracticeRow> {
  const id = newId("prc");
  const planner = untangleTutor((call) => recordAiCall(learnerId, "practice", call, { sessionId: id }));
  const { outcome, held, known } = await untangleStart(learnerId, outcomeId);
  const stops = await planner.planRoute(untangleContext(startUntangle({ id, outcomeId, outcomeLabel: outcome.label, held, known })));
  if (!stops.length) throw new LearningError("Broadly couldn't plan this one just now. Try again in a moment.", 502);
  await writeToLearnerMap(db, learnerId, { kind: "straight-to-practice", outcomeId, practiceId: id, stops });
  const planned = await getOutcome(learnerId, outcomeId);
  const facts = await pickPracticeFacts(learnerId, planned.region, [], (f) => f.source.kind === "straight-to-practice" && f.source.practiceId === id);
  const state = startPractice({ id, outcomeId, outcomeLabel: outcome.label, facts, entry: { kind: "straight" }, coldStart: true, plan: stops });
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

/** Every Fact the learner has met on the region's concepts (a Fact with a due date counts as met). */
async function regionMetFacts(dbx: MapDb, learnerId: string, region: OutcomeRegion) {
  const candidates = await loadPracticeCandidates(dbx, learnerId);
  const view = await loadLearnerMapView(dbx, learnerId);
  const dated = await loadDueDates(dbx, learnerId);
  const datedIds = new Set(dated.map((d) => d.factId));
  const alsoMet = Object.fromEntries(candidates.facts.filter((f) => datedIds.has(f.id)).map((f) => [f.id, new Date(f.createdAt).toISOString()]));
  return { met: practiceEligible(region, [], candidates.facts, candidates.marks, view.aliasOf, alsoMet), view };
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

// ---------------------------------------------------------------------------
// Repair Activities
// ---------------------------------------------------------------------------

/** Callers have already proven the outcome is the learner's. Oldest first, so the queue stays stable. */
async function listOpenRepairs(outcomeId: string) {
  return db.query.repairs.findMany({ where: and(eq(repairs.outcomeId, outcomeId), eq(repairs.status, "open")), orderBy: repairs.createdAt });
}

export async function getRepair(learnerId: string, repairId: string): Promise<{ repair: Repair; outcome: RegionalOutcome }> {
  const [row] = await db
    .select()
    .from(repairs)
    .innerJoin(outcomes, eq(outcomes.id, repairs.outcomeId))
    .where(and(eq(repairs.id, repairId), eq(outcomes.learnerId, learnerId)));
  if (!row) throw new LearningError("We couldn't find that repair.", 404);
  return { repair: row.repairs, outcome: await regionalOutcome(learnerId, row.outcomes) };
}

async function clearRepairRow(learnerId: string, repair: Repair, by: RepairClearedBy, evidenceId?: string) {
  const [row] = await db
    .update(repairs)
    .set({ status: "cleared", clearedBy: by, clearedAt: new Date() })
    .where(and(eq(repairs.id, repair.id), eq(repairs.status, "open")))
    .returning({ id: repairs.id });
  if (row) await recordEvent(learnerId, "RepairCleared", { repairId: repair.id, nodeId: repair.nodeId, by, evidenceId: evidenceId ?? null }, repair.outcomeId);
  return Boolean(row);
}

/** "I've cleared this up": the learner's word is enough. */
export async function clearRepair(learnerId: string, repairId: string) {
  const { repair } = await getRepair(learnerId, repairId);
  await clearRepairRow(learnerId, repair, "learner");
}

/**
 * After the learner accepts a read: a re-check that shows its node clears its
 * repair, and suspected misconceptions become new repairs (one per node).
 */
export async function settleRepairs(
  learnerId: string,
  input: { outcomeId: string; evidenceId: string; challengeId: string | null; source: ChallengeSource; assessment: EvidenceAssessment },
) {
  const open = await listOpenRepairs(input.outcomeId);

  let cleared: string | null = null;
  const rechecked = input.source === "repair" ? open.find((r) => r.id === input.challengeId) : undefined;
  if (rechecked && recheckClears(rechecked, input.assessment) && (await clearRepairRow(learnerId, rechecked, "recheck", input.evidenceId))) {
    cleared = rechecked.id;
  }

  const fresh = repairsToCreate(input.assessment.misconceptions, open).map((m) => ({
    id: newId("rep"),
    outcomeId: input.outcomeId,
    evidenceId: input.evidenceId,
    nodeId: m.nodeId,
    belief: m.belief.trim(),
    activity: m.repair.trim(),
  }));
  if (fresh.length) {
    await db.insert(repairs).values(fresh);
    for (const r of fresh) {
      await recordEvent(learnerId, "RepairCreated", { repairId: r.id, nodeId: r.nodeId, evidenceId: input.evidenceId }, input.outcomeId);
    }
  }
  return { cleared, created: fresh.map((r) => r.id) };
}

// ---------------------------------------------------------------------------
// Follow-up Challenges
// ---------------------------------------------------------------------------

/** A follow-up the learner can still settle: theirs, on this outcome, and still scheduled. */
export async function getOpenFollowUp(learnerId: string, outcomeId: string, followUpId: string | null): Promise<FollowUp | null> {
  if (!followUpId) return null;
  const row = await db.query.followUps.findFirst({ where: and(eq(followUps.id, followUpId), eq(followUps.learnerId, learnerId), eq(followUps.outcomeId, outcomeId)) });
  return row?.status === "scheduled" ? row : null;
}

export type SettledFollowUp = { id: string; nodeId: string; round: number; result: FollowUpResult; nextRound: number | null };

/**
 * After the learner accepts a read: concepts it newly demonstrates get their
 * Facts' first due dates (per-Fact due dates replace Follow-up rounds). A
 * legacy follow-up's own read still settles its round, but schedules no more
 * rounds: its Facts' due dates carry on from the cutover.
 */
export async function settleFollowUps(
  learnerId: string,
  input: {
    outcomeId: string;
    evidenceId: string;
    before: MapProgress;
    accepted: { nodeId: string; to: ProgressState }[];
    followUp: { row: FollowUp; result: FollowUpResult } | null;
  },
) {
  const now = new Date();
  const fresh = newlyDemonstrated(input.before, input.accepted);
  const scheduled: string[] = [];
  if (fresh.length) {
    const { region } = await getOutcome(learnerId, input.outcomeId);
    const conceptIds = fresh.flatMap((key) => (region.conceptIds[key] ? [region.conceptIds[key]!] : []));
    await storeFirstDueDates(db, learnerId, conceptIds, now, input.evidenceId);
  }

  let settled: SettledFollowUp | null = null;
  if (input.followUp) {
    const { row: f, result } = input.followUp;
    const open = and(eq(followUps.id, f.id), eq(followUps.learnerId, learnerId), eq(followUps.status, "scheduled"));
    const patch =
      result === "held-up"
        ? { status: "done" as const, evidenceId: input.evidenceId, completedAt: now }
        : result === "reopened"
          ? { status: "reopened" as const, evidenceId: input.evidenceId, completedAt: now }
          : { dueAt: laterDueAt(f.round, now), challenge: null };
    const [row] = await db.update(followUps).set(patch).where(open).returning();
    if (row) {
      settled = { id: row.id, nodeId: row.nodeId, round: row.round, result, nextRound: null };
      const type = result === "held-up" ? "FollowUpHeldUp" : result === "reopened" ? "FollowUpReopened" : "FollowUpRescheduled";
      await recordEvent(learnerId, type, { followUpId: row.id, nodeId: row.nodeId, round: row.round, evidenceId: input.evidenceId, dueAt: row.dueAt.toISOString() }, row.outcomeId);
    }
  }
  return { scheduled, settled };
}

export async function getFollowUp(learnerId: string, followUpId: string): Promise<{ followUp: FollowUp; outcome: RegionalOutcome }> {
  const [row] = await db
    .select()
    .from(followUps)
    .innerJoin(outcomes, eq(outcomes.id, followUps.outcomeId))
    .where(and(eq(followUps.id, followUpId), eq(outcomes.learnerId, learnerId)));
  if (!row) throw new LearningError("We couldn't find that follow-up.", 404);
  return { followUp: row.follow_ups, outcome: await regionalOutcome(learnerId, row.outcomes) };
}

/** Generate-once: the first finished transfer challenge sticks. */
export async function saveFollowUpChallenge(learnerId: string, followUpId: string, challenge: Challenge) {
  await db
    .update(followUps)
    .set({ challenge })
    .where(and(eq(followUps.id, followUpId), eq(followUps.learnerId, learnerId), sql`${followUps.challenge} is null`));
}

/** What the learner showed about a node before, and earlier rounds' challenges, so a new one goes somewhere fresh. */
export async function followUpBackground(followUp: FollowUp, outcome: RegionalOutcome) {
  const evidenceIds = outcome.progress[followUp.nodeId]?.evidenceIds ?? [];
  const [shown, earlier] = await Promise.all([
    evidenceIds.length ? db.query.evidence.findMany({ where: and(eq(evidence.outcomeId, outcome.id), inArray(evidence.id, evidenceIds)) }) : [],
    db.query.followUps.findMany({ where: and(eq(followUps.outcomeId, outcome.id), eq(followUps.nodeId, followUp.nodeId)), orderBy: asc(followUps.round) }),
  ]);
  return {
    quotes: shown.flatMap((e) => (e.assessment?.demonstrated ?? []).filter((d) => d.nodeId === followUp.nodeId).map((d) => d.quote)).slice(0, 3),
    earlierPrompts: earlier.flatMap((f) => (f.id !== followUp.id && f.challenge ? [f.challenge.prompt] : [])),
  };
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

type LearnerSpend = { spentUsd: number; searchQueries: number; oldest: Date | null };

/** Usage grouped per model per UTC day, so it is costed exactly at each day's price. */
function usageTotals(where: SQL | undefined) {
  const day = sql<string>`to_char(${aiUsage.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`;
  return db
    .select({
      model: aiUsage.model,
      day,
      inputTokens: sql<number>`coalesce(sum(${aiUsage.inputTokens}), 0)::int`,
      cachedInputTokens: sql<number>`coalesce(sum(${aiUsage.cachedInputTokens}), 0)::int`,
      outputTokens: sql<number>`coalesce(sum(${aiUsage.outputTokens}), 0)::int`,
      searchQueries: sql<number>`coalesce(sum(${aiUsage.searchQueries}), 0)::int`,
      oldest: sql<Date | null>`min(${aiUsage.createdAt})`,
    })
    .from(aiUsage)
    .where(where)
    .groupBy(aiUsage.model, day);
}

/** A learner's estimated spend from the pool (and search queries) in the rolling window. */
async function learnerSpend(learnerId: string, now: Date): Promise<LearnerSpend> {
  const since = new Date(now.getTime() - AI_WINDOW_MS);
  const rows = await usageTotals(
    and(eq(aiUsage.learnerId, learnerId), gt(aiUsage.createdAt, since), inArray(aiUsage.kind, [...METERED_KINDS])),
  );
  let oldest: Date | null = null;
  for (const r of rows) {
    const d = r.oldest ? new Date(r.oldest) : null;
    if (d && (!oldest || d < oldest)) oldest = d;
  }
  return { spentUsd: spendFromTotals(rows), searchQueries: rows.reduce((n, r) => n + r.searchQueries, 0), oldest };
}

/** The Desk's room-left line, in words. Null for the owner, who isn't capped. */
export async function roomLeftFor(learner: { id: string; isOwner: boolean }): Promise<string | null> {
  if (learner.isOwner) return null;
  const now = new Date();
  const { spentUsd } = await learnerSpend(learner.id, now);
  return roomLeftWords({ isOwner: false, spentUsd, at: now });
}

async function refuse(learnerId: string, spend: LearnerSpend, now: Date, payload: Record<string, unknown>): Promise<never> {
  await recordEvent(learnerId, "AiBudgetReached", { ...payload, spentUsd: spend.spentUsd, searchQueries: spend.searchQueries });
  throw new LearningError(budgetMessage({ oldest: spend.oldest ?? now, now }), 429);
}

/**
 * Admit one coach turn or find against the learner's dollar pool (and, for a
 * find, the search-query cap), record its `ai_usage` row, and return a meter.
 * The owner is recorded and costed but never refused. Refusal is a warm 429.
 *
 * The meter: hand it each model call the request makes and its tokens and
 * search queries are added to this request's usage row.
 */
export async function spendAiBudget(
  learner: { id: string; isOwner: boolean },
  kind: AiUsageKind,
  opts: { sessionId?: string | null } = {},
): Promise<AiMeter> {
  const now = new Date();
  if (!learner.isOwner) {
    const spend = await learnerSpend(learner.id, now);
    const admission = admitCall({ isOwner: false, kind, spentUsd: spend.spentUsd, searchQueriesUsed: spend.searchQueries, at: now });
    if (!admission.ok) await refuse(learner.id, spend, now, { kind, reason: admission.reason });
  }
  const id = newId("use");
  await db.insert(aiUsage).values({ id, learnerId: learner.id, kind, sessionId: opts.sessionId ?? null });
  return async (call) => {
    await quietly(
      db
        .update(aiUsage)
        .set({
          model: call.model,
          inputTokens: sql`${aiUsage.inputTokens} + ${call.inputTokens}`,
          cachedInputTokens: sql`${aiUsage.cachedInputTokens} + ${call.cachedInputTokens}`,
          outputTokens: sql`${aiUsage.outputTokens} + ${call.outputTokens}`,
          searchQueries: sql`${aiUsage.searchQueries} + ${call.searchQueries}`,
        })
        .where(eq(aiUsage.id, id)),
    );
    await quietly(checkSystemSpend());
  };
}

/**
 * Admit an Untangle or Practice Session at its start, on estimated spend. A
 * later-day resume passes `stepsLeft`, so only its remaining steps are
 * admitted. There's no guest mode for teaching or practice. Throws a warm
 * LearningError (429 over the pool, 403 for a guest). Each step is then
 * recorded with `recordAiCall(learnerId, kind, call, { sessionId })`.
 */
export async function admitAiSession(
  learner: { id: string; isOwner: boolean; isGuest: boolean },
  kind: SessionKind,
  opts: { stepsLeft?: number } = {},
): Promise<void> {
  if (learner.isOwner) return;
  if (learner.isGuest) throw new LearningError(GUEST_SESSION_MESSAGE, 403);
  const now = new Date();
  const spend = await learnerSpend(learner.id, now);
  const admission = admitSession({ isOwner: false, isGuest: false, kind, spentUsd: spend.spentUsd, at: now, stepsLeft: opts.stepsLeft });
  if (!admission.ok) await refuse(learner.id, spend, now, { kind, reason: admission.reason, stepsLeft: opts.stepsLeft ?? null });
}

/** Checked between steps, never mid-step: whether an admitted session may take another step. */
export async function sessionMayContinue(
  learner: { id: string; isOwner: boolean },
  kind: SessionKind,
  sessionId: string,
): Promise<boolean> {
  if (learner.isOwner) return true;
  const rows = await usageTotals(and(eq(aiUsage.learnerId, learner.id), eq(aiUsage.sessionId, sessionId)));
  return mayTakeNextStep({ isOwner: false, kind, spentInSessionUsd: spendFromTotals(rows), at: new Date() });
}

/**
 * Raise the owner's spend alert, once per UTC day, when system-wide spend
 * today (owner usage included) passes `BROADLY_SPEND_ALERT_USD`. The alert is
 * a row on `owner_alerts`, shown on the owner's Desk, plus a server log line.
 * Returns whether this call raised it.
 */
export async function checkSystemSpend(now = new Date()): Promise<boolean> {
  const day = now.toISOString().slice(0, 10);
  const line = systemAlertLineUsd(process.env.BROADLY_SPEND_ALERT_USD);
  const spentUsd = spendFromTotals(await usageTotals(gte(aiUsage.createdAt, new Date(`${day}T00:00:00Z`))));
  if (spentUsd < line) return false;
  const message = `System-wide AI spend passed $${line.toFixed(2)} on ${day} (about $${spentUsd.toFixed(2)} so far).`;
  const raised = await db
    .insert(ownerAlerts)
    .values({ id: newId("alr"), kind: "spend", key: day, message, payload: { day, lineUsd: line, spentUsd } })
    .onConflictDoNothing()
    .returning({ id: ownerAlerts.id });
  if (raised.length > 0) console.error(`[owner-alert] ${message}`);
  return raised.length > 0;
}

/** Owner alerts from the last two days, newest first, for the owner's Desk. */
export async function recentOwnerAlerts(now = new Date()): Promise<{ id: string; message: string }[]> {
  return db
    .select({ id: ownerAlerts.id, message: ownerAlerts.message })
    .from(ownerAlerts)
    .where(gt(ownerAlerts.createdAt, new Date(now.getTime() - 2 * AI_WINDOW_MS)))
    .orderBy(desc(ownerAlerts.createdAt))
    .limit(3);
}

/** Adds one model call's usage to a request's `ai_usage` row. Never throws. */
export type AiMeter = (call: AiCallRecord) => Promise<void>;

/**
 * Record an AI call that isn't metered against the daily allowance (watching
 * a video, planning, assessing, writing a challenge), so its cost is still
 * known. Never throws: recording must not break the learner's request.
 */
export async function recordAiCall(
  learnerId: string,
  kind: AiCallKind,
  call: AiCallRecord,
  opts: { sessionId?: string | null } = {},
): Promise<void> {
  await quietly(
    db.insert(aiUsage).values({ id: newId("use"), learnerId, kind, sessionId: opts.sessionId ?? null, ...call }),
  );
  await quietly(checkSystemSpend());
}

async function quietly(write: PromiseLike<unknown>): Promise<void> {
  try {
    await write;
  } catch (err) {
    console.error("recording AI usage failed", err);
  }
}

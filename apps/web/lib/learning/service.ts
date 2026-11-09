import "server-only";
import { and, asc, desc, eq, gt, gte, inArray, isNotNull, ne, sql, type SQL } from "drizzle-orm";
import {
  aiUsage,
  ownerAlerts,
  attachments,
  db,
  evidence,
  followUps,
  gapFinds,
  learningEvents,
  outcomeStatements,
  outcomes,
  repairs,
  resourceCandidates,
  resources,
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
  searchRoom,
  budgetMessage,
  heldUsage,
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
import { canFind, failedKnownVideos, gapTargetHash, knownVideoText, savedCandidates, type FindStore, type KnownCheck, type KnownVideo } from "./finder";
import { lookupKnownVideos, recordKnownVideoCheck } from "./known-video-store";
import { withoutKnownGaps } from "./ledger";
import { focusPlan } from "./focus";
import { laterDueAt, newlyDemonstrated, type FollowUpResult } from "./follow-ups";
import { addCoverage } from "./map";
import { capabilityOf, confirmClass, outcomeStatement, type ConfirmFlags, type OutcomePurpose, type PlanningParts, type StatementParts, type StatementVersion } from "./outcome-statement";
import { loadGoalProgress, loadLearnerMapView, storeAcceptance, writeToLearnerMap, type MapDb } from "./learner-map-store";
import { acceptInRegion, heldConcepts, regionOf, type HeldConcept, type LearnerMapView, type OutcomeRegion } from "./learner-map-read";
import { decideImport, isOwnerEmail, type DenialReason } from "./allowance";
import { ensureFacts, type ExtractFacts } from "./facts-store";
import { extractFacts } from "@/lib/ai/facts";
import { pickReusable, settleUnderstanding } from "./reuse";
import { recheckClears, repairFinderTarget, repairsToCreate } from "./repairs";
import { repairUnderstanding } from "./timestamps";
import { canonicalYouTubeUrl, fetchYouTubeMeta, parseYouTubeId } from "./youtube";
import { loadPracticeCandidates, storeConversationEvidence } from "./practice-store";
import { conversationEvidence } from "./demonstrated";
import { practiceEligible } from "./learner-map-practice";
import { loadDueDates, storeFirstDueDates } from "./due-store";
import { engagedOffer, type EngagedOfferItem } from "./watching";
import { ENGAGED_OFFER_ACCEPTED, ENGAGED_OFFER_DECLINED, leaveWatchedMarks, loadEngagedOfferDeclines, loadMetFactIds, loadWatchedMarks } from "./watching-store";

/**
 * Learner data access, always scoped by learnerId. Untangle, practice and the
 * whole map have their own siblings: untangle-service.ts, practice-service.ts,
 * map-service.ts.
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

/**
 * An understanding any learner already holds for this video, ready to copy:
 * the earliest ready copy. Every copy is identical, and its slugs are
 * permanent once ready (#296, see reuse.ts): reuse copies, never re-watches.
 */
export async function findReusableUnderstanding(videoId: string) {
  const rows = await db.query.resources.findMany({
    where: and(eq(resources.provider, "youtube"), eq(resources.externalId, videoId), eq(resources.status, "ready"), isNotNull(resources.understanding)),
    orderBy: asc(resources.createdAt),
    limit: 1,
  });
  return pickReusable(rows);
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

  const [account] = await db.select({ email: user.email }).from(user).where(eq(user.id, learnerId));
  const [counted] = await db.select({ held: sql<number>`count(*)::int` }).from(resources).where(eq(resources.learnerId, learnerId));
  const reusable = await findReusableUnderstanding(videoId);
  const decision = decideImport({
    isOwner: isOwnerEmail(account?.email, process.env.BROADLY_OWNER_EMAILS),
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

/**
 * Moves a resource row along (understanding, failed, or ready with a copy).
 * A ready row is never touched: its understanding's slugs are permanent
 * (#296, see reuse.ts), so a late or failed run can't overwrite or un-ready it.
 */
export async function markUnderstanding(resourceId: string, status: Resource["status"], patch: Partial<Resource> = {}) {
  await db
    .update(resources)
    .set({ status, ...patch })
    .where(and(eq(resources.id, resourceId), ne(resources.status, "ready")));
}

/**
 * Stores a finished run. If the video already has a ready copy (another
 * learner's run won a race), that copy is stored instead, and a row that is
 * already ready is left alone: a ready understanding is never replaced (#296).
 *
 * `onFirstUnderstood` runs once the video's first ready understanding is
 * stored (never for a copy): a request passes `scheduleCommonGroundRebuild`;
 * code outside a request passes nothing, so nothing is scheduled.
 */
export async function saveUnderstanding(
  learnerId: string,
  resourceId: string,
  raw: ResourceUnderstanding,
  model: string,
  opts: { onFirstUnderstood?: () => void } = {},
) {
  const resource = await getResource(learnerId, resourceId);
  const held = await findReusableUnderstanding(resource.externalId);
  const settled = settleUnderstanding(resource, held ? [held] : [], { understanding: repairUnderstanding(raw, resource.durationSeconds), model });
  if (!settled) return;
  const { understanding } = settled;
  const last = understanding.segments[understanding.segments.length - 1];
  const durationSeconds = resource.durationSeconds ?? held?.durationSeconds ?? (last ? Math.round(last.end) : null);
  const [stored] = await db
    .update(resources)
    .set({ status: "ready", understanding, model: settled.model, error: null, durationSeconds })
    .where(and(eq(resources.id, resourceId), eq(resources.learnerId, learnerId), ne(resources.status, "ready")))
    .returning({ id: resources.id });
  if (!stored) return;
  await writeUnderstandingToMap(db, learnerId, resource, understanding);
  await recordEvent(learnerId, "ResourceUnderstood", { resourceId, segments: understanding.segments.length, model: settled.model });
  if (settled.first) opts.onFirstUnderstood?.();
}

/**
 * The learner's understanding of a resource with its Facts, extracting them
 * once per video if it was understood before Facts existed. Call it where
 * Facts are first needed (watched marks, practice, an Untangle step). Null
 * when the resource isn't understood yet.
 */
export async function understandingWithFacts(learner: { id: string }, resourceId: string) {
  const extract: ExtractFacts = async (resource, understanding) => {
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

/**
 * Open a Learning Outcome: from a resource, or goal-first with no resource
 * (`resourceId` null). With a statement, its parts are saved as version 1;
 * without one it opens as a legacy outcome, read by its label.
 */
export async function openOutcome(
  learnerId: string,
  input: {
    resourceId: string | null;
    label: string;
    origin: OutcomeCandidate | null;
    calibration: Calibration;
    statement?: StatementParts | null;
    purpose?: OutcomePurpose | null;
    /** The Outcome Reflection's confirm flags, when the parts were confirmed there (#257). */
    confirm?: ConfirmFlags | null;
  },
) {
  if (input.resourceId) await getResource(learnerId, input.resourceId);
  const outcomeId = newId("out");
  const attachmentId = input.resourceId ? newId("att") : null;
  const statementId = input.statement ? newId("stv") : null;
  await db.transaction(async (tx) => {
    await tx.insert(outcomes).values({
      id: outcomeId,
      learnerId,
      label: input.label.trim(),
      origin: input.origin,
      calibration: input.calibration,
      purpose: input.purpose ?? null,
    });
    if (input.statement && statementId) {
      await tx.insert(outcomeStatements).values({ id: statementId, outcomeId, version: 1, ...trimmedParts(input.statement) });
      await tx.update(outcomes).set({ statementId }).where(eq(outcomes.id, outcomeId));
    }
    if (attachmentId && input.resourceId) await tx.insert(attachments).values({ id: attachmentId, outcomeId, resourceId: input.resourceId });
  });
  await recordEvent(
    learnerId,
    "PrimaryOutcomeSelected",
    {
      label: input.label,
      fromCandidate: input.origin?.id ?? null,
      calibration: input.calibration,
      goalFirst: !input.resourceId,
      entry: input.statement?.entry ?? null,
    },
    outcomeId,
  );
  // Flags only, never the learner's words (#142 §3), with the owner's weak / engaged class.
  if (input.statement && input.confirm) await recordEvent(learnerId, "OutcomeStatementConfirmed", { ...input.confirm, class: confirmClass(input.confirm) }, outcomeId);
  return { outcomeId, attachmentId };
}

function trimmedParts(p: StatementParts): StatementParts {
  return { ...p, capability: p.capability.trim(), shownBy: p.shownBy.trim() };
}

const toVersion = (r: typeof outcomeStatements.$inferSelect): StatementVersion => ({
  id: r.id,
  version: r.version,
  capability: r.capability,
  shownBy: r.shownBy,
  kind: r.kind,
  kindSource: r.kindSource,
  entry: r.entry,
});

async function loadStatements(ids: (string | null)[]): Promise<Map<string, StatementVersion>> {
  const wanted = [...new Set(ids.filter((id): id is string => Boolean(id)))];
  if (!wanted.length) return new Map();
  const rows = await db.select().from(outcomeStatements).where(inArray(outcomeStatements.id, wanted));
  return new Map(rows.map((r) => [r.id, toVersion(r)]));
}

/**
 * An outcome as the learner sees it: its map, edges and progress are its
 * region of the one Learning Map, read fresh every time. The old per-outcome
 * columns stay in the row only until they retire, and nothing reads them.
 */
export type RegionalOutcome = Omit<Outcome, "mapNodes" | "mapEdges" | "progress"> & {
  /** The current Outcome Statement version; null on a legacy outcome. Read it through `outcomeStatement`. */
  statement: StatementVersion | null;
  mapNodes: OutcomeRegion["nodes"];
  mapEdges: OutcomeRegion["edges"];
  progress: OutcomeRegion["progress"];
  region: OutcomeRegion;
};

async function regionalOutcomes(learnerId: string, rows: Outcome[], view?: LearnerMapView): Promise<RegionalOutcome[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [map, plans, goals, statements] = await Promise.all([
    view ?? loadLearnerMapView(db, learnerId),
    db
      .select({ outcomeId: attachments.outcomeId, plan: attachments.plan })
      .from(attachments)
      .where(and(inArray(attachments.outcomeId, ids), isNotNull(attachments.plan)))
      .orderBy(asc(attachments.createdAt), asc(attachments.id)),
    loadGoalProgress(db, learnerId, ids),
    loadStatements(rows.map((r) => r.statementId)),
  ]);
  return rows.map(({ mapNodes: _n, mapEdges: _e, progress: _p, ...o }) => {
    const statement = (o.statementId && statements.get(o.statementId)) || null;
    const region = regionOf(map, {
      id: o.id,
      label: capabilityOf({ ...o, statement }),
      kind: statement?.kind ?? null,
      plans: plans.flatMap((p) => (p.outcomeId === o.id && p.plan ? [p.plan] : [])),
      goalProgress: goals.get(o.id) ?? null,
    });
    return { ...o, statement, mapNodes: region.nodes, mapEdges: region.edges, progress: region.progress, region };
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

export type AttachmentWithResource = Attachment & {
  resource: Resource;
  /** The planning parts of the statement version the plan was made for; null on plans made before parts. */
  planStatement: PlanningParts | null;
};

/** The full Outcome Workspace: outcome (with its region of the map), its attachments with resources, evidence and open repairs. */
export async function getOutcomeWorkspace(learnerId: string, outcomeId: string) {
  const outcome = await getOutcome(learnerId, outcomeId);
  const atts = await db
    .select()
    .from(attachments)
    .innerJoin(resources, eq(resources.id, attachments.resourceId))
    .where(eq(attachments.outcomeId, outcomeId))
    .orderBy(attachments.createdAt);
  const [ev, openRepairs, planStatements] = await Promise.all([
    db.query.evidence.findMany({ where: eq(evidence.outcomeId, outcomeId), orderBy: desc(evidence.createdAt) }),
    listOpenRepairs(outcomeId),
    loadStatements(atts.map((r) => r.attachments.planStatementId)),
  ]);
  return {
    outcome,
    attachments: atts.map((r) => ({
      ...r.attachments,
      resource: r.resources,
      planStatement: planningParts(r.attachments.planStatementId ? planStatements.get(r.attachments.planStatementId) : undefined),
    })) as AttachmentWithResource[],
    evidence: ev,
    repairs: openRepairs,
  };
}

function planningParts(v: StatementVersion | undefined): PlanningParts | null {
  return v ? { capability: v.capability, shownBy: v.shownBy, kind: v.kind } : null;
}

/** The planning parts of the version an attachment's plan was made for. */
export async function planStatementOf(attachment: Pick<Attachment, "planStatementId">): Promise<PlanningParts | null> {
  if (!attachment.planStatementId) return null;
  return planningParts((await loadStatements([attachment.planStatementId])).get(attachment.planStatementId));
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
    await tx.update(attachments).set({ plan, planForLabel: outcome.label, planStatementId: outcome.statement?.id ?? null }).where(eq(attachments.id, attachmentId));
    await tx.update(outcomes).set({ updatedAt: new Date() }).where(eq(outcomes.id, outcome.id));
    if (resource.understanding) await writeUnderstandingToMap(tx, learnerId, resource, resource.understanding);
    // The region is what the learner sees, so linking the plan's concepts fails the save if it fails.
    await writeToLearnerMap(tx, learnerId, { kind: "planner-link", outcomeId: outcome.id, attachmentId, plan });
  });
  await recordEvent(learnerId, "ResourceFitComputed", { attachmentId, verdict: plan.fit.verdict, nodes: plan.map.nodes.length }, outcome.id);
}

/**
 * A workspace edit. A new headline on an articulated outcome is a rewording:
 * saved quietly, nothing goes stale. On a legacy outcome it stays an Outcome
 * Refinement, as before. New planning parts save a new statement version (an
 * Outcome Refinement); a purpose change stands alone and stales nothing.
 */
export async function refineOutcome(
  learnerId: string,
  outcomeId: string,
  edit: { label?: string; purpose?: OutcomePurpose | null; statement?: Omit<StatementParts, "entry"> },
) {
  const prev = await getOutcome(learnerId, outcomeId);
  const label = edit.label?.trim();
  const now = new Date();
  let refined: StatementVersion | null = null;
  await db.transaction(async (tx) => {
    if (edit.statement) {
      const [{ latest }] = (await tx
        .select({ latest: sql<number>`coalesce(max(${outcomeStatements.version}), 0)::int` })
        .from(outcomeStatements)
        .where(eq(outcomeStatements.outcomeId, outcomeId))) as [{ latest: number }];
      const id = newId("stv");
      const parts = trimmedParts({ ...edit.statement, entry: "refinement" });
      await tx.insert(outcomeStatements).values({ id, outcomeId, version: latest + 1, ...parts });
      refined = { id, version: latest + 1, ...parts };
    }
    const patch: Partial<typeof outcomes.$inferInsert> = {};
    if (label) patch.label = label;
    if (edit.purpose !== undefined) patch.purpose = edit.purpose;
    if (refined) patch.statementId = (refined as StatementVersion).id;
    if (Object.keys(patch).length) await tx.update(outcomes).set({ ...patch, updatedAt: now }).where(eq(outcomes.id, outcomeId));
  });
  const from = outcomeStatement(prev);
  if (refined) {
    const to = refined as StatementVersion;
    await recordEvent(learnerId, "OutcomeRefined", { fromVersion: prev.statement?.version ?? null, toVersion: to.version, kindChanged: from.kind !== to.kind }, outcomeId);
  }
  if (label && label !== prev.label) {
    if (prev.statement) await recordEvent(learnerId, "OutcomeReworded", { from: prev.label, to: label }, outcomeId);
    else if (!refined) await recordEvent(learnerId, "OutcomeRefined", { from: prev.label, to: label }, outcomeId);
  }
  if (edit.purpose !== undefined) await recordEvent(learnerId, "OutcomePurposeChanged", { blank: edit.purpose === null }, outcomeId);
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
  const hash = gapTargetHash(gap);
  const avoid = await finderAvoid(outcome.id, and(eq(resourceCandidates.attachmentId, attachmentId), eq(resourceCandidates.gapId, gapId))!);
  const failed = await failedKnownFor(outcome.id, and(eq(gapFinds.attachmentId, attachmentId), eq(gapFinds.gapId, gapId))!, hash);
  const node = gap.nodeId ? outcome.mapNodes.find((n) => n.id === gap.nodeId) : undefined;
  return {
    outcome,
    gap: gap as LearningGap & { resourceCriteria: string },
    hash,
    avoid,
    known: knownVideoSource(knownVideoText.gap(gap, node?.label ?? null), outcome.calibration.familiarity, [...avoid, ...failed]),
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
  const hash = gapTargetHash(gap);
  const avoid = await finderAvoid(outcome.id, eq(resourceCandidates.repairId, repairId));
  const failed = await failedKnownFor(outcome.id, eq(gapFinds.repairId, repairId), hash);
  return {
    outcome,
    repair,
    gap,
    hash,
    avoid,
    known: knownVideoSource(knownVideoText.repair(node ?? null, repair.belief), outcome.calibration.familiarity, [...avoid, ...failed]),
  };
}

/** Known Videos that failed the check in an earlier run for this target, while its hash is unchanged. */
async function failedKnownFor(outcomeId: string, target: SQL, hash: string): Promise<string[]> {
  const runs = await db
    .select({ gapTargetHash: gapFinds.gapTargetHash, knownChecked: gapFinds.knownChecked })
    .from(gapFinds)
    .where(and(eq(gapFinds.outcomeId, outcomeId), target, eq(gapFinds.gapTargetHash, hash)));
  return failedKnownVideos(runs, hash);
}

/**
 * Where a Finder run gets its Known Videos: the gap's text to embed, the
 * Common Ground lookup (current embedding model only, never the learner's
 * excluded or already-failed videos), and the evidence each check adds.
 */
export type KnownVideoSource = {
  text: { label: string; definition: string };
  lookup: (embedding: number[], embeddingModel: string) => Promise<KnownVideo[]>;
  evidence: (check: KnownCheck) => Promise<void>;
};

function knownVideoSource(text: KnownVideoSource["text"], familiarity: Calibration["familiarity"], avoid: string[]): KnownVideoSource {
  return {
    text,
    lookup: (embedding, embeddingModel) => lookupKnownVideos(db, { embedding, embeddingModel, avoid, familiarity }),
    evidence: (check) => recordKnownVideoCheck(db, check),
  };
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
/** A candidate as the pocket loads it: with the other outcome, if any, that already has the video attached. */
export type PocketCandidate = StoredCandidate & { alreadyIn: string | null };
export type GapFindView = {
  attachmentId: string;
  gapId: string;
  gapTargetHash: string;
  searchedFor: string[];
  /** True when the web search was skipped: two Known Videos passed and one closes. */
  searchSkipped: boolean;
  createdAt: string;
  candidates: PocketCandidate[];
};
export type RepairFindView = Omit<GapFindView, "attachmentId" | "gapId"> & { repairId: string };

function viewOfFind(find: GapFind, rows: { candidate: ResourceCandidate; status: CandidateStatus }[]) {
  return {
    gapTargetHash: find.gapTargetHash,
    searchedFor: find.searchedFor,
    searchSkipped: find.searchSkipped,
    createdAt: find.createdAt.toISOString(),
    candidates: savedCandidates(rows),
  };
}

/**
 * The first of the learner's other outcomes that already has each video attached, by YouTube id.
 * Lets a pocket say *Already in "<outcome>"* on a video the learner holds elsewhere.
 */
async function alreadyInOtherOutcomes(learnerId: string, outcomeId: string, externalIds: string[]): Promise<Map<string, string>> {
  if (!externalIds.length) return new Map();
  const rows = await db
    .select({ externalId: resources.externalId, label: outcomes.label })
    .from(attachments)
    .innerJoin(resources, eq(resources.id, attachments.resourceId))
    .innerJoin(outcomes, eq(outcomes.id, attachments.outcomeId))
    .where(and(eq(outcomes.learnerId, learnerId), ne(outcomes.id, outcomeId), inArray(resources.externalId, [...new Set(externalIds)])))
    .orderBy(asc(attachments.createdAt));
  const labels = new Map<string, string>();
  for (const r of rows) if (!labels.has(r.externalId)) labels.set(r.externalId, r.label);
  return labels;
}

/** The newest finished run per target (runs come newest first), each with its candidates. */
async function latestFinds<T extends GapFind>(learnerId: string, outcomeId: string, all: T[], sameTarget: (a: T, b: T) => boolean) {
  // A run still checking — here or on another server — isn't a result yet.
  const runs = all.filter((f) => !f.inProgress);
  const latest = runs.filter((f, i) => runs.findIndex((x) => sameTarget(x, f)) === i);
  if (!latest.length) return [];
  const candidates = await db.query.resourceCandidates.findMany({
    where: inArray(resourceCandidates.findId, latest.map((f) => f.id)),
    orderBy: resourceCandidates.createdAt,
  });
  const alreadyIn = await alreadyInOtherOutcomes(learnerId, outcomeId, candidates.map((r) => r.externalId));
  return latest.map((f) => {
    const view = viewOfFind(f, candidates.filter((r) => r.findId === f.id));
    return { find: f, view: { ...view, candidates: view.candidates.map((c) => ({ ...c, alreadyIn: alreadyIn.get(c.resource.externalId) ?? null })) } };
  });
}

/** The most recent finder run for each gap of an outcome, with its candidates. */
export async function listGapFinds(learnerId: string, outcomeId: string): Promise<GapFindView[]> {
  await getOutcome(learnerId, outcomeId);
  const rows = await db.query.gapFinds.findMany({ where: eq(gapFinds.outcomeId, outcomeId), orderBy: desc(gapFinds.createdAt) });
  // Runs from before gaps were scoped by attachment can't be matched to a gap; repair runs have no attachment either.
  const finds = rows.filter((f): f is GapFind & { attachmentId: string } => f.attachmentId !== null);
  const latest = await latestFinds(learnerId, outcomeId, finds, (a, b) => a.attachmentId === b.attachmentId && a.gapId === b.gapId);
  return latest.map(({ find, view }) => ({ attachmentId: find.attachmentId, gapId: find.gapId, ...view }));
}

/** The most recent finder run for each repair of an outcome, with its candidates. */
export async function listRepairFinds(learnerId: string, outcomeId: string): Promise<RepairFindView[]> {
  await getOutcome(learnerId, outcomeId);
  const rows = await db.query.gapFinds.findMany({ where: and(eq(gapFinds.outcomeId, outcomeId), isNotNull(gapFinds.repairId)), orderBy: desc(gapFinds.createdAt) });
  const finds = rows.filter((f): f is GapFind & { repairId: string } => f.repairId !== null);
  const latest = await latestFinds(learnerId, outcomeId, finds, (a, b) => a.repairId === b.repairId);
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
    finish: async (findId, candidates, known) => {
      const [find] = await db.update(gapFinds).set({ inProgress: null, knownChecked: known }).where(eq(gapFinds.id, findId)).returning();
      await recordEvent(
        learnerId,
        "ResourceCandidatesFound",
        {
          attachmentId,
          gapId,
          repairId,
          searches: find?.searchedFor.length ?? 0,
          checked: find?.checked ?? 0,
          knownChecked: known.length,
          knownPassed: known.filter((k) => k.passed).length,
          searchSkipped: find?.searchSkipped ?? false,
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

/** The Route stop a go-deeper candidate was checked for: one per stop, so a second tap never checks again. */
export function goDeeperTarget(untangleId: string, stopKey: string) {
  return `route:${untangleId}:${stopKey}`;
}

/** The candidate a go-deeper video already made for this target, if any. */
export async function getGoDeeperCandidate(outcomeId: string, gapId: string) {
  return (await db.query.resourceCandidates.findFirst({ where: and(eq(resourceCandidates.outcomeId, outcomeId), eq(resourceCandidates.gapId, gapId), eq(resourceCandidates.origin, "route")) })) ?? null;
}

/**
 * Store a go-deeper video's check as a Resource Candidate of origin `route`,
 * with a finished run of its own, since every candidate belongs to a run. Its
 * run has no attachment or repair, so no pocket ever lists it.
 */
export async function storeGoDeeperCandidate(outcomeId: string, gapId: string, candidate: ResourceCandidate, model: string) {
  await db.transaction(async (tx) => {
    const findId = newId("find");
    await tx.insert(gapFinds).values({ id: findId, outcomeId, attachmentId: null, gapId, repairId: null, gapTargetHash: gapId, searchedFor: [], checked: 1, model });
    await tx.insert(resourceCandidates).values({ id: candidate.id, findId, outcomeId, attachmentId: null, gapId, repairId: null, gapTargetHash: gapId, externalId: candidate.resource.externalId, origin: "route", candidate });
  });
}

/** What a candidate was found for — a gap in one plan, a repair, or a Route stop — as an attachment's focus. */
async function focusOf(learnerId: string, row: ResourceCandidateRow): Promise<AttachmentFocus> {
  const base = { gapId: row.gapId, candidateId: row.id, window: row.candidate.window };
  if (row.candidate.routeFocus) return { ...base, sourceAttachmentId: null, gap: row.candidate.routeFocus };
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

/** What the learner holds across their whole map, latest first. Replaces the Concept Ledger. */
export async function listHeldConcepts(learnerId: string): Promise<HeldConcept[]> {
  return heldConcepts(await loadLearnerMapView(db, learnerId));
}

/** Every Fact the learner has met on the region's concepts (a Fact with a due date counts as met). */
export async function regionMetFacts(dbx: MapDb, learnerId: string, region: OutcomeRegion) {
  const candidates = await loadPracticeCandidates(dbx, learnerId);
  const view = await loadLearnerMapView(dbx, learnerId);
  const dated = await loadDueDates(dbx, learnerId);
  const datedIds = new Set(dated.map((d) => d.factId));
  const alsoMet = Object.fromEntries(candidates.facts.filter((f) => datedIds.has(f.id)).map((f) => [f.id, new Date(f.createdAt).toISOString()]));
  return { met: practiceEligible(region, [], candidates.facts, candidates.marks, view.aliasOf, alsoMet), view };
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
  return openMeter(learner.id, kind, opts.sessionId ?? null);
}

/**
 * Like `spendAiBudget`, but quiet: when the learner's pool can't cover the
 * call it returns null instead of a 429, and records no `AiBudgetReached`.
 * For background work the learner never asked for, such as a generated-HTML
 * interactive (#247), which is skipped when it doesn't fit. Never throws. The
 * owner is never refused.
 *
 * Its meter is held (`heldUsage`): the row is written at the kind's estimate,
 * calls are recorded in memory, and `close()` settles the row to exactly what
 * they used in one write. A build cut off before it closes stays charged at
 * the estimate, never half-metered.
 */
export async function tryAiBudget(
  learner: { id: string; isOwner: boolean },
  kind: AiUsageKind,
  opts: { sessionId?: string | null } = {},
): Promise<HeldMeter | null> {
  try {
    const now = new Date();
    if (!learner.isOwner) {
      const spend = await learnerSpend(learner.id, now);
      if (!admitCall({ isOwner: false, kind, spentUsd: spend.spentUsd, searchQueriesUsed: spend.searchQueries, at: now }).ok) return null;
    }
    return await openHeldMeter(learner.id, kind, opts.sessionId ?? null);
  } catch (err) {
    console.error("admitting a background AI call failed", err);
    return null;
  }
}

/** A background request's meter: `record` each model call, then `close` once, whatever happened. */
export type HeldMeter = { record: (call: AiCallRecord) => void; close: () => Promise<void> };

async function openHeldMeter(learnerId: string, kind: AiUsageKind, sessionId: string | null): Promise<HeldMeter> {
  const id = newId("use");
  await db.insert(aiUsage).values({ id, learnerId, kind, sessionId, ...heldUsage(kind, null) });
  const calls: AiCallRecord[] = [];
  let closed = false;
  return {
    record: (call) => void calls.push(call),
    close: async () => {
      if (closed) return;
      closed = true;
      await quietly(db.update(aiUsage).set(heldUsage(kind, calls)).where(eq(aiUsage.id, id)));
      await quietly(checkSystemSpend());
    },
  };
}

/** Record the request's `ai_usage` row and return its meter. */
async function openMeter(learnerId: string, kind: AiUsageKind, sessionId: string | null): Promise<AiMeter> {
  const id = newId("use");
  await db.insert(aiUsage).values({ id, learnerId, kind, sessionId });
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
          ...(call.latencyMs === undefined ? {} : { latencyMs: sql`coalesce(${aiUsage.latencyMs}, 0) + ${call.latencyMs}` }),
        })
        .where(eq(aiUsage.id, id)),
    );
    await quietly(checkSystemSpend());
  };
}

/**
 * Admit an Untangle or Practice Session at its start, on estimated spend. A
 * later-day resume passes `stepsLeft`, so only its remaining steps are
 * admitted. Throws a warm LearningError (429 over the pool). Each step is then
 * recorded with `recordAiCall(learnerId, kind, call, { sessionId })`.
 */
export async function admitAiSession(
  learner: { id: string; isOwner: boolean },
  kind: SessionKind,
  opts: { stepsLeft?: number } = {},
): Promise<void> {
  if (learner.isOwner) return;
  const now = new Date();
  const spend = await learnerSpend(learner.id, now);
  const admission = admitSession({ isOwner: false, kind, spentUsd: spend.spentUsd, at: now, stepsLeft: opts.stepsLeft });
  if (!admission.ok) await refuse(learner.id, spend, now, { kind, reason: admission.reason, stepsLeft: opts.stepsLeft ?? null });
}

/** Whether a Route's or Detour's grounded search may run: past the cap, it goes on without one. Never refuses anything. */
export async function searchRoomFor(learner: { id: string; isOwner: boolean }): Promise<boolean> {
  if (learner.isOwner) return true;
  const spend = await learnerSpend(learner.id, new Date());
  return searchRoom({ isOwner: false, searchQueriesUsed: spend.searchQueries });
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
export async function recentOwnerAlerts(now = new Date()): Promise<{ id: string; kind: string; message: string }[]> {
  return db
    .select({ id: ownerAlerts.id, kind: ownerAlerts.kind, message: ownerAlerts.message })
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
  const { name: _name, ...usage } = call;
  await quietly(
    db.insert(aiUsage).values({ id: newId("use"), learnerId, kind, sessionId: opts.sessionId ?? null, ...usage }),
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

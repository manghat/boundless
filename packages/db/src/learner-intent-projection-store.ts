import { and, eq } from "drizzle-orm";
import type { AuthContext } from "@broadly/domain";
import type { BroadlyDatabase } from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export interface LearnerIntentOutcomeSnapshot {
  readonly outcomeId: string;
  readonly label: string;
  readonly bloomLevel: string;
  readonly rationale: string;
  readonly refinedLabel: string | null;
}

export interface LearnerIntentCalibration {
  readonly familiarity: string;
  readonly intendedUse: string;
  readonly preferredPath: string;
  readonly priorApplication: string;
}

export interface LearnerIntentProjectionRow {
  readonly workspaceId: string;
  readonly resourceId: string;
  readonly learnerId: string;
  readonly outcome: LearnerIntentOutcomeSnapshot | null;
  readonly secondaryOutcomeIds: readonly string[];
  readonly outcomeSelectedAt: string | null;
  readonly calibration: LearnerIntentCalibration | null;
  readonly calibrationCompletedAt: string | null;
  readonly updatedAt: string;
}

export interface LearnerIntentProjectionStore {
  recordOutcomeSelection(
    ctx: AuthContext,
    resourceId: string,
    outcome: LearnerIntentOutcomeSnapshot,
    secondaryOutcomeIds: readonly string[],
    now: Date,
  ): Promise<LearnerIntentProjectionRow>;

  recordCalibration(
    ctx: AuthContext,
    resourceId: string,
    calibration: LearnerIntentCalibration,
    now: Date,
  ): Promise<LearnerIntentProjectionRow>;

  loadByResource(
    workspaceId: string,
    resourceId: string,
    learnerId: string,
  ): Promise<LearnerIntentProjectionRow | null>;
}

export class DrizzleLearnerIntentProjectionStore
  implements LearnerIntentProjectionStore
{
  constructor(private readonly db: BroadlyDatabase) {}

  async recordOutcomeSelection(
    ctx: AuthContext,
    resourceId: string,
    outcome: LearnerIntentOutcomeSnapshot,
    secondaryOutcomeIds: readonly string[],
    now: Date,
  ): Promise<LearnerIntentProjectionRow> {
    const nowIso = now.toISOString();
    const secondaries = Array.from(
      new Set(secondaryOutcomeIds.filter((id) => id !== outcome.outcomeId)),
    );

    return this.db.transaction(async (tx) => {
      await tx.insert(schema.learningEvents).values({
        eventId: crypto.randomUUID(),
        name: "PrimaryOutcomeSelected",
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        sessionId: ctx.sessionId,
        actorType: ctx.actorType,
        aggregateId: resourceId,
        occurredAt: nowIso,
        payload: {
          resourceId,
          outcomeId: outcome.outcomeId,
          label: outcome.label,
          bloomLevel: outcome.bloomLevel,
          refinedLabel: outcome.refinedLabel,
          secondaryOutcomeIds: secondaries,
        },
      });

      await tx
        .insert(schema.learnerIntentProjections)
        .values({
          workspaceId: ctx.workspaceId,
          resourceId,
          learnerId: ctx.learnerId,
          selectedOutcomeId: outcome.outcomeId,
          selectedOutcomeLabel: outcome.label,
          selectedOutcomeBloomLevel: outcome.bloomLevel,
          selectedOutcomeRationale: outcome.rationale,
          refinedPrimaryLabel: outcome.refinedLabel,
          secondaryOutcomeIds: secondaries,
          outcomeSelectedAt: nowIso,
          updatedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: [
            schema.learnerIntentProjections.workspaceId,
            schema.learnerIntentProjections.resourceId,
            schema.learnerIntentProjections.learnerId,
          ],
          set: {
            selectedOutcomeId: outcome.outcomeId,
            selectedOutcomeLabel: outcome.label,
            selectedOutcomeBloomLevel: outcome.bloomLevel,
            selectedOutcomeRationale: outcome.rationale,
            refinedPrimaryLabel: outcome.refinedLabel,
            secondaryOutcomeIds: secondaries,
            outcomeSelectedAt: nowIso,
            updatedAt: nowIso,
          },
        });

      return (await loadInTx(tx, ctx.workspaceId, resourceId, ctx.learnerId))!;
    });
  }

  async recordCalibration(
    ctx: AuthContext,
    resourceId: string,
    calibration: LearnerIntentCalibration,
    now: Date,
  ): Promise<LearnerIntentProjectionRow> {
    const nowIso = now.toISOString();

    return this.db.transaction(async (tx) => {
      await tx.insert(schema.learningEvents).values({
        eventId: crypto.randomUUID(),
        name: "LearnerCalibrationCompleted",
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        sessionId: ctx.sessionId,
        actorType: ctx.actorType,
        aggregateId: resourceId,
        occurredAt: nowIso,
        payload: { resourceId, ...calibration },
      });

      await tx
        .insert(schema.learnerIntentProjections)
        .values({
          workspaceId: ctx.workspaceId,
          resourceId,
          learnerId: ctx.learnerId,
          calibrationFamiliarity: calibration.familiarity,
          calibrationIntendedUse: calibration.intendedUse,
          calibrationPreferredPath: calibration.preferredPath,
          calibrationPriorApplication: calibration.priorApplication,
          calibrationCompletedAt: nowIso,
          updatedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: [
            schema.learnerIntentProjections.workspaceId,
            schema.learnerIntentProjections.resourceId,
            schema.learnerIntentProjections.learnerId,
          ],
          set: {
            calibrationFamiliarity: calibration.familiarity,
            calibrationIntendedUse: calibration.intendedUse,
            calibrationPreferredPath: calibration.preferredPath,
            calibrationPriorApplication: calibration.priorApplication,
            calibrationCompletedAt: nowIso,
            updatedAt: nowIso,
          },
        });

      return (await loadInTx(tx, ctx.workspaceId, resourceId, ctx.learnerId))!;
    });
  }

  async loadByResource(
    workspaceId: string,
    resourceId: string,
    learnerId: string,
  ): Promise<LearnerIntentProjectionRow | null> {
    return loadInTx(this.db, workspaceId, resourceId, learnerId);
  }
}

async function loadInTx(
  tx: BroadlyDatabase,
  workspaceId: string,
  resourceId: string,
  learnerId: string,
): Promise<LearnerIntentProjectionRow | null> {
  const rows = await tx
    .select()
    .from(schema.learnerIntentProjections)
    .where(
      and(
        eq(schema.learnerIntentProjections.workspaceId, workspaceId),
        eq(schema.learnerIntentProjections.resourceId, resourceId),
        eq(schema.learnerIntentProjections.learnerId, learnerId),
      ),
    )
    .limit(1);
  if (!rows[0]) return null;
  return rowToRecord(rows[0]);
}

function rowToRecord(
  row: typeof schema.learnerIntentProjections.$inferSelect,
): LearnerIntentProjectionRow {
  const outcome: LearnerIntentOutcomeSnapshot | null =
    row.selectedOutcomeId &&
    row.selectedOutcomeLabel &&
    row.selectedOutcomeBloomLevel &&
    row.selectedOutcomeRationale
      ? {
          outcomeId: row.selectedOutcomeId,
          label: row.selectedOutcomeLabel,
          bloomLevel: row.selectedOutcomeBloomLevel,
          rationale: row.selectedOutcomeRationale,
          refinedLabel: row.refinedPrimaryLabel,
        }
      : null;
  const calibration: LearnerIntentCalibration | null =
    row.calibrationFamiliarity &&
    row.calibrationIntendedUse &&
    row.calibrationPreferredPath &&
    row.calibrationPriorApplication
      ? {
          familiarity: row.calibrationFamiliarity,
          intendedUse: row.calibrationIntendedUse,
          preferredPath: row.calibrationPreferredPath,
          priorApplication: row.calibrationPriorApplication,
        }
      : null;
  return {
    workspaceId: row.workspaceId,
    resourceId: row.resourceId,
    learnerId: row.learnerId,
    outcome,
    secondaryOutcomeIds: row.secondaryOutcomeIds ?? [],
    outcomeSelectedAt: row.outcomeSelectedAt,
    calibration,
    calibrationCompletedAt: row.calibrationCompletedAt,
    updatedAt: row.updatedAt,
  };
}

export class InMemoryLearnerIntentProjectionStore
  implements LearnerIntentProjectionStore
{
  private readonly rows = new Map<string, LearnerIntentProjectionRow>();

  async recordOutcomeSelection(
    ctx: AuthContext,
    resourceId: string,
    outcome: LearnerIntentOutcomeSnapshot,
    secondaryOutcomeIds: readonly string[],
    now: Date,
  ): Promise<LearnerIntentProjectionRow> {
    const k = key(ctx.workspaceId, resourceId, ctx.learnerId);
    const previous = this.rows.get(k);
    const secondaries = Array.from(
      new Set(secondaryOutcomeIds.filter((id) => id !== outcome.outcomeId)),
    );
    const row: LearnerIntentProjectionRow = {
      workspaceId: ctx.workspaceId,
      resourceId,
      learnerId: ctx.learnerId,
      outcome,
      secondaryOutcomeIds: secondaries,
      outcomeSelectedAt: now.toISOString(),
      calibration: previous?.calibration ?? null,
      calibrationCompletedAt: previous?.calibrationCompletedAt ?? null,
      updatedAt: now.toISOString(),
    };
    this.rows.set(k, row);
    return row;
  }

  async recordCalibration(
    ctx: AuthContext,
    resourceId: string,
    calibration: LearnerIntentCalibration,
    now: Date,
  ): Promise<LearnerIntentProjectionRow> {
    const k = key(ctx.workspaceId, resourceId, ctx.learnerId);
    const previous = this.rows.get(k);
    const row: LearnerIntentProjectionRow = {
      workspaceId: ctx.workspaceId,
      resourceId,
      learnerId: ctx.learnerId,
      outcome: previous?.outcome ?? null,
      secondaryOutcomeIds: previous?.secondaryOutcomeIds ?? [],
      outcomeSelectedAt: previous?.outcomeSelectedAt ?? null,
      calibration,
      calibrationCompletedAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    this.rows.set(k, row);
    return row;
  }

  async loadByResource(
    workspaceId: string,
    resourceId: string,
    learnerId: string,
  ): Promise<LearnerIntentProjectionRow | null> {
    return this.rows.get(key(workspaceId, resourceId, learnerId)) ?? null;
  }
}

function key(workspaceId: string, resourceId: string, learnerId: string): string {
  return `${workspaceId}::${resourceId}::${learnerId}`;
}

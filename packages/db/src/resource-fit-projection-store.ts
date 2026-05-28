import { and, desc, eq } from "drizzle-orm";
import type { AuthContext } from "@broadly/domain";
import type { BroadlyDatabase } from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export const ResourceFitProjectionStatus = {
  Pending: "pending",
  Computed: "computed",
  Failed: "failed",
} as const;
export type ResourceFitProjectionStatus =
  (typeof ResourceFitProjectionStatus)[keyof typeof ResourceFitProjectionStatus];

export interface ResourceFitProjectionOutcomeSnapshot {
  readonly label: string;
  readonly bloomLevel: string;
  readonly rationale: string;
}

export interface ResourceFitProjectionCalibrationSnapshot {
  readonly familiarity: string;
  readonly intendedUse: string;
  readonly preferredPath: string;
  readonly priorApplication: string;
}

export interface ResourceFitProjectionRow {
  readonly workspaceId: string;
  readonly resourceId: string;
  readonly outcomeId: string;
  readonly learnerId: string;
  readonly projectionVersion: number;
  readonly status: ResourceFitProjectionStatus;
  readonly outcome: ResourceFitProjectionOutcomeSnapshot;
  readonly calibrationSnapshot: ResourceFitProjectionCalibrationSnapshot;
  readonly fitOutput: Record<string, unknown> | null;
  readonly failureMessage: string | null;
  readonly computedAt: string | null;
  readonly updatedAt: string;
}

export interface ResourceFitRequestEnvelope {
  readonly projection: ResourceFitProjectionRow;
  readonly eventId: string;
  readonly outboxId: string;
}

export interface ResourceFitProjectionStore {
  /**
   * Upsert a pending row for `(workspace, resource, outcomeId)`, snapshotting
   * the outcome and the calibration used for this attempt. Always bumps
   * `projectionVersion`. A prior `fitOutput` is preserved while status flips
   * back to `pending` so polling clients can still render last-known data.
   *
   * Intended for the workflow handler retrying a stale row. The API path
   * should use `requestComputation` instead, which also writes the
   * `ResourceFitRequested` event + outbox row atomically.
   */
  initPending(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    outcome: ResourceFitProjectionOutcomeSnapshot,
    calibration: ResourceFitProjectionCalibrationSnapshot,
    now: Date,
  ): Promise<ResourceFitProjectionRow>;

  /**
   * Atomic: writes `ResourceFitRequested` event + outbox row + pending
   * projection upsert in a single transaction. Called by the POST
   * /api/resource-fit handler; the worker picks the outbox row up and
   * eventually calls `markComputed`/`markFailed`.
   */
  requestComputation(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    outcome: ResourceFitProjectionOutcomeSnapshot,
    calibration: ResourceFitProjectionCalibrationSnapshot,
    now: Date,
  ): Promise<ResourceFitRequestEnvelope>;

  /**
   * Atomic: writes a `ResourceFitComputed` learning event and stores the
   * fit output, bumping projection_version in the same transaction.
   */
  markComputed(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    fitOutput: Record<string, unknown>,
    now: Date,
  ): Promise<ResourceFitProjectionRow>;

  /**
   * Marks a computation failure without wiping any previously-good
   * `fitOutput`. The UI can keep rendering the stale-but-correct
   * projection while it decides what to do.
   */
  markFailed(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    failureMessage: string,
    now: Date,
  ): Promise<ResourceFitProjectionRow>;

  loadByKey(
    workspaceId: string,
    resourceId: string,
    outcomeId: string,
  ): Promise<ResourceFitProjectionRow | null>;

  loadLatestByResource(
    workspaceId: string,
    resourceId: string,
  ): Promise<ResourceFitProjectionRow | null>;
}

export class DrizzleResourceFitProjectionStore implements ResourceFitProjectionStore {
  constructor(private readonly db: BroadlyDatabase) {}

  async initPending(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    outcome: ResourceFitProjectionOutcomeSnapshot,
    calibration: ResourceFitProjectionCalibrationSnapshot,
    now: Date,
  ): Promise<ResourceFitProjectionRow> {
    const nowIso = now.toISOString();
    const previous = await this.loadByKey(ctx.workspaceId, resourceId, outcomeId);
    const nextVersion = (previous?.projectionVersion ?? 0) + 1;

    await this.db
      .insert(schema.resourceFitProjections)
      .values({
        workspaceId: ctx.workspaceId,
        resourceId,
        outcomeId,
        learnerId: ctx.learnerId,
        projectionVersion: nextVersion,
        status: ResourceFitProjectionStatus.Pending,
        outcomeLabel: outcome.label,
        outcomeBloomLevel: outcome.bloomLevel,
        outcomeRationale: outcome.rationale,
        calibrationSnapshot: calibration as unknown as Record<string, string>,
        fitOutput: previous?.fitOutput ?? null,
        failureMessage: null,
        computedAt: previous?.computedAt ?? null,
        updatedAt: nowIso,
      })
      .onConflictDoUpdate({
        target: [
          schema.resourceFitProjections.workspaceId,
          schema.resourceFitProjections.resourceId,
          schema.resourceFitProjections.outcomeId,
        ],
        set: {
          projectionVersion: nextVersion,
          status: ResourceFitProjectionStatus.Pending,
          outcomeLabel: outcome.label,
          outcomeBloomLevel: outcome.bloomLevel,
          outcomeRationale: outcome.rationale,
          calibrationSnapshot: calibration as unknown as Record<string, string>,
          failureMessage: null,
          updatedAt: nowIso,
        },
      });
    return (await this.loadByKey(ctx.workspaceId, resourceId, outcomeId))!;
  }

  async requestComputation(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    outcome: ResourceFitProjectionOutcomeSnapshot,
    calibration: ResourceFitProjectionCalibrationSnapshot,
    now: Date,
  ): Promise<ResourceFitRequestEnvelope> {
    const nowIso = now.toISOString();
    const eventId = crypto.randomUUID();
    const outboxId = crypto.randomUUID();

    return this.db.transaction(async (tx) => {
      const [previous] = await tx
        .select()
        .from(schema.resourceFitProjections)
        .where(
          and(
            eq(schema.resourceFitProjections.workspaceId, ctx.workspaceId),
            eq(schema.resourceFitProjections.resourceId, resourceId),
            eq(schema.resourceFitProjections.outcomeId, outcomeId),
          ),
        )
        .for("update");

      const nextVersion = (previous?.projectionVersion ?? 0) + 1;

      await tx.insert(schema.learningEvents).values({
        eventId,
        name: "ResourceFitRequested",
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        sessionId: ctx.sessionId,
        actorType: ctx.actorType,
        aggregateId: resourceId,
        occurredAt: nowIso,
        payload: { resourceId, outcomeId, projectionVersion: nextVersion },
      });

      await tx.insert(schema.outboxRecords).values({
        outboxId,
        eventId,
        eventName: "ResourceFitRequested",
        workspaceId: ctx.workspaceId,
        status: "pending",
        attempts: 0,
        createdAt: nowIso,
        availableAt: nowIso,
        payload: {
          resourceId,
          outcomeId,
          workflow: "resource-fit-computation",
        },
      });

      await tx
        .insert(schema.resourceFitProjections)
        .values({
          workspaceId: ctx.workspaceId,
          resourceId,
          outcomeId,
          learnerId: ctx.learnerId,
          projectionVersion: nextVersion,
          status: ResourceFitProjectionStatus.Pending,
          outcomeLabel: outcome.label,
          outcomeBloomLevel: outcome.bloomLevel,
          outcomeRationale: outcome.rationale,
          calibrationSnapshot: calibration as unknown as Record<string, string>,
          fitOutput: previous?.fitOutput ?? null,
          failureMessage: null,
          computedAt: previous?.computedAt ?? null,
          updatedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: [
            schema.resourceFitProjections.workspaceId,
            schema.resourceFitProjections.resourceId,
            schema.resourceFitProjections.outcomeId,
          ],
          set: {
            projectionVersion: nextVersion,
            status: ResourceFitProjectionStatus.Pending,
            outcomeLabel: outcome.label,
            outcomeBloomLevel: outcome.bloomLevel,
            outcomeRationale: outcome.rationale,
            calibrationSnapshot: calibration as unknown as Record<string, string>,
            failureMessage: null,
            updatedAt: nowIso,
          },
        });

      const rows = await tx
        .select()
        .from(schema.resourceFitProjections)
        .where(
          and(
            eq(schema.resourceFitProjections.workspaceId, ctx.workspaceId),
            eq(schema.resourceFitProjections.resourceId, resourceId),
            eq(schema.resourceFitProjections.outcomeId, outcomeId),
          ),
        )
        .limit(1);
      return { projection: rowToRecord(rows[0]!), eventId, outboxId };
    });
  }

  async markComputed(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    fitOutput: Record<string, unknown>,
    now: Date,
  ): Promise<ResourceFitProjectionRow> {
    const nowIso = now.toISOString();
    return this.db.transaction(async (tx) => {
      const [previous] = await tx
        .select({ projectionVersion: schema.resourceFitProjections.projectionVersion })
        .from(schema.resourceFitProjections)
        .where(
          and(
            eq(schema.resourceFitProjections.workspaceId, ctx.workspaceId),
            eq(schema.resourceFitProjections.resourceId, resourceId),
            eq(schema.resourceFitProjections.outcomeId, outcomeId),
          ),
        )
        .for("update");

      const nextVersion = (previous?.projectionVersion ?? 0) + 1;

      await tx.insert(schema.learningEvents).values({
        eventId: crypto.randomUUID(),
        name: "ResourceFitComputed",
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        sessionId: ctx.sessionId,
        actorType: "system",
        aggregateId: resourceId,
        occurredAt: nowIso,
        payload: { resourceId, outcomeId, projectionVersion: nextVersion },
      });

      await tx
        .update(schema.resourceFitProjections)
        .set({
          projectionVersion: nextVersion,
          status: ResourceFitProjectionStatus.Computed,
          fitOutput,
          failureMessage: null,
          computedAt: nowIso,
          updatedAt: nowIso,
        })
        .where(
          and(
            eq(schema.resourceFitProjections.workspaceId, ctx.workspaceId),
            eq(schema.resourceFitProjections.resourceId, resourceId),
            eq(schema.resourceFitProjections.outcomeId, outcomeId),
          ),
        );

      const rows = await tx
        .select()
        .from(schema.resourceFitProjections)
        .where(
          and(
            eq(schema.resourceFitProjections.workspaceId, ctx.workspaceId),
            eq(schema.resourceFitProjections.resourceId, resourceId),
            eq(schema.resourceFitProjections.outcomeId, outcomeId),
          ),
        )
        .limit(1);
      return rowToRecord(rows[0]!);
    });
  }

  async markFailed(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    failureMessage: string,
    now: Date,
  ): Promise<ResourceFitProjectionRow> {
    const nowIso = now.toISOString();
    const previous = await this.loadByKey(ctx.workspaceId, resourceId, outcomeId);
    const nextVersion = (previous?.projectionVersion ?? 0) + 1;
    await this.db
      .update(schema.resourceFitProjections)
      .set({
        projectionVersion: nextVersion,
        status: ResourceFitProjectionStatus.Failed,
        failureMessage,
        updatedAt: nowIso,
      })
      .where(
        and(
          eq(schema.resourceFitProjections.workspaceId, ctx.workspaceId),
          eq(schema.resourceFitProjections.resourceId, resourceId),
          eq(schema.resourceFitProjections.outcomeId, outcomeId),
        ),
      );
    return (await this.loadByKey(ctx.workspaceId, resourceId, outcomeId))!;
  }

  async loadByKey(
    workspaceId: string,
    resourceId: string,
    outcomeId: string,
  ): Promise<ResourceFitProjectionRow | null> {
    const rows = await this.db
      .select()
      .from(schema.resourceFitProjections)
      .where(
        and(
          eq(schema.resourceFitProjections.workspaceId, workspaceId),
          eq(schema.resourceFitProjections.resourceId, resourceId),
          eq(schema.resourceFitProjections.outcomeId, outcomeId),
        ),
      )
      .limit(1);
    if (!rows[0]) return null;
    return rowToRecord(rows[0]);
  }

  async loadLatestByResource(
    workspaceId: string,
    resourceId: string,
  ): Promise<ResourceFitProjectionRow | null> {
    const rows = await this.db
      .select()
      .from(schema.resourceFitProjections)
      .where(
        and(
          eq(schema.resourceFitProjections.workspaceId, workspaceId),
          eq(schema.resourceFitProjections.resourceId, resourceId),
        ),
      )
      .orderBy(desc(schema.resourceFitProjections.updatedAt))
      .limit(1);
    if (!rows[0]) return null;
    return rowToRecord(rows[0]);
  }
}

export interface InMemoryFitOutboxRecord {
  readonly outboxId: string;
  readonly eventId: string;
  readonly eventName: string;
  readonly workspaceId: string;
  readonly payload: Record<string, unknown>;
}

export class InMemoryResourceFitProjectionStore implements ResourceFitProjectionStore {
  private readonly rows = new Map<string, ResourceFitProjectionRow>();
  private readonly outbox: InMemoryFitOutboxRecord[] = [];

  async loadByKey(workspaceId: string, resourceId: string, outcomeId: string) {
    return this.rows.get(key(workspaceId, resourceId, outcomeId)) ?? null;
  }

  async loadLatestByResource(workspaceId: string, resourceId: string) {
    return (
      [...this.rows.values()]
        .filter((row) => row.workspaceId === workspaceId && row.resourceId === resourceId)
        .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0] ?? null
    );
  }

  async initPending(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    outcome: ResourceFitProjectionOutcomeSnapshot,
    calibration: ResourceFitProjectionCalibrationSnapshot,
    now: Date,
  ) {
    const k = key(ctx.workspaceId, resourceId, outcomeId);
    const previous = this.rows.get(k);
    const row: ResourceFitProjectionRow = {
      workspaceId: ctx.workspaceId,
      resourceId,
      outcomeId,
      learnerId: ctx.learnerId,
      projectionVersion: (previous?.projectionVersion ?? 0) + 1,
      status: ResourceFitProjectionStatus.Pending,
      outcome,
      calibrationSnapshot: calibration,
      fitOutput: previous?.fitOutput ?? null,
      failureMessage: null,
      computedAt: previous?.computedAt ?? null,
      updatedAt: now.toISOString(),
    };
    this.rows.set(k, row);
    return row;
  }

  async requestComputation(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    outcome: ResourceFitProjectionOutcomeSnapshot,
    calibration: ResourceFitProjectionCalibrationSnapshot,
    now: Date,
  ): Promise<ResourceFitRequestEnvelope> {
    const projection = await this.initPending(
      ctx,
      resourceId,
      outcomeId,
      outcome,
      calibration,
      now,
    );
    const eventId = crypto.randomUUID();
    const outboxId = crypto.randomUUID();
    this.outbox.push({
      outboxId,
      eventId,
      eventName: "ResourceFitRequested",
      workspaceId: ctx.workspaceId,
      payload: {
        resourceId,
        outcomeId,
        workflow: "resource-fit-computation",
      },
    });
    return { projection, eventId, outboxId };
  }

  pendingOutbox(): readonly InMemoryFitOutboxRecord[] {
    return [...this.outbox];
  }

  async markComputed(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    fitOutput: Record<string, unknown>,
    now: Date,
  ) {
    const k = key(ctx.workspaceId, resourceId, outcomeId);
    const previous = this.rows.get(k);
    if (!previous) {
      throw new Error(`markComputed: no projection for ${k}`);
    }
    const row: ResourceFitProjectionRow = {
      ...previous,
      projectionVersion: previous.projectionVersion + 1,
      status: ResourceFitProjectionStatus.Computed,
      fitOutput,
      failureMessage: null,
      computedAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    this.rows.set(k, row);
    return row;
  }

  async markFailed(
    ctx: AuthContext,
    resourceId: string,
    outcomeId: string,
    failureMessage: string,
    now: Date,
  ) {
    const k = key(ctx.workspaceId, resourceId, outcomeId);
    const previous = this.rows.get(k);
    if (!previous) {
      throw new Error(`markFailed: no projection for ${k}`);
    }
    const row: ResourceFitProjectionRow = {
      ...previous,
      projectionVersion: previous.projectionVersion + 1,
      status: ResourceFitProjectionStatus.Failed,
      failureMessage,
      updatedAt: now.toISOString(),
    };
    this.rows.set(k, row);
    return row;
  }

  snapshot(): readonly ResourceFitProjectionRow[] {
    return [...this.rows.values()];
  }
}

function key(workspaceId: string, resourceId: string, outcomeId: string): string {
  return `${workspaceId}::${resourceId}::${outcomeId}`;
}

function rowToRecord(
  row: typeof schema.resourceFitProjections.$inferSelect,
): ResourceFitProjectionRow {
  return {
    workspaceId: row.workspaceId,
    resourceId: row.resourceId,
    outcomeId: row.outcomeId,
    learnerId: row.learnerId,
    projectionVersion: row.projectionVersion,
    status: row.status as ResourceFitProjectionStatus,
    outcome: {
      label: row.outcomeLabel,
      bloomLevel: row.outcomeBloomLevel,
      rationale: row.outcomeRationale,
    },
    calibrationSnapshot:
      row.calibrationSnapshot as unknown as ResourceFitProjectionCalibrationSnapshot,
    fitOutput: row.fitOutput,
    failureMessage: row.failureMessage,
    computedAt: row.computedAt,
    updatedAt: row.updatedAt,
  };
}

import { and, eq, inArray, sql } from "drizzle-orm";
import type { AuthContext } from "@broadly/domain";
import {
  createNeonDatabase,
  type BroadlyDatabase,
} from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export const OutcomeCandidateProjectionStatus = {
  Pending: "pending",
  Generated: "generated",
  Failed: "failed",
} as const;
export type OutcomeCandidateProjectionStatus =
  (typeof OutcomeCandidateProjectionStatus)[keyof typeof OutcomeCandidateProjectionStatus];

export interface OutcomeCandidateProjectionRow {
  readonly resourceId: string;
  readonly workspaceId: string;
  readonly learnerId: string;
  readonly projectionVersion: number;
  readonly status: OutcomeCandidateProjectionStatus;
  readonly candidates: Record<string, unknown> | null;
  readonly failureMessage: string | null;
  readonly generatedAt: string | null;
  readonly updatedAt: string;
}

export interface OutcomeCandidateProjectionStore {
  /** Mark a fresh import as pending so the UI knows generation is in flight. */
  markPending(ctx: AuthContext, resourceId: string, now: Date): Promise<OutcomeCandidateProjectionRow>;

  /**
   * Atomic transition: writes the OutcomeCandidatesGenerated learning event
   * and bumps the projection version with the generated candidates in a
   * single transaction. Existing projection rows are upserted; the version
   * monotonically increases.
   */
  recordGenerated(
    ctx: AuthContext,
    resourceId: string,
    candidates: Record<string, unknown>,
    now: Date,
  ): Promise<OutcomeCandidateProjectionRow>;

  /**
   * Records a generation failure WITHOUT touching the candidates JSON, so
   * any previously-good projection stays safe and the UI keeps rendering
   * the last successful version. New imports record their failure_message.
   */
  recordFailed(
    ctx: AuthContext,
    resourceId: string,
    failureMessage: string,
    now: Date,
  ): Promise<OutcomeCandidateProjectionRow>;

  loadByResourceId(
    workspaceId: string,
    resourceId: string,
  ): Promise<OutcomeCandidateProjectionRow | null>;

  /**
   * Batch status lookup for a learner's recent library. Returns a map keyed by
   * resourceId so a list view can render outcome-candidate badges without
   * issuing one projection read per resource (no N+1). Resources without a
   * projection are omitted from the map.
   */
  loadStatusesByResourceIds(
    workspaceId: string,
    resourceIds: readonly string[],
  ): Promise<ReadonlyMap<string, OutcomeCandidateProjectionStatus>>;
}

export class DrizzleOutcomeCandidateProjectionStore implements OutcomeCandidateProjectionStore {
  constructor(private readonly db: BroadlyDatabase) {}

  async markPending(
    ctx: AuthContext,
    resourceId: string,
    now: Date,
  ): Promise<OutcomeCandidateProjectionRow> {
    const nowIso = now.toISOString();
    const previous = await this.loadByResourceId(ctx.workspaceId, resourceId);
    const nextVersion = (previous?.projectionVersion ?? 0) + 1;

    await this.db
      .insert(schema.outcomeCandidateProjections)
      .values({
        resourceId,
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        projectionVersion: nextVersion,
        status: OutcomeCandidateProjectionStatus.Pending,
        candidates: previous?.candidates ?? null,
        failureMessage: null,
        generatedAt: previous?.generatedAt ?? null,
        updatedAt: nowIso,
      })
      .onConflictDoUpdate({
        target: [
          schema.outcomeCandidateProjections.workspaceId,
          schema.outcomeCandidateProjections.resourceId,
        ],
        set: {
          projectionVersion: nextVersion,
          status: OutcomeCandidateProjectionStatus.Pending,
          failureMessage: null,
          updatedAt: nowIso,
        },
      });

    const updated = await this.loadByResourceId(ctx.workspaceId, resourceId);
    return updated!;
  }

  async recordGenerated(
    ctx: AuthContext,
    resourceId: string,
    candidates: Record<string, unknown>,
    now: Date,
  ): Promise<OutcomeCandidateProjectionRow> {
    const nowIso = now.toISOString();
    return this.db.transaction(async (tx) => {
      const [previous] = await tx
        .select({ projectionVersion: schema.outcomeCandidateProjections.projectionVersion })
        .from(schema.outcomeCandidateProjections)
        .where(
          and(
            eq(schema.outcomeCandidateProjections.workspaceId, ctx.workspaceId),
            eq(schema.outcomeCandidateProjections.resourceId, resourceId),
          ),
        )
        .for("update");

      const nextVersion = (previous?.projectionVersion ?? 0) + 1;

      await tx.insert(schema.learningEvents).values({
        eventId: crypto.randomUUID(),
        name: "OutcomeCandidatesGenerated",
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        sessionId: ctx.sessionId,
        actorType: "system",
        aggregateId: resourceId,
        occurredAt: nowIso,
        payload: { resourceId, projectionVersion: nextVersion, candidates },
      });

      await tx
        .insert(schema.outcomeCandidateProjections)
        .values({
          resourceId,
          workspaceId: ctx.workspaceId,
          learnerId: ctx.learnerId,
          projectionVersion: nextVersion,
          status: OutcomeCandidateProjectionStatus.Generated,
          candidates,
          failureMessage: null,
          generatedAt: nowIso,
          updatedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: [
            schema.outcomeCandidateProjections.workspaceId,
            schema.outcomeCandidateProjections.resourceId,
          ],
          set: {
            projectionVersion: nextVersion,
            status: OutcomeCandidateProjectionStatus.Generated,
            candidates,
            failureMessage: null,
            generatedAt: nowIso,
            updatedAt: nowIso,
          },
        });

      const rows = await tx
        .select()
        .from(schema.outcomeCandidateProjections)
        .where(
          and(
            eq(schema.outcomeCandidateProjections.workspaceId, ctx.workspaceId),
            eq(schema.outcomeCandidateProjections.resourceId, resourceId),
          ),
        )
        .limit(1);
      return rowToRecord(rows[0]!);
    });
  }

  async recordFailed(
    ctx: AuthContext,
    resourceId: string,
    failureMessage: string,
    now: Date,
  ): Promise<OutcomeCandidateProjectionRow> {
    const nowIso = now.toISOString();
    const previous = await this.loadByResourceId(ctx.workspaceId, resourceId);
    const nextVersion = (previous?.projectionVersion ?? 0) + 1;

    // Keep existing candidates intact — a failed re-generation must not
    // wipe the last good projection.
    await this.db
      .insert(schema.outcomeCandidateProjections)
      .values({
        resourceId,
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        projectionVersion: nextVersion,
        status: OutcomeCandidateProjectionStatus.Failed,
        candidates: previous?.candidates ?? null,
        failureMessage,
        generatedAt: previous?.generatedAt ?? null,
        updatedAt: nowIso,
      })
      .onConflictDoUpdate({
        target: [
          schema.outcomeCandidateProjections.workspaceId,
          schema.outcomeCandidateProjections.resourceId,
        ],
        set: {
          projectionVersion: nextVersion,
          status: OutcomeCandidateProjectionStatus.Failed,
          failureMessage,
          updatedAt: nowIso,
        },
      });

    const updated = await this.loadByResourceId(ctx.workspaceId, resourceId);
    return updated!;
  }

  async loadByResourceId(
    workspaceId: string,
    resourceId: string,
  ): Promise<OutcomeCandidateProjectionRow | null> {
    const rows = await this.db
      .select()
      .from(schema.outcomeCandidateProjections)
      .where(
        and(
          eq(schema.outcomeCandidateProjections.workspaceId, workspaceId),
          eq(schema.outcomeCandidateProjections.resourceId, resourceId),
        ),
      )
      .limit(1);
    if (!rows[0]) return null;
    return rowToRecord(rows[0]);
  }

  async loadStatusesByResourceIds(
    workspaceId: string,
    resourceIds: readonly string[],
  ): Promise<ReadonlyMap<string, OutcomeCandidateProjectionStatus>> {
    const result = new Map<string, OutcomeCandidateProjectionStatus>();
    if (resourceIds.length === 0) return result;

    const rows = await this.db
      .select({
        resourceId: schema.outcomeCandidateProjections.resourceId,
        status: schema.outcomeCandidateProjections.status,
      })
      .from(schema.outcomeCandidateProjections)
      .where(
        and(
          eq(schema.outcomeCandidateProjections.workspaceId, workspaceId),
          inArray(schema.outcomeCandidateProjections.resourceId, [...resourceIds]),
        ),
      );

    for (const row of rows) {
      result.set(row.resourceId, row.status as OutcomeCandidateProjectionStatus);
    }
    return result;
  }
}

export function createOutcomeCandidateProjectionStore(
  env: { readonly DATABASE_URL?: string } = { DATABASE_URL: process.env["DATABASE_URL"] },
): OutcomeCandidateProjectionStore | null {
  if (!env.DATABASE_URL) return null;
  return new DrizzleOutcomeCandidateProjectionStore(createNeonDatabase(env.DATABASE_URL));
}

export class InMemoryOutcomeCandidateProjectionStore
  implements OutcomeCandidateProjectionStore
{
  private readonly rows = new Map<string, OutcomeCandidateProjectionRow>();

  async markPending(ctx: AuthContext, resourceId: string, now: Date) {
    return this.upsert(ctx, resourceId, {
      status: OutcomeCandidateProjectionStatus.Pending,
      candidatesUpdate: "preserve",
      failureMessage: null,
      now,
    });
  }

  async recordGenerated(
    ctx: AuthContext,
    resourceId: string,
    candidates: Record<string, unknown>,
    now: Date,
  ) {
    return this.upsert(ctx, resourceId, {
      status: OutcomeCandidateProjectionStatus.Generated,
      candidatesUpdate: candidates,
      generatedAt: now.toISOString(),
      failureMessage: null,
      now,
    });
  }

  async recordFailed(
    ctx: AuthContext,
    resourceId: string,
    failureMessage: string,
    now: Date,
  ) {
    return this.upsert(ctx, resourceId, {
      status: OutcomeCandidateProjectionStatus.Failed,
      candidatesUpdate: "preserve",
      failureMessage,
      now,
    });
  }

  async loadByResourceId(workspaceId: string, resourceId: string) {
    return this.rows.get(key(workspaceId, resourceId)) ?? null;
  }

  async loadStatusesByResourceIds(
    workspaceId: string,
    resourceIds: readonly string[],
  ): Promise<ReadonlyMap<string, OutcomeCandidateProjectionStatus>> {
    const result = new Map<string, OutcomeCandidateProjectionStatus>();
    for (const resourceId of resourceIds) {
      const row = this.rows.get(key(workspaceId, resourceId));
      if (row) result.set(resourceId, row.status);
    }
    return result;
  }

  snapshot(): readonly OutcomeCandidateProjectionRow[] {
    return [...this.rows.values()];
  }

  private upsert(
    ctx: AuthContext,
    resourceId: string,
    args: {
      status: OutcomeCandidateProjectionStatus;
      candidatesUpdate: Record<string, unknown> | "preserve";
      failureMessage: string | null;
      generatedAt?: string;
      now: Date;
    },
  ): OutcomeCandidateProjectionRow {
    const k = key(ctx.workspaceId, resourceId);
    const previous = this.rows.get(k);
    const nextVersion = (previous?.projectionVersion ?? 0) + 1;
    const candidates =
      args.candidatesUpdate === "preserve"
        ? previous?.candidates ?? null
        : args.candidatesUpdate;
    const row: OutcomeCandidateProjectionRow = {
      resourceId,
      workspaceId: ctx.workspaceId,
      learnerId: ctx.learnerId,
      projectionVersion: nextVersion,
      status: args.status,
      candidates,
      failureMessage: args.failureMessage,
      generatedAt: args.generatedAt ?? previous?.generatedAt ?? null,
      updatedAt: args.now.toISOString(),
    };
    this.rows.set(k, row);
    return row;
  }
}

function key(workspaceId: string, resourceId: string): string {
  return `${workspaceId}::${resourceId}`;
}

function rowToRecord(
  row: typeof schema.outcomeCandidateProjections.$inferSelect,
): OutcomeCandidateProjectionRow {
  return {
    resourceId: row.resourceId,
    workspaceId: row.workspaceId,
    learnerId: row.learnerId,
    projectionVersion: row.projectionVersion,
    status: row.status as OutcomeCandidateProjectionStatus,
    candidates: row.candidates,
    failureMessage: row.failureMessage,
    generatedAt: row.generatedAt,
    updatedAt: row.updatedAt,
  };
}

void sql;

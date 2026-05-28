import { eq } from "drizzle-orm";
import type { WorkspaceId } from "@broadly/domain";
import type { BroadlyDatabase } from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export type ProjectionUpdateKind =
  | "learning-resource"
  | "outcome-candidates"
  | "resource-fit";

export interface ProjectionVersionSnapshot {
  readonly workspaceId: WorkspaceId;
  readonly projection: ProjectionUpdateKind;
  readonly key: string;
  readonly resourceId: string;
  readonly outcomeId: string | null;
  readonly projectionVersion: number;
  readonly updatedAt: string;
}

export interface ProjectionUpdateFilter {
  readonly resourceId?: string;
  readonly outcomeId?: string;
}

export interface ProjectionUpdateStore {
  listCurrentVersions(
    workspaceId: WorkspaceId,
    filter?: ProjectionUpdateFilter,
  ): Promise<readonly ProjectionVersionSnapshot[]>;
}

export function projectionSnapshotKey(input: {
  readonly projection: ProjectionUpdateKind;
  readonly resourceId: string;
  readonly outcomeId?: string | null;
}): string {
  return input.outcomeId
    ? `${input.projection}:${input.resourceId}:${input.outcomeId}`
    : `${input.projection}:${input.resourceId}`;
}

export function diffProjectionUpdates(
  previous: ReadonlyMap<string, ProjectionVersionSnapshot>,
  current: readonly ProjectionVersionSnapshot[],
): readonly ProjectionVersionSnapshot[] {
  return current.filter((snapshot) => {
    const last = previous.get(snapshot.key);
    return !last || snapshot.projectionVersion > last.projectionVersion;
  });
}

export class DrizzleProjectionUpdateStore implements ProjectionUpdateStore {
  constructor(private readonly db: BroadlyDatabase) {}

  async listCurrentVersions(
    workspaceId: WorkspaceId,
    filter: ProjectionUpdateFilter = {},
  ): Promise<readonly ProjectionVersionSnapshot[]> {
    const [resources, outcomes, fits] = await Promise.all([
      this.db
        .select({
          workspaceId: schema.learningResourceProjections.workspaceId,
          resourceId: schema.learningResourceProjections.resourceId,
          projectionVersion: schema.learningResourceProjections.projectionVersion,
          updatedAt: schema.learningResourceProjections.updatedAt,
        })
        .from(schema.learningResourceProjections)
        .where(eq(schema.learningResourceProjections.workspaceId, workspaceId)),
      this.db
        .select({
          workspaceId: schema.outcomeCandidateProjections.workspaceId,
          resourceId: schema.outcomeCandidateProjections.resourceId,
          projectionVersion: schema.outcomeCandidateProjections.projectionVersion,
          updatedAt: schema.outcomeCandidateProjections.updatedAt,
        })
        .from(schema.outcomeCandidateProjections)
        .where(eq(schema.outcomeCandidateProjections.workspaceId, workspaceId)),
      this.db
        .select({
          workspaceId: schema.resourceFitProjections.workspaceId,
          resourceId: schema.resourceFitProjections.resourceId,
          outcomeId: schema.resourceFitProjections.outcomeId,
          projectionVersion: schema.resourceFitProjections.projectionVersion,
          updatedAt: schema.resourceFitProjections.updatedAt,
        })
        .from(schema.resourceFitProjections)
        .where(eq(schema.resourceFitProjections.workspaceId, workspaceId)),
    ]);

    const snapshots: ProjectionVersionSnapshot[] = [
      ...resources.map((row) => ({
        workspaceId: row.workspaceId,
        projection: "learning-resource" as const,
        key: projectionSnapshotKey({
          projection: "learning-resource",
          resourceId: row.resourceId,
        }),
        resourceId: row.resourceId,
        outcomeId: null,
        projectionVersion: row.projectionVersion,
        updatedAt: row.updatedAt,
      })),
      ...outcomes.map((row) => ({
        workspaceId: row.workspaceId,
        projection: "outcome-candidates" as const,
        key: projectionSnapshotKey({
          projection: "outcome-candidates",
          resourceId: row.resourceId,
        }),
        resourceId: row.resourceId,
        outcomeId: null,
        projectionVersion: row.projectionVersion,
        updatedAt: row.updatedAt,
      })),
      ...fits.map((row) => ({
        workspaceId: row.workspaceId,
        projection: "resource-fit" as const,
        key: projectionSnapshotKey({
          projection: "resource-fit",
          resourceId: row.resourceId,
          outcomeId: row.outcomeId,
        }),
        resourceId: row.resourceId,
        outcomeId: row.outcomeId,
        projectionVersion: row.projectionVersion,
        updatedAt: row.updatedAt,
      })),
    ];

    return filterProjectionSnapshots(snapshots, filter);
  }
}

export class InMemoryProjectionUpdateStore implements ProjectionUpdateStore {
  constructor(private readonly rows: readonly ProjectionVersionSnapshot[] = []) {}

  async listCurrentVersions(
    workspaceId: WorkspaceId,
    filter: ProjectionUpdateFilter = {},
  ): Promise<readonly ProjectionVersionSnapshot[]> {
    return filterProjectionSnapshots(
      this.rows.filter((row) => row.workspaceId === workspaceId),
      filter,
    );
  }
}

function filterProjectionSnapshots(
  rows: readonly ProjectionVersionSnapshot[],
  filter: ProjectionUpdateFilter,
): readonly ProjectionVersionSnapshot[] {
  return rows.filter((row) => {
    if (filter.resourceId && row.resourceId !== filter.resourceId) return false;
    if (filter.outcomeId && row.outcomeId !== filter.outcomeId) return false;
    return true;
  });
}

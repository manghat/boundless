import { and, desc, eq } from "drizzle-orm";
import type { LearningResourceImportRecord } from "@broadly/domain";
import {
  createNeonDatabase,
  type BroadlyDatabase,
} from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export interface LibraryEntry {
  readonly resourceId: string;
  readonly workspaceId: string;
  readonly title: string;
  readonly url: string;
  readonly channelName: string;
  readonly transcriptAvailable: boolean;
  readonly importedAt: string;
  readonly updatedAt: string;
}

export interface LearningLibraryStore {
  listByWorkspace(workspaceId: string): Promise<readonly LibraryEntry[]>;
  loadResourcePayload(
    workspaceId: string,
    resourceId: string,
  ): Promise<LearningResourceImportRecord | null>;
}

export class DrizzleLearningLibraryStore implements LearningLibraryStore {
  constructor(private readonly db: BroadlyDatabase) {}

  async listByWorkspace(workspaceId: string): Promise<readonly LibraryEntry[]> {
    const rows = await this.db
      .select({
        resourceId: schema.learningResourceProjections.resourceId,
        workspaceId: schema.learningResourceProjections.workspaceId,
        title: schema.learningResourceProjections.title,
        url: schema.learningResourceProjections.url,
        channelName: schema.learningResourceProjections.channelName,
        transcriptAvailable: schema.learningResourceProjections.transcriptAvailable,
        importedAt: schema.learningResourceProjections.importedAt,
        updatedAt: schema.learningResourceProjections.updatedAt,
      })
      .from(schema.learningResourceProjections)
      .where(eq(schema.learningResourceProjections.workspaceId, workspaceId))
      .orderBy(desc(schema.learningResourceProjections.updatedAt));

    return rows.map((row) => ({
      resourceId: row.resourceId,
      workspaceId: row.workspaceId,
      title: row.title,
      url: row.url,
      channelName: row.channelName,
      transcriptAvailable: row.transcriptAvailable,
      importedAt: row.importedAt,
      updatedAt: row.updatedAt,
    }));
  }

  async loadResourcePayload(
    workspaceId: string,
    resourceId: string,
  ): Promise<LearningResourceImportRecord | null> {
    const rows = await this.db
      .select({ resource: schema.learningResourceProjections.resource })
      .from(schema.learningResourceProjections)
      .where(
        and(
          eq(schema.learningResourceProjections.workspaceId, workspaceId),
          eq(schema.learningResourceProjections.resourceId, resourceId),
        ),
      )
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    return row.resource as unknown as LearningResourceImportRecord;
  }
}

export function createLearningLibraryStore(
  env: { readonly DATABASE_URL?: string } = { DATABASE_URL: process.env["DATABASE_URL"] },
): LearningLibraryStore | null {
  if (!env.DATABASE_URL) return null;
  return new DrizzleLearningLibraryStore(createNeonDatabase(env.DATABASE_URL));
}

import { and, eq } from "drizzle-orm";
import type { BroadlyDatabase } from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export interface ResourceProjectionRow {
  readonly resourceId: string;
  readonly title: string;
  readonly channelName: string;
  readonly transcriptAvailable: boolean;
  readonly transcriptText: string | null;
  readonly learnerId: string;
}

export interface ResourceProjectionLoader {
  loadByResourceId(workspaceId: string, resourceId: string): Promise<ResourceProjectionRow | null>;
}

export class DrizzleResourceProjectionLoader implements ResourceProjectionLoader {
  constructor(private readonly db: BroadlyDatabase) {}

  async loadByResourceId(
    workspaceId: string,
    resourceId: string,
  ): Promise<ResourceProjectionRow | null> {
    const rows = await this.db
      .select({
        resourceId: schema.learningResourceProjections.resourceId,
        title: schema.learningResourceProjections.title,
        channelName: schema.learningResourceProjections.channelName,
        transcriptAvailable: schema.learningResourceProjections.transcriptAvailable,
        learnerId: schema.learningResourceProjections.learnerId,
        resource: schema.learningResourceProjections.resource,
      })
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

    return {
      resourceId: row.resourceId,
      title: row.title,
      channelName: row.channelName,
      transcriptAvailable: row.transcriptAvailable,
      transcriptText: extractTranscriptText(row.resource),
      learnerId: row.learnerId,
    };
  }
}

function extractTranscriptText(resource: Record<string, unknown>): string | null {
  const transcript = resource["transcript"];
  if (!Array.isArray(transcript)) return null;
  const lines: string[] = [];
  for (const seg of transcript) {
    if (seg && typeof seg === "object" && typeof (seg as { text?: unknown }).text === "string") {
      lines.push((seg as { text: string }).text);
    }
  }
  return lines.length > 0 ? lines.join(" ") : null;
}

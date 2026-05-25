import { eq, and } from "drizzle-orm";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import {
  InMemoryLearningResourceImportStore,
  type LearningEventRecord,
  type LearningResourceImportRecord,
  type LearningResourceImportStore,
  type LearningResourceProjectionRecord,
  type OutboxRecord,
  type PersistLearningResourceImportInput,
  type PersistedLearningResourceImport,
} from "./learning-resource-import-store.js";
import * as schema from "./schema.js";

export type BroadlyDatabase = NeonDatabase<typeof schema>;

export function createNeonDatabase(databaseUrl: string): BroadlyDatabase {
  return drizzle({
    connection: databaseUrl,
    schema,
  });
}

export class DrizzleLearningResourceImportStore implements LearningResourceImportStore {
  constructor(private readonly db: BroadlyDatabase) {}

  async persistImportedResource(
    input: PersistLearningResourceImportInput,
  ): Promise<PersistedLearningResourceImport> {
    return this.db.transaction(async (tx) => {
      const resourceId = resourceIdFor(input.resource);
      const occurredAt = input.occurredAt ?? input.resource.provenance.fetchedAt;
      const [previousProjection] = await tx
        .select({ projectionVersion: schema.learningResourceProjections.projectionVersion })
        .from(schema.learningResourceProjections)
        .where(
          and(
            eq(schema.learningResourceProjections.workspaceId, input.ctx.workspaceId),
            eq(schema.learningResourceProjections.resourceId, resourceId),
          ),
        )
        .for("update");

      const event: LearningEventRecord = {
        eventId: crypto.randomUUID(),
        name: "LearningResourceImported",
        workspaceId: input.ctx.workspaceId,
        learnerId: input.ctx.learnerId,
        sessionId: input.ctx.sessionId,
        actorType: input.ctx.actorType,
        aggregateId: resourceId,
        occurredAt,
        payload: eventPayload(resourceId, input.resource),
      };
      const projection: LearningResourceProjectionRecord = {
        resourceId,
        workspaceId: input.ctx.workspaceId,
        learnerId: input.ctx.learnerId,
        projectionVersion: (previousProjection?.projectionVersion ?? 0) + 1,
        title: input.resource.metadata.title,
        url: input.resource.metadata.url,
        channelName: input.resource.metadata.channelName,
        transcriptAvailable: input.resource.transcriptAvailable,
        importedAt: occurredAt,
        resource: input.resource,
      };
      const outbox: OutboxRecord = {
        outboxId: crypto.randomUUID(),
        eventId: event.eventId,
        eventName: "LearningResourceImported",
        workspaceId: input.ctx.workspaceId,
        status: "pending",
        attempts: 0,
        createdAt: occurredAt,
        payload: {
          resourceId,
          eventId: event.eventId,
          workflow: "resource-import-follow-up",
        },
      };

      await tx.insert(schema.learningEvents).values({
        eventId: event.eventId,
        name: event.name,
        workspaceId: event.workspaceId,
        learnerId: event.learnerId,
        sessionId: event.sessionId,
        actorType: event.actorType,
        aggregateId: event.aggregateId,
        occurredAt: event.occurredAt,
        payload: event.payload,
      });
      await tx
        .insert(schema.learningResourceProjections)
        .values({
          resourceId: projection.resourceId,
          workspaceId: projection.workspaceId,
          learnerId: projection.learnerId,
          projectionVersion: projection.projectionVersion,
          title: projection.title,
          url: projection.url,
          channelName: projection.channelName,
          transcriptAvailable: projection.transcriptAvailable,
          importedAt: projection.importedAt,
          resource: projection.resource as unknown as Record<string, unknown>,
          updatedAt: occurredAt,
        })
        .onConflictDoUpdate({
          target: [
            schema.learningResourceProjections.workspaceId,
            schema.learningResourceProjections.resourceId,
          ],
          set: {
            learnerId: projection.learnerId,
            projectionVersion: projection.projectionVersion,
            title: projection.title,
            url: projection.url,
            channelName: projection.channelName,
            transcriptAvailable: projection.transcriptAvailable,
            importedAt: projection.importedAt,
            resource: projection.resource as unknown as Record<string, unknown>,
            updatedAt: occurredAt,
          },
        });
      await tx.insert(schema.outboxRecords).values({
        outboxId: outbox.outboxId,
        eventId: outbox.eventId,
        eventName: outbox.eventName,
        workspaceId: outbox.workspaceId,
        status: outbox.status,
        attempts: outbox.attempts,
        createdAt: outbox.createdAt,
        availableAt: outbox.createdAt,
        payload: outbox.payload,
      });

      return { resourceId, event, projection, outbox };
    });
  }
}

export function createLearningResourceImportStore(
  env: { readonly DATABASE_URL?: string } = { DATABASE_URL: process.env["DATABASE_URL"] },
): LearningResourceImportStore {
  if (!env.DATABASE_URL) {
    return new InMemoryLearningResourceImportStore();
  }
  return new DrizzleLearningResourceImportStore(createNeonDatabase(env.DATABASE_URL));
}

function resourceIdFor(resource: LearningResourceImportRecord): string {
  return `youtube:${resource.metadata.videoId}`;
}

function eventPayload(
  resourceId: string,
  resource: LearningResourceImportRecord,
): Record<string, unknown> {
  return {
    resourceId,
    url: resource.metadata.url,
    title: resource.metadata.title,
    source: resource.provenance.source,
  };
}

import { EventName, type ActorType, type AuthContext } from "@broadly/domain";

export type LearningResourceImportMetadata = {
  readonly videoId: string;
  readonly url: string;
  readonly title: string;
  readonly channelName: string;
  readonly durationSeconds: number | null;
  readonly publishedAt: string | null;
  readonly thumbnailUrl: string;
};

export type LearningResourceImportRecord = {
  readonly metadata: LearningResourceImportMetadata;
  readonly transcript: readonly unknown[] | null;
  readonly transcriptAvailable: boolean;
  readonly provenance: {
    readonly source: "youtube";
    readonly fetchedAt: string;
    readonly metadataSource: string;
    readonly transcriptSource: string;
  };
  readonly freshness: {
    readonly fetchedAt: string;
    readonly staleDays: number;
    readonly isStale: boolean;
  };
};

export type LearningEventRecord = {
  readonly eventId: string;
  readonly name: EventName;
  readonly workspaceId: string;
  readonly learnerId: string;
  readonly sessionId: string;
  readonly actorType: ActorType;
  readonly aggregateId: string;
  readonly occurredAt: string;
  readonly payload: Record<string, unknown>;
};

export type LearningResourceProjectionRecord = {
  readonly resourceId: string;
  readonly workspaceId: string;
  readonly learnerId: string;
  readonly projectionVersion: number;
  readonly title: string;
  readonly url: string;
  readonly channelName: string;
  readonly transcriptAvailable: boolean;
  readonly importedAt: string;
  readonly resource: LearningResourceImportRecord;
};

export type OutboxRecord = {
  readonly outboxId: string;
  readonly eventId: string;
  readonly eventName: EventName;
  readonly workspaceId: string;
  readonly status: "pending";
  readonly attempts: number;
  readonly createdAt: string;
  readonly payload: Record<string, unknown>;
};

export type PersistLearningResourceImportInput = {
  readonly ctx: AuthContext;
  readonly resource: LearningResourceImportRecord;
  readonly occurredAt?: string;
};

export type PersistedLearningResourceImport = {
  readonly resourceId: string;
  readonly event: LearningEventRecord;
  readonly projection: LearningResourceProjectionRecord;
  readonly outbox: OutboxRecord;
};

export interface LearningResourceImportStore {
  persistImportedResource(
    input: PersistLearningResourceImportInput,
  ): Promise<PersistedLearningResourceImport>;
}

type InMemoryLearningResourceImportStoreOptions = {
  readonly failOn?: "event" | "projection" | "outbox";
};

export class InMemoryLearningResourceImportStore implements LearningResourceImportStore {
  private readonly events: LearningEventRecord[] = [];
  private readonly projections = new Map<string, LearningResourceProjectionRecord>();
  private readonly outbox: OutboxRecord[] = [];
  private nextId = 1;

  constructor(private readonly options: InMemoryLearningResourceImportStoreOptions = {}) {}

  async persistImportedResource(
    input: PersistLearningResourceImportInput,
  ): Promise<PersistedLearningResourceImport> {
    const resourceId = `youtube:${input.resource.metadata.videoId}`;
    const projectionKey = `${input.ctx.workspaceId}:${resourceId}`;
    const previousProjection = this.projections.get(projectionKey);
    const occurredAt = input.occurredAt ?? input.resource.provenance.fetchedAt;
    const eventId = `evt_${this.nextId++}`;
    const outboxId = `outbox_${this.nextId++}`;

    const event: LearningEventRecord = {
      eventId,
      name: EventName.LearningResourceImported,
      workspaceId: input.ctx.workspaceId,
      learnerId: input.ctx.learnerId,
      sessionId: input.ctx.sessionId,
      actorType: input.ctx.actorType,
      aggregateId: resourceId,
      occurredAt,
      payload: {
        resourceId,
        url: input.resource.metadata.url,
        title: input.resource.metadata.title,
        source: input.resource.provenance.source,
      },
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
      outboxId,
      eventId,
      eventName: EventName.LearningResourceImported,
      workspaceId: input.ctx.workspaceId,
      status: "pending",
      attempts: 0,
      createdAt: occurredAt,
      payload: {
        resourceId,
        eventId,
        workflow: "resource-import-follow-up",
      },
    };

    this.simulateWrite("event");
    this.simulateWrite("projection");
    this.simulateWrite("outbox");

    this.events.push(event);
    this.projections.set(projectionKey, projection);
    this.outbox.push(outbox);

    return { resourceId, event, projection, outbox };
  }

  snapshot(): {
    readonly events: readonly LearningEventRecord[];
    readonly projections: readonly LearningResourceProjectionRecord[];
    readonly outbox: readonly OutboxRecord[];
  } {
    return {
      events: [...this.events],
      projections: [...this.projections.values()],
      outbox: [...this.outbox],
    };
  }

  private simulateWrite(step: "event" | "projection" | "outbox"): void {
    if (this.options.failOn === step) {
      throw new Error(`Simulated ${step} write failure`);
    }
  }
}

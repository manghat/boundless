import { describe, expect, it } from "vitest";
import { InMemoryLearningResourceImportStore } from "@broadly/db";
import { ActorType, EventName, type AuthContext } from "@broadly/domain";
import { handleImportLearningResource } from "../import-learning-resource.js";

const ctx: AuthContext = {
  learnerId: "learner_1",
  workspaceId: "workspace_1",
  sessionId: "session_1",
  actorType: ActorType.Learner,
};

const resource = {
  metadata: {
    videoId: "video_1",
    url: "https://youtube.com/watch?v=video_1",
    title: "Big-O for Working Developers",
    channelName: "Broadly Labs",
    durationSeconds: 720,
    publishedAt: "2026-05-01T00:00:00.000Z",
    thumbnailUrl: "https://img.youtube.com/vi/video_1/default.jpg",
  },
  transcript: [{ text: "Big-O describes growth.", startSeconds: 0, durationSeconds: 4 }],
  transcriptAvailable: true,
  provenance: {
    source: "youtube" as const,
    fetchedAt: "2026-05-25T00:00:00.000Z",
    metadataSource: "youtube-data-api" as const,
    transcriptSource: "youtube-captions" as const,
  },
  freshness: {
    fetchedAt: "2026-05-25T00:00:00.000Z",
    staleDays: 7,
    isStale: false,
  },
};

describe("handleImportLearningResource", () => {
  it("persists a successful import as an event, current projection, and outbox record", async () => {
    const store = new InMemoryLearningResourceImportStore();

    const result = await handleImportLearningResource(ctx, { resourceUrl: resource.metadata.url }, {
      importResource: async () => ({ ok: true, resource }),
      store,
    });

    expect(result.status).toBe("accepted");
    if (result.status !== "accepted") return;
    expect(result.value.ok).toBe(true);
    if (!result.value.ok) return;
    expect(result.value.projectionVersion).toBe(1);

    const snapshot = store.snapshot();
    expect(snapshot.events).toHaveLength(1);
    expect(snapshot.events[0]).toMatchObject({
      name: EventName.LearningResourceImported,
      workspaceId: ctx.workspaceId,
      learnerId: ctx.learnerId,
      aggregateId: "youtube:video_1",
    });
    expect(snapshot.projections).toHaveLength(1);
    expect(snapshot.projections[0]).toMatchObject({
      resourceId: "youtube:video_1",
      workspaceId: ctx.workspaceId,
      projectionVersion: 1,
      title: resource.metadata.title,
    });
    expect(snapshot.outbox).toHaveLength(1);
    expect(snapshot.outbox[0]).toMatchObject({
      status: "pending",
      workspaceId: ctx.workspaceId,
      eventName: EventName.LearningResourceImported,
    });
  });

  it("rolls back event and projection writes when the outbox write fails", async () => {
    const store = new InMemoryLearningResourceImportStore({ failOn: "outbox" });

    await expect(
      handleImportLearningResource(ctx, { resourceUrl: resource.metadata.url }, {
        importResource: async () => ({ ok: true, resource }),
        store,
      }),
    ).rejects.toThrow("Simulated outbox write failure");

    expect(store.snapshot()).toEqual({
      events: [],
      projections: [],
      outbox: [],
    });
  });

  it("returns typed learner-facing import failures without writing durable success artifacts", async () => {
    const store = new InMemoryLearningResourceImportStore();

    const result = await handleImportLearningResource(ctx, { resourceUrl: resource.metadata.url }, {
      importResource: async () => ({
        ok: false,
        kind: "no-transcript",
        message: "This video does not have an available transcript.",
      }),
      store,
    });

    expect(result).toEqual({
      status: "accepted",
      value: {
        ok: false,
        kind: "no-transcript",
        message: "This video does not have an available transcript.",
      },
    });
    expect(store.snapshot()).toEqual({
      events: [],
      projections: [],
      outbox: [],
    });
  });

  it("increments the current projection version on repeated imports of the same resource", async () => {
    const store = new InMemoryLearningResourceImportStore();

    const first = await handleImportLearningResource(ctx, { resourceUrl: resource.metadata.url }, {
      importResource: async () => ({ ok: true, resource }),
      store,
    });
    const second = await handleImportLearningResource(ctx, { resourceUrl: resource.metadata.url }, {
      importResource: async () => ({ ok: true, resource }),
      store,
    });

    expect(first.status).toBe("accepted");
    expect(second.status).toBe("accepted");
    if (first.status !== "accepted" || second.status !== "accepted") return;
    expect(first.value.ok && first.value.projectionVersion).toBe(1);
    expect(second.value.ok && second.value.projectionVersion).toBe(2);
    expect(store.snapshot().projections).toHaveLength(1);
    expect(store.snapshot().events).toHaveLength(2);
    expect(store.snapshot().outbox).toHaveLength(2);
  });
});

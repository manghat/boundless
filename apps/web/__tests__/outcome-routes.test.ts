import { describe, expect, it } from "vitest";
import { ActorType, type AuthContext, type LearningResourceImportRecord } from "@broadly/domain";
import { InMemoryOpenedOutcomeStore } from "@broadly/db";
import type { LearningLibraryStore } from "@broadly/db";
import {
  handleLoadOutcomeResource,
  buildOutcomeMetadata,
  buildOutcomeResourceMetadata,
} from "@/lib/opened-outcomes/routes";
import type { OpenedLearningOutcome } from "@broadly/domain";

const ctx: AuthContext = {
  workspaceId: "ws_1",
  learnerId: "lr_1",
  sessionId: "sess_1",
  actorType: ActorType.Learner,
};

const now = new Date("2026-05-28T10:00:00Z");

const resource: LearningResourceImportRecord = {
  metadata: {
    videoId: "abc",
    url: "https://youtube.com/watch?v=abc",
    title: "Big-O for Working Developers",
    channelName: "Broadly Labs",
    durationSeconds: 720,
    publishedAt: null,
    thumbnailUrl: "https://img.youtube.com/vi/abc/default.jpg",
  },
  transcript: [{ text: "x", startSeconds: 0, durationSeconds: 1 }],
  transcriptAvailable: true,
  provenance: {
    source: "youtube",
    fetchedAt: now.toISOString(),
    metadataSource: "youtube-data-api",
    transcriptSource: "youtube-captions",
  },
  freshness: { fetchedAt: now.toISOString(), staleDays: 7, isStale: false },
};

function libraryWith(records: Record<string, LearningResourceImportRecord>): LearningLibraryStore {
  return {
    async listByWorkspace() {
      return [];
    },
    async loadResourcePayload(workspaceId, resourceId) {
      if (workspaceId !== ctx.workspaceId) return null;
      return records[resourceId] ?? null;
    },
  };
}

const snapshot = {
  selectedOutcomeId: "supported-0",
  label: "Apply asymptotic notation",
  bloomLevel: "apply",
  rationale: "Practice classifying examples.",
  refinedLabel: null,
};

async function seed() {
  const store = new InMemoryOpenedOutcomeStore();
  const { opened } = await store.openOrResume(
    ctx,
    { snapshot, startingResourceId: "youtube:abc" },
    now,
    () => "oo_1",
  );
  return { store, openedOutcomeId: opened.openedOutcomeId };
}

describe("handleLoadOutcomeResource", () => {
  it("returns the opened outcome, attachment, and resource when the attachment belongs to the outcome", async () => {
    const { store, openedOutcomeId } = await seed();
    const library = libraryWith({ "youtube:abc": resource });

    const result = await handleLoadOutcomeResource(
      ctx,
      store,
      library,
      openedOutcomeId,
      "youtube:abc",
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.opened.openedOutcomeId).toBe(openedOutcomeId);
    expect(result.attachment.resourceId).toBe("youtube:abc");
    expect(result.resource.metadata.title).toBe("Big-O for Working Developers");
  });

  it("returns not-found when the resource is not attached to the outcome", async () => {
    const { store, openedOutcomeId } = await seed();
    const library = libraryWith({ "youtube:other": resource });

    const result = await handleLoadOutcomeResource(
      ctx,
      store,
      library,
      openedOutcomeId,
      "youtube:other",
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });

  it("returns not-found when the outcome belongs to another workspace", async () => {
    const { store, openedOutcomeId } = await seed();
    const library = libraryWith({ "youtube:abc": resource });

    const result = await handleLoadOutcomeResource(
      { ...ctx, workspaceId: "ws_2" },
      store,
      library,
      openedOutcomeId,
      "youtube:abc",
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });

  it("returns not-found when the attachment exists but the resource payload is missing", async () => {
    const { store, openedOutcomeId } = await seed();
    const library = libraryWith({}); // attachment exists, payload does not

    const result = await handleLoadOutcomeResource(
      ctx,
      store,
      library,
      openedOutcomeId,
      "youtube:abc",
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });
});

const openedFixture: OpenedLearningOutcome = {
  openedOutcomeId: "oo_1",
  workspaceId: "ws_1",
  learnerId: "lr_1",
  selectedOutcomeId: "supported-0",
  label: "Apply asymptotic notation",
  refinedLabel: null,
  bloomLevel: "apply",
  rationale: "Practice classifying examples.",
  openedAt: now.toISOString(),
  updatedAt: now.toISOString(),
};

describe("buildOutcomeMetadata", () => {
  it("titles the page with the outcome label", () => {
    expect(buildOutcomeMetadata(openedFixture).title).toBe("Apply asymptotic notation");
  });

  it("prefers the refined label when present", () => {
    expect(
      buildOutcomeMetadata({ ...openedFixture, refinedLabel: "Classify algorithm complexity" }).title,
    ).toBe("Classify algorithm complexity");
  });
});

describe("buildOutcomeResourceMetadata", () => {
  it("includes both the resource title and the outcome label", () => {
    const title = buildOutcomeResourceMetadata(openedFixture, resource).title;
    expect(title).toContain("Big-O for Working Developers");
    expect(title).toContain("Apply asymptotic notation");
  });

  it("falls back to just the outcome label when the resource is unavailable", () => {
    expect(buildOutcomeResourceMetadata(openedFixture, null).title).toBe(
      "Apply asymptotic notation",
    );
  });
});

import { describe, expect, it } from "vitest";
import { ActorType } from "@broadly/domain";
import type { AuthContext, LearningResourceImportRecord } from "@broadly/domain";
import { InMemoryOpenedOutcomeStore } from "@broadly/db";
import type { LearningLibraryStore } from "@broadly/db";
import {
  handleLoadWorkbenchEntry,
  isResumed,
  buildResourceMetadata,
} from "@/lib/resource-workbench/entry";

const ctx: AuthContext = {
  workspaceId: "ws_1",
  learnerId: "lr_1",
  sessionId: "sess_1",
  actorType: ActorType.Learner,
};

const resource: LearningResourceImportRecord = {
  metadata: {
    videoId: "vid_1",
    url: "https://youtube.com/watch?v=vid_1",
    title: "Big-O for Working Developers",
    channelName: "Broadly Labs",
    durationSeconds: 720,
    publishedAt: "2026-05-01T00:00:00.000Z",
    thumbnailUrl: "https://img.youtube.com/vi/vid_1/default.jpg",
  },
  transcript: [{ text: "Big-O describes growth.", startSeconds: 0, durationSeconds: 4 }],
  transcriptAvailable: true,
  provenance: {
    source: "youtube",
    fetchedAt: "2026-05-25T00:00:00.000Z",
    metadataSource: "youtube-data-api",
    transcriptSource: "youtube-captions",
  },
  freshness: { fetchedAt: "2026-05-25T00:00:00.000Z", staleDays: 7, isStale: false },
};

function libraryWith(
  records: Record<string, LearningResourceImportRecord>,
): LearningLibraryStore {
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

describe("handleLoadWorkbenchEntry", () => {
  it("returns the resource payload and active opened outcomes when the resource exists", async () => {
    const outcomeStore = new InMemoryOpenedOutcomeStore();
    await outcomeStore.openOrResume(
      ctx,
      { snapshot, startingResourceId: "youtube:vid_1" },
      new Date("2026-05-28T10:00:00Z"),
      () => "oo_1",
    );
    const libraryStore = libraryWith({ "youtube:vid_1": resource });

    const result = await handleLoadWorkbenchEntry(
      ctx,
      libraryStore,
      outcomeStore,
      "youtube:vid_1",
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.resource.metadata.title).toBe("Big-O for Working Developers");
    expect(result.activeOutcomes).toHaveLength(1);
    expect(result.activeOutcomes[0]?.opened.openedOutcomeId).toBe("oo_1");
  });

  it("returns not-found when the resource is missing from the workspace", async () => {
    const outcomeStore = new InMemoryOpenedOutcomeStore();
    const libraryStore = libraryWith({});

    const result = await handleLoadWorkbenchEntry(
      ctx,
      libraryStore,
      outcomeStore,
      "youtube:missing",
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });

  it("returns an empty active-outcomes list when the learner has none", async () => {
    const outcomeStore = new InMemoryOpenedOutcomeStore();
    const libraryStore = libraryWith({ "youtube:vid_1": resource });

    const result = await handleLoadWorkbenchEntry(
      ctx,
      libraryStore,
      outcomeStore,
      "youtube:vid_1",
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.activeOutcomes).toEqual([]);
  });
});

describe("isResumed", () => {
  it("treats a missing resumed input as resumed (returning to a resource)", () => {
    expect(isResumed(undefined)).toBe(true);
    expect(isResumed(null)).toBe(true);
  });

  it("treats resumed=0 as a fresh import, not a resume", () => {
    expect(isResumed("0")).toBe(false);
  });

  it("treats any other resumed value as resumed", () => {
    expect(isResumed("1")).toBe(true);
  });
});

describe("buildResourceMetadata", () => {
  it("uses the resource title when the resource is available", () => {
    expect(buildResourceMetadata(resource)).toEqual({
      title: "Big-O for Working Developers",
    });
  });

  it("falls back to a generic title when the resource is missing", () => {
    expect(buildResourceMetadata(null).title).toBe("Resource Workbench");
  });
});

import { describe, expect, it, vi } from "vitest";
import { ActorType, type AuthContext } from "@broadly/domain";
import {
  InMemoryOpenedOutcomeStore,
  InMemoryOutcomeCandidateProjectionStore,
  OutcomeCandidateProjectionStatus,
} from "@broadly/db";
import type {
  LearningLibraryStore,
  LibraryEntry,
  OutcomeCandidateProjectionStore,
} from "@broadly/db";
import { handleLoadLearnerHome } from "@/lib/learner-home/home";

const ctx: AuthContext = {
  workspaceId: "ws_1",
  learnerId: "lr_1",
  sessionId: "sess_1",
  actorType: ActorType.Learner,
};

const now = new Date("2026-05-28T10:00:00Z");

function entry(resourceId: string, title: string): LibraryEntry {
  return {
    resourceId,
    workspaceId: ctx.workspaceId,
    title,
    url: `https://youtube.com/watch?v=${resourceId}`,
    channelName: "Broadly Labs",
    transcriptAvailable: true,
    importedAt: "2026-05-27T00:00:00.000Z",
    updatedAt: "2026-05-27T00:00:00.000Z",
  };
}

function libraryWith(entries: readonly LibraryEntry[]): LearningLibraryStore {
  return {
    async listByWorkspace(workspaceId) {
      return workspaceId === ctx.workspaceId ? entries : [];
    },
    async loadResourcePayload() {
      return null;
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

describe("handleLoadLearnerHome", () => {
  it("returns active outcomes and recent resources with their outcome-candidate status", async () => {
    const outcomeStore = new InMemoryOpenedOutcomeStore();
    await outcomeStore.openOrResume(
      ctx,
      { snapshot, startingResourceId: "youtube:a" },
      now,
      () => "oo_1",
    );
    const candidateStore = new InMemoryOutcomeCandidateProjectionStore();
    await candidateStore.recordGenerated(ctx, "youtube:a", { outcomes: [] }, now);
    await candidateStore.markPending(ctx, "youtube:b", now);
    const libraryStore = libraryWith([entry("youtube:a", "A"), entry("youtube:b", "B")]);

    const data = await handleLoadLearnerHome(
      ctx,
      libraryStore,
      outcomeStore,
      candidateStore,
    );

    expect(data.activeOutcomes).toHaveLength(1);
    expect(data.recentResources).toHaveLength(2);
    const a = data.recentResources.find((r) => r.resourceId === "youtube:a");
    const b = data.recentResources.find((r) => r.resourceId === "youtube:b");
    expect(a?.outcomeStatus).toBe(OutcomeCandidateProjectionStatus.Generated);
    expect(b?.outcomeStatus).toBe(OutcomeCandidateProjectionStatus.Pending);
    expect(a?.title).toBe("A");
  });

  it("returns empty collections for a learner with no outcomes or resources", async () => {
    const data = await handleLoadLearnerHome(
      ctx,
      libraryWith([]),
      new InMemoryOpenedOutcomeStore(),
      new InMemoryOutcomeCandidateProjectionStore(),
    );
    expect(data.activeOutcomes).toEqual([]);
    expect(data.recentResources).toEqual([]);
  });

  it("loads library status through a single batch call, never one read per resource (no N+1)", async () => {
    const candidateStore = new InMemoryOutcomeCandidateProjectionStore();
    await candidateStore.recordGenerated(ctx, "youtube:a", { outcomes: [] }, now);

    const batchSpy = vi.spyOn(candidateStore, "loadStatusesByResourceIds");
    const perResource = vi.spyOn(candidateStore, "loadByResourceId");

    const spied: OutcomeCandidateProjectionStore = candidateStore;
    const libraryStore = libraryWith([
      entry("youtube:a", "A"),
      entry("youtube:b", "B"),
      entry("youtube:c", "C"),
    ]);

    await handleLoadLearnerHome(
      ctx,
      libraryStore,
      new InMemoryOpenedOutcomeStore(),
      spied,
    );

    expect(batchSpy).toHaveBeenCalledTimes(1);
    expect(perResource).not.toHaveBeenCalled();
  });

  it("leaves outcomeStatus null for resources without a projection", async () => {
    const libraryStore = libraryWith([entry("youtube:a", "A")]);
    const data = await handleLoadLearnerHome(
      ctx,
      libraryStore,
      new InMemoryOpenedOutcomeStore(),
      new InMemoryOutcomeCandidateProjectionStore(),
    );
    expect(data.recentResources[0]?.outcomeStatus).toBeNull();
  });
});

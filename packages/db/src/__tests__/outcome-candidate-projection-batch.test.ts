import { describe, it, expect } from "vitest";
import { ActorType, type AuthContext } from "@broadly/domain";
import {
  InMemoryOutcomeCandidateProjectionStore,
  OutcomeCandidateProjectionStatus,
} from "../outcome-candidate-projection-store.js";

const ctx: AuthContext = {
  workspaceId: "ws_1",
  learnerId: "lr_1",
  sessionId: "sess_1",
  actorType: ActorType.Learner,
};

const now = new Date("2026-05-28T10:00:00Z");

describe("loadStatusesByResourceIds", () => {
  it("returns a status map for many resources in a single batch lookup", async () => {
    const store = new InMemoryOutcomeCandidateProjectionStore();
    await store.markPending(ctx, "youtube:a", now);
    await store.recordGenerated(ctx, "youtube:b", { outcomes: [] }, now);
    await store.recordFailed(ctx, "youtube:c", "boom", now);

    const statuses = await store.loadStatusesByResourceIds(ctx.workspaceId, [
      "youtube:a",
      "youtube:b",
      "youtube:c",
    ]);

    expect(statuses.get("youtube:a")).toBe(OutcomeCandidateProjectionStatus.Pending);
    expect(statuses.get("youtube:b")).toBe(OutcomeCandidateProjectionStatus.Generated);
    expect(statuses.get("youtube:c")).toBe(OutcomeCandidateProjectionStatus.Failed);
  });

  it("omits resources that have no projection yet", async () => {
    const store = new InMemoryOutcomeCandidateProjectionStore();
    await store.markPending(ctx, "youtube:a", now);

    const statuses = await store.loadStatusesByResourceIds(ctx.workspaceId, [
      "youtube:a",
      "youtube:never",
    ]);

    expect(statuses.has("youtube:never")).toBe(false);
    expect(statuses.get("youtube:a")).toBe(OutcomeCandidateProjectionStatus.Pending);
  });

  it("isolates statuses by workspace", async () => {
    const store = new InMemoryOutcomeCandidateProjectionStore();
    await store.markPending(ctx, "youtube:a", now);

    const statuses = await store.loadStatusesByResourceIds("ws_other", ["youtube:a"]);

    expect(statuses.size).toBe(0);
  });

  it("returns an empty map when asked for no resources", async () => {
    const store = new InMemoryOutcomeCandidateProjectionStore();
    const statuses = await store.loadStatusesByResourceIds(ctx.workspaceId, []);
    expect(statuses.size).toBe(0);
  });
});

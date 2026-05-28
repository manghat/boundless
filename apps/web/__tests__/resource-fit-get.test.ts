import { describe, it, expect } from "vitest";
import { ActorType } from "@broadly/domain";
import {
  InMemoryResourceFitProjectionStore,
  ResourceFitProjectionStatus,
} from "@broadly/db";
import { readResourceFitProjection } from "@/lib/resource-fit/handler";

const ctx = {
  workspaceId: "ws_test",
  learnerId: "lr_test",
  sessionId: "sess_test",
  actorType: ActorType.Learner,
} as const;

const outcomeSnapshot = {
  label: "Apply asymptotic notation to classify common algorithm complexities",
  bloomLevel: "apply",
  rationale: "Practice classifying examples from the video.",
};
const calibration = {
  familiarity: "some",
  intendedUse: "career",
  preferredPath: "hands-on",
  priorApplication: "some",
};

const resourceId = "youtube:fit";
const outcomeId = "abc1234567890def";

describe("readResourceFitProjection", () => {
  it("returns missing when no row exists", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    const result = await readResourceFitProjection(
      store,
      "ws_test",
      resourceId,
      outcomeId,
    );
    expect(result).toEqual({ ok: true, status: "missing" });
  });

  it("returns the pending projection shape", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(
      ctx,
      resourceId,
      outcomeId,
      outcomeSnapshot,
      calibration,
      new Date("2026-05-27T12:00:00Z"),
    );
    const result = await readResourceFitProjection(
      store,
      "ws_test",
      resourceId,
      outcomeId,
    );
    expect(result).toMatchObject({
      ok: true,
      status: ResourceFitProjectionStatus.Pending,
      projectionVersion: 1,
      outcome: outcomeSnapshot,
      calibrationSnapshot: calibration,
      fitOutput: null,
      failureMessage: null,
    });
  });

  it("isolates rows across workspaces", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(
      ctx,
      resourceId,
      outcomeId,
      outcomeSnapshot,
      calibration,
      new Date("2026-05-27T12:00:00Z"),
    );
    const result = await readResourceFitProjection(
      store,
      "ws_other",
      resourceId,
      outcomeId,
    );
    expect(result).toEqual({ ok: true, status: "missing" });
  });

  it("can return the latest resource fit as a stale fallback when the requested outcome has no row", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(
      ctx,
      resourceId,
      "older-outcome",
      outcomeSnapshot,
      calibration,
      new Date("2026-05-27T12:00:00Z"),
    );
    await store.markComputed(
      ctx,
      resourceId,
      "older-outcome",
      { wholeResourceFit: { verdict: "high" } },
      new Date("2026-05-27T12:00:01Z"),
    );

    const result = await readResourceFitProjection(
      store,
      "ws_test",
      resourceId,
      "current-outcome",
      { allowStaleFallback: true },
    );

    expect(result).toMatchObject({
      ok: true,
      status: ResourceFitProjectionStatus.Computed,
      outcomeId: "older-outcome",
      isFallbackStale: true,
      analysisSnapshot: {
        basis: {
          outcome: outcomeSnapshot,
          calibration,
        },
      },
    });
  });
});

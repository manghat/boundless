import { describe, it, expect } from "vitest";
import {
  InMemoryResourceFitProjectionStore,
  ResourceFitProjectionStatus,
  type ResourceFitProjectionOutcomeSnapshot,
  type ResourceFitProjectionCalibrationSnapshot,
} from "../resource-fit-projection-store.js";

const ctx = {
  workspaceId: "ws_1",
  learnerId: "lr_1",
  sessionId: "sess_1",
} as const;

const otherCtx = {
  workspaceId: "ws_2",
  learnerId: "lr_2",
  sessionId: "sess_2",
} as const;

const outcomeId = "abc123def4567890";
const resourceId = "youtube:xyz";

const outcomeSnapshot: ResourceFitProjectionOutcomeSnapshot = {
  label: "Apply asymptotic notation to classify common algorithm complexities",
  bloomLevel: "apply",
  rationale: "Practice classifying examples from the video.",
};

const calibration: ResourceFitProjectionCalibrationSnapshot = {
  familiarity: "some",
  intendedUse: "career",
  preferredPath: "hands-on",
  priorApplication: "some",
};

const fitOutput = {
  wholeResourceFit: { verdict: "high", rationale: "ok", confidence: "high", salvageNote: null },
  segments: [],
  topRecommendedSegmentIndexes: [],
  coverageGaps: [],
};

const now = (n: number) => new Date(`2026-05-27T12:00:${String(n).padStart(2, "0")}Z`);

describe("InMemoryResourceFitProjectionStore", () => {
  it("loadByKey returns null for an unknown key", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    expect(await store.loadByKey(ctx.workspaceId, resourceId, outcomeId)).toBeNull();
  });

  it("initPending creates a pending row, snapshotting outcome + calibration", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    const row = await store.initPending(ctx, resourceId, outcomeId, outcomeSnapshot, calibration, now(0));
    expect(row.status).toBe(ResourceFitProjectionStatus.Pending);
    expect(row.projectionVersion).toBe(1);
    expect(row.outcome).toEqual(outcomeSnapshot);
    expect(row.calibrationSnapshot).toEqual(calibration);
    expect(row.fitOutput).toBeNull();
    expect(row.computedAt).toBeNull();
  });

  it("initPending bumps the projection version when called again", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(ctx, resourceId, outcomeId, outcomeSnapshot, calibration, now(0));
    const row = await store.initPending(
      ctx,
      resourceId,
      outcomeId,
      outcomeSnapshot,
      { ...calibration, familiarity: "strong" },
      now(1),
    );
    expect(row.projectionVersion).toBe(2);
    expect(row.calibrationSnapshot.familiarity).toBe("strong");
  });

  it("markComputed sets status and stores the fit output", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(ctx, resourceId, outcomeId, outcomeSnapshot, calibration, now(0));
    const row = await store.markComputed(ctx, resourceId, outcomeId, fitOutput, now(1));
    expect(row.status).toBe(ResourceFitProjectionStatus.Computed);
    expect(row.projectionVersion).toBe(2);
    expect(row.fitOutput).toEqual(fitOutput);
    expect(row.computedAt).toBe(now(1).toISOString());
  });

  it("markFailed sets status without wiping a previous fit output", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(ctx, resourceId, outcomeId, outcomeSnapshot, calibration, now(0));
    await store.markComputed(ctx, resourceId, outcomeId, fitOutput, now(1));
    // a fresh attempt begins
    await store.initPending(ctx, resourceId, outcomeId, outcomeSnapshot, calibration, now(2));
    const row = await store.markFailed(ctx, resourceId, outcomeId, "rate limited", now(3));
    expect(row.status).toBe(ResourceFitProjectionStatus.Failed);
    expect(row.failureMessage).toBe("rate limited");
    expect(row.fitOutput).toEqual(fitOutput);
  });

  it("isolates rows across workspaces", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(ctx, resourceId, outcomeId, outcomeSnapshot, calibration, now(0));
    expect(await store.loadByKey(otherCtx.workspaceId, resourceId, outcomeId)).toBeNull();
  });

  it("requestComputation writes a ResourceFitRequested event + outbox + pending projection", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    const result = await store.requestComputation(
      ctx,
      resourceId,
      outcomeId,
      outcomeSnapshot,
      calibration,
      now(0),
    );
    expect(result.projection.status).toBe(ResourceFitProjectionStatus.Pending);
    expect(result.projection.projectionVersion).toBe(1);
    expect(result.eventId).toMatch(/.+/);
    expect(result.outboxId).toMatch(/.+/);

    const pendingOutbox = store.pendingOutbox();
    expect(pendingOutbox).toHaveLength(1);
    expect(pendingOutbox[0]).toMatchObject({
      eventName: "ResourceFitRequested",
      workspaceId: ctx.workspaceId,
      payload: {
        resourceId,
        outcomeId,
        workflow: "resource-fit-computation",
      },
    });
  });

  it("distinguishes rows by outcomeId for the same resource", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(ctx, resourceId, outcomeId, outcomeSnapshot, calibration, now(0));
    const otherOutcome = "different00000000";
    expect(await store.loadByKey(ctx.workspaceId, resourceId, otherOutcome)).toBeNull();
    await store.initPending(ctx, resourceId, otherOutcome, outcomeSnapshot, calibration, now(1));
    const first = await store.loadByKey(ctx.workspaceId, resourceId, outcomeId);
    const second = await store.loadByKey(ctx.workspaceId, resourceId, otherOutcome);
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(first!.projectionVersion).toBe(1);
    expect(second!.projectionVersion).toBe(1);
  });

  it("loads the latest row for a resource so stale guidance can remain visible after refinement", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    await store.initPending(ctx, resourceId, outcomeId, outcomeSnapshot, calibration, now(0));
    await store.markComputed(ctx, resourceId, outcomeId, fitOutput, now(1));

    const laterOutcomeId = "later00000000000";
    await store.initPending(
      ctx,
      resourceId,
      laterOutcomeId,
      { ...outcomeSnapshot, label: "Apply Big-O in code review" },
      calibration,
      now(2),
    );

    const latest = await store.loadLatestByResource(ctx.workspaceId, resourceId);
    expect(latest?.outcomeId).toBe(laterOutcomeId);
    expect(latest?.outcome.label).toBe("Apply Big-O in code review");
  });
});

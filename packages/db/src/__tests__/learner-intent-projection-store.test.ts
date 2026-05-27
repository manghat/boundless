import { describe, it, expect } from "vitest";
import type { AuthContext } from "@broadly/domain";
import {
  InMemoryLearnerIntentProjectionStore,
  type LearnerIntentCalibration,
  type LearnerIntentOutcomeSnapshot,
} from "../learner-intent-projection-store.js";

const ctx: AuthContext = {
  workspaceId: "ws_1",
  learnerId: "lr_1",
  sessionId: "sess_1",
  actorType: "learner",
};

const otherCtx: AuthContext = {
  workspaceId: "ws_2",
  learnerId: "lr_2",
  sessionId: "sess_2",
  actorType: "learner",
};

const resourceId = "youtube:xyz";

const outcome: LearnerIntentOutcomeSnapshot = {
  outcomeId: "supported-0",
  label: "Apply asymptotic notation",
  bloomLevel: "apply",
  rationale: "Practice classifying.",
  refinedLabel: null,
};

const calibration: LearnerIntentCalibration = {
  familiarity: "some",
  intendedUse: "career",
  preferredPath: "hands-on",
  priorApplication: "some",
};

describe("InMemoryLearnerIntentProjectionStore", () => {
  it("records and reloads an outcome selection", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const row = await store.recordOutcomeSelection(ctx, resourceId, outcome, [], new Date());
    expect(row.outcome).toEqual(outcome);
    expect(row.calibration).toBeNull();

    const loaded = await store.loadByResource(
      ctx.workspaceId,
      resourceId,
      ctx.learnerId,
    );
    expect(loaded?.outcome).toEqual(outcome);
  });

  it("records calibration without losing the outcome", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    await store.recordOutcomeSelection(ctx, resourceId, outcome, [], new Date());
    const row = await store.recordCalibration(ctx, resourceId, calibration, new Date());
    expect(row.outcome).toEqual(outcome);
    expect(row.calibration).toEqual(calibration);
  });

  it("records outcome without losing prior calibration", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    await store.recordCalibration(ctx, resourceId, calibration, new Date());
    const row = await store.recordOutcomeSelection(ctx, resourceId, outcome, [], new Date());
    expect(row.calibration).toEqual(calibration);
    expect(row.outcome).toEqual(outcome);
  });

  it("overwrites the outcome pick on re-selection (refined label)", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    await store.recordOutcomeSelection(ctx, resourceId, outcome, [], new Date());
    const refined: LearnerIntentOutcomeSnapshot = {
      ...outcome,
      label: "Apply Big-O in code review",
      refinedLabel: "Apply Big-O in code review",
    };
    const row = await store.recordOutcomeSelection(ctx, resourceId, refined, [], new Date());
    expect(row.outcome).toEqual(refined);
  });

  it("persists and overwrites secondary outcome ids", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    let row = await store.recordOutcomeSelection(
      ctx,
      resourceId,
      outcome,
      ["partial-0", "extension-1"],
      new Date(),
    );
    expect(row.secondaryOutcomeIds).toEqual(["partial-0", "extension-1"]);

    row = await store.recordOutcomeSelection(ctx, resourceId, outcome, ["partial-0"], new Date());
    expect(row.secondaryOutcomeIds).toEqual(["partial-0"]);
  });

  it("drops the primary id from the secondary list", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const row = await store.recordOutcomeSelection(
      ctx,
      resourceId,
      outcome,
      [outcome.outcomeId, "partial-0"],
      new Date(),
    );
    expect(row.secondaryOutcomeIds).toEqual(["partial-0"]);
  });

  it("isolates rows per (workspace, learner)", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    await store.recordOutcomeSelection(ctx, resourceId, outcome, [], new Date());
    const otherLoad = await store.loadByResource(
      otherCtx.workspaceId,
      resourceId,
      otherCtx.learnerId,
    );
    expect(otherLoad).toBeNull();
  });

  it("returns null for an unknown resource", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const row = await store.loadByResource(ctx.workspaceId, "nope", ctx.learnerId);
    expect(row).toBeNull();
  });
});

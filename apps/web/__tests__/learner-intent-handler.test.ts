import { describe, it, expect } from "vitest";
import { ActorType } from "@broadly/domain";
import { InMemoryLearnerIntentProjectionStore } from "@broadly/db";
import {
  handleRecordCalibration,
  handleRecordOutcomeSelection,
} from "@/lib/learner-intent/handler";

const ctx = {
  workspaceId: "ws_test",
  learnerId: "lr_test",
  sessionId: "sess_test",
  actorType: ActorType.Learner,
} as const;

const now = new Date("2026-05-27T12:00:00Z");

const validOutcomeBody = {
  resourceId: "youtube:abc",
  outcomeId: "supported-0",
  label: "Apply asymptotic notation",
  bloomLevel: "apply",
  rationale: "Practice classifying examples.",
  refinedLabel: null,
};

const validCalibrationBody = {
  resourceId: "youtube:abc",
  familiarity: "some",
  intendedUse: "career",
  preferredPath: "hands-on",
  priorApplication: "some",
};

describe("handleRecordOutcomeSelection", () => {
  it("rejects a body that is not an object", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordOutcomeSelection(ctx, store, now, null);
    expect(result.ok).toBe(false);
  });

  it("rejects a body missing required fields", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordOutcomeSelection(ctx, store, now, {
      ...validOutcomeBody,
      label: undefined,
    });
    expect(result.ok).toBe(false);
  });

  it("rejects a refinedLabel of the wrong type", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordOutcomeSelection(ctx, store, now, {
      ...validOutcomeBody,
      refinedLabel: 42,
    });
    expect(result.ok).toBe(false);
  });

  it("persists the outcome selection", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordOutcomeSelection(
      ctx,
      store,
      now,
      validOutcomeBody,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.projection.outcome?.outcomeId).toBe("supported-0");
    expect(result.projection.outcome?.label).toBe("Apply asymptotic notation");
  });

  it("rejects a non-string-array secondaryOutcomeIds", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordOutcomeSelection(ctx, store, now, {
      ...validOutcomeBody,
      secondaryOutcomeIds: [1, 2, 3],
    });
    expect(result.ok).toBe(false);
  });

  it("persists secondaryOutcomeIds when provided", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordOutcomeSelection(ctx, store, now, {
      ...validOutcomeBody,
      secondaryOutcomeIds: ["partial-0", "extension-1"],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.projection.secondaryOutcomeIds).toEqual(["partial-0", "extension-1"]);
  });

  it("accepts a refinedLabel string", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordOutcomeSelection(ctx, store, now, {
      ...validOutcomeBody,
      refinedLabel: "Apply Big-O in code review",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.projection.outcome?.refinedLabel).toBe("Apply Big-O in code review");
  });
});

describe("handleRecordCalibration", () => {
  it("rejects a body that is not an object", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordCalibration(ctx, store, now, "nope");
    expect(result.ok).toBe(false);
  });

  it("rejects an incomplete calibration", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordCalibration(ctx, store, now, {
      ...validCalibrationBody,
      preferredPath: undefined,
    });
    expect(result.ok).toBe(false);
  });

  it("persists a complete calibration", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const result = await handleRecordCalibration(
      ctx,
      store,
      now,
      validCalibrationBody,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.projection.calibration).toEqual({
      familiarity: "some",
      intendedUse: "career",
      preferredPath: "hands-on",
      priorApplication: "some",
    });
  });

  it("does not erase a previously-recorded outcome when calibration is recorded", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    await handleRecordOutcomeSelection(ctx, store, now, validOutcomeBody);
    const result = await handleRecordCalibration(
      ctx,
      store,
      now,
      validCalibrationBody,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.projection.outcome?.outcomeId).toBe("supported-0");
    expect(result.projection.calibration).not.toBeNull();
  });
});

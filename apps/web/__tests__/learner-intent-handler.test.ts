import { describe, it, expect } from "vitest";
import { ActorType, ResourceAttachmentState } from "@broadly/domain";
import {
  InMemoryLearnerIntentProjectionStore,
  InMemoryOpenedOutcomeStore,
} from "@broadly/db";
import {
  handleRecordCalibration,
  handleRecordOutcomeSelection,
  resolveOpenedOutcomeForLearnerIntent,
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

  it("opens or resumes an opened outcome and auto-attaches the resource when an OpenedOutcomeStore is provided", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const opened = new InMemoryOpenedOutcomeStore();

    const first = await handleRecordOutcomeSelection(
      ctx,
      store,
      now,
      validOutcomeBody,
      opened,
    );
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.opened?.openedOutcomeId).toBeTruthy();
    expect(first.attachment?.resourceId).toBe("youtube:abc");
    expect(first.attachment?.state).toBe(ResourceAttachmentState.PendingAnalysis);

    // Re-selecting the same outcome with a refined label keeps the same opened id.
    const later = new Date("2026-05-27T13:00:00Z");
    const refined = await handleRecordOutcomeSelection(
      ctx,
      store,
      later,
      { ...validOutcomeBody, refinedLabel: "Apply Big-O in code review" },
      opened,
    );
    expect(refined.ok).toBe(true);
    if (!refined.ok) return;
    expect(refined.opened?.openedOutcomeId).toBe(first.opened?.openedOutcomeId);
    expect(refined.opened?.refinedLabel).toBe("Apply Big-O in code review");

    // Re-adding the same resource does not create a duplicate attachment.
    const attachments = await opened.listAttachments(
      ctx.workspaceId,
      refined.opened!.openedOutcomeId,
    );
    expect(attachments).toHaveLength(1);
  });

  it("continues to hydrate the bridge learner_intent_projections even when an OpenedOutcomeStore is provided", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const opened = new InMemoryOpenedOutcomeStore();
    const result = await handleRecordOutcomeSelection(
      ctx,
      store,
      now,
      validOutcomeBody,
      opened,
    );
    expect(result.ok).toBe(true);
    const loaded = await store.loadByResource(
      ctx.workspaceId,
      "youtube:abc",
      ctx.learnerId,
    );
    expect(loaded?.outcome?.outcomeId).toBe("supported-0");
  });

  it("resolves the opened outcome route target for a hydrated learner intent", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const opened = new InMemoryOpenedOutcomeStore();
    const result = await handleRecordOutcomeSelection(
      ctx,
      store,
      now,
      validOutcomeBody,
      opened,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const projection = await store.loadByResource(
      ctx.workspaceId,
      "youtube:abc",
      ctx.learnerId,
    );
    expect(projection).not.toBeNull();

    const routeTarget = await resolveOpenedOutcomeForLearnerIntent(
      ctx,
      opened,
      projection!,
    );

    expect(routeTarget?.opened.openedOutcomeId).toBe(result.opened?.openedOutcomeId);
    expect(routeTarget?.attachment.resourceId).toBe("youtube:abc");
  });

  it("does not resolve a route target when the opened outcome lacks this resource attachment", async () => {
    const store = new InMemoryLearnerIntentProjectionStore();
    const opened = new InMemoryOpenedOutcomeStore();
    await handleRecordOutcomeSelection(
      ctx,
      store,
      now,
      { ...validOutcomeBody, resourceId: "youtube:other" },
      opened,
    );
    await handleRecordOutcomeSelection(ctx, store, now, validOutcomeBody);
    const projection = await store.loadByResource(
      ctx.workspaceId,
      "youtube:abc",
      ctx.learnerId,
    );
    expect(projection).not.toBeNull();

    const routeTarget = await resolveOpenedOutcomeForLearnerIntent(
      ctx,
      opened,
      projection!,
    );

    expect(routeTarget).toBeNull();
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

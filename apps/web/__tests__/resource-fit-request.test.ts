import { describe, it, expect } from "vitest";
import { ActorType } from "@broadly/domain";
import {
  InMemoryResourceFitProjectionStore,
  ResourceFitProjectionStatus,
} from "@broadly/db";
import { handleRequestResourceFit, type ResourceFitRequestBody } from "@/lib/resource-fit/handler";
import { deriveOutcomeId } from "@/lib/resource-fit/outcome-id";
import type { CalibrationState } from "@/lib/calibration";

const ctx = {
  workspaceId: "ws_test",
  learnerId: "lr_test",
  sessionId: "sess_test",
  actorType: ActorType.Learner,
} as const;

const completeCalibration: CalibrationState = {
  familiarity: "some",
  intendedUse: "career",
  preferredPath: "hands-on",
  priorApplication: "some",
};

const calibrationSnapshot = {
  familiarity: "some",
  intendedUse: "career",
  preferredPath: "hands-on",
  priorApplication: "some",
};

const validBody: ResourceFitRequestBody = {
  resourceId: "youtube:fit",
  outcome: {
    label: "Apply asymptotic notation to classify common algorithm complexities",
    bloomLevel: "apply",
    rationale: "Practice classifying examples from the video.",
  },
  calibration: completeCalibration,
};

const now = (n: number) => new Date(`2026-05-27T12:00:${String(n).padStart(2, "0")}Z`);

describe("handleRequestResourceFit", () => {
  it("rejects an incomplete calibration", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    const result = await handleRequestResourceFit(ctx, store, now(0), {
      ...validBody,
      calibration: { ...completeCalibration, familiarity: null },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe("invalid-calibration");
    }
  });

  it("rejects an outcome with an empty label", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    const result = await handleRequestResourceFit(ctx, store, now(0), {
      ...validBody,
      outcome: { ...validBody.outcome, label: "" },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe("invalid-outcome");
    }
  });

  it("rejects an unknown bloomLevel", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    const result = await handleRequestResourceFit(ctx, store, now(0), {
      ...validBody,
      outcome: { ...validBody.outcome, bloomLevel: "memorize" as never },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe("invalid-outcome");
    }
  });

  it("enqueues a fresh request on cache miss", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    const result = await handleRequestResourceFit(ctx, store, now(0), validBody);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe(ResourceFitProjectionStatus.Pending);
    expect(result.outcomeId).toBe(
      deriveOutcomeId(validBody.outcome.label, validBody.outcome.bloomLevel),
    );
    expect(store.pendingOutbox()).toHaveLength(1);
  });

  it("does NOT enqueue when a computed row with the same calibration already exists", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    // Prime a computed row at the same key with identical calibration.
    const outcomeId = deriveOutcomeId(
      validBody.outcome.label,
      validBody.outcome.bloomLevel,
    );
    await store.initPending(
      ctx,
      validBody.resourceId,
      outcomeId,
      validBody.outcome,
      calibrationSnapshot,
      now(0),
    );
    await store.markComputed(
      ctx,
      validBody.resourceId,
      outcomeId,
      { wholeResourceFit: { verdict: "high" } },
      now(1),
    );

    const result = await handleRequestResourceFit(ctx, store, now(2), validBody);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe(ResourceFitProjectionStatus.Computed);
    expect(result.cacheHit).toBe(true);
    expect(store.pendingOutbox()).toHaveLength(0);
  });

  it("enqueues a new request when calibration has changed since last computation", async () => {
    const store = new InMemoryResourceFitProjectionStore();
    const outcomeId = deriveOutcomeId(
      validBody.outcome.label,
      validBody.outcome.bloomLevel,
    );
    await store.initPending(
      ctx,
      validBody.resourceId,
      outcomeId,
      validBody.outcome,
      calibrationSnapshot,
      now(0),
    );
    await store.markComputed(
      ctx,
      validBody.resourceId,
      outcomeId,
      { wholeResourceFit: { verdict: "high" } },
      now(1),
    );

    const changed: ResourceFitRequestBody = {
      ...validBody,
      calibration: { ...completeCalibration, familiarity: "strong" as const },
    };
    const result = await handleRequestResourceFit(ctx, store, now(2), changed);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe(ResourceFitProjectionStatus.Pending);
    expect(result.cacheHit).toBe(false);
    expect(store.pendingOutbox()).toHaveLength(1);
  });
});

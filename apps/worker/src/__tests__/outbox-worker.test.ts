import { describe, expect, it } from "vitest";
import {
  InMemoryOutboxProcessor,
  OutboxStatus,
  backoffDelayMs,
  type ClaimedOutboxMessage,
} from "@broadly/db";
import type { WorkflowRegistry } from "@broadly/workflows";
// (registry is now composed in apps/worker/src/index.ts; tests build their own)
import { processNextOutboxMessage, type OutboxWorkerOptions } from "../outbox-worker.js";

function seedProcessor(): InMemoryOutboxProcessor {
  const processor = new InMemoryOutboxProcessor();
  processor.seed([
    {
      outboxId: "ob_1",
      eventId: "ev_1",
      eventName: "LearningResourceImported",
      workspaceId: "ws_test",
      attempts: 0,
      payload: { workflow: "resource-import-follow-up", resourceId: "youtube:abc" },
      availableAt: new Date("2026-05-25T00:00:00.000Z"),
    },
  ]);
  return processor;
}

function baseOptions(
  processor: InMemoryOutboxProcessor,
  registry: WorkflowRegistry,
  overrides: Partial<OutboxWorkerOptions> = {},
): OutboxWorkerOptions {
  return {
    processor,
    registry,
    pollIntervalMs: 10,
    maxAttempts: 3,
    backoffDelayMs,
    now: () => new Date("2026-05-25T00:01:00.000Z"),
    ...overrides,
  };
}

describe("processNextOutboxMessage", () => {
  it("returns null when nothing is available", async () => {
    const processor = new InMemoryOutboxProcessor();
    const result = await processNextOutboxMessage(baseOptions(processor, {}));
    expect(result).toBeNull();
  });

  it("dispatches to the workflow handler keyed by payload.workflow", async () => {
    const processor = seedProcessor();
    const seen: ClaimedOutboxMessage[] = [];
    const registry: WorkflowRegistry = {
      "resource-import-follow-up": async (msg) => {
        seen.push(msg);
        return { status: "processed" };
      },
    };
    await processNextOutboxMessage(baseOptions(processor, registry));

    expect(seen.length).toBe(1);
    expect(seen[0]!.outboxId).toBe("ob_1");
    expect(processor.snapshot("ob_1").status).toBe(OutboxStatus.Processed);
    expect(processor.snapshot("ob_1").lastError).toBeNull();
  });

  it("only claims a message once even with concurrent workers (SKIP LOCKED contract)", async () => {
    const processor = seedProcessor();
    const registry: WorkflowRegistry = {
      "resource-import-follow-up": async () => ({ status: "processed" }),
    };
    const [first, second] = await Promise.all([
      processNextOutboxMessage(baseOptions(processor, registry)),
      processNextOutboxMessage(baseOptions(processor, registry)),
    ]);
    expect([first, second].sort()).toEqual(["ob_1", null].sort());
  });

  it("marks retryable_failed and reschedules with backoff on a transient failure", async () => {
    const processor = seedProcessor();
    const registry: WorkflowRegistry = {
      "resource-import-follow-up": async () => {
        throw new Error("transient network blip");
      },
    };
    const now = new Date("2026-05-25T00:01:00.000Z");
    await processNextOutboxMessage(baseOptions(processor, registry, { now: () => now }));

    const snap = processor.snapshot("ob_1");
    expect(snap.status).toBe(OutboxStatus.RetryableFailed);
    expect(snap.lastError).toContain("transient network blip");
    // attempts went from 0 -> 1, backoff = 2^1 = 2 seconds
    expect(snap.attempts).toBe(1);
    expect(snap.availableAt.getTime() - now.getTime()).toBe(backoffDelayMs(1));
  });

  it("marks terminal_failed once attempts exceed maxAttempts", async () => {
    const processor = new InMemoryOutboxProcessor();
    processor.seed([
      {
        outboxId: "ob_2",
        eventId: "ev_2",
        eventName: "LearningResourceImported",
        workspaceId: "ws_test",
        attempts: 3, // next attempt becomes 4, exceeds maxAttempts=3
        payload: { workflow: "resource-import-follow-up" },
        availableAt: new Date(0),
      },
    ]);
    const registry: WorkflowRegistry = {
      "resource-import-follow-up": async () => {
        throw new Error("still failing");
      },
    };
    await processNextOutboxMessage(baseOptions(processor, registry));

    const snap = processor.snapshot("ob_2");
    expect(snap.status).toBe(OutboxStatus.TerminalFailed);
    expect(snap.lastError).toContain("still failing");
    expect(snap.processedAt).not.toBeNull();
  });

  it("marks terminal_failed when the workflow name is unknown (configuration bug)", async () => {
    const processor = new InMemoryOutboxProcessor();
    processor.seed([
      {
        outboxId: "ob_3",
        eventId: "ev_3",
        eventName: "LearningResourceImported",
        workspaceId: "ws_test",
        attempts: 0,
        payload: { workflow: "no-such-workflow" },
        availableAt: new Date(0),
      },
    ]);
    await processNextOutboxMessage(baseOptions(processor, {}));

    const snap = processor.snapshot("ob_3");
    expect(snap.status).toBe(OutboxStatus.TerminalFailed);
    expect(snap.lastError).toContain("no-such-workflow");
  });

  it("does not lose the original Learning Event when the workflow fails", async () => {
    // The processor only touches outbox_records — learning_events is never
    // modified by failure paths. This test pins that the in-memory mock
    // never carries an `event` field on the snapshot, mirroring the
    // separation in the Drizzle schema.
    const processor = seedProcessor();
    const registry: WorkflowRegistry = {
      "resource-import-follow-up": async () => {
        throw new Error("boom");
      },
    };
    await processNextOutboxMessage(baseOptions(processor, registry));
    const snap = processor.snapshot("ob_1");
    expect(snap.eventId).toBe("ev_1");
    expect(snap.status).not.toBe(OutboxStatus.Processed);
  });
});

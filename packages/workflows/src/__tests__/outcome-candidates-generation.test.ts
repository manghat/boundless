import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import {
  InMemoryAiTaskRunStore,
  InMemoryOutcomeCandidateProjectionStore,
  OutcomeCandidateProjectionStatus,
} from "@broadly/db";
import { captureSpans } from "@broadly/observability";
import {
  outcomeCandidateGenerationFixture,
  resourceUnderstandingFixture,
} from "@broadly/ai-tasks";
import { createResourceImportFollowUpHandler } from "../handlers/resource-import-follow-up.js";

vi.mock("../execute-task-run.js", async () => {
  const actual = await vi.importActual<typeof import("../execute-task-run.js")>("../execute-task-run.js");
  return {
    ...actual,
    executeTaskRun: vi.fn(),
  };
});

import { executeTaskRun } from "../execute-task-run.js";

const baseMessage = {
  outboxId: "ob_42",
  eventId: "ev_42",
  eventName: "LearningResourceImported",
  workspaceId: "ws_lp",
  attempts: 1,
  payload: { workflow: "resource-import-follow-up", resourceId: "youtube:abc" },
};

const projectionRow = {
  resourceId: "youtube:abc",
  title: "Big-O for Working Developers",
  channelName: "Broadly Labs",
  transcriptAvailable: true,
  transcriptText: "Big-O describes how runtime grows with input.",
  learnerId: "lr_lp",
};

class StubLoader {
  async loadByResourceId() {
    return projectionRow;
  }
}

let spans: ReturnType<typeof captureSpans>;
beforeEach(() => {
  spans = captureSpans();
  vi.mocked(executeTaskRun).mockReset();
});
afterEach(() => {
  spans.restore();
});

describe("resource-import-follow-up: outcome candidate generation", () => {
  it("writes a generated projection with monotonically increasing version on success", async () => {
    vi.mocked(executeTaskRun)
      .mockResolvedValueOnce({
        status: "succeeded",
        output: resourceUnderstandingFixture,
        run: { runId: "r1" } as never,
      })
      .mockResolvedValueOnce({
        status: "succeeded",
        output: outcomeCandidateGenerationFixture,
        run: { runId: "r2" } as never,
      });

    const outcomeStore = new InMemoryOutcomeCandidateProjectionStore();
    const handler = createResourceImportFollowUpHandler({
      aiTaskRunStore: new InMemoryAiTaskRunStore(),
      projectionLoader: new StubLoader(),
      outcomeProjectionStore: outcomeStore,
      now: () => new Date("2026-05-26T10:00:00Z"),
    });

    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("processed");

    const [projection] = outcomeStore.snapshot();
    expect(projection).toBeDefined();
    expect(projection!.status).toBe(OutcomeCandidateProjectionStatus.Generated);
    expect(projection!.projectionVersion).toBe(1);
    expect(projection!.workspaceId).toBe("ws_lp");
    expect(projection!.learnerId).toBe("lr_lp");
    expect(projection!.candidates).toMatchObject({
      supported: expect.any(Array),
      partial: expect.any(Array),
      extension: expect.any(Array),
    });
    expect(projection!.generatedAt).toBe("2026-05-26T10:00:00.000Z");

    // Calling executeTaskRun twice — once per AI task in the chain.
    expect(vi.mocked(executeTaskRun)).toHaveBeenCalledTimes(2);
  });

  it("monotonically increments projection version across repeat runs", async () => {
    vi.mocked(executeTaskRun).mockResolvedValue({
      status: "succeeded",
      output: outcomeCandidateGenerationFixture,
      run: { runId: "r" } as never,
    });
    // First call returns understanding; subsequent calls return candidates.
    vi.mocked(executeTaskRun).mockImplementation(async (_input, _ctx, deps) => {
      if (deps.task.name === "resource-understanding") {
        return { status: "succeeded", output: resourceUnderstandingFixture, run: { runId: "r" } as never };
      }
      return { status: "succeeded", output: outcomeCandidateGenerationFixture, run: { runId: "r" } as never };
    });

    const outcomeStore = new InMemoryOutcomeCandidateProjectionStore();
    const handler = createResourceImportFollowUpHandler({
      aiTaskRunStore: new InMemoryAiTaskRunStore(),
      projectionLoader: new StubLoader(),
      outcomeProjectionStore: outcomeStore,
    });

    await handler(baseMessage);
    await handler(baseMessage);
    await handler(baseMessage);

    expect(outcomeStore.snapshot()[0]!.projectionVersion).toBe(3);
  });

  it("records a failed projection and preserves prior candidates when the AI task fails", async () => {
    const outcomeStore = new InMemoryOutcomeCandidateProjectionStore();
    // Seed with a prior successful projection.
    await outcomeStore.recordGenerated(
      { workspaceId: "ws_lp", learnerId: "lr_lp", sessionId: "s", actorType: "system" },
      "youtube:abc",
      outcomeCandidateGenerationFixture as unknown as Record<string, unknown>,
      new Date("2026-05-26T09:00:00Z"),
    );
    expect(outcomeStore.snapshot()[0]!.projectionVersion).toBe(1);

    vi.mocked(executeTaskRun)
      .mockResolvedValueOnce({
        status: "succeeded",
        output: resourceUnderstandingFixture,
        run: { runId: "r1" } as never,
      })
      .mockResolvedValueOnce({
        status: "failed",
        failureClass: "provider",
        error: "gateway 503",
        run: { runId: "r2" } as never,
      });

    const handler = createResourceImportFollowUpHandler({
      aiTaskRunStore: new InMemoryAiTaskRunStore(),
      projectionLoader: new StubLoader(),
      outcomeProjectionStore: outcomeStore,
    });

    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("retryable_failure");
    expect(outcome.status === "retryable_failure" && outcome.error).toContain("gateway 503");

    const row = outcomeStore.snapshot()[0]!;
    expect(row.status).toBe(OutcomeCandidateProjectionStatus.Failed);
    expect(row.projectionVersion).toBe(2);
    expect(row.failureMessage).toContain("gateway 503");
    // Last good candidates are preserved so the UI can still render them.
    expect(row.candidates).toMatchObject({
      supported: expect.any(Array),
      partial: expect.any(Array),
      extension: expect.any(Array),
    });
  });

  it("schema failure in candidate generation maps to terminal_failure (no point retrying)", async () => {
    vi.mocked(executeTaskRun)
      .mockResolvedValueOnce({
        status: "succeeded",
        output: resourceUnderstandingFixture,
        run: { runId: "r1" } as never,
      })
      .mockResolvedValueOnce({
        status: "failed",
        failureClass: "schema",
        error: "supported was empty",
        run: { runId: "r2" } as never,
      });

    const outcomeStore = new InMemoryOutcomeCandidateProjectionStore();
    const handler = createResourceImportFollowUpHandler({
      aiTaskRunStore: new InMemoryAiTaskRunStore(),
      projectionLoader: new StubLoader(),
      outcomeProjectionStore: outcomeStore,
    });

    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("supported was empty");
  });
});

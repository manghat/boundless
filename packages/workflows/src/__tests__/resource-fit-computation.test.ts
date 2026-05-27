import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  InMemoryAiTaskRunStore,
  InMemoryResourceFitProjectionStore,
  ResourceFitProjectionStatus,
} from "@broadly/db";
import { captureSpans } from "@broadly/observability";
import { resourceFitHighFitFixture } from "@broadly/ai-tasks";
import { createResourceFitComputationHandler } from "../handlers/resource-fit-computation.js";

const baseMessage = {
  outboxId: "ob_fit_1",
  eventId: "ev_fit_1",
  eventName: "ResourceFitComputed",
  workspaceId: "ws_test",
  attempts: 1,
  payload: {
    workflow: "resource-fit-computation",
    resourceId: "youtube:fit",
    outcomeId: "outcome000000001",
  },
};

class StubLoader {
  constructor(
    private readonly rows: Record<
      string,
      {
        resourceId: string;
        title: string;
        channelName: string;
        transcriptAvailable: boolean;
        transcriptText: string | null;
        learnerId: string;
      } | null
    >,
  ) {}
  async loadByResourceId(_workspaceId: string, resourceId: string) {
    return this.rows[resourceId] ?? null;
  }
}

interface StubLoaderRow {
  resourceId: string;
  title: string;
  channelName: string;
  transcriptAvailable: boolean;
  transcriptText: string | null;
  learnerId: string;
}

const goodLoaderRow: StubLoaderRow = {
  resourceId: "youtube:fit",
  title: "Big-O explained",
  channelName: "Test",
  transcriptAvailable: true,
  transcriptText: "transcript content goes here, long enough.",
  learnerId: "lr_test",
};

const understandingScope =
  "Asymptotic notation primer with worked O(n), O(n²), O(log n) examples.";
const understandingSegments = [
  { startSeconds: 0, endSeconds: 60, summary: "Intro.", confidenceSignal: "high" as const },
  {
    startSeconds: 60,
    endSeconds: 240,
    summary: "Worked examples.",
    confidenceSignal: "high" as const,
  },
];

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

function makeDeps(opts: {
  loaderRows?: ConstructorParameters<typeof StubLoader>[0];
  fitStore?: InMemoryResourceFitProjectionStore;
  runner?: (...args: unknown[]) => unknown;
}) {
  const fitProjectionStore = opts.fitStore ?? new InMemoryResourceFitProjectionStore();
  return {
    aiTaskRunStore: new InMemoryAiTaskRunStore(),
    projectionLoader: new StubLoader(opts.loaderRows ?? {}),
    fitProjectionStore,
    understandingProvider: async (_ctx: unknown) => ({
      scope: understandingScope,
      candidateSegments: understandingSegments,
    }),
    runner: opts.runner,
  };
}

async function primeProjection(store: InMemoryResourceFitProjectionStore) {
  await store.initPending(
    { workspaceId: "ws_test", learnerId: "lr_test", sessionId: "sess_test" },
    "youtube:fit",
    "outcome000000001",
    outcomeSnapshot,
    calibration,
    new Date("2026-05-27T12:00:00Z"),
  );
}

let spans: ReturnType<typeof captureSpans>;
beforeEach(() => {
  spans = captureSpans();
});
afterEach(() => {
  spans.restore();
});

describe("resource-fit-computation handler", () => {
  it("terminal-fails when payload is missing resourceId", async () => {
    const deps = makeDeps({});
    const handler = createResourceFitComputationHandler(deps);
    const outcome = await handler({
      ...baseMessage,
      payload: { workflow: "resource-fit-computation", outcomeId: "x" },
    });
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("resourceId");
  });

  it("terminal-fails when payload is missing outcomeId", async () => {
    const deps = makeDeps({});
    const handler = createResourceFitComputationHandler(deps);
    const outcome = await handler({
      ...baseMessage,
      payload: { workflow: "resource-fit-computation", resourceId: "youtube:fit" },
    });
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("outcomeId");
  });

  it("terminal-fails when the resource projection is missing", async () => {
    const fitStore = new InMemoryResourceFitProjectionStore();
    await primeProjection(fitStore);
    const deps = makeDeps({ fitStore });
    const handler = createResourceFitComputationHandler(deps);
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("resource");
  });

  it("terminal-fails when the fit projection row is missing", async () => {
    const deps = makeDeps({ loaderRows: { "youtube:fit": goodLoaderRow } });
    const handler = createResourceFitComputationHandler(deps);
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("fit");
  });

  it("terminal-fails when the resource has no transcript", async () => {
    const fitStore = new InMemoryResourceFitProjectionStore();
    await primeProjection(fitStore);
    const deps = makeDeps({
      fitStore,
      loaderRows: {
        "youtube:fit": { ...goodLoaderRow, transcriptAvailable: false, transcriptText: null },
      },
    });
    const handler = createResourceFitComputationHandler(deps);
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("transcript");
  });

  it("markComputed is called with parsed output on AI success", async () => {
    const fitStore = new InMemoryResourceFitProjectionStore();
    await primeProjection(fitStore);
    const deps = makeDeps({
      fitStore,
      loaderRows: { "youtube:fit": goodLoaderRow },
      runner: async () => ({
        output: resourceFitHighFitFixture,
        usage: { inputTokens: 100, outputTokens: 50 },
        latencyMs: 42,
      }),
    });
    const handler = createResourceFitComputationHandler(deps);
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("processed");
    const row = await fitStore.loadByKey("ws_test", "youtube:fit", "outcome000000001");
    expect(row?.status).toBe(ResourceFitProjectionStatus.Computed);
    expect(row?.fitOutput).toEqual(resourceFitHighFitFixture);
    expect(row?.projectionVersion).toBe(2); // initPending=1, markComputed=2
  });

  it("markFailed is called and outcome is retryable on AI provider failure", async () => {
    const fitStore = new InMemoryResourceFitProjectionStore();
    await primeProjection(fitStore);
    const flake = new Error("provider timeout");
    flake.name = "TimeoutError";
    const deps = makeDeps({
      fitStore,
      loaderRows: { "youtube:fit": goodLoaderRow },
      runner: async () => {
        throw flake;
      },
    });
    const handler = createResourceFitComputationHandler(deps);
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("retryable_failure");
    const row = await fitStore.loadByKey("ws_test", "youtube:fit", "outcome000000001");
    expect(row?.status).toBe(ResourceFitProjectionStatus.Failed);
    expect(row?.failureMessage).toContain("provider timeout");
  });
});

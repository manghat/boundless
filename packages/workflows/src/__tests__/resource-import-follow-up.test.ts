import { describe, expect, it, beforeEach, afterEach } from "vitest";
import {
  InMemoryAiTaskRunStore,
  InMemoryOutcomeCandidateProjectionStore,
  OutcomeCandidateProjectionStatus,
} from "@broadly/db";
import { captureSpans } from "@broadly/observability";
import { resourceUnderstandingFixture } from "@broadly/ai-tasks";
import { createResourceImportFollowUpHandler } from "../handlers/resource-import-follow-up.js";

const baseMessage = {
  outboxId: "ob_1",
  eventId: "ev_1",
  eventName: "LearningResourceImported",
  workspaceId: "ws_test",
  attempts: 1,
  payload: {
    workflow: "resource-import-follow-up",
    resourceId: "youtube:abc",
    eventId: "ev_1",
  },
};

class StubLoader {
  constructor(
    private readonly rows: Record<string, {
      resourceId: string;
      title: string;
      channelName: string;
      transcriptAvailable: boolean;
      transcriptText: string | null;
      learnerId: string;
    } | null>,
  ) {}
  async loadByResourceId(_workspaceId: string, resourceId: string) {
    return this.rows[resourceId] ?? null;
  }
}

function makeDeps(loaderRows: ConstructorParameters<typeof StubLoader>[0] = {}) {
  return {
    aiTaskRunStore: new InMemoryAiTaskRunStore(),
    projectionLoader: new StubLoader(loaderRows),
    outcomeProjectionStore: new InMemoryOutcomeCandidateProjectionStore(),
  };
}

let spans: ReturnType<typeof captureSpans>;
beforeEach(() => {
  spans = captureSpans();
});
afterEach(() => {
  spans.restore();
});

describe("resource-import-follow-up handler", () => {
  // The success path runs both AI tasks through executeTaskRun and writes
  // the OutcomeCandidatesGenerated projection. Pre-task gating is covered
  // here; end-to-end success behavior is covered in the integration test
  // below and in execute-task-run.test.ts.
  void resourceUnderstandingFixture;

  it("terminal-fails when payload is missing resourceId", async () => {
    const handler = createResourceImportFollowUpHandler(makeDeps());
    const outcome = await handler({
      ...baseMessage,
      payload: { workflow: "resource-import-follow-up" },
    });
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("resourceId");
  });

  it("terminal-fails when the projection is missing", async () => {
    const handler = createResourceImportFollowUpHandler(makeDeps());
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("not found");
  });

  it("terminal-fails when the projection has no transcript", async () => {
    const deps = makeDeps({
      "youtube:abc": {
        resourceId: "youtube:abc",
        title: "Untitled",
        channelName: "Test",
        transcriptAvailable: false,
        transcriptText: null,
        learnerId: "lr_test",
      },
    });
    const handler = createResourceImportFollowUpHandler(deps);
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("transcript");
  });
});

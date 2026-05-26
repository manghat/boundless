import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { InMemoryAiTaskRunStore } from "@broadly/db";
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
    } | null>,
  ) {}
  async loadByResourceId(_workspaceId: string, resourceId: string) {
    return this.rows[resourceId] ?? null;
  }
}

let spans: ReturnType<typeof captureSpans>;
beforeEach(() => {
  spans = captureSpans();
});
afterEach(() => {
  spans.restore();
});

describe("resource-import-follow-up handler", () => {
  // Note: success path is covered end-to-end in execute-task-run.test.ts.
  // These handler tests focus on the pre-task gating: payload validity,
  // projection presence, and transcript availability.
  void resourceUnderstandingFixture;

  it("terminal-fails when payload is missing resourceId", async () => {
    const handler = createResourceImportFollowUpHandler({
      aiTaskRunStore: new InMemoryAiTaskRunStore(),
      projectionLoader: new StubLoader({}),
    });

    const outcome = await handler({ ...baseMessage, payload: { workflow: "resource-import-follow-up" } });
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("resourceId");
  });

  it("terminal-fails when the projection is missing", async () => {
    const handler = createResourceImportFollowUpHandler({
      aiTaskRunStore: new InMemoryAiTaskRunStore(),
      projectionLoader: new StubLoader({}),
    });
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("not found");
  });

  it("terminal-fails when the projection has no transcript", async () => {
    const handler = createResourceImportFollowUpHandler({
      aiTaskRunStore: new InMemoryAiTaskRunStore(),
      projectionLoader: new StubLoader({
        "youtube:abc": {
          resourceId: "youtube:abc",
          title: "Untitled",
          channelName: "Test",
          transcriptAvailable: false,
          transcriptText: null,
        },
      }),
    });
    const outcome = await handler(baseMessage);
    expect(outcome.status).toBe("terminal_failure");
    expect(outcome.status === "terminal_failure" && outcome.error).toContain("transcript");
  });
});

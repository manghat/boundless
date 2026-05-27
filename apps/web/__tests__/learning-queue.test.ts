import { describe, expect, it } from "vitest";
import { resourceFitHighFitFixture } from "@broadly/ai-tasks";
import {
  buildLearningQueue,
  updateLearningQueueItemState,
  type LearningQueueItem,
} from "@/lib/learning-queue";

describe("buildLearningQueue", () => {
  it("orders watch, skip, and gap next actions around the Primary Learning Outcome", () => {
    const queue = buildLearningQueue({
      resourceId: "youtube:fit",
      primaryOutcomeLabel: "Apply asymptotic notation",
      fit: resourceFitHighFitFixture,
    });

    expect(queue.map((item) => item.kind)).toEqual([
      "watch",
      "watch",
      "watch",
      "skip",
      "gap",
    ]);
    expect(queue.map((item) => item.id)).toEqual([
      "youtube:fit:watch:120-480",
      "youtube:fit:watch:540-900",
      "youtube:fit:watch:0-120",
      "youtube:fit:skip:480-540",
      "youtube:fit:gap:0",
    ]);
    expect(queue[0]).toMatchObject({
      kind: "watch",
      label: "Watch 2:00-8:00",
      rationale:
        "Directly trains the apply outcome by walking the classification motion.",
      confidence: "high",
      status: "ready",
    });
    expect(queue[3]).toMatchObject({
      kind: "skip",
      label: "Skip 8:00-9:00",
      rationale: "A 60-second sponsor break with no learning content.",
      confidence: "high",
    });
    expect(queue[4]).toMatchObject({
      kind: "gap",
      label: "Close a moderate coverage gap",
      rationale:
        "Practice problems with feedback — the learner will need exercises to verify mastery.",
    });
  });

  it("supports evidence, repair, and exploration items without changing Resource Fit ordering", () => {
    const extraItems: readonly LearningQueueItem[] = [
      {
        id: "evidence:reflection",
        kind: "evidence",
        label: "Write a reflection note",
        summary: "Show the idea in your own words.",
        rationale: "A quick note can become Learning Evidence.",
        confidence: "medium",
        status: "ready",
      },
      {
        id: "repair:case-analysis",
        kind: "repair",
        label: "Reframe average vs worst case",
        summary: "Untangle the common case-comparison mistake.",
        rationale: "This keeps the map constructive when a misconception appears.",
        confidence: "low",
        status: "ready",
      },
      {
        id: "exploration:practice-set",
        kind: "exploration",
        label: "Find a practice set",
        summary: "Look for targeted classification drills.",
        rationale: "This resource leaves practice uncovered.",
        confidence: "medium",
        status: "ready",
      },
    ];

    const queue = buildLearningQueue({
      resourceId: "youtube:fit",
      primaryOutcomeLabel: "Apply asymptotic notation",
      fit: resourceFitHighFitFixture,
      extraItems,
    });

    expect(queue.slice(0, 5).map((item) => item.kind)).toEqual([
      "watch",
      "watch",
      "watch",
      "skip",
      "gap",
    ]);
    expect(queue.slice(5).map((item) => item.kind)).toEqual([
      "evidence",
      "repair",
      "exploration",
    ]);
  });
});

describe("updateLearningQueueItemState", () => {
  it("marks a queue item complete or dismissed while preserving stable order", () => {
    const queue = buildLearningQueue({
      resourceId: "youtube:fit",
      primaryOutcomeLabel: "Apply asymptotic notation",
      fit: resourceFitHighFitFixture,
    });

    const completed = updateLearningQueueItemState(
      queue,
      "youtube:fit:watch:120-480",
      "completed",
    );
    const dismissed = updateLearningQueueItemState(
      completed,
      "youtube:fit:skip:480-540",
      "dismissed",
    );

    expect(dismissed.map((item) => item.id)).toEqual(queue.map((item) => item.id));
    expect(dismissed[0]?.status).toBe("completed");
    expect(dismissed[3]?.status).toBe("dismissed");
  });
});

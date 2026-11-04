import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isOwner: false })) };
});

const recorded = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("@/lib/learning/service", () => {
  class LearningError extends Error {
    constructor(
      message: string,
      readonly status = 400,
      readonly reason?: string,
    ) {
      super(message);
    }
  }
  return { LearningError, recordAiCall: recorded };
});

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { POST } = await import("./route");

afterEach(() => useTestTutor(null));

const post = (body: unknown) => POST(new Request("http://x/api/articulation/level", { method: "POST", body: JSON.stringify(body) }));

describe("POST /api/articulation/level: re-inferring the level for an own-words Shown By", () => {
  it("re-reads the level through the tutor, recorded as unmetered articulate usage", async () => {
    const { calls } = structuredTutor({ "statement-level": () => ({ bloom: "apply" }) });
    const res = await post({ words: "learn React", capability: "Explain when a React component re-renders", shownBy: "fixing the re-render bug in our checkout", purpose: null });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ bloom: "apply" });
    expect(JSON.stringify(calls[0]!.prompt)).toContain("fixing the re-render bug in our checkout");
    expect(recorded).toHaveBeenCalledWith("learner-1", "articulate", expect.objectContaining({ name: "statement-level" }));
  });

  it("turns away a body it can't read, without calling the model", async () => {
    const { calls } = structuredTutor({});
    const res = await post({ words: "learn React", capability: "x", shownBy: "" });
    expect(res.status).toBe(400);
    expect(calls).toHaveLength(0);
  });
});

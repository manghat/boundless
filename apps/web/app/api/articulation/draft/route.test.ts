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

const post = (body: unknown) => POST(new Request("http://x/api/articulation/draft", { method: "POST", body: JSON.stringify(body) }));

describe("POST /api/articulation/draft: the Outcome Reflection's drafts", () => {
  it("drafts through the tutor and records the call as unmetered articulate usage", async () => {
    const drafts = [
      { shownBy: "explaining to a teammate when a component re-renders", capability: "Explain when a React component re-renders", bloom: "understand" },
      { shownBy: "building a small app that fetches live data", capability: "Build a small React app that fetches live data", bloom: "create" },
    ];
    const { calls } = structuredTutor({ "statement-drafts": () => ({ drafts, oneKind: null }) });
    const res = await post({ words: "learn React", purpose: { option: "for-work" }, kind: null });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ drafts, oneKind: null });
    expect(calls.map((c) => c.name)).toEqual(["statement-drafts"]);
    expect(recorded).toHaveBeenCalledWith("learner-1", "articulate", expect.objectContaining({ name: "statement-drafts" }));
  });

  it("turns away a body it can't read, without calling the model", async () => {
    const { calls } = structuredTutor({});
    const res = await post({ words: "", purpose: null });
    expect(res.status).toBe(400);
    expect(calls).toHaveLength(0);
  });
});

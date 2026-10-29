import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isGuest: true })) };
});

const settled = vi.hoisted(() => vi.fn(async (_learnerId: string, _input: unknown) => {}));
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
  return { LearningError };
});
vi.mock("@/lib/learning/map-service", () => ({ settleSameIdea: settled }));

const { POST } = await import("./route");

const post = (body: unknown) => POST(new Request("http://x/api/map/same-idea", { method: "POST", body: JSON.stringify(body) }));

describe("POST /api/map/same-idea: the learner settles a Stack or undoes a merge", () => {
  it("passes the learner's verdict on the pair through, guests included", async () => {
    const res = await post({ aId: "con_a", bId: "con_b", verdict: "same" });
    expect(res.status).toBe(200);
    expect(settled).toHaveBeenLastCalledWith("learner-1", { aId: "con_a", bId: "con_b", verdict: "same" });
  });

  it("refuses anything that isn't a pair and a verdict", async () => {
    settled.mockClear();
    expect((await post({ aId: "con_a", verdict: "maybe" })).status).toBe(400);
    expect(settled).not.toHaveBeenCalled();
  });
});

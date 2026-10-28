import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { structuredTutor, useTestTutor } from "@/lib/ai/testing";
import { startUntangle } from "@/lib/learning/untangle";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isGuest: false, isOwner: false })) };
});

const svc = vi.hoisted(() => ({
  admitAiSession: vi.fn(async () => {}),
  getOutcomeUntangle: vi.fn(async () => null as unknown),
  createUntangle: vi.fn(),
  saveUntangle: vi.fn(async () => {}),
  sessionMayContinue: vi.fn(async () => true),
  recordAiCall: vi.fn(async () => {}),
}));

vi.mock("@/lib/learning/service", () => {
  class LearningError extends Error {
    constructor(
      message: string,
      readonly status = 400,
    ) {
      super(message);
    }
  }
  return { LearningError, ...svc };
});

const { POST } = await import("./route");
const { LearningError } = (await import("@/lib/learning/service")) as unknown as { LearningError: new (m: string, s: number) => Error };

const row = () => {
  const state = startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] });
  return { id: state.id, rev: 0, state, lastActivityAt: new Date() };
};
const call = () => POST(new Request("http://localhost/api/outcomes/out_1/untangles", { method: "POST" }), { params: Promise.resolve({ outcomeId: "out_1" }) });

const stops = [
  {
    key: "softmax",
    label: "Softmax",
    definition: "Scores to shares.",
    why: "It shares attention out.",
    role: "core",
    facts: [{ slug: "positive", statement: "Weights are positive.", premises: [], hunch: "Guess?" }],
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  svc.createUntangle.mockImplementation(async () => row());
});
afterEach(() => useTestTutor(null));

describe("POST /api/outcomes/:id/untangles (Start from the ground)", () => {
  it("is admitted against the allowance at the start, then plans the Route and waits for the learner", async () => {
    structuredTutor({ route: () => ({ stops }) });
    const res = await call();
    expect(res.status).toBe(200);
    expect(svc.admitAiSession).toHaveBeenCalledWith(expect.objectContaining({ id: "learner-1" }), "untangle");
    expect(svc.admitAiSession.mock.invocationCallOrder[0]).toBeLessThan(svc.createUntangle.mock.invocationCallOrder[0]!);
    const [, , next, stores] = svc.saveUntangle.mock.calls[0] as unknown as [string, unknown, { status: string }, unknown[]];
    expect(next.status).toBe("context");
    expect(stores).toEqual([]);
    expect(svc.recordAiCall).toHaveBeenCalledWith("learner-1", "untangle", expect.anything(), { sessionId: "unt_1" });
    expect(await res.json()).toEqual({ id: "unt_1" });
  });

  it("on Find your edge, runs Edge Finding first: the parts are planned and the first question waits", async () => {
    svc.createUntangle.mockImplementation(async (_l: string, _o: string, opts: { findEdge?: boolean }) => {
      const state = startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }, opts);
      return { id: state.id, rev: 0, state, lastActivityAt: new Date() };
    });
    const q = { factSlug: "positive", fact: "Weights are positive.", question: "Can a weight be negative?", options: ["Yes", "No"], answer: 1 };
    const { calls } = structuredTutor({ edge: () => ({ parts: [{ ...stops[0], questions: [q] }] }) });
    const res = await POST(new Request("http://localhost/api/outcomes/out_1/untangles", { method: "POST", body: JSON.stringify({ move: "find-your-edge" }) }), {
      params: Promise.resolve({ outcomeId: "out_1" }),
    });
    expect(res.status).toBe(200);
    expect(svc.createUntangle).toHaveBeenCalledWith("learner-1", "out_1", { findEdge: true });
    const [, , next] = svc.saveUntangle.mock.calls[0] as unknown as [string, unknown, { status: string }];
    expect(next.status).toBe("finding");
    expect(calls.map((c) => c.name)).toEqual(["edge"]);
  });

  it("starts nothing when the allowance refuses", async () => {
    const { calls } = structuredTutor({ route: () => ({ stops }) });
    svc.admitAiSession.mockRejectedValueOnce(new LearningError("You've used today's room.", 429));
    const res = await call();
    expect(res.status).toBe(429);
    expect(svc.createUntangle).not.toHaveBeenCalled();
    expect(calls).toHaveLength(0);
  });

  it("opens the outcome's existing Untangle instead of starting a second one", async () => {
    svc.getOutcomeUntangle.mockResolvedValueOnce(row());
    const res = await call();
    expect(await res.json()).toEqual({ id: "unt_1" });
    expect(svc.admitAiSession).not.toHaveBeenCalled();
    expect(svc.createUntangle).not.toHaveBeenCalled();
  });
});

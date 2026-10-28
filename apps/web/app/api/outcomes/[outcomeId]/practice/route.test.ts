import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { structuredTutor, useTestTutor } from "@/lib/ai/testing";
import { startPractice } from "@/lib/learning/practice";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isGuest: false, isOwner: false })) };
});

const svc = vi.hoisted(() => ({
  admitAiSession: vi.fn(async () => {}),
  getOpenPractice: vi.fn(async () => null as unknown),
  createPractice: vi.fn(),
  createStraightPractice: vi.fn(),
  savePractice: vi.fn(async () => {}),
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
  const state = startPractice({
    id: "prc_1",
    outcomeId: "out_1",
    outcomeLabel: "Explain attention",
    facts: [{ id: "f1", conceptKey: "softmax", conceptLabel: "Softmax", statement: "Weights are positive.", recent: false }],
  });
  return { id: state.id, rev: 0, state, lastActivityAt: new Date() };
};
const call = (body: unknown = { conceptKeys: ["softmax"] }) =>
  POST(new Request("http://localhost/api/outcomes/out_1/practice", { method: "POST", body: JSON.stringify(body) }), { params: Promise.resolve({ outcomeId: "out_1" }) });

const problem = () => ({ question: "A shop splits a tip by scores. What happens?", hints: ["One", "Two", "Worked"] });

beforeEach(() => {
  vi.clearAllMocks();
  svc.createPractice.mockImplementation(async () => row());
});
afterEach(() => useTestTutor(null));

describe("POST /api/outcomes/:id/practice", () => {
  it("is admitted against the allowance before anything starts, then sets the first problem", async () => {
    structuredTutor({ problem });
    const res = await call();
    expect(res.status).toBe(200);
    expect(svc.admitAiSession).toHaveBeenCalledWith(expect.objectContaining({ id: "learner-1" }), "practice");
    expect(svc.admitAiSession.mock.invocationCallOrder[0]).toBeLessThan(svc.createPractice.mock.invocationCallOrder[0]!);
    expect(svc.createPractice).toHaveBeenCalledWith("learner-1", "out_1", ["softmax"], { kind: "workspace" });
    const [, , next] = svc.savePractice.mock.calls[0] as unknown as [string, unknown, { items: { problem: unknown }[] }];
    expect(next.items[0]?.problem).toEqual(problem());
    expect(svc.recordAiCall).toHaveBeenCalledWith("learner-1", "practice", expect.anything(), { sessionId: "prc_1" });
    expect(await res.json()).toEqual({ id: "prc_1" });
  });

  it("starts on the due Facts when it comes from Worth revisiting", async () => {
    structuredTutor({ problem });
    await call({ due: true });
    expect(svc.createPractice).toHaveBeenCalledWith("learner-1", "out_1", [], { kind: "due" });
  });

  it("scopes each way in: concepts tapped on the map, a video after watching, after teaching", async () => {
    structuredTutor({ problem });
    await call({ conceptKeys: ["softmax"], from: "map" });
    expect(svc.createPractice).toHaveBeenLastCalledWith("learner-1", "out_1", ["softmax"], { kind: "map" });
    await call({ from: "video", resourceId: "res_1" });
    expect(svc.createPractice).toHaveBeenLastCalledWith("learner-1", "out_1", [], { kind: "video", resourceId: "res_1" });
    await call({ from: "taught" });
    expect(svc.createPractice).toHaveBeenLastCalledWith("learner-1", "out_1", [], { kind: "taught" });
    expect((await call({ from: "video" })).status).toBe(400);
  });

  it("Straight to practice plans the outcome first, metered against the new session, then sets the first problem", async () => {
    const stops = [{ key: "softmax", label: "Softmax", definition: "d", why: "w", role: "core", facts: [{ slug: "s", statement: "S.", premises: [], hunch: "h" }] }];
    const { calls } = structuredTutor({ route: () => ({ stops }), problem });
    svc.createStraightPractice.mockImplementation(async (_l: string, _o: string, id: string, plan: (c: unknown) => Promise<unknown>) => {
      expect(await plan({ goal: "g", gaps: [], known: [], route: [], edge: [], current: null, disputed: null, factsKept: [], evidence: [], openWrongIdeas: [], recent: [] })).toEqual(stops);
      return { ...row(), id };
    });
    const res = await call({ from: "straight" });
    expect(res.status).toBe(200);
    expect(calls.map((c) => c.name)).toEqual(["route", "problem"]);
    const id = ((await res.json()) as { id: string }).id;
    expect(svc.recordAiCall).toHaveBeenCalledWith("learner-1", "practice", expect.anything(), { sessionId: id });
    expect(svc.createPractice).not.toHaveBeenCalled();
  });

  it("starts nothing when the allowance refuses", async () => {
    const { calls } = structuredTutor({ problem });
    svc.admitAiSession.mockRejectedValueOnce(new LearningError("You've used today's room.", 429));
    const res = await call();
    expect(res.status).toBe(429);
    expect(svc.createPractice).not.toHaveBeenCalled();
    expect(calls).toHaveLength(0);
  });

  it("carries on the outcome's open session instead of starting a second one", async () => {
    svc.getOpenPractice.mockResolvedValueOnce(row());
    const res = await call();
    expect(await res.json()).toEqual({ id: "prc_1" });
    expect(svc.admitAiSession).not.toHaveBeenCalled();
  });
});

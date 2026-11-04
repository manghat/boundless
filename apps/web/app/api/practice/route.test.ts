import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { structuredTutor, useTestTutor } from "@/lib/ai/testing";
import { startPractice } from "@/lib/learning/practice";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/learning/learner-context-service", () => ({ loadLearnerContext: async () => null, placeAdditions: async (_learner: string, _session: unknown, steps: unknown) => steps, withdrawAdditions: async () => {} }));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isOwner: false })) };
});

const svc = vi.hoisted(() => ({
  admitAiSession: vi.fn(async () => {}),
  getOpenPractice: vi.fn(async () => null as unknown),
  createDeskPractice: vi.fn(),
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
vi.mock("@/lib/learning/practice-service", () => svc);

const { POST } = await import("./route");

const row = () => {
  const state = startPractice({
    id: "prc_d",
    outcomeId: null,
    outcomeLabel: "What's due across your outcomes",
    facts: [
      { id: "f1", conceptKey: "con_a", conceptLabel: "Softmax", statement: "S.", recent: false, outcomeId: "out_a" },
      { id: "f2", conceptKey: "con_b", conceptLabel: "Gradients", statement: "G.", recent: false, outcomeId: "out_b" },
    ],
    entry: { kind: "desk" },
  });
  return { id: state.id, rev: 0, state, lastActivityAt: new Date() };
};

beforeEach(() => {
  vi.clearAllMocks();
  svc.createDeskPractice.mockImplementation(async () => row());
});
afterEach(() => useTestTutor(null));

describe("POST /api/practice (the Desk band)", () => {
  it("starts one session across outcomes, admitted first, and sets the first problem", async () => {
    structuredTutor({ problem: () => ({ question: "Q?", hints: ["a", "b", "c"] }) });
    const res = await POST();
    expect(await res.json()).toEqual({ id: "prc_d" });
    expect(svc.getOpenPractice).toHaveBeenCalledWith("learner-1", null);
    expect(svc.admitAiSession.mock.invocationCallOrder[0]).toBeLessThan(svc.createDeskPractice.mock.invocationCallOrder[0]!);
    expect(svc.savePractice).toHaveBeenCalled();
  });

  it("carries on an open Desk session", async () => {
    svc.getOpenPractice.mockResolvedValueOnce(row());
    const res = await POST();
    expect(await res.json()).toEqual({ id: "prc_d" });
    expect(svc.createDeskPractice).not.toHaveBeenCalled();
  });
});

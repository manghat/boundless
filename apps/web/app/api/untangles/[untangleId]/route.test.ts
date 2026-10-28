import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { structuredTutor, useTestTutor } from "@/lib/ai/testing";
import { startUntangle, type UntangleState } from "@/lib/learning/untangle";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isGuest: false, isOwner: false })) };
});

const svc = vi.hoisted(() => ({
  admitAiSession: vi.fn(async () => {}),
  getUntangle: vi.fn(),
  saveUntangle: vi.fn(async () => {}),
  sessionMayContinue: vi.fn(async () => true),
  recordAiCall: vi.fn(async () => {}),
  acceptUntangleOffer: vi.fn(async () => {}),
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

const fact = (slug: string) => ({ slug, statement: `${slug}.`, premises: [], hunch: `${slug}?` });
const lesson = (): UntangleState => ({
  ...startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }),
  status: "lesson",
  confirmed: true,
  routes: [{ version: 1, stops: [{ key: "softmax", label: "Softmax", definition: "d", why: "w", role: "core", facts: [fact("a"), fact("b")] }] }],
  steps: [{ stopKey: "softmax", factSlug: "a", hunch: { prompt: "a?", answer: null }, teaching: null, check: null, judgement: null }],
});
const closed = (): UntangleState => ({
  ...lesson(),
  status: "closed",
  steps: lesson().steps.map((s) => ({ ...s, hunch: { ...s.hunch, answer: "" }, judgement: { verdict: "it", held: [], missing: [], creditedMove: null, misconception: "picks a winner", reply: "" } })),
  moment: { lean: "l", start: "s" },
});

const send = (event: unknown) =>
  POST(new Request("http://localhost/api/untangles/unt_1", { method: "POST", body: JSON.stringify({ event }) }), { params: Promise.resolve({ untangleId: "unt_1" }) });

let lastActivityAt = new Date();
beforeEach(() => {
  vi.clearAllMocks();
  lastActivityAt = new Date();
  svc.getUntangle.mockImplementation(async () => ({ id: "unt_1", rev: 3, state: lesson(), lastActivityAt }));
});
afterEach(() => useTestTutor(null));

const teachingAnswer = () => ({ resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q?", vocab: [] } });

describe("POST /api/untangles/:id", () => {
  it("takes the learner's hunch and returns the teaching, saving against the revision it read", async () => {
    structuredTutor({ teaching: teachingAnswer });
    const res = await send({ type: "hunch", text: "pick the biggest" });
    const body = (await res.json()) as { state: UntangleState };
    expect(body.state.steps[0]!.teaching?.check.question).toBe("q?");
    expect(svc.saveUntangle).toHaveBeenCalledWith("learner-1", expect.objectContaining({ id: "unt_1", rev: 3 }), expect.anything(), []);
    expect(svc.admitAiSession).not.toHaveBeenCalled();
  });

  it("refuses events only the tutor makes", async () => {
    const res = await send({ type: "judged", judgement: { verdict: "it", held: [], missing: [], creditedMove: null, misconception: null, reply: "" } });
    expect(res.status).toBe(400);
    expect(svc.saveUntangle).not.toHaveBeenCalled();
  });

  it("admits a resume on a later day for the remaining steps only", async () => {
    structuredTutor({ teaching: teachingAnswer });
    lastActivityAt = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    await send({ type: "hunch", text: "" });
    // Two Facts (a teaching and a check each) and the close.
    expect(svc.admitAiSession).toHaveBeenCalledWith(expect.objectContaining({ id: "learner-1" }), "untangle", { stepsLeft: 5 });
  });

  it("stores the accepted offer, and keeps a suspected wrong idea off the page", async () => {
    svc.getUntangle.mockImplementation(async () => ({ id: "unt_1", rev: 3, state: closed(), lastActivityAt }));
    const res = await send({ type: "settle-offer", accepted: true });
    const body = (await res.json()) as { state: UntangleState };
    expect(svc.acceptUntangleOffer).toHaveBeenCalledWith("learner-1", expect.objectContaining({ offerSettled: "accepted" }));
    expect(body.state.steps[0]!.judgement?.misconception).toBeNull();
  });
});

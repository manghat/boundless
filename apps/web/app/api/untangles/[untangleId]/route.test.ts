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
  openRepairBeliefs: vi.fn(async () => [] as string[]),
  priorFactModels: vi.fn(async () => new Map()),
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
vi.mock("@/lib/learning/untangle-service", () => svc);

const checkpoint = vi.hoisted(() => ({ scheduleCheckpoint: vi.fn() }));
vi.mock("@/lib/learning/checkpoint-schedule", () => checkpoint);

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

const teachingAnswer = () => ({ resolution: "r", fact: "f", because: "b", steps: [], check: {
    question: "q?",
    vocab: [],
    options: [
      { wrongIdea: null, text: "The right one", reply: "Yes." },
      { wrongIdea: "a wrong idea", text: "A wrong one", reply: "No." },
    ],
    right: 0,
  },
});

describe("POST /api/untangles/:id", () => {
  it("takes the learner's hunch and returns the teaching, saving against the revision it read", async () => {
    structuredTutor({ teaching: teachingAnswer });
    const res = await send({ type: "hunch", text: "pick the biggest" });
    const body = (await res.json()) as { state: UntangleState };
    expect(body.state.steps[0]!.teaching?.check.question).toBe("q?");
    expect(svc.saveUntangle).toHaveBeenCalledWith("learner-1", expect.objectContaining({ id: "unt_1", rev: 3 }), expect.anything(), []);
    expect(svc.admitAiSession).not.toHaveBeenCalled();
  });

  it("takes the learner's controls on a live check, and shows the tutor the Repairs open on the Route", async () => {
    const { calls } = structuredTutor({ teaching: teachingAnswer });
    svc.openRepairBeliefs.mockResolvedValueOnce(["softmax picks a winner"]);
    const checking = lesson();
    checking.steps[0] = { ...checking.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer() };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: checking, lastActivityAt }));
    const res = await send({ type: "control", control: "example" });
    const body = (await res.json()) as { state: UntangleState };
    expect(body.state.steps.map((s) => s.angle ?? null)).toEqual([null, "worked-example"]);
    expect(svc.openRepairBeliefs).toHaveBeenCalledWith("learner-1", ["softmax"]);
    expect(JSON.stringify(calls[0]!.prompt)).toContain("softmax picks a winner");
    expect((await send({ type: "control", control: "skip-it" })).status).toBe(400);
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
    // Two Facts (a teaching and a check each, and a re-teach each expected), one detour, up to three goal reads with a reopened Fact between, and the close.
    expect(svc.admitAiSession).toHaveBeenCalledWith(expect.objectContaining({ id: "learner-1" }), "untangle", { stepsLeft: 20 });
  });

  it("schedules the background checkpoint when the Untangle closes, and not before", async () => {
    structuredTutor({
      goal: () => ({ landed: true, missed: [], reply: "That holds." }),
      moment: () => ({ lean: "You leaned on the biggest score.", start: "Queries & keys starts there." }),
    });
    const lastCheck = (): UntangleState => {
      const s = lesson();
      const stop = { ...s.routes[0]!.stops[0]!, facts: [fact("a")] };
      return { ...s, routes: [{ version: 1, stops: [stop] }], steps: [{ ...s.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer() }] };
    };
    svc.getUntangle.mockImplementation(async () => ({ id: "unt_1", rev: 3, state: lastCheck(), lastActivityAt }));
    // The last Fact moved past (Move on anyway): nothing left to teach, so the learner explains the goal.
    const moved = ((await (await send({ type: "control", control: "move-on" })).json()) as { state: UntangleState }).state;
    expect(moved.status).toBe("lesson");
    expect(checkpoint.scheduleCheckpoint).not.toHaveBeenCalled();
    // Once it's explained, it closes.
    svc.getUntangle.mockImplementation(async () => ({ id: "unt_1", rev: 4, state: moved, lastActivityAt }));
    const res = await send({ type: "explain-goal", text: "It all fits." });
    expect(((await res.json()) as { state: UntangleState }).state.status).toBe("closed");
    expect(checkpoint.scheduleCheckpoint).toHaveBeenCalledWith("learner-1");

    vi.clearAllMocks();
    svc.getUntangle.mockImplementation(async () => ({ id: "unt_1", rev: 3, state: lesson(), lastActivityAt }));
    structuredTutor({ teaching: teachingAnswer });
    await send({ type: "hunch", text: "" });
    expect(checkpoint.scheduleCheckpoint).not.toHaveBeenCalled();
  });

  it("stores the accepted offer, and keeps a suspected wrong idea off the page", async () => {
    svc.getUntangle.mockImplementation(async () => ({ id: "unt_1", rev: 3, state: closed(), lastActivityAt }));
    const res = await send({ type: "settle-offer", accepted: true });
    const body = (await res.json()) as { state: UntangleState };
    expect(svc.acceptUntangleOffer).toHaveBeenCalledWith("learner-1", expect.objectContaining({ offerSettled: "accepted" }));
    expect(body.state.steps[0]!.judgement?.misconception).toBeNull();
  });

  it("takes a pick on a check with options, calls it with no judge, and keeps the options' wrong ideas off the page", async () => {
    const { calls } = structuredTutor({ teaching: teachingAnswer });
    const checking = lesson();
    checking.steps[0] = { ...checking.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer() };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: checking, lastActivityAt }));
    const res = await send({ type: "answer", answer: "", thinking: "", gut: "guessing", pick: 1 });
    const body = (await res.json()) as { state: UntangleState };
    expect(body.state.steps[0]!.judgement).toMatchObject({ verdict: "notquite", reply: "No.", misconception: null });
    expect(body.state.steps[0]!.teaching!.check.options!.every((o) => o.wrongIdea === null)).toBe(true);
    // Guessing records no wrong idea: Another go is the only model call, with no judge.
    expect(calls.map((c) => c.name)).toEqual(["teaching"]);
    expect(svc.saveUntangle).toHaveBeenCalledWith(
      "learner-1",
      expect.anything(),
      expect.anything(),
      expect.arrayContaining([expect.objectContaining({ kind: "write-evidence", evidence: expect.objectContaining({ wrongIdea: null, answered: "options" }) })]),
    );
  });

  it("asks a wrong pick's contrast with options, keeping its fix off the page until it's answered, then reads it from the pick", async () => {
    const { calls } = structuredTutor({
      teaching: teachingAnswer,
      contrastquestion: () => ({ question: "And here?", options: ["This", "That"], right: 0, fix: "The fix." }),
      freshcheck: () => teachingAnswer().check,
      // The thinking on the contrast is read before the fresh check: it may ask for own words (#238).
      nextplan: () => ({ angle: null, belief: null, ownWords: false }),
    });
    const checking = lesson();
    checking.steps[0] = { ...checking.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer() };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: checking, lastActivityAt }));
    const asked = (await (await send({ type: "answer", answer: "", thinking: "", gut: "sure", pick: 1 })).json()) as { state: UntangleState };
    const contrast = asked.state.steps[0]!.contrast!;
    expect(contrast).toMatchObject({ question: "And here?", answer: null, fix: null });
    expect([...contrast.options!].sort()).toEqual(["That", "This"]);
    expect(calls.map((c) => c.name)).toEqual(["contrastquestion"]);

    const stored = (svc.saveUntangle.mock.calls.at(-1) as unknown[])[2] as UntangleState;
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 4, state: stored, lastActivityAt }));
    const right = stored.steps[0]!.contrast!.right!;
    const answered = (await (await send({ type: "contrast-answer", text: "", pick: right, thinking: "oh" })).json()) as { state: UntangleState };
    expect(answered.state.steps[0]!.contrast).toMatchObject({ outcome: "broke", fix: "The fix.", thinking: "oh" });
    expect(answered.state.steps.at(-1)).toMatchObject({ recheck: true });
  });

  it("takes a hunch's pick, or I don't know", async () => {
    structuredTutor({ teaching: teachingAnswer });
    const guessing = lesson();
    guessing.steps[0] = { ...guessing.steps[0]!, hunch: { prompt: "a?", answer: null, options: ["One", "Two"] } };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: guessing, lastActivityAt }));
    const res = await send({ type: "hunch", text: "", pick: null });
    const body = (await res.json()) as { state: UntangleState };
    expect(body.state.steps[0]!.hunch).toMatchObject({ pick: null, answer: "" });
    expect((await send({ type: "hunch", text: "", pick: 9 })).status).toBe(400);
  });
});

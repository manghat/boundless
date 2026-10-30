import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { structuredTutor, useTestTutor } from "@/lib/ai/testing";
import { startUntangle, type UntangleState } from "@/lib/learning/untangle";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isGuest: false, isOwner: false })) };
});

/** The build's meter: records each call, then is closed once. */
const meter = vi.hoisted(() => ({ record: vi.fn(), close: vi.fn(async () => {}) }));

const svc = vi.hoisted(() => ({
  admitAiSession: vi.fn(async () => {}),
  getUntangle: vi.fn(),
  /** Stores the state as given, and returns it as stored. */
  saveUntangle: vi.fn(async (_learnerId: string, _row: unknown, next: UntangleState, _stores: unknown[]) => next),
  sessionMayContinue: vi.fn(async () => true),
  recordAiCall: vi.fn(async () => {}),
  acceptUntangleOffer: vi.fn(async () => {}),
  openRepairBeliefs: vi.fn(async () => [] as string[]),
  priorFactModels: vi.fn(async () => new Map()),
  tryAiBudget: vi.fn(async (): Promise<{ record: (call: unknown) => void; close: () => Promise<void> } | null> => meter),
  storeHtmlBuild: vi.fn(async () => true),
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

const scheduled = vi.hoisted(() => [] as (() => unknown)[]);
vi.mock("next/server", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/server")>()), after: (fn: () => unknown) => scheduled.push(fn) }));
const html = vi.hoisted(() => ({ buildHtmlInteractive: vi.fn(async (): Promise<unknown> => ({ html: "<!doctype html><html></html>" })) }));
vi.mock("@/lib/interactives/html/build", () => html);

const { GET, POST, maxDuration } = await import("./route");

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
  scheduled.length = 0;
  vi.unstubAllEnvs();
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
});

describe("the generated-HTML fallback (#247)", () => {
  const runScheduled = async () => {
    for (const fn of scheduled.splice(0)) await fn();
  };
  const savedState = () => (svc.saveUntangle.mock.calls.at(-1) as unknown as [string, unknown, UntangleState])[2];
  /** The learner presses Let me play with it on a live check; the re-teach is step 1. */
  const play = async () => {
    const checking = lesson();
    checking.steps[0] = { ...checking.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer() };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: checking, lastActivityAt }));
    return send({ type: "control", control: "play" });
  };

  it("with the flag off, schedules nothing and writes no new fields", async () => {
    structuredTutor({ teaching: teachingAnswer });
    const body = (await (await play()).json()) as { state: UntangleState };
    expect(scheduled).toHaveLength(0);
    expect(Object.keys(body.state.steps[1]!)).not.toContain("htmlPending");
    expect(Object.keys(savedState().steps[1]!)).not.toContain("htmlPending");
    expect(svc.tryAiBudget).not.toHaveBeenCalled();
  });

  it("with the flag on and a kit widget on the teaching, schedules nothing", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    const { derivative } = await import("@/lib/interactives/fixtures/prototype");
    structuredTutor({ teaching: () => ({ ...teachingAnswer(), interactive: derivative }) });
    const body = (await (await play()).json()) as { state: UntangleState };
    expect(scheduled).toHaveLength(0);
    expect(body.state.steps[1]!.htmlPending).toBeUndefined();
  });

  it("never builds for a first teaching, though the kit gave no widget: the learner didn't ask to play", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    structuredTutor({ teaching: teachingAnswer });
    const body = (await (await send({ type: "hunch", text: "pick the biggest" })).json()) as { state: UntangleState };
    expect(body.state.steps[0]!.teaching?.check.question).toBe("q?");
    expect(body.state.steps[0]!.htmlPending).toBeUndefined();
    expect(scheduled).toHaveLength(0);
  });

  it("where Let me play with it found no widget, returns the words at once marked pending, then builds in the background and stores the build", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    structuredTutor({ teaching: teachingAnswer });
    const body = (await (await play()).json()) as { state: UntangleState };
    const played = body.state.steps[1]!;
    expect(played.angle).toBe("interactive");
    expect(played.instead).not.toBeUndefined();
    expect(played.teaching?.check.question).toBe("q?");
    expect(played.htmlPending).toBe(true);
    expect(savedState().steps[1]!.htmlPending).toBe(true);
    expect(html.buildHtmlInteractive).not.toHaveBeenCalled();
    expect(scheduled).toHaveLength(1);

    await runScheduled();
    expect(svc.tryAiBudget).toHaveBeenCalledWith(expect.objectContaining({ id: "learner-1" }), "interactive", { sessionId: "unt_1" });
    expect(html.buildHtmlInteractive).toHaveBeenCalledWith(expect.objectContaining({ fact: "a.", record: expect.any(Function) }));
    const brief = (html.buildHtmlInteractive.mock.calls[0] as unknown as [{ brief: string }])[0].brief;
    expect(brief).toContain("f");
    expect(brief).not.toContain("q?");
    expect(svc.storeHtmlBuild).toHaveBeenCalledWith("learner-1", "unt_1", 1, { html: "<!doctype html><html></html>" });
  });

  it("returns the state as stored, with a build that landed meanwhile carried over, never the pending one from before", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    structuredTutor({ judgement: () => ({ verdict: "partly", held: ["h"], missing: ["m"], creditedMove: null, misconception: null, reply: "r" }), teaching: teachingAnswer });
    const checking = lesson();
    checking.steps[0] = { ...checking.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer(), htmlPending: true };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: checking, lastActivityAt }));
    // The build landed between this request's read and its save: the store carries it over.
    svc.saveUntangle.mockImplementationOnce(async (_l: string, _r: unknown, next: UntangleState) => {
      const { htmlPending: _p, ...rest } = next.steps[0]!;
      return { ...next, steps: [{ ...rest, htmlInteractive: "<html>built</html>" }, ...next.steps.slice(1)] };
    });
    const body = (await (await send({ type: "answer", answer: "a", thinking: "", gut: null })).json()) as { state: UntangleState };
    expect(body.state.steps[0]!.htmlInteractive).toBe("<html>built</html>");
    expect(body.state.steps[0]!.htmlPending).toBeUndefined();
  });

  it("stamps when the step was marked pending, and gives the route long enough to build", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    structuredTutor({ teaching: teachingAnswer });
    const before = Date.now();
    const body = (await (await play()).json()) as { state: UntangleState };
    const since = Date.parse(body.state.steps[1]!.htmlPendingSince!);
    expect(since).toBeGreaterThanOrEqual(before - 1000);
    expect(savedState().steps[1]!.htmlPendingSince).toBe(body.state.steps[1]!.htmlPendingSince);
    expect(maxDuration).toBe(300);
  });

  it("closes the build's meter once it's done, and when the build throws", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    structuredTutor({ teaching: teachingAnswer });
    await play();
    await runScheduled();
    expect(html.buildHtmlInteractive).toHaveBeenCalledWith(expect.objectContaining({ record: meter.record }));
    expect(meter.close).toHaveBeenCalledTimes(1);

    meter.close.mockClear();
    html.buildHtmlInteractive.mockRejectedValueOnce(new Error("killed"));
    structuredTutor({ teaching: teachingAnswer });
    await play();
    await runScheduled();
    expect(meter.close).toHaveBeenCalledTimes(1);
    expect(svc.storeHtmlBuild).toHaveBeenLastCalledWith("learner-1", "unt_1", 1, { dropped: "run", detail: expect.stringContaining("killed") });
  });

  it("reads a build pending for over five minutes as dropped for time", async () => {
    const stale = lesson();
    stale.steps[0] = { ...stale.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer(), htmlPending: true, htmlPendingSince: new Date(Date.now() - 6 * 60 * 1000).toISOString() };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: stale, lastActivityAt }));
    const res = await GET(new Request("http://localhost/api/untangles/unt_1"), { params: Promise.resolve({ untangleId: "unt_1" }) });
    const body = (await res.json()) as { state: UntangleState };
    expect(body.state.steps[0]!.htmlPending).toBeUndefined();
    expect(body.state.steps[0]!.htmlDropped).toMatchObject({ reason: "timeout" });
  });

  it("stores a dropped build with its reason and detail", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    html.buildHtmlInteractive.mockResolvedValueOnce({ dropped: "vision", detail: "labels overlap" });
    structuredTutor({ teaching: teachingAnswer });
    await play();
    await runScheduled();
    expect(svc.storeHtmlBuild).toHaveBeenCalledWith("learner-1", "unt_1", 1, { dropped: "vision", detail: "labels overlap" });
  });

  it("skips quietly when the learner's pool can't cover a build: no model call, no error", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    svc.tryAiBudget.mockResolvedValueOnce(null);
    structuredTutor({ teaching: teachingAnswer });
    const res = await play();
    expect(res.status).toBe(200);
    await runScheduled();
    expect(html.buildHtmlInteractive).not.toHaveBeenCalled();
    expect(svc.storeHtmlBuild).toHaveBeenCalledWith("learner-1", "unt_1", 1, { dropped: "budget", detail: expect.any(String) });
  });

  it("doesn't build on a re-teach through another angle", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    structuredTutor({ teaching: teachingAnswer });
    const checking = lesson();
    checking.steps[0] = { ...checking.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer() };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: checking, lastActivityAt }));
    await send({ type: "control", control: "example" });
    expect(scheduled).toHaveLength(0);
  });

  it("serves only the asked-for steps' builds when polled lightly, with a build pending too long read as dropped", async () => {
    const polled = lesson();
    const taught = { ...polled.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer() };
    polled.steps = [
      { ...taught, htmlInteractive: "<html>built</html>" },
      { ...taught, htmlPending: true, htmlPendingSince: new Date().toISOString() },
      { ...taught, htmlPending: true, htmlPendingSince: new Date(Date.now() - 6 * 60 * 1000).toISOString() },
      { ...taught, htmlInteractive: "<html>not asked for</html>" },
    ];
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: polled, lastActivityAt }));
    const res = await GET(new Request("http://localhost/api/untangles/unt_1?builds=0,1,2,9"), { params: Promise.resolve({ untangleId: "unt_1" }) });
    const body = (await res.json()) as Record<string, unknown>;
    expect(body).toEqual({
      builds: [
        { step: 0, html: "<html>built</html>" },
        { step: 1, pending: true },
        { step: 2, dropped: "timeout", detail: expect.any(String) },
      ],
    });
  });

  it("serves the state for polling while a build is pending", async () => {
    const pending = lesson();
    pending.steps[0] = { ...pending.steps[0]!, hunch: { prompt: "a?", answer: "" }, teaching: teachingAnswer(), htmlInteractive: "<html></html>" };
    svc.getUntangle.mockImplementationOnce(async () => ({ id: "unt_1", rev: 3, state: pending, lastActivityAt }));
    const res = await GET(new Request("http://localhost/api/untangles/unt_1"), { params: Promise.resolve({ untangleId: "unt_1" }) });
    const body = (await res.json()) as { state: UntangleState };
    expect(body.state.steps[0]!.htmlInteractive).toBe("<html></html>");
  });
});

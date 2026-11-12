import { describe, expect, it } from "vitest";
import { startUntangle, type UntangleState, type UntangleStep } from "@/lib/learning/untangle";
import type { MapNode } from "@/lib/learning/schemas";
import { advanceAfter, afterAMiss, againLine, edgeView, firstMoveCard, heldBack, instantCall, joinedRegion, lessonStack, routeRail, untangleContinue, untangleMap, untangleWait } from "./view-model";

describe("what an Untangle waits on", () => {
  it("names the model work each move sets off", () => {
    expect(untangleWait({ type: "confirm-route" }, context())).toBe("teaching");
    expect(untangleWait({ type: "hunch", text: "" }, lesson())).toBe("teaching");
    expect(untangleWait({ type: "answer", answer: "a", thinking: "", gut: null }, openCheck())).toBe("judging");
    expect(untangleWait({ type: "report", step: 0, about: "teaching", reason: "teaching-wrong", note: "" }, lesson())).toBeNull();
    expect(untangleWait({ type: "edge-skip" }, context())).toBe("route");
    expect(untangleWait({ type: "control", control: "differently" }, lesson())).toBe("reteach");
    expect(untangleWait({ type: "control", control: "example" }, lesson())).toBe("reteach");
    expect(untangleWait({ type: "control", control: "lost" }, lesson())).toBe("reteach");
    expect(untangleWait({ type: "explain-goal", text: "It fits." }, lesson())).toBe("goal");
    expect(untangleWait({ type: "goal-stop" }, lesson())).toBe("moment");
  });

  it("on Carry on with the goal explained, says it's reading the explanation; with it unexplained, waits on no one", () => {
    expect(untangleWait({ type: "resume" }, { ...lesson(), goal: [{ afterStep: 2, answer: "It fits.", read: null }] })).toBe("goal");
    expect(untangleWait({ type: "resume" }, { ...lesson(), goal: [{ afterStep: 2, answer: null, read: null }] })).toBeNull();
  });

  it("on Carry on with a re-teach waiting, says it's finding another way in", () => {
    const state = lesson();
    state.steps.push({ ...state.steps[0]!, hunch: { prompt: "?", answer: "" }, judgement: null, angle: "picture" });
    expect(untangleWait({ type: "resume" }, state)).toBe("reteach");
  });

  it("on Carry on, picks up where the state is waiting", () => {
    expect(untangleWait({ type: "resume" }, { ...context(), status: "planning" })).toBe("route");
    expect(untangleWait({ type: "resume" }, { ...context(), status: "finding" })).toBe("edge");
    const teach = lesson();
    teach.steps[1]!.hunch.answer = "a guess";
    expect(untangleWait({ type: "resume" }, teach)).toBe("teaching");
  });
});

const fact = (slug: string) => ({ slug, statement: `${slug} statement.`, premises: [], hunch: `${slug}?` });
const stop = (key: string, facts = [fact(`${key}-1`)]) => ({ key, label: key, definition: "d", why: `why ${key}`, role: "core" as const, facts });

const context = (held: UntangleState["held"] = {}): UntangleState => ({
  ...startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held, known: [] }),
  status: "context",
  routes: [{ version: 1, stops: [stop("dot-product"), stop("softmax", [fact("s-1"), fact("s-2")]), stop("queries-keys")] }],
});

const judged = { verdict: "it" as const, held: [], missing: [], creditedMove: null, misconception: null, reply: "" };
const lesson = (): UntangleState => ({
  ...context(),
  status: "lesson",
  confirmed: true,
  dropped: ["queries-keys"],
  steps: [
    { stopKey: "dot-product", factSlug: "dot-product-1", hunch: { prompt: "?", answer: "" }, teaching: null, check: null, judgement: judged },
    { stopKey: "softmax", factSlug: "s-1", hunch: { prompt: "?", answer: null }, teaching: null, check: null, judgement: null },
  ],
});

/** The lesson with its latest step on an open-answer check. */
const openCheck = (): UntangleState => {
  const state = lesson();
  const teaching = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q?", vocab: [] } };
  state.steps = [...state.steps.slice(0, -1), { ...state.steps.at(-1)!, hunch: { prompt: "?", answer: "" }, teaching }];
  return state;
};

const goal: MapNode = { id: "goal", label: "Explain attention", description: "Explain attention", role: "goal", bloom: "apply", coverage: "covered" };
const held: MapNode = { id: "dot-product", label: "Dot product", description: "w", role: "prerequisite", bloom: "apply", coverage: "covered" };

describe("the context screen's map", () => {
  it("previews the Route as ghost nodes beside what's already on the map, joining nothing", () => {
    const m = untangleMap(context(), { nodes: [goal, held], edges: [], progress: { "dot-product": { state: "demonstrated", evidenceIds: [], updatedAt: "" } } });
    expect(m.nodes.map((n) => n.id)).toEqual(["goal", "dot-product", "softmax", "queries-keys"]);
    expect(m.ghostIds).toEqual(["softmax", "queries-keys"]);
    expect(m.states["dot-product"]).toBe("demonstrated");
    expect(m.edges).toEqual([
      { from: "dot-product", to: "softmax", type: "prerequisite" },
      { from: "softmax", to: "queries-keys", type: "prerequisite" },
      { from: "queries-keys", to: "goal", type: "part-of" },
    ]);
  });

  it("with no map yet, stands the goal up from the outcome itself", () => {
    const m = untangleMap(context(), { nodes: [], edges: [], progress: {} });
    expect(m.nodes[0]).toMatchObject({ id: "goal", role: "goal", label: "Explain attention" });
  });

  it("once confirmed, draws the region as stored, with stops off the route set aside", () => {
    const m = untangleMap(lesson(), { nodes: [goal, held], edges: [], progress: {} });
    expect(m.ghostIds).toEqual([]);
    expect(m.nodes.map((n) => n.id)).toEqual(["goal", "dot-product"]);
    expect(m.fadedIds).toEqual(["queries-keys"]);
  });
});

describe("the map beside the lesson", () => {
  const region = { nodes: [goal, held], edges: [], progress: {} };

  it("draws the confirmed stops joined to the goal", () => {
    const r = joinedRegion(region, lesson());
    expect(r.nodes.map((n) => n.id)).toEqual(["goal", "dot-product", "softmax"]);
    expect(r.edges).toEqual([{ from: "softmax", to: "goal", type: "part-of" }]);
  });

  it("gains a detour's stop mid-session, as a prerequisite of the stop it stepped down from", () => {
    const before = joinedRegion(region, lesson());
    const state = lesson();
    state.routes = [...state.routes, { version: 2, stops: [stop("dot-product"), { ...stop("ratios"), role: "prerequisite" as const }, ...state.routes[0]!.stops.slice(1)] }];
    state.detours = [{ stopKey: "softmax", factSlug: "s-1", need: null, at: 1, status: "inserted", stop: "ratios" }];
    const r = joinedRegion(before, state);
    expect(r.nodes.map((n) => n.id)).toEqual(["goal", "dot-product", "softmax", "ratios"]);
    expect(r.edges).toEqual([
      { from: "softmax", to: "goal", type: "part-of" },
      { from: "ratios", to: "softmax", type: "prerequisite" },
    ]);
  });

  it("keeps a stop a cancelled detour took off the Route, faded", () => {
    const state = lesson();
    state.routes = [...state.routes, { version: 2, stops: [stop("dot-product"), { ...stop("ratios"), role: "prerequisite" as const }, ...state.routes[0]!.stops.slice(1)] }];
    state.detours = [{ stopKey: "softmax", factSlug: "s-1", need: null, at: 1, status: "inserted", stop: "ratios" }];
    const during = joinedRegion(region, state);
    const cancelled = { ...state, detours: [{ ...state.detours[0]!, status: "cancelled" as const }], dropped: [...state.dropped, "ratios"] };
    const r = joinedRegion(during, cancelled);
    expect(r.nodes.map((n) => n.id)).toContain("ratios");
    expect(untangleMap(cancelled, r).fadedIds).toContain("ratios");
  });
});

describe("the Route rail", () => {
  it("works out the current stop from the latest step, keeps Facts kept under their stop, and marks stops off the route", () => {
    expect(routeRail(lesson())).toEqual([
      { key: "dot-product", label: "dot-product", why: "why dot-product", status: "taught", factsKept: ["dot-product-1 statement."], again: false, detour: false },
      { key: "softmax", label: "softmax", why: "why softmax", status: "here", factsKept: [], again: false, detour: false },
      { key: "queries-keys", label: "queries-keys", why: "why queries-keys", status: "off", factsKept: [], again: false, detour: false },
    ]);
  });

  it("shows another go on the current stop, with no count, and each Fact kept once", () => {
    const state = lesson();
    const miss = { ...judged, verdict: "partly" as const };
    const teaching = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q?", vocab: [] } };
    const check = { answer: "a", thinking: "", gut: null, dontKnow: false };
    state.steps = [
      { ...state.steps[0]!, teaching, check, judgement: miss },
      { ...state.steps[0]!, teaching, judgement: null, angle: "worked-example" },
    ];
    const rail = routeRail(state);
    expect(rail[0]).toMatchObject({ status: "here", again: true, factsKept: ["dot-product-1 statement."] });
    expect(rail[1]).toMatchObject({ again: false });
    state.steps[1] = { ...state.steps[1]!, check, judgement: judged };
    expect(routeRail(state)[0]).toMatchObject({ status: "taught", again: false, factsKept: ["dot-product-1 statement."] });
  });

  it("says a stop is already held when the learner demonstrated it", () => {
    expect(routeRail(context({ softmax: "demonstrated" })).map((s) => s.status)).toEqual(["ahead", "held", "ahead"]);
  });

  it("marks a foundation stop a detour put in, and only while it was put in", () => {
    const state = lesson();
    state.detours = [{ stopKey: "softmax", factSlug: "softmax-1", need: null, at: 1, status: "inserted", stop: "dot-product" }];
    expect(routeRail(state).map((s) => s.detour)).toEqual([true, false, false]);
    state.detours = [{ ...state.detours[0]!, status: "skipped" }];
    expect(routeRail(state).map((s) => s.detour)).toEqual([false, false, false]);
  });
});

describe("the First Move card", () => {
  const calibration = { familiarity: "new" as const, intent: "curious" as const, path: "thorough" as const };

  it("suggests one move on a goal-first outcome, with the others a tap away", () => {
    expect(firstMoveCard({ outcomeId: "out_1", calibration, goalFirst: true }, null)).toMatchObject({
      kind: "choose",
      suggested: { move: "from-the-ground", label: "Start from the ground", ready: true },
      others: [
        { move: "find-your-edge", ready: true },
        { move: "straight-to-practice", ready: true },
        { move: "find-something-to-watch", ready: true },
      ],
    });
  });

  it("offers nothing on a video outcome that hasn't started an Untangle", () => {
    expect(firstMoveCard({ outcomeId: "out_1", calibration, goalFirst: false }, null)).toBeNull();
  });

  it("names Edge Finding on Continue while it's still finding the edge", () => {
    const finding = startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }, { findEdge: true });
    expect(firstMoveCard({ outcomeId: "out_1", calibration, goalFirst: true }, finding)).toMatchObject({ label: "Continue · finding your edge" });
  });

  it("turns into one Continue for an Untangle in progress, naming its stop", () => {
    expect(firstMoveCard({ outcomeId: "out_1", calibration, goalFirst: true }, lesson())).toEqual({
      kind: "continue",
      href: "/o/out_1/untangle/unt_1",
      label: "Continue · softmax",
    });
  });
});

describe("Continue, wherever the Untangle is found again", () => {
  it("names the stop in hand for the Desk tile, the queue item and the concept's card", () => {
    expect(untangleContinue(lesson())).toEqual({
      href: "/o/out_1/untangle/unt_1",
      label: "Continue · softmax",
      stopKey: "softmax",
      why: "Your Untangle picks up at softmax.",
    });
  });

  it("waits on the Route before naming a stop, and goes quiet once the Untangle has closed", () => {
    expect(untangleContinue(context())).toEqual({ href: "/o/out_1/untangle/unt_1", label: "Continue your Untangle", stopKey: null, why: "Your route is waiting for a yes." });
    expect(untangleContinue({ ...lesson(), status: "closed" })).toBeNull();
  });
});

describe("Edge Finding's view", () => {
  const q = (slug: string) => ({ factSlug: slug, fact: "f", question: `${slug}?`, options: ["a", "b"], answer: 0 });
  const part = (key: string) => ({ key, label: key, definition: "d", why: "w", role: "core" as const, questions: [q(`edge-${key}-1`), q(`edge-${key}-2`)] });
  const finding = (): UntangleState => ({
    ...startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }, { findEdge: true }),
    edge: { parts: [part("softmax"), part("scaling")], skipped: false, answers: [{ partKey: "softmax", factSlug: "edge-softmax-1", choice: null, thinking: "" }] },
  });

  it("shows progress as parts of the goal located, Broadly's confidence in words, and the question being asked", () => {
    expect(edgeView(finding())).toEqual({
      located: 1,
      total: 2,
      overall: "sketched",
      parts: [
        { key: "softmax", label: "softmax", located: "edge", confidence: "sketched" },
        { key: "scaling", label: "scaling", located: null, confidence: "foggy" },
      ],
      question: { partLabel: "scaling", question: "edge-scaling-1?", options: ["a", "b"] },
    });
  });

  it("is nothing on an Untangle that didn't find its edge", () => {
    expect(edgeView(context())).toBeNull();
  });
});

describe("a check with options", () => {
  const options = [
    { text: "Right one", wrongIdea: null, reply: "Yes, because." },
    { text: "Wrong one", wrongIdea: null, reply: "No: here's why." },
  ];
  const optionStep = () => {
    const state = lesson();
    const teaching = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q?", vocab: [], options, right: 0 } };
    state.steps = [...state.steps.slice(0, -1), { ...state.steps.at(-1)!, hunch: { prompt: "?", answer: "" }, teaching, check: null, judgement: null }];
    return state;
  };

  it("shows a wrong pick's call and its option's reply at once, before Broadly answers", () => {
    const step = optionStep().steps.at(-1)!;
    expect(instantCall(step, 1)).toEqual({ verdict: "notquite", reply: "No: here's why." });
    expect(instantCall(step, null)).toEqual({ verdict: "edge", reply: "" });
  });

  it("waits on Broadly for a right pick, which thinking may still lower, and for an open check", () => {
    const state = optionStep();
    expect(instantCall(state.steps.at(-1)!, 0)).toBeNull();
    expect(instantCall(lesson().steps.at(-1)!, 1)).toBeNull();
  });

  it("says it's judging only when there is thinking beside a pick, and otherwise names what the server does next", () => {
    const state = optionStep();
    expect(untangleWait({ type: "answer", answer: "", thinking: "hmm, because", gut: null, pick: 0 }, state)).toBe("judging");
    // A guess records no wrong idea: Another go.
    expect(untangleWait({ type: "answer", answer: "", thinking: "", gut: "guessing", pick: 1 }, state)).toBe("reteach");
    // A wrong pick that isn't a guess records its option's wrong idea (hidden from the page): its contrast question is written next.
    expect(untangleWait({ type: "answer", answer: "", thinking: "", gut: "sure", pick: 1 }, state)).toBe("judging");
    // A right pick with no thinking lands the Fact: the next one opens on its hunch, which waits on the learner.
    expect(untangleWait({ type: "answer", answer: "", thinking: "", gut: null, pick: 0 }, state)).toBeNull();
  });

  it("a right pick that lands the last Fact, with the goal explained, waits on the teachable moment", () => {
    const state = optionStep();
    state.steps = [{ ...state.steps.at(-1)!, stopKey: "queries-keys", factSlug: "queries-keys-1" }];
    state.dropped = ["dot-product", "softmax"];
    state.goal = [{ afterStep: 0, answer: "It fits.", read: { landed: true, missed: [], reply: "That holds." } }];
    expect(untangleWait({ type: "answer", answer: "", thinking: "", gut: null, pick: 0 }, state)).toBe("moment");
  });

  it("says a fresh check is coming only for a report that opens one", () => {
    const state = optionStep();
    expect(untangleWait({ type: "report", step: 1, about: "check", reason: "unclear", note: "" }, state)).toBe("teaching");
    expect(untangleWait({ type: "report", step: 1, about: "teaching", reason: "teaching-wrong", note: "" }, state)).toBeNull();
  });
});

describe("after a miss (#232)", () => {
  const options = [
    { text: "Every weight is positive", wrongIdea: null, reply: "Yes." },
    { text: "Only the biggest keeps weight", wrongIdea: "one winner", reply: "No." },
  ];
  const teaching = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "Which?", vocab: [], options, right: 0 } };
  const missed = (contrast?: object): UntangleState => {
    const state = lesson();
    state.steps = [
      {
        stopKey: "softmax",
        factSlug: "s-1",
        hunch: { prompt: "?", answer: "" },
        teaching,
        check: { answer: "Only the biggest keeps weight", thinking: "", gut: "sure", dontKnow: false, pick: 1 },
        judgement: { ...judged, verdict: "notquite", misconception: "one winner", contrastDue: true },
        ...(contrast ? { contrast: { question: "Scores 3 and 3?", answer: null, outcome: null, fix: "Equal shares.", options: ["Half each", "All to one"], right: 0, ...contrast } } : {}),
      },
    ];
    return state;
  };

  it("a pick on the contrast is read in code, so the wait is for what comes next, never a judge", () => {
    expect(untangleWait({ type: "contrast-answer", text: "", pick: 0 }, missed({}))).toBe("reteach");
    expect(untangleWait({ type: "contrast-answer", text: "Half each" }, lesson())).toBe("judging");
  });

  it("on Carry on while the contrast is being written, says it's on the answer", () => {
    expect(untangleWait({ type: "resume" }, missed())).toBe("judging");
  });

  it("names the question after a miss, where listening is on: the contrast, a fresh check, or another go", () => {
    expect(afterAMiss(missed({}), 0)).toBe("contrast");
    const fresh = missed({ answer: "Half each", pick: 0, outcome: "broke" });
    fresh.steps.push({ stopKey: "softmax", factSlug: "s-1", hunch: { prompt: "?", answer: "" }, teaching, check: null, judgement: null, recheck: true });
    expect(afterAMiss(fresh, 1)).toBe("fresh-check");
    const again = missed({ answer: "All to one", pick: 1, outcome: "held" });
    again.steps.push({ stopKey: "softmax", factSlug: "s-1", hunch: { prompt: "?", answer: "" }, teaching, check: null, judgement: null, angle: "picture" });
    expect(afterAMiss(again, 1)).toBe("another-go");
    expect(afterAMiss(lesson(), 1)).toBeNull();
  });
});

/* The lesson page's stack and its stop-done moment. */
type Step = UntangleState["steps"][number];
const notQuite = { ...judged, verdict: "notquite" as const };
const at = (stopKey: string, factSlug: string, patch: Partial<Step> = {}): Step => ({
  stopKey,
  factSlug,
  hunch: { prompt: "?", answer: "" },
  teaching: { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q?", vocab: [] } },
  check: { answer: "a", thinking: "", gut: null, dontKnow: false },
  judgement: judged,
  ...patch,
});
const live = (stopKey: string, factSlug: string) => at(stopKey, factSlug, { hunch: { prompt: "?", answer: null }, judgement: null });
const withRatios = (state: UntangleState): UntangleState => ({
  ...state,
  routes: [...state.routes, { version: 2, stops: [stop("dot-product"), { ...stop("ratios"), role: "prerequisite" as const }, ...state.routes[0]!.stops.slice(1)] }],
  detours: [{ stopKey: "softmax", factSlug: "s-1", need: "what a ratio is", at: 2, status: "inserted", stop: "ratios" }],
});

describe("the lesson stack", () => {
  it("holds each stop's steps in one section, numbered on the Route, and ends a section once something follows it", () => {
    const state = lesson();
    state.steps.splice(1, 1, at("softmax", "s-1"), live("softmax", "s-2"));
    expect(lessonStack(state)).toEqual([
      { kind: "stop", stopKey: "dot-product", label: "dot-product", n: 1, of: 2, entries: [{ kind: "step", index: 0 }], ended: true, kept: ["dot-product-1 statement."], movedOn: false, goDeeper: null },
      { kind: "stop", stopKey: "softmax", label: "softmax", n: 2, of: 2, entries: [{ kind: "step", index: 1 }, { kind: "step", index: 2 }], ended: false, kept: ["s-1 statement."], movedOn: false, goDeeper: null },
    ]);
  });

  it("puts a Detour inside the stop it stepped down from, closed by Back up once the lesson is back on that stop", () => {
    const state = withRatios(lesson());
    state.steps = [at("dot-product", "dot-product-1"), at("softmax", "s-1", { judgement: notQuite }), at("ratios", "ratios-1"), live("softmax", "s-1")];
    expect(lessonStack(state)[1]).toMatchObject({
      kind: "stop",
      stopKey: "softmax",
      n: 2,
      of: 2,
      entries: [
        { kind: "step", index: 1 },
        { kind: "detour", stopKey: "ratios", label: "ratios", need: "what a ratio is", from: "softmax", steps: [{ kind: "step", index: 2 }], backUpTo: "softmax", kept: ["ratios-1 statement."] },
        { kind: "step", index: 3 },
      ],
      ended: false,
    });
  });

  it("leaves a Detour open while the lesson is still down on it", () => {
    const state = withRatios(lesson());
    state.steps = [at("dot-product", "dot-product-1"), at("softmax", "s-1", { judgement: notQuite }), live("ratios", "ratios-1")];
    const softmax = lessonStack(state)[1];
    expect(softmax?.kind === "stop" && softmax.entries[1]).toMatchObject({ kind: "detour", backUpTo: null, kept: [] });
  });

  it("gives a go at explaining the goal its own section, where it was asked, and ends the last stop at the close", () => {
    const state: UntangleState = { ...lesson(), status: "closed", goal: [{ afterStep: 2, answer: "It fits.", read: null }] };
    state.steps[1] = at("softmax", "s-1", { movedOn: true, judgement: null });
    const stack = lessonStack(state);
    expect(stack.map((s) => s.kind)).toEqual(["stop", "stop", "goal"]);
    expect(stack[1]).toMatchObject({ ended: true, movedOn: true, kept: [] });
    expect(stack[2]).toEqual({ kind: "goal", at: 2 });
  });
});

describe("the pause after That's it", () => {
  const picked = (): UntangleState => {
    const state = { ...lesson(), dropped: [] };
    state.steps[1] = at("softmax", "s-2", { judgement: null, check: { answer: "", thinking: "", gut: null, dontKnow: false, pick: 0 } });
    return state;
  };

  it("holds the next stop back and names the stop that just ended, with its Fact kept and what's next", () => {
    const before = picked();
    const after = { ...before, steps: [before.steps[0]!, { ...before.steps[1]!, judgement: judged }, live("queries-keys", "queries-keys-1")] };
    const advance = advanceAfter(before, after);
    expect(advance).toEqual({
      steps: 2,
      goals: 0,
      status: "lesson",
      ended: { stopKey: "softmax", label: "softmax", stepDown: false, kept: ["s-2 statement."], movedOn: false, next: { kind: "stop", label: "queries-keys" } },
    });
    const held = heldBack(after, advance!);
    expect(held.steps).toHaveLength(2);
    expect(lessonStack(held).at(-1)).toMatchObject({ stopKey: "softmax", ended: false });
  });

  it("pauses with no stop-done moment when the next step is on the same stop", () => {
    const before = lesson();
    const after = { ...before, steps: [before.steps[0]!, at("softmax", "s-1"), live("softmax", "s-2")] };
    expect(advanceAfter(before, after)).toMatchObject({ steps: 2, ended: null });
  });

  it("pauses after Move on anyway, saying it was moved on", () => {
    const before = lesson();
    const after = { ...before, goal: [{ afterStep: 2, answer: null, read: null }], steps: [before.steps[0]!, at("softmax", "s-1", { movedOn: true, judgement: null })] };
    const advance = advanceAfter(before, after);
    expect(advance).toMatchObject({ steps: 2, goals: 0, ended: { stopKey: "softmax", movedOn: true, next: { kind: "goal" } } });
    expect(heldBack(after, advance!).goal).toEqual([]);
  });

  it("says Step down done and Back up to the stop it stepped down from, after a Detour's last check", () => {
    const before = withRatios(lesson());
    before.steps = [at("dot-product", "dot-product-1"), at("softmax", "s-1", { judgement: notQuite }), live("ratios", "ratios-1")];
    const after = { ...before, steps: [...before.steps.slice(0, 2), at("ratios", "ratios-1"), live("softmax", "s-1")] };
    expect(advanceAfter(before, after)?.ended).toEqual({ stopKey: "ratios", label: "ratios", stepDown: true, kept: ["ratios-1 statement."], movedOn: false, next: { kind: "back-up", label: "softmax" } });
  });

  it("holds the close back too, at the status the lesson had", () => {
    const before = lesson();
    const after: UntangleState = { ...before, status: "closed", steps: [before.steps[0]!, at("softmax", "s-1")] };
    const advance = advanceAfter(before, after);
    expect(advance).toMatchObject({ status: "lesson", ended: { next: { kind: "close" } } });
    expect(heldBack(after, advance!).status).toBe("lesson");
  });

  it("doesn't pause after a miss, a set-aside step, going down into a Detour, or when nothing came after", () => {
    const before = lesson();
    const step = (patch: Partial<Step>) => ({ ...before, steps: [before.steps[0]!, at("softmax", "s-1", patch), live("softmax", "s-1")] });
    expect(advanceAfter(before, step({ judgement: notQuite }))).toBeNull();
    expect(advanceAfter(before, step({ lost: true, judgement: null }))).toBeNull();
    expect(advanceAfter(before, step({ reported: "unclear", judgement: null }))).toBeNull();
    expect(advanceAfter(before, { ...before, steps: [before.steps[0]!, at("softmax", "s-1")] })).toBeNull();
    expect(advanceAfter({ ...before, steps: [before.steps[0]!] }, step({}))).toBeNull();
    // Moved on into a Detour's first step: a pause, but no stop ended.
    const down = withRatios({ ...before, steps: [before.steps[0]!, before.steps[1]!, live("ratios", "ratios-1")] });
    const into = { ...down, detours: [{ ...down.detours![0]!, at: 2 }], steps: [down.steps[0]!, at("softmax", "s-1", { movedOn: true, judgement: null }), live("ratios", "ratios-1")] };
    expect(advanceAfter({ ...down, steps: down.steps.slice(0, 2) }, into)?.ended).toBeNull();
  });
});

describe("what a re-teach says it's doing", () => {
  const go = (factSlug: string, extra: Partial<UntangleStep> = {}): UntangleStep => ({
    stopKey: factSlug === "dot-product-1" ? "dot-product" : "softmax",
    factSlug,
    hunch: { prompt: "?", answer: "" },
    teaching: null,
    check: null,
    judgement: null,
    ...extra,
  });
  const on = (...steps: UntangleStep[]): UntangleState => ({ ...lesson(), steps });

  it("names the angle a re-teach took", () => {
    const s = on(go("s-1", { asked: "example" }), go("s-1", { angle: "worked-example" }));
    expect(againLine(s, 1, s.steps[1]!)).toBe("This time with an example, numbers and all.");
  });

  it("says plainly there's no hands-on version when the learner asked to play at this Fact, though a detour came between", () => {
    const s = on(go("s-1", { asked: "play" }), go("dot-product-1"), go("s-1", { angle: "interactive", instead: "picture" }));
    expect(againLine(s, 2, s.steps[2]!)).toBe("No hands-on version for this one, here's a picture instead.");
  });

  it("doesn't, when the go just before was a play pressed at another Fact", () => {
    const s = on(go("s-1", { judgement: judged }), go("dot-product-1", { asked: "play" }), go("s-1", { angle: "interactive", instead: "picture" }));
    expect(againLine(s, 2, s.steps[2]!)).toBe("This time as a picture you can see.");
  });
});

describe("go deeper in the lesson stack", () => {
  const page = { url: "https://example.org/a", title: "A" };
  const goesDeeper = (state: UntangleState, key: string): UntangleState => ({
    ...state,
    routes: [...state.routes.slice(0, -1), { version: state.routes.length, stops: state.routes.at(-1)!.stops.map((s) => (s.key === key ? { ...s, goDeeper: page } : s)) }],
  });
  const stops = (state: UntangleState) => lessonStack(state).flatMap((s) => (s.kind === "stop" ? [s] : []));

  it("waits for the stop to end", () => {
    const state = goesDeeper(lesson(), "softmax");
    state.steps.splice(1, 1, live("softmax", "s-1"));
    expect(stops(state).map((s) => s.goDeeper)).toEqual([null, null]);
  });

  it("sits at the end of a stop once something follows it", () => {
    const state = goesDeeper(lesson(), "dot-product");
    state.steps.splice(1, 1, live("softmax", "s-1"));
    expect(stops(state).map((s) => s.goDeeper)).toEqual([page, null]);
  });

  it("shows once, at the last time a stop that came round again ended", () => {
    const state = goesDeeper(lesson(), "dot-product");
    state.steps = [at("dot-product", "dot-product-1"), at("softmax", "s-1"), at("dot-product", "dot-product-1"), live("softmax", "s-2")];
    expect(stops(state).map((s) => s.goDeeper)).toEqual([null, null, page, null]);
  });

  it("closes a Detour with its stop's page once the lesson is back up", () => {
    const state = goesDeeper(withRatios(lesson()), "ratios");
    state.steps = [at("dot-product", "dot-product-1"), at("softmax", "s-1", { judgement: notQuite }), at("ratios", "ratios-1"), live("softmax", "s-1")];
    const host = stops(state)[1]!;
    expect(host.entries[1]).toMatchObject({ kind: "detour", goDeeper: page });
    expect(host.goDeeper).toBeNull();
  });
});


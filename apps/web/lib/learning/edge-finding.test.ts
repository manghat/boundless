import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { planned, structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { untangleTutor } = await import("@/lib/ai/untangle-tutor");
const { runUntangle, startUntangle, currentStep, currentRoute, edgeQuestion, stopStatus, stepsLeft } = await import("./untangle");
const { cleanEdgePlan, edgeForLearner, locateParts, overallConfidence, storedEdgePlan } = await import("./edge-finding");
const { edgeFinding } = await import("./schemas");
const exEdge = (await import("./fixtures/untangle-ex-edge.json")).default;
type RouteStop = import("./schemas").RouteStop;
type UntangleState = import("./untangle").UntangleState;
type EdgeAnswer = import("./edge-finding").EdgeAnswer;

// Shuffling with every draw 0.99 keeps the options in the order written, so the right one stays first.
beforeEach(() => {
  vi.spyOn(Math, "random").mockReturnValue(0.99);
});
afterEach(() => {
  useTestTutor(null);
  vi.restoreAllMocks();
});

/** An Edge Finding question as the model writes it: options with each wrong one tagged with its wrong idea. */
const q = (slug: string, right = "The right one") => ({
  factSlug: slug,
  fact: `Fact ${slug}.`,
  question: `About ${slug}?`,
  options: [
    { text: right, wrongIdea: null },
    { text: "A wrong one", wrongIdea: `wrong idea one about ${slug}` },
    { text: "Another wrong", wrongIdea: `wrong idea two about ${slug}` },
  ],
  answer: 0,
});
const part = (key: string) => ({
  key,
  label: key,
  definition: `${key} defined.`,
  why: `${key} matters.`,
  role: "core" as const,
  questions: [q(`${key}-base`), q(`${key}-hard`)],
});
const PARTS = [part("softmax"), part("queries-keys"), part("scaling")];

const STOP: RouteStop = {
  key: "queries-keys",
  label: "Queries & keys",
  definition: "A query is compared with every key to score a match.",
  why: "Where the scores come from.",
  role: "core",
  facts: [{ slug: "query-key-score", statement: "A score is a query dotted with a key.", premises: [], hunch: "How might a word ask a question?" }],
};

/** A mock model playing the tutor: the given parts, then a Route, a teaching, an "it" and a close. */
function tutorWith(parts = PARTS, route: RouteStop[] = [STOP]) {
  return structuredTutor({
    edge: () => ({ parts }),
    route: () => ({ procedural: false, stops: planned(route) }),
    teaching: (n) => ({ resolution: "Close.", fact: `Fact ${n + 1}`, because: "Because.", steps: [], check: {
        question: `Question ${n + 1}?`,
        vocab: [],
        options: [
          { wrongIdea: null, text: "The right one", reply: "Yes." },
          { wrongIdea: "a wrong idea", text: "A wrong one", reply: "No." },
        ],
        right: 0,
      },
    }),
    judgement: () => ({ verdict: "it", held: [], missing: [], creditedMove: null, misconception: null, reply: "Yes." }),
    moment: () => ({ lean: "x", start: "y" }),
  });
}

const finding = () => startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }, { findEdge: true });
const pick = (choice: number | null, thinking = "") => ({ type: "edge-answer" as const, choice, thinking });

async function drive(state: UntangleState, events: Parameters<typeof runUntangle>[1][]) {
  const stores = [];
  for (const e of events) {
    const out = await runUntangle(state, e, { tutor: untangleTutor() });
    state = out.state;
    stores.push(...out.stores);
  }
  return { state, stores };
}

describe("Edge Finding (Find your edge)", () => {
  it("plans the parts and waits on the first question, with no Route yet", async () => {
    const { calls } = tutorWith();
    const { state } = await drive(finding(), [{ type: "start" }]);
    expect(state.status).toBe("finding");
    expect(edgeQuestion(state)?.question.question).toBe("About softmax-base?");
    expect(calls.map((c) => c.name)).toEqual(["edge"]);
    expect(stepsLeft(state)).toBeUndefined();
  });

  it("asks at most eight questions, then plans the Route", async () => {
    const { calls } = tutorWith(["a", "b", "c", "d"].map(part));
    let { state } = await drive(finding(), [{ type: "start" }]);
    let asked = 0;
    while (state.status === "finding" && asked < 20) {
      ({ state } = await drive(state, [pick(0)]));
      asked++;
    }
    expect(asked).toBe(8);
    expect(state.status).toBe("context");
    expect(calls.map((c) => c.name)).toEqual(["edge", "route"]);
  });

  it("can be skipped at any point; parts not reached stay foggy", async () => {
    tutorWith();
    const { state } = await drive(finding(), [{ type: "start" }, pick(0), { type: "edge-skip" }]);
    expect(state.status).toBe("context");
    expect(locateParts(state.edge!).map((p) => [p.key, p.confidence])).toEqual([
      ["softmax", "sketched"],
      ["queries-keys", "foggy"],
      ["scaling", "foggy"],
    ]);
  });

  it('takes "I don\'t know" as the edge in that part and moves on to the next part', async () => {
    tutorWith();
    const { state } = await drive(finding(), [{ type: "start" }, pick(null, "no idea")]);
    expect(locateParts(state.edge!)[0]).toMatchObject({ key: "softmax", located: "edge", confidence: "sketched" });
    expect(edgeQuestion(state)?.part.key).toBe("queries-keys");
  });

  it("ignores an answer that isn't one of the options", async () => {
    tutorWith();
    const { state } = await drive(finding(), [{ type: "start" }, pick(7)]);
    expect(state.edge!.answers).toEqual([]);
  });

  it("says its confidence per part and overall in words", () => {
    const parts = cleanEdgePlan(storedEdgePlan(PARTS, () => 0.99));
    const answers: EdgeAnswer[] = [
      { partKey: "softmax", factSlug: "edge-softmax-base", choice: 0, thinking: "" },
      { partKey: "softmax", factSlug: "edge-softmax-hard", choice: 0, thinking: "" },
      { partKey: "queries-keys", factSlug: "edge-queries-keys-base", choice: 0, thinking: "" },
      { partKey: "queries-keys", factSlug: "edge-queries-keys-hard", choice: 2, thinking: "" },
    ];
    const located = locateParts({ parts, answers, skipped: false });
    expect(located.map((p) => [p.located, p.confidence])).toEqual([
      ["holds", "charted"],
      ["edge", "charted"],
      [null, "foggy"],
    ]);
    // Three words only: charted needs every part charted; short of that, sketched.
    expect(overallConfidence(located)).toBe("sketched");
    expect(overallConfidence(located.slice(0, 2))).toBe("charted");
    expect(overallConfidence(locateParts({ parts, answers: [], skipped: false }))).toBe("foggy");
  });

  it("starts the Route where Edge Finding located the edge, and writes the answers as evidence once confirmed", async () => {
    // softmax held (both right); queries-keys is "I don't know", so the Route starts beneath it. The planner leaves softmax out.
    const { calls } = tutorWith(PARTS.slice(0, 2));
    const before = await drive(finding(), [{ type: "start" }, pick(0), pick(0), pick(null)]);
    expect(before.stores).toEqual([]);
    expect(JSON.stringify(calls.find((c) => c.name === "route")!.prompt)).toContain("[queries-keys]: they don't know this yet");
    const { state, stores } = await drive(before.state, [{ type: "confirm-route" }]);
    expect(currentRoute(state).map((s) => s.key)).toEqual(["softmax", "queries-keys"]);
    expect(stopStatus(state, "softmax")).toBe("found");
    expect(currentStep(state)?.stopKey).toBe("queries-keys");
    expect(stores[0]!.kind).toBe("join-region");
    const evidence = stores.flatMap((s) => (s.kind === "write-evidence" ? [[s.evidence.stopKey, s.evidence.factSlug, s.evidence.verdict, s.evidence.diagnostic]] : []));
    // Marked as Edge Finding's, so they never count toward the Demonstrated bar.
    expect(evidence).toEqual([
      ["softmax", "edge-softmax-base", "it", true],
      ["softmax", "edge-softmax-hard", "it", true],
      ["queries-keys", "edge-queries-keys-base", "edge", true],
    ]);
  });

  it("never shows the learner the right answer to a question still ahead", () => {
    const edge = edgeForLearner({ parts: cleanEdgePlan(storedEdgePlan(PARTS, () => 0.99)), skipped: false, answers: [{ partKey: "softmax", factSlug: "edge-softmax-base", choice: 1, thinking: "" }] });
    expect(edge.parts![0]!.questions.map((x) => x.answer)).toEqual([0, -1]);
  });
  it("never shows the wrong-idea tags of a question still ahead", () => {
    const edge = edgeForLearner({ parts: cleanEdgePlan(storedEdgePlan(PARTS, () => 0.99)), skipped: false, answers: [{ partKey: "softmax", factSlug: "edge-softmax-base", choice: 1, thinking: "" }] });
    expect(edge.parts![0]!.questions[0]!.wrongIdeas).toEqual([null, "wrong idea one about softmax-base", "wrong idea two about softmax-base"]);
    expect(edge.parts![0]!.questions[1]!.wrongIdeas).toBeUndefined();
  });

  it("shuffles each question's options, the right answer following its option", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    tutorWith();
    const { state } = await drive(finding(), [{ type: "start" }]);
    const first = state.edge!.parts![0]!.questions[0]!;
    // Fisher–Yates with every draw 0 turns [0, 1, 2] into [1, 2, 0].
    expect(first.options).toEqual(["A wrong one", "Another wrong", "The right one"]);
    expect(first.answer).toBe(2);
    expect(first.wrongIdeas).toEqual(["wrong idea one about softmax-base", "wrong idea two about softmax-base", null]);
  });

  it("plans again when an option set fails the code check, then keeps only the fair questions", async () => {
    const cued = (slug: string) => q(slug, "The right one, which runs on far longer than any of the wrong ones do");
    const untagged = (slug: string) => ({ ...q(slug), options: q(slug).options.map((o, i) => (i === 1 ? { ...o, wrongIdea: null } : o)) });
    const unfair = [{ ...part("softmax"), questions: [cued("softmax-base"), q("softmax-hard")] }, { ...part("scaling"), questions: [untagged("scaling-base")] }];
    const { calls } = structuredTutor({ edge: () => ({ parts: unfair }) });
    const { state } = await drive(finding(), [{ type: "start" }]);
    expect(calls.map((c) => c.name)).toEqual(["edge", "edge"]);
    // After the second unfair plan, a faulty question is dropped, and a part left with none goes.
    expect(state.edge!.parts!.map((p) => [p.key, p.questions.map((x) => x.factSlug)])).toEqual([["softmax", ["edge-softmax-hard"]]]);
  });

  it("records a wrong pick's wrong idea on its evidence", async () => {
    const softmaxStop: RouteStop = { ...STOP, key: "softmax", label: "Softmax", facts: [{ ...STOP.facts[0]!, slug: "softmax-weights" }] };
    tutorWith(PARTS.slice(0, 2), [softmaxStop, STOP]);
    // softmax: right, then option 2 (wrong); queries-keys: "I don't know".
    const before = await drive(finding(), [{ type: "start" }, pick(0), pick(2, "I think it's this"), pick(null)]);
    const { stores } = await drive(before.state, [{ type: "confirm-route" }]);
    const evidence = stores.flatMap((s) => (s.kind === "write-evidence" && s.evidence.diagnostic ? [s.evidence] : []));
    expect(evidence.map((e) => [e.factSlug, e.verdict, e.pickedOption, e.wrongIdea, e.answered])).toEqual([
      ["edge-softmax-base", "it", "The right one", null, "options"],
      ["edge-softmax-hard", "notquite", "Another wrong", "wrong idea two about softmax-hard", "options"],
      ["edge-queries-keys-base", "edge", null, null, "options"],
    ]);
  });

  it("still loads an Edge Finding stored before options carried wrong ideas", () => {
    const parsed = edgeFinding.parse(exEdge.edge);
    expect(parsed.parts![0]!.questions[0]!.options[1]).toBe("It is directly proportional to the y-value");
    expect(parsed.parts![0]!.questions[0]!.wrongIdeas).toBeUndefined();
  });
});

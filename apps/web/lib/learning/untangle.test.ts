import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { planned, structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { derivative, seasonsBeam } = await import("@/lib/interactives/fixtures/prototype");
const { untangleTutor } = await import("@/lib/ai/untangle-tutor");
const { goalExplain, routeFact, untangleState } = await import("./schemas");
const { runUntangle, startUntangle, currentStep, offerAtClose, stepsLeft, needsReadmission, reduce, stopStatus, currentRoute, untangleContext, whereWereWe, detourAt, reportOpensRecheck, proceduralRoute } = await import("./untangle");
type Judgement = import("./schemas").UntangleJudgement;
type RouteStop = import("./schemas").RouteStop;
type UntangleState = import("./untangle").UntangleState;

afterEach(() => useTestTutor(null));

const STOPS: RouteStop[] = planned<RouteStop["facts"][number], RouteStop>([
  {
    key: "softmax",
    label: "Softmax",
    definition: "Turns scores into positive weights that add up to one.",
    why: "It shares attention out.",
    role: "core",
    facts: [
      { slug: "softmax-positive", statement: "Softmax makes every weight positive.", premises: [], hunch: "How would you make 2, 1, 0 all positive?" },
      { slug: "softmax-sums-to-one", statement: "Softmax weights add up to one.", premises: ["softmax-positive"], hunch: "How would you share them out?" },
    ],
  },
  {
    key: "queries-keys",
    label: "Queries & keys",
    definition: "A query is compared with every key to score a match.",
    why: "Where the scores come from.",
    role: "core",
    facts: [{ slug: "query-key-score", statement: "A score is a query dotted with a key.", premises: [], hunch: "How might a word ask a question?" }],
  },
]);

/** A foundation stop the planner puts beneath Softmax, and one beneath that. */
const [FOUNDATION]: RouteStop[] = planned<RouteStop["facts"][number], RouteStop>([
  {
    key: "ratios",
    label: "Ratios",
    definition: "A ratio compares two amounts by dividing one by the other.",
    why: "Softmax's shares are ratios.",
    role: "prerequisite",
    facts: [{ slug: "ratio-compares", statement: "A ratio compares two amounts by division.", premises: [], hunch: "How would you compare 6 with 3?" }],
  },
]) as [RouteStop];
const DIVISION: RouteStop = {
  key: "division",
  label: "Division",
  definition: "Division splits an amount into equal parts.",
  why: "A ratio is a division.",
  role: "prerequisite",
  facts: [{ slug: "division-shares", statement: "Dividing 6 by 3 asks how many 3s make 6.", premises: [], hunch: "How many 3s fit in 6?" }],
};

/** A fair option set for a teaching's check: one right, each wrong option tagged with its wrong idea. */
const CHECK_OPTIONS = {
  options: [
    { wrongIdea: null, text: "Every weight comes out positive", reply: "Yes: e to any score is above zero." },
    { wrongIdea: "softmax picks a single winner", text: "Only the biggest score keeps weight", reply: "No: every score keeps some share." },
    { wrongIdea: "softmax keeps the signs", text: "A negative score stays below zero", reply: "No: e to a negative is still positive." },
  ],
  right: 0,
};

/** The calls after a miss on an options check: a fresh check, a contrast question with options, and the plan for Another go. */
const AFTER_A_MISS: Record<string, (n: number) => unknown> = {
  freshcheck: (n) => ({ question: `Fresh question ${n + 1}?`, vocab: [], ...CHECK_OPTIONS }),
  contrastquestion: () => ({
    question: "Scores 3 and 3: what share does each get?",
    options: ["Half each", "All to the first", "Nothing to either"],
    right: 0,
    fix: "Equal scores share equally, so no single winner takes it all.",
  }),
  nextplan: () => ({ missKind: null, wrongIdeaDepth: null, angle: null, belief: null }),
};

const judged = (verdict: Judgement["verdict"], misconception: string | null = null): Judgement => ({
  verdict,
  held: verdict === "notquite" ? [] : ["The weights are positive."],
  missing: verdict === "it" ? [] : ["They add up to one."],
  creditedMove: "testing it against another case",
  misconception,
  reply: "Close.",
});

/** A mock model playing the tutor: a Route, a teaching per step, the given verdicts in order, and a teachable moment. */
function scripted(verdicts: Judgement[] = [judged("it"), judged("it"), judged("it")], stops = STOPS) {
  return structuredTutor({
    route: () => ({ procedural: false, stops }),
    teaching: (n) => ({
      resolution: "Close to something real.",
      fact: `Fact ${n + 1}`,
      because: "Because shares can't be negative.",
      steps: [{ head: "Exponentiate", body: "e to each score." }],
      check: { question: `Question ${n + 1}?`, vocab: ["softmax"], ...CHECK_OPTIONS },
    }),
    judgement: (n) => verdicts[n] ?? judged("it"),
    moment: () => ({ lean: "You leaned on picking the biggest.", start: "Queries & keys starts right there." }),
    goal: () => landedGoal,
    ...AFTER_A_MISS,
  });
}

/** The scripted tutor with some of its answers swapped. */
function structuredTutorWith(answers: Record<string, (n: number) => unknown>) {
  return structuredTutor({
    route: () => ({ procedural: false, stops: STOPS }),
    teaching: (n) => ({
      resolution: "Close.",
      fact: `Fact ${n + 1}`,
      because: "Because.",
      steps: [],
      check: { question: `Question ${n + 1}?`, vocab: [], ...CHECK_OPTIONS },
    }),
    moment: () => ({ lean: "l", start: "s" }),
    goal: () => landedGoal,
    ...AFTER_A_MISS,
    ...answers,
  });
}

const fresh = (held: UntangleState["held"] = {}) =>
  startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held, known: [] });

async function drive(state: UntangleState, events: Parameters<typeof runUntangle>[1][], mayContinue?: () => Promise<boolean>) {
  const stores = [];
  for (const e of events) {
    const out = await runUntangle(state, e, { tutor: untangleTutor(), mayContinue });
    state = out.state;
    stores.push(...out.stores);
  }
  return { state, stores };
}

const answer = (text = "They become positive shares.") => ({ type: "answer" as const, answer: text, thinking: "I tried another case", gut: "think-so" as const });

const landedGoal = { landed: true, missed: [], misconception: null, reply: "That holds together." };
const explain = (text = "Scores become positive shares that add to one.") => ({ type: "explain-goal" as const, text });
/** Every Fact taught and landed, then the goal explained: the close. */
const throughClose = [...[0, 1, 2].flatMap(() => [{ type: "hunch" as const, text: "" }, answer()]), explain()];

describe("Untangle", () => {
  it("plans a Route and waits at the context screen with nothing joining the region", async () => {
    scripted();
    const { state, stores } = await drive(fresh(), [{ type: "start" }]);
    expect(state.status).toBe("context");
    expect(state.routes.at(-1)?.stops.map((s) => s.key)).toEqual(["softmax", "queries-keys"]);
    expect(stores).toEqual([]);
  });

  it("joins the Route's stops to the region only when the learner confirms it, without the ones dropped", async () => {
    const { calls } = scripted();
    const { state, stores } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route", dropped: ["queries-keys"] }]);
    expect(stores).toEqual([{ kind: "join-region", stops: [expect.objectContaining({ key: "softmax" })] }]);
    expect(state.status).toBe("lesson");
    // The first hunch comes from the Route: no model call between confirming and the hunch.
    expect(calls.map((c) => c.name)).toEqual(["route"]);
    expect(currentStep(state)).toMatchObject({ stopKey: "softmax", factSlug: "softmax-positive", phase: "hunch" });
  });

  it("runs each step hunch → teach → check, in Route order", async () => {
    const { calls } = scripted();
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    ({ state } = await drive(state, [{ type: "hunch", text: "Pick the biggest" }]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check" });
    expect(currentStep(state)?.teaching?.check.question).toBe("Question 1?");
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });
    ({ state } = await drive(state, [{ type: "hunch", text: "" }, answer(), { type: "hunch", text: "" }]));
    expect(currentStep(state)).toMatchObject({ stopKey: "queries-keys", factSlug: "query-key-score", phase: "check" });
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "judgement", "teaching", "judgement", "teaching"]);
  });

  it("ignores an answer before the teaching has arrived", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    const { state: after, stores } = await drive(state, [answer()]);
    expect(after).toEqual(state);
    expect(stores).toEqual([]);
  });

  it("gives every check a plain verdict and a Gut Check, and keeps the Fact with an evidence entry", async () => {
    scripted([judged("partly", "softmax picks a winner")]);
    const { state, stores } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "" }, answer()]);
    const step = state.steps[0]!;
    expect(step.judgement?.verdict).toBe("partly");
    expect(step.check?.gut).toBe("think-so");
    expect(stores.slice(1)).toEqual([
      { kind: "keep-fact", stopKey: "softmax", fact: STOPS[0]!.facts[0] },
      {
        kind: "write-evidence",
        evidence: {
          factSlug: "softmax-positive",
          stopKey: "softmax",
          outcomeId: "out_1",
          mode: "recall",
          verdict: "partly",
          gut: "think-so",
          hintRung: 0,
          recent: true,
          cameToMindUnprompted: false,
          misconception: "softmax picks a winner",
        },
      },
    ]);
  });

  it("calls \"I don't know\" the edge without asking the model", async () => {
    const { calls } = scripted();
    const { state, stores } = await drive(fresh(), [
      { type: "start" },
      { type: "confirm-route" },
      { type: "hunch", text: "" },
      { type: "answer", answer: "", thinking: "", gut: null, dontKnow: true },
    ]);
    expect(state.steps[0]!.judgement?.verdict).toBe("edge");
    expect(calls.filter((c) => c.name === "judgement")).toHaveLength(0);
    expect(stores.at(-1)).toMatchObject({ kind: "write-evidence", evidence: { verdict: "edge", gut: null } });
  });

  it("skips teaching a stop the learner already demonstrated", async () => {
    scripted();
    const { state } = await drive(fresh({ softmax: "demonstrated" }), [{ type: "start" }, { type: "confirm-route" }]);
    expect(currentStep(state)).toMatchObject({ stopKey: "queries-keys", phase: "hunch" });
  });

  it("closes with one teachable moment, and offers at most engaged for the stops taught", async () => {
    const { calls } = scripted();
    const { state } = await drive(fresh({ "queries-keys": "in-view" }), [{ type: "start" }, { type: "confirm-route" }, ...throughClose]);
    expect(state.status).toBe("closed");
    expect(state.moment).toEqual({ lean: "You leaned on picking the biggest.", start: "Queries & keys starts right there." });
    expect(calls.filter((c) => c.name === "moment")).toHaveLength(1);
    expect(offerAtClose(state)).toEqual({ to: "engaged", stopKeys: ["softmax", "queries-keys"] });
  });

  it("never offers a stop the learner already holds at engaged or beyond", async () => {
    scripted();
    const { state } = await drive(fresh({ softmax: "engaged" }), [{ type: "start" }, { type: "confirm-route" }, ...throughClose]);
    expect(offerAtClose(state)).toEqual({ to: "engaged", stopKeys: ["queries-keys"] });
  });

  it("lets the learner accept or decline the offer once, and only at the close", async () => {
    scripted();
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    const early = await drive(state, [{ type: "settle-offer", accepted: true }]);
    expect(early.state.offerSettled).toBeNull();
    ({ state } = await drive(state, [...throughClose, { type: "settle-offer", accepted: true }]));
    expect(state.offerSettled).toBe("accepted");
    const again = await drive(state, [{ type: "settle-offer", accepted: false }]);
    expect(again.state.offerSettled).toBe("accepted");
  });

  it("counts the model steps a resume still needs, so a later day admits only those", async () => {
    scripted();
    let { state } = await drive(fresh(), [{ type: "start" }]);
    // Three Facts to teach (a teaching and a check each, and one re-teach each expected), one detour (planning, its
    // fact-check, a teaching and a check), up to three reads of the explained goal with a reopened Fact taught
    // between them, and the close: the whole session's estimate.
    expect(stepsLeft(state)).toBe(26);
    ({ state } = await drive(state, [{ type: "confirm-route" }, { type: "hunch", text: "" }, answer()]));
    expect(stepsLeft(state)).toBe(22);
    expect(needsReadmission(new Date("2026-10-27T23:50:00Z"), new Date("2026-10-28T00:10:00Z"))).toBe(true);
    expect(needsReadmission(new Date("2026-10-28T00:10:00Z"), new Date("2026-10-28T23:00:00Z"))).toBe(false);
  });

  it("stops between steps when the session's ceiling is reached, and picks up where it stopped", async () => {
    const { calls } = scripted();
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    ({ state } = await drive(state, [{ type: "hunch", text: "a guess" }], async () => false));
    expect(state.stoppedFor).toBe("ceiling");
    expect(currentStep(state)).toMatchObject({ phase: "teach" });
    ({ state } = await drive(state, [{ type: "resume" }]));
    expect(state.stoppedFor).toBeNull();
    expect(currentStep(state)).toMatchObject({ phase: "check" });
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching"]);
  });

  it("builds a cold resume's step exactly as an unbroken session would", async () => {
    const warm = scripted();
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "biggest wins" }, answer()]);
    const stored = JSON.stringify(state);
    await drive(state, [{ type: "hunch", text: "divide by the total" }]);
    const warmPrompt = warm.calls.at(-1)!.prompt;

    const cold = scripted();
    state = JSON.parse(stored);
    await drive(state, [{ type: "hunch", text: "divide by the total" }]);
    expect(cold.calls.at(-1)!.prompt).toEqual(warmPrompt);
  });
  it("re-routes by adding only: new stops join the region, and stops left out stay as off the route", async () => {
    scripted();
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "" }, answer()]);
    const linear: RouteStop = {
      key: "linear-maps",
      label: "Linear maps",
      definition: "A map that keeps sums and scaling.",
      why: "Queries come from one.",
      role: "prerequisite",
      facts: [{ slug: "linear-sum", statement: "A linear map keeps sums.", premises: [], hunch: "What does doubling do?" }],
    };
    // The new plan keeps softmax, adds linear maps, and leaves queries & keys out.
    const r = reduce(state, { type: "route-planned", stops: [STOPS[0]!, linear] });
    expect(r.state.routes).toHaveLength(2);
    expect(currentRoute(r.state).map((s) => s.key)).toEqual(["softmax", "linear-maps", "queries-keys"]);
    expect(stopStatus(r.state, "queries-keys")).toBe("off");
    expect(stopStatus(r.state, "softmax")).toBe("here");
    expect(r.stores).toEqual([{ kind: "join-region", stops: [linear] }]);
    // The step in hand carries on; the next is the added stop, never the one off the route.
    state = r.state;
    ({ state } = await drive(state, [{ type: "hunch", text: "" }, answer()]));
    expect(currentStep(state)).toMatchObject({ stopKey: "linear-maps" });
  });

  it("builds the same step context from a stored session as from the live one", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "biggest wins" }, answer(), { type: "hunch", text: "divide" }]);
    const cold: UntangleState = JSON.parse(JSON.stringify(state));
    expect(untangleContext(cold)).toEqual(untangleContext(state));
    expect(untangleContext(cold).recent[0]).toMatchObject({ hunchAnswer: "biggest wins", answer: "They become positive shares." });
  });

  it("says where we were in code, from the Facts kept and the stop in hand", async () => {
    scripted();
    let { state } = await drive(fresh(), [{ type: "start" }]);
    expect(whereWereWe(state)).toBeNull();
    ({ state } = await drive(state, [{ type: "confirm-route" }, { type: "hunch", text: "" }, answer()]));
    expect(whereWereWe(state)).toBe("Where were we: you kept “Softmax makes every weight positive.” Next, more on Softmax.");
    ({ state } = await drive(state, [{ type: "hunch", text: "" }, answer()]));
    expect(whereWereWe(state)).toBe("Where were we: you kept “Softmax weights add up to one.” Next, Queries & keys.");
  });

  describe("how a check responds to the thinking", () => {
    const toCheck = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "" }];

    it("always splits a Partly into what held and what didn't, calling it plainly when one side is empty", async () => {
      scripted([
        { ...judged("partly"), held: [], missing: ["They add up to one."] },
        { ...judged("partly"), held: ["The weights are positive."], missing: [] },
        judged("partly"),
      ]);
      // The Not quite is taught again and lands; the next Fact's Partly is taught again too.
      const { state } = await drive(fresh(), [...toCheck, answer(), answer(), { type: "hunch", text: "" }, answer()]);
      expect(state.steps.map((s) => s.judgement?.verdict)).toEqual(["notquite", "it", "partly", undefined]);
      expect(state.steps[2]!.judgement).toMatchObject({ held: ["The weights are positive."], missing: ["They add up to one."] });
    });

    it("credits one move from the thinking even on a miss", async () => {
      const { calls } = scripted([{ ...judged("notquite"), creditedMove: "checking it on 2, 1, 0" }]);
      const { state } = await drive(fresh(), [...toCheck, answer()]);
      expect(state.steps[0]!.judgement).toMatchObject({ verdict: "notquite", creditedMove: "checking it on 2, 1, 0" });
      expect(JSON.stringify(calls.findLast((c) => c.name === "judgement")!.prompt)).toContain("even on a miss");
    });

    it("quotes the learner's thinking back only in their own words", async () => {
      scripted([
        { ...judged("it"), quote: "I TRIED another case" },
        { ...judged("it"), quote: "something they never said" },
      ]);
      const { state } = await drive(fresh(), [...toCheck, answer(), { type: "hunch", text: "" }, answer()]);
      expect(state.steps[0]!.judgement?.quote).toBe("I TRIED another case");
      expect(state.steps[1]!.judgement?.quote).toBeNull();
    });

    it("meets a wrong idea with one contrast question and a fix on the spot, clearing it from the evidence when it gives way", async () => {
      const { calls } = structuredTutorWith({
        judgement: (n) =>
          n === 0
            ? { ...judged("notquite", "softmax picks a winner"), contrast: "With scores 1 and 1, which one wins?" }
            : { ...judged("notquite", "weights can be negative"), contrast: "Can a share of a cake be below zero?" },
        contrast: (n) => (n === 0 ? { broke: true, fix: "Neither: they share it half and half." } : { broke: false, fix: "Both get a share; nobody wins outright." }),
      });
      let { state, stores } = await drive(fresh(), [...toCheck, answer()]);
      expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "contrast", contrast: { question: "With scores 1 and 1, which one wins?", answer: null } });
      expect(stores.slice(1)).toEqual([]);
      ({ state, stores } = await drive(state, [{ type: "contrast-answer", text: "Oh, neither." }]));
      expect(state.steps[0]!.contrast).toEqual({ question: "With scores 1 and 1, which one wins?", answer: "Oh, neither.", outcome: "broke", fix: "Neither: they share it half and half." });
      expect(stores.find((s) => s.kind === "write-evidence")).toMatchObject({ kind: "write-evidence", evidence: { factSlug: "softmax-positive", misconception: null } });
      // The wrong idea gave way, but the Fact hasn't landed: it's taught again.
      expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check", angle: "worked-example" });

      // A different wrong idea gets its own contrast; if it holds, it stays open on the evidence.
      ({ state, stores } = await drive(state, [{ ...answer(), answer: "the biggest takes it" }]));
      expect(currentStep(state)).toMatchObject({ phase: "contrast", contrast: { question: "Can a share of a cake be below zero?" } });
      expect(calls.filter((c) => c.name === "contrast")).toHaveLength(1);
    });

    it("doesn't move on from a That's it that shows a wrong idea when its contrast leaves the idea held (#204 gate: seasons)", async () => {
      structuredTutorWith({
        judgement: (n) => (n === 0 ? { ...judged("it", "softmax picks a winner"), contrast: "With scores 1 and 1, which one wins?" } : judged("it")),
        contrast: () => ({ broke: false, fix: "Both get a share; nobody wins outright." }),
      });
      let { state } = await drive(fresh(), [...toCheck, answer()]);
      // Shown as Partly, not That's it, while the wrong idea is in play.
      expect(state.steps[0]!.judgement).toMatchObject({ verdict: "partly" });
      expect(state.steps[0]!.judgement!.missing.length).toBeGreaterThan(0);
      let stores;
      ({ state, stores } = await drive(state, [{ type: "contrast-answer", text: "The first one." }]));
      expect(stores.find((s) => s.kind === "write-evidence")).toMatchObject({ evidence: { verdict: "partly", misconception: "softmax picks a winner" } });
      // Taught again, from a new angle: not moved on.
      expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check", angle: "worked-example" });
    });

    it("lands a That's it that shows a wrong idea once its contrast breaks the idea", async () => {
      structuredTutorWith({
        judgement: () => ({ ...judged("it", "softmax picks a winner"), contrast: "With scores 1 and 1, which one wins?" }),
        contrast: () => ({ broke: true, fix: "Neither: they share it." }),
      });
      const { state, stores } = await drive(fresh(), [...toCheck, answer(), { type: "contrast-answer", text: "Neither." }]);
      expect(state.steps[0]!.judgement).toMatchObject({ verdict: "it", missing: [] });
      expect(stores.find((s) => s.kind === "write-evidence")).toMatchObject({ evidence: { verdict: "it", misconception: null } });
      expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });
    });

    it("records a wrong idea that held after the contrast as open on the evidence", async () => {
      structuredTutorWith({
        judgement: () => ({ ...judged("notquite", "softmax picks a winner"), contrast: "With scores 1 and 1, which one wins?" }),
        contrast: () => ({ broke: false, fix: "Both get a share; nobody wins outright." }),
      });
      const { stores } = await drive(fresh(), [...toCheck, answer(), { type: "contrast-answer", text: "The first one." }]);
      expect(stores.at(-1)).toMatchObject({ kind: "write-evidence", evidence: { misconception: "softmax picks a winner" } });
    });

    it("gives a repeated wrong idea a Repair Activity instead of a second contrast", async () => {
      const { calls } = structuredTutorWith({
        judgement: (n) =>
          n === 0
            ? { ...judged("notquite", "Softmax picks a winner"), contrast: "With scores 1 and 1, which one wins?" }
            : { ...judged("notquite", "softmax picks a winner."), contrast: "Again?", repair: "Work three score sets by hand and watch every weight stay above zero." },
        contrast: () => ({ broke: true, fix: "Neither: they share it." }),
      });
      const { state, stores } = await drive(fresh(), [...toCheck, answer(), { type: "contrast-answer", text: "neither" }, answer()]);
      expect(calls.filter((c) => c.name === "contrast")).toHaveLength(1);
      expect(state.steps[1]!.contrast ?? null).toBeNull();
      expect(stores.filter((s) => s.kind === "open-repair")).toEqual([
        { kind: "open-repair", stopKey: "softmax", belief: "softmax picks a winner.", activity: "Work three score sets by hand and watch every weight stay above zero." },
      ]);
      expect(stores.filter((s) => s.kind === "write-evidence").at(-1)).toMatchObject({
        kind: "write-evidence",
        evidence: { factSlug: "softmax-positive", misconception: "softmax picks a winner.", angle: "worked-example" },
      });
      // Still not landed: a third go, from the next angle: the interactive, second in the order.
      expect(currentStep(state)).toMatchObject({ stopKey: "softmax", factSlug: "softmax-positive", angle: "interactive" });
    });
  });
});

describe("Explaining the goal before the close", () => {
  const allLanded = [{ type: "start" as const }, { type: "confirm-route" as const }, ...[0, 1, 2].flatMap(() => [{ type: "hunch" as const, text: "" }, answer()])];

  it("asks the learner to explain the goal once every Fact is settled, and waits on them with no model call", async () => {
    const { calls } = scripted();
    const { state } = await drive(fresh(), allLanded);
    expect(state.status).toBe("lesson");
    expect(state.goal).toEqual([{ afterStep: 3, answer: null, read: null }]);
    expect(calls.map((c) => c.name)).not.toContain("moment");
    expect(reduce(state, explain("   ")).state).toBe(state);
  });

  describe("a stated wrong idea (#307)", () => {
    const idea = "Softmax picks one winner and zeroes the rest";
    const everyFact = "Every score turns positive, so the shares add to one. Softmax picks one winner and zeroes the rest.";

    it("doesn't land with every Fact present: it reopens the Fact it contradicts, and the teaching starts from the idea", async () => {
      const reads = [{ landed: false, missed: ["softmax-sums-to-one"], misconception: idea, reply: "You've joined the shares up; let's go back over the idea that one wins." }, landedGoal];
      const { calls } = structuredTutorWith({ judgement: () => judged("it"), goal: (n) => reads[n] });
      const { state } = await drive(fresh({ "queries-keys": "in-view" }), [...allLanded, explain(everyFact)]);

      expect(state.status).toBe("lesson");
      expect(state.goal![0]!.read).toEqual(reads[0]);
      expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "check" });
      const taught = JSON.stringify(calls.filter((c) => c.name === "teaching").at(-1)!.prompt);
      expect(taught).toContain(`That explanation stated a wrong idea: ${idea}.`);
      expect(taught).toContain(everyFact);
    });

    it("doesn't say a wrong idea twice when it is already open on the Fact", async () => {
      const reads = [{ landed: false, missed: ["softmax-sums-to-one"], misconception: idea, reply: "Back over it." }, landedGoal];
      const { calls } = structuredTutorWith({ judgement: (n) => (n === 1 ? judged("partly", idea) : judged("it")), goal: (n) => reads[n] });
      await drive(fresh({ "queries-keys": "in-view" }), [...allLanded, explain(everyFact)]);
      const taught = JSON.stringify(calls.filter((c) => c.name === "teaching").at(-1)!.prompt);
      expect(taught).toContain(`Wrong ideas still open on this Fact: ${idea}`);
      expect(taught).not.toContain("That explanation stated a wrong idea");
    });

    it("doesn't land when the read says it landed but names a wrong idea, and keeps the Fact it names", async () => {
      const reads = [{ landed: true, missed: ["softmax-sums-to-one"], misconception: idea, reply: "Hm." }, landedGoal];
      structuredTutorWith({ judgement: () => judged("it"), goal: (n) => reads[n] });
      const { state } = await drive(fresh({ "queries-keys": "in-view" }), [...allLanded, explain(everyFact)]);
      expect(state.goal![0]!.read).toMatchObject({ landed: false, missed: ["softmax-sums-to-one"], misconception: idea });
      expect(state.status).toBe("lesson");
    });

    it("goes back over the last Fact when the wrong idea names none on the Route: it is taught, never just asked again", async () => {
      const reads = [{ landed: false, missed: ["not-on-the-route"], misconception: idea, reply: "Let's look at the idea that one wins." }, landedGoal];
      const { calls } = structuredTutorWith({ judgement: () => judged("it"), goal: (n) => reads[n] });
      const { state } = await drive(fresh({ "queries-keys": "in-view" }), [...allLanded, explain(everyFact)]);
      expect(state.goal![0]!.read).toMatchObject({ landed: false, missed: ["query-key-score"] });
      expect(currentStep(state)).toMatchObject({ factSlug: "query-key-score", phase: "check" });
      expect(calls.map((c) => c.name)).not.toContain("moment");
    });

    it("lets a blank misconception land, and carries the wrong idea into the next read", async () => {
      const reads = [{ landed: false, missed: ["softmax-sums-to-one"], misconception: idea, reply: "Back over it." }, { ...landedGoal, misconception: "  " }];
      const { calls } = structuredTutorWith({ judgement: () => judged("it"), goal: (n) => reads[n] });
      const { state } = await drive(fresh({ "queries-keys": "in-view" }), [...allLanded, explain(everyFact), answer(), explain()]);
      expect(state.status).toBe("closed");
      expect(state.goal!.at(-1)!.read).toEqual({ landed: true, missed: [], misconception: null, reply: landedGoal.reply });
      expect(JSON.stringify(calls.filter((c) => c.name === "goal").at(-1)!.prompt)).toContain(`Wrong idea stated: ${idea}`);
    });

    it("lets a placeholder misconception (\"None\") land", async () => {
      structuredTutorWith({ judgement: () => judged("it"), goal: () => ({ ...landedGoal, misconception: "None." }) });
      const { state } = await drive(fresh(), [...allLanded, explain()]);
      expect(state.status).toBe("closed");
      expect(state.goal!.at(-1)!.read).toMatchObject({ landed: true, misconception: null });
    });

    it("reads a stored read from before the field", () => {
      const parsed = goalExplain.parse({ afterStep: 3, answer: "a", read: { landed: true, missed: [], reply: "r" } });
      expect(parsed.read?.misconception).toBeUndefined();
    });
  });

  it("reopens a Fact the explanation missed from a new angle, then asks again, and closes when it lands", async () => {
    const reads = [{ landed: false, missed: ["softmax-sums-to-one", "not-on-the-route"], misconception: null, reply: "You've got the positive part; let's go back over the sharing out." }, landedGoal];
    const { calls } = structuredTutorWith({ judgement: () => judged("it"), goal: (n) => reads[n] });
    let { state } = await drive(fresh({ "queries-keys": "in-view" }), [...allLanded, explain("They all turn positive.")]);

    // Reopened: taught again (no hunch) from the first angle, starting from what they said.
    expect(state.status).toBe("lesson");
    expect(state.goal![0]!.read).toEqual({ landed: false, missed: ["softmax-sums-to-one"], misconception: null, reply: reads[0]!.reply });
    expect(currentStep(state)).toMatchObject({ stopKey: "softmax", factSlug: "softmax-sums-to-one", angle: "worked-example", phase: "check" });
    expect(untangleContext(state).current?.reopened).toBe("They all turn positive.");
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("Reopened");

    // Once it lands, the learner is asked to explain the goal again; this time it lands and the Untangle closes.
    ({ state } = await drive(state, [answer()]));
    expect(state.goal).toHaveLength(2);
    expect(state.goal![1]).toEqual({ afterStep: 4, answer: null, read: null });
    ({ state } = await drive(state, [explain()]));
    expect(state.status).toBe("closed");
    expect(calls.map((c) => c.name).slice(-5)).toEqual(["goal", "teaching", "judgement", "goal", "moment"]);
    // The close and the offer are as they were.
    expect(offerAtClose(state)).toEqual({ to: "engaged", stopKeys: ["softmax", "queries-keys"] });
  });

  it("reads the explanation against stops already demonstrated too, and reopens a Fact there it gets wrong", async () => {
    const reads = [{ landed: false, missed: ["softmax-sums-to-one"], misconception: null, reply: "The sharing out isn't there yet." }, landedGoal];
    const { calls } = structuredTutorWith({ judgement: () => judged("it"), goal: (n) => reads[n] });
    const { state } = await drive(fresh({ softmax: "demonstrated" }), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "" }, answer(), explain("Bigger scores win.")]);

    expect(JSON.stringify(calls.find((c) => c.name === "goal")!.prompt)).toContain("[softmax-sums-to-one]");
    expect(state.status).toBe("lesson");
    expect(state.goal![0]!.read?.missed).toEqual(["softmax-sums-to-one"]);
    expect(currentStep(state)).toMatchObject({ stopKey: "softmax", factSlug: "softmax-sums-to-one" });
  });

  it("reads the links too: each Fact's premises go to the read, and a missing link reopens the Fact it leads to", async () => {
    const reads = [{ landed: false, missed: ["softmax-sums-to-one"], misconception: null, reply: "You have both pieces; let's go back over how being positive lets them share out to one." }, landedGoal];
    const { calls } = structuredTutorWith({ judgement: () => judged("it"), goal: (n) => reads[n] });
    const { state } = await drive(fresh(), [...allLanded, explain("Softmax makes the weights positive. The weights add up to one. A score is a query dotted with a key.")]);

    const prompt = JSON.stringify(calls.find((c) => c.name === "goal")!.prompt);
    expect(prompt).toContain("[softmax-sums-to-one] (Softmax) Softmax weights add up to one. (rests on: [softmax-positive])");
    expect(prompt).toContain("counts as missing that Fact");
    expect(currentStep(state)).toMatchObject({ stopKey: "softmax", factSlug: "softmax-sums-to-one" });
  });

  it("closes when the learner chooses to stop instead of explaining", async () => {
    const { calls } = scripted();
    let { state } = await drive(fresh(), allLanded);
    ({ state } = await drive(state, [{ type: "goal-stop" }]));
    expect(state.status).toBe("closed");
    expect(state.goal).toEqual([{ afterStep: 3, answer: null, read: null, stopped: true }]);
    expect(calls.map((c) => c.name)).not.toContain("goal");
    expect(offerAtClose(state)).toEqual({ to: "engaged", stopKeys: ["softmax", "queries-keys"] });
  });

  it("stops asking after three goes: the last missed Fact is still taught again, then it closes", async () => {
    structuredTutorWith({ judgement: () => judged("it"), goal: () => ({ landed: false, missed: ["softmax-positive"], misconception: null, reply: "Not yet." }) });
    let { state } = await drive(fresh(), allLanded);
    for (let i = 0; i < 3; i++) ({ state } = await drive(state, [explain(), answer()]));
    expect(state.goal).toHaveLength(3);
    expect(state.steps).toHaveLength(6);
    expect(state.status).toBe("closed");
  });

  it("closes without asking when nothing was taught", async () => {
    const { calls } = scripted();
    const start = startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }, { planned: { stops: STOPS, heldCold: ["softmax", "queries-keys"] } });
    const { state } = await drive(start, [{ type: "confirm-route" }]);
    expect(state.goal).toBeUndefined();
    expect(calls.map((c) => c.name)).toEqual(["moment"]);
  });
});

describe("An Untangle after Straight to practice", () => {
  it("begins from the Route practice planned, past the stops that held cold, with no planning call", async () => {
    const { calls } = scripted();
    const start = startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }, { planned: { stops: STOPS, heldCold: ["softmax"] } });
    expect(start).toMatchObject({ status: "context", routes: [{ version: 1, stops: STOPS }] });
    expect(stopStatus(start, "softmax")).toBe("found");
    const { state } = await drive(start, [{ type: "start" }, { type: "confirm-route" }]);
    expect(calls.map((c) => c.name)).toEqual([]);
    expect(currentStep(state)).toMatchObject({ stopKey: "queries-keys", phase: "hunch" });
  });
});

describe("Honest checks", () => {
  it("shows the judge the whole teaching and hunch, so a restatement of them is called Partly", async () => {
    const { calls } = scripted([judged("it")]);
    await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "biggest wins" }, answer()]);
    const prompt = JSON.stringify(calls.find((c) => c.name === "judgement")!.prompt);
    expect(prompt).toContain("Exponentiate: e to each score.");
    expect(prompt).toContain("How would you make 2, 1, 0 all positive?");
    expect(prompt).toContain("a bare label or a restatement");
  });

  it("asks every teaching for a check that can't be passed by matching its words", async () => {
    const { calls } = scripted();
    await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "biggest wins" }]);
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("can't be passed by matching");
  });
});

describe("Fact-checking the Route at planning", () => {
  it("rewrites a hunch that gives its answer away", async () => {
    structuredTutorWith({
      factcheck: () => ({ corrections: [], leakingHunches: [{ slug: "softmax-positive", hunch: "What could you do to a negative number to get a positive one?" }] }),
    });
    const { state } = await drive(fresh(), [{ type: "start" }]);
    expect(state.routes.at(-1)!.stops[0]!.facts[0]).toMatchObject({ statement: "Softmax makes every weight positive.", hunch: "What could you do to a negative number to get a positive one?" });
  });

  it("gives a rewritten hunch the rewrite's guesses, never the old ones", async () => {
    const guesses = (f: RouteStop["facts"][number]) => ({ ...f, hunchOptions: ["Old guess one", "Old guess two"] });
    const stops = STOPS.map((s) => ({ ...s, facts: s.facts.map(guesses) }));
    structuredTutorWith({
      route: () => ({ procedural: false, stops }),
      factcheck: () => ({
        corrections: [{ slug: "softmax-sums-to-one", problem: "Leaks.", statement: "Softmax weights add up to one.", hunch: "What do the shares add to?" }],
        leakingHunches: [{ slug: "softmax-positive", hunch: "What could make a negative number positive?", options: ["Square it", "Add ten", "Raise e to it"] }],
      }),
    });
    const { state } = await drive(fresh(), [{ type: "start" }]);
    const [first, second] = state.routes.at(-1)!.stops[0]!.facts;
    expect(first!.hunchOptions).toEqual(["Square it", "Add ten", "Raise e to it"]);
    expect(second!.hunchOptions).toBeUndefined();
    expect(state.routes.at(-1)!.stops[1]!.facts[0]!.hunchOptions).toEqual(["Old guess one", "Old guess two"]);
  });

  it("fixes a wrong Fact before the Route is shown, and teaches the checked statement", async () => {
    const { calls } = structuredTutorWith({
      factcheck: () => ({
        corrections: [{ slug: "softmax-sums-to-one", problem: "They sum to one, not two.", statement: "Softmax weights add up to one, every time.", hunch: null }],
        leakingHunches: [],
      }),
      judgement: () => judged("it"),
    });
    let { state } = await drive(fresh(), [{ type: "start" }]);
    expect(calls.map((c) => c.name)).toEqual(["route", "factcheck"]);
    const fact = state.routes.at(-1)!.stops[0]!.facts[1]!;
    expect(fact).toMatchObject({ slug: "softmax-sums-to-one", statement: "Softmax weights add up to one, every time.", hunch: "How would you share them out?" });
    ({ state } = await drive(state, [{ type: "confirm-route" }, { type: "hunch", text: "" }, answer(), { type: "hunch", text: "" }]));
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("Softmax weights add up to one, every time.");
  });

  it("drops a Fact it can't fix, with the stop if nothing is left and any premise on it", async () => {
    structuredTutorWith({
      factcheck: () => ({
        corrections: [
          { slug: "softmax-positive", problem: "Not as stated.", statement: null, hunch: null },
          { slug: "query-key-score", problem: "Wrong.", statement: null, hunch: null },
        ],
        leakingHunches: [],
      }),
    });
    const { state } = await drive(fresh(), [{ type: "start" }]);
    expect(state.routes.at(-1)!.stops).toEqual([
      { ...STOPS[0], procedural: false, facts: [{ ...STOPS[0]!.facts[1]!, premises: [] }] },
    ]);
  });

  it("keeps the Route as planned when the check itself fails", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }]);
    expect(state.routes.at(-1)?.stops).toEqual(STOPS.map((s) => ({ ...s, procedural: false })));
  });
});

describe("Fact-checking every teaching before it is shown (#204 gate: eˣ)", () => {
  // Keep the options in the order written, so a teaching compares whole.
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.999));
  afterEach(() => vi.restoreAllMocks());
  const toTeach = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "" }];
  const wrongSum = {
    resolution: "Close.",
    fact: "Fact 1",
    because: "Because.",
    steps: [
      { head: "Two routes", body: "Tripling 10 or halving 30 lands on the same value, 15." },
      { head: "So", body: "The order doesn't matter." },
    ],
    check: { question: "Question 1?", vocab: [], ...CHECK_OPTIONS },
  };

  it("corrects a worked example's own arithmetic before the step is shown, on the first teaching and on a re-teach", async () => {
    const { calls } = structuredTutorWith({
      teaching: () => wrongSum,
      teachingcheck: () => ({
        problems: ["Tripling 10 gives 30, not 15."],
        resolution: null,
        because: null,
        steps: [
          { head: "Two routes", body: "Halving 30 lands on 15, and so does tripling 5." },
          { head: "So", body: "The order doesn't matter." },
        ],
      }),
      judgement: () => judged("partly"),
    });
    let { state } = await drive(fresh(), toTeach);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "teachingcheck"]);
    expect(currentStep(state)?.teaching).toMatchObject({ resolution: "Close.", because: "Because.", steps: [{ body: "Halving 30 lands on 15, and so does tripling 5." }, { body: "The order doesn't matter." }] });
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("Tripling 10 or halving 30 lands on the same value, 15.");
    ({ state } = await drive(state, [answer()]));
    expect(calls.slice(-2).map((c) => c.name)).toEqual(["teaching", "teachingcheck"]);
    expect(currentStep(state)?.teaching?.steps[0]!.body).toBe("Halving 30 lands on 15, and so does tripling 5.");
  });

  it("leaves a correct teaching as taught", async () => {
    structuredTutorWith({ teaching: () => wrongSum, teachingcheck: () => ({ problems: [], resolution: "Rephrased.", because: null, steps: null }) });
    const { state } = await drive(fresh(), toTeach);
    expect(currentStep(state)?.teaching).toEqual(wrongSum);
  });

  it("keeps the teaching when the check itself fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { calls } = structuredTutorWith({ teaching: () => wrongSum, teachingcheck: () => "not a check" });
    const { state } = await drive(fresh(), toTeach);
    expect(currentStep(state)?.teaching).toEqual(wrongSum);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "teachingcheck"]);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("meters the check like every other call", async () => {
    structuredTutorWith({ teaching: () => wrongSum, teachingcheck: () => ({ problems: [], resolution: null, because: null, steps: null }) });
    const { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    const recorded: unknown[] = [];
    await untangleTutor((c) => void recorded.push(c)).teachStep(untangleContext(state));
    expect(recorded).toHaveLength(2);
  });
});

describe("Teaching with an interactive (#246)", () => {
  const toTeach = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "" }];
  const words = { resolution: "Close.", fact: "Fact 1", because: "Because.", steps: [{ head: "Slide", body: "Move gap h toward 0." }], check: { question: "Question?", vocab: [], ...CHECK_OPTIONS } };
  /** The words as shown: the check's options are shuffled. */
  const shown = { ...words, check: expect.objectContaining({ question: words.check.question, vocab: [], options: expect.arrayContaining(CHECK_OPTIONS.options) }) };
  const sound = { problems: [], resolution: null, because: null, steps: null, interactiveProblems: [] };
  /** The off-canvas seasons beam, its polygon points as the model writes them on the wire. */
  const offCanvas = {
    ...seasonsBeam,
    shapes: (seasonsBeam.shapes as Record<string, unknown>[]).map((s) => (s.type === "polygon" ? { ...s, points: (s.points as unknown[][]).map(([x, y]) => ({ x, y })) } : s)),
  };
  const quiet = () => vi.spyOn(console, "warn").mockImplementation(() => {});

  it("shows an interactive that passes the deterministic checks and the teaching check, checked against worked-out sample values", async () => {
    const { calls } = structuredTutorWith({ teaching: () => ({ ...words, interactive: derivative }), teachingcheck: () => sound });
    const { state } = await drive(fresh(), toTeach);
    expect(currentStep(state)).toMatchObject({ phase: "check", interactive: { kind: "plot", title: derivative.title } });
    expect(currentStep(state)?.interactiveDropped).toBeUndefined();
    expect(currentStep(state)?.teaching).toEqual(shown);
    const prompt = JSON.stringify(calls.at(-1)!.prompt);
    expect(calls.at(-1)!.name).toBe("teachingcheck");
    expect(prompt).toContain("h at min");
    expect(prompt).toContain("secant slope");
  });

  it("drops an interactive that fails a deterministic check before the teaching check sees it, and records why", async () => {
    const warn = quiet();
    const { calls } = structuredTutorWith({ teaching: () => ({ ...words, interactive: offCanvas }), teachingcheck: () => sound });
    const { state } = await drive(fresh(), toTeach);
    expect(currentStep(state)?.interactive).toBeUndefined();
    expect(currentStep(state)?.interactiveDropped).toMatch(/canvas/);
    expect(currentStep(state)?.teaching).toEqual(shown);
    expect(JSON.stringify(calls.at(-1)!.prompt)).not.toContain(String(seasonsBeam.title));
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("drops an interactive the teaching check finds a problem with, with no retry, keeping the corrected words", async () => {
    const warn = quiet();
    const { calls } = structuredTutorWith({
      teaching: () => ({ ...words, interactive: derivative }),
      teachingcheck: () => ({ ...sound, problems: ["Wrong because."], because: "Right because.", interactiveProblems: ["The readout names the slope it is meant to let the learner find."] }),
    });
    const { state } = await drive(fresh(), toTeach);
    expect(currentStep(state)?.interactive).toBeUndefined();
    expect(currentStep(state)?.interactiveDropped).toContain("names the slope");
    expect(currentStep(state)?.teaching?.because).toBe("Right because.");
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "teachingcheck"]);
    warn.mockRestore();
  });

  it("drops the interactive and keeps the teaching as taught when the teaching check throws", async () => {
    const warn = quiet();
    structuredTutorWith({ teaching: () => ({ ...words, interactive: derivative }), teachingcheck: () => "not a check" });
    const { state } = await drive(fresh(), toTeach);
    expect(currentStep(state)?.interactive).toBeUndefined();
    expect(currentStep(state)?.interactiveDropped).toMatch(/check/);
    expect(currentStep(state)?.teaching).toEqual(shown);
    warn.mockRestore();
  });

  it("asks a teaching with no interactive the plain teaching check", async () => {
    const { calls } = structuredTutorWith({ teaching: () => ({ ...words, interactive: null }), teachingcheck: () => ({ problems: [], resolution: null, because: null, steps: null }) });
    const { state } = await drive(fresh(), toTeach);
    expect(currentStep(state)).toMatchObject({ phase: "check", teaching: shown });
    expect(currentStep(state)?.interactive).toBeUndefined();
    expect(currentStep(state)?.interactiveDropped).toBeUndefined();
    expect(JSON.stringify(calls.at(-1)!.prompt)).not.toContain("Interactive");
  });

  it("Let me play with it re-teaches through the interactive angle", async () => {
    const { calls } = structuredTutorWith({ teaching: (n) => ({ ...words, interactive: n ? derivative : null }), teachingcheck: () => sound });
    const { state } = await drive(fresh(), [...toTeach, { type: "control", control: "play" }]);
    expect(state.steps[0]).toMatchObject({ asked: "play", check: null });
    expect(currentStep(state)).toMatchObject({ phase: "check", angle: "interactive", interactive: { kind: "plot" } });
    expect(JSON.stringify(calls.findLast((c) => c.name === "teaching")!.prompt)).toContain("Let me play with it");
  });

  it("when no widget fits, teaches through the next angle instead, and counts both as tried", async () => {
    const { calls } = structuredTutorWith({ teaching: () => ({ ...words, interactive: null }), teachingcheck: () => sound, judgement: () => judged("partly") });
    let { state } = await drive(fresh(), [...toTeach, { type: "control", control: "play" }]);
    expect(currentStep(state)).toMatchObject({ angle: "interactive", instead: "worked-example" });
    expect(JSON.stringify(calls.findLast((c) => c.name === "teaching")!.prompt)).toContain("worked example with real numbers");
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ angle: "picture" });
  });

  it("marks a generated-HTML build pending only for a caller that will build it (the untangle route), never otherwise", async () => {
    vi.stubEnv("BROADLY_INTERACTIVES_HTML", "fallback");
    try {
      structuredTutorWith({ teaching: () => ({ ...words, interactive: null }), teachingcheck: () => sound });
      const { state } = await drive(fresh(), [...toTeach, { type: "control", control: "play" }]);
      expect(currentStep(state)).toMatchObject({ angle: "interactive" });
      expect(currentStep(state)?.htmlPending).toBeUndefined();

      let built = (await drive(fresh(), toTeach)).state;
      built = (await runUntangle(built, { type: "control", control: "play" }, { tutor: untangleTutor(undefined, { markHtmlPending: true }) })).state;
      expect(currentStep(built)?.htmlPending).toBe(true);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("after a dropped interactive, re-teaches pass the interactive over, though Let me play with it still asks for it", async () => {
    const warn = quiet();
    structuredTutorWith({ teaching: () => ({ ...words, interactive: offCanvas }), teachingcheck: () => sound, judgement: () => judged("partly") });
    let { state } = await drive(fresh(), [...toTeach, { type: "control", control: "play" }]);
    expect(currentStep(state)).toMatchObject({ angle: "interactive", interactiveDropped: expect.any(String) });
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ angle: "worked-example" });
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ angle: "picture" });
    ({ state } = await drive(state, [{ type: "control", control: "play" }]));
    expect(currentStep(state)).toMatchObject({ angle: "interactive" });
    warn.mockRestore();
  });

  it("strips a widget from an angle that may not carry one, without counting it as a drop", async () => {
    const warn = quiet();
    structuredTutorWith({ teaching: (n) => ({ ...words, interactive: n ? derivative : null }), teachingcheck: () => sound });
    const { state } = await drive(fresh(), [...toTeach, { type: "control", control: "example" }]);
    expect(currentStep(state)).toMatchObject({ angle: "worked-example", phase: "check" });
    expect(currentStep(state)?.interactive).toBeUndefined();
    expect(currentStep(state)?.interactiveDropped).toBeUndefined();
    warn.mockRestore();
  });
});

describe("Never moving on until a Fact lands", () => {
  const toCheck = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "biggest wins" }];

  it("teaches a Fact that didn't land again, from a new angle with a fresh check, until it lands", async () => {
    const { calls } = scripted([judged("partly"), judged("notquite"), judged("it")]);
    let { state } = await drive(fresh(), [...toCheck, answer()]);
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check", angle: "worked-example", hunch: { answer: "" } });
    expect(currentStep(state)?.teaching?.check.question).toBe("Question 2?");
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", angle: "interactive", instead: "picture" });
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });
    expect(state.steps.map((s) => s.angle ?? null)).toEqual([null, "worked-example", "interactive", null]);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "judgement", "teaching", "judgement", "teaching", "judgement"]);
  });

  it("teaches it again after I don't know", async () => {
    scripted();
    const { state } = await drive(fresh(), [...toCheck, { type: "answer", answer: "", thinking: "", gut: null, dontKnow: true }]);
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check", angle: "worked-example" });
  });

  it("tells the tutor it is another go: the angle, the learner's own words and what was missing", async () => {
    const { calls } = scripted([judged("partly")]);
    const { state } = await drive(fresh(), [...toCheck, answer("They all go up.")]);
    const ctx = untangleContext(state);
    expect(ctx.current).toMatchObject({ angle: "worked-example", earlier: [{ question: "Question 1?", answer: "They all go up.", verdict: "partly", missing: ["They add up to one."] }] });
    const prompt = JSON.stringify(calls.at(-1)!.prompt);
    expect(prompt).toContain("worked example");
    expect(prompt).toContain("They all go up.");
    expect(prompt).toContain("They add up to one.");
  });

  it("shows a re-teach what earlier teachings of the Fact did, so the new angle doesn't redo them", async () => {
    const { calls } = scripted([judged("partly")]);
    await drive(fresh(), [...toCheck, answer("They all go up.")]);
    const prompt = JSON.stringify(calls.at(-1)!.prompt);
    expect(calls.at(-1)!.name).toBe("teaching");
    expect(prompt).toContain("Exponentiate: e to each score.");
    expect(prompt).toContain("Every move has a number in it");
  });

  it("lets the learner ask for it explained differently, or for an example, instead of answering", async () => {
    const { calls } = scripted();
    let { state } = await drive(fresh(), [...toCheck, { type: "control", control: "differently" }]);
    expect(state.steps[0]).toMatchObject({ asked: "differently", check: null });
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check", angle: "worked-example" });
    ({ state } = await drive(state, [{ type: "control", control: "example" }]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", angle: "worked-example" });
    ({ state } = await drive(state, [{ type: "control", control: "differently" }]));
    expect(currentStep(state)).toMatchObject({ angle: "interactive" });
    expect(calls.filter((c) => c.name === "judgement")).toHaveLength(0);
  });

  it("records I'm lost on the step and steps down to a foundation, then teaches the Fact again", async () => {
    const { calls } = structuredTutorWith({ judgement: () => judged("it"), foundation: () => ({ stop: FOUNDATION }) });
    let { state, stores } = await drive(fresh(), [...toCheck, { type: "control", control: "lost" }]);
    expect(state.steps[0]).toMatchObject({ lost: true, check: null });
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "foundation"]);
    // The planner sees the go the learner set aside.
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("said they were lost");
    expect(currentStep(state)).toMatchObject({ stopKey: "ratios", phase: "hunch" });
    expect(stores.some((s) => s.kind === "write-evidence")).toBe(false);
    ({ state } = await drive(state, [{ type: "hunch", text: "" }, answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check", angle: "worked-example" });
    expect(untangleContext(state).current).toMatchObject({ lost: true, earlier: [{ asked: "lost", answer: null }] });
    // Stepped down once already: I'm lost now re-teaches from the next concrete angle, the interactive.
    ({ state } = await drive(state, [{ type: "control", control: "lost" }]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check", angle: "interactive" });
  });

  it("keeps the judge's lost and needsFoundation on the step", async () => {
    structuredTutorWith({ judgement: () => ({ ...judged("notquite"), lost: true, needsFoundation: "What a ratio of two amounts means" }), foundation: () => ({ stop: FOUNDATION }) });
    const { state } = await drive(fresh(), [...toCheck, answer("No idea, honestly.")]);
    expect(state.steps[0]!.judgement).toMatchObject({ lost: true, needsFoundation: "What a ratio of two amounts means" });
  });

  it("moves on when the learner chooses Move on anyway, keeping the Fact and writing it down as shaky", async () => {
    scripted([judged("partly")]);
    let { state, stores } = await drive(fresh(), [...toCheck, answer()]);
    ({ state, stores } = await drive(state, [{ type: "control", control: "move-on" }]));
    expect(state.steps[1]).toMatchObject({ movedOn: true, check: null });
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });
    expect(stores).toEqual([
      { kind: "keep-fact", stopKey: "softmax", fact: STOPS[0]!.facts[0] },
      { kind: "write-evidence", evidence: expect.objectContaining({ factSlug: "softmax-positive", verdict: "edge", movedOn: true, angle: "worked-example" }) },
    ]);
  });

  it("leaves a Fact shaky, never just met, when its angles run out with only presses and no check", async () => {
    scripted();
    const presses = Array.from({ length: 6 }, () => ({ type: "control" as const, control: "differently" as const }));
    const { state, stores } = await drive(fresh(), [...toCheck, ...presses]);
    const written = stores.filter((s) => s.kind !== "join-region");
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });
    expect(state.steps.at(-2)).toMatchObject({ factSlug: "softmax-positive", asked: "differently", movedOn: true });
    expect(written).toEqual([
      { kind: "keep-fact", stopKey: "softmax", fact: STOPS[0]!.facts[0] },
      { kind: "write-evidence", evidence: expect.objectContaining({ factSlug: "softmax-positive", verdict: "edge", movedOn: true }) },
    ]);
    const { untangleFactModels } = await import("./learner-model");
    expect(untangleFactModels(state).get("softmax-positive")?.grasp).toBe("shaky");
  });

  it("starts from the learner model earlier sessions left: an angle tried before isn't tried again", async () => {
    scripted([judged("partly")]);
    const { factModels } = await import("./learner-model");
    const prior = factModels([{ kind: "taught", fact: "softmax-positive", angle: "worked-example" }, { kind: "checked", fact: "softmax-positive", verdict: "notquite", misconception: null }]);
    let state = fresh();
    for (const e of [...toCheck, answer()]) state = (await runUntangle(state, e, { tutor: untangleTutor(), outside: { prior } })).state;
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", angle: "interactive" });
    expect(untangleContext(state, { prior }).current?.angle).toBe("interactive");
  });

  it("takes another way in only on a live check, but Move on anyway and I'm lost at the hunch too", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    expect(reduce(state, { type: "control", control: "differently" }).state).toBe(state);
    expect(reduce(state, { type: "control", control: "example" }).state).toBe(state);
    const moved = reduce(state, { type: "control", control: "move-on" });
    expect(moved.state.steps[0]).toMatchObject({ factSlug: "softmax-positive", movedOn: true });
    expect(currentStep(moved.state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });
    expect(moved.stores).toContainEqual({ kind: "write-evidence", evidence: expect.objectContaining({ factSlug: "softmax-positive", movedOn: true }) });
    const lost = reduce(state, { type: "control", control: "lost" });
    expect(lost.state.steps[0]).toMatchObject({ lost: true });
    expect(lost.state.detours).toEqual([expect.objectContaining({ factSlug: "softmax-positive", status: "planning" })]);
  });

  it("takes Move on anyway during a contrast question: the check is written with its wrong idea still open", async () => {
    scripted([{ ...judged("partly", "softmax picks a winner"), contrast: "What if every score is the same?" }]);
    const asked = await drive(fresh(), [...toCheck, answer()]);
    expect(currentStep(asked.state)?.phase).toBe("contrast");
    const { state, stores } = reduce(asked.state, { type: "control", control: "move-on" });
    expect(state.steps[0]).toMatchObject({ movedOn: true });
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });
    expect(stores).toEqual([
      { kind: "keep-fact", stopKey: "softmax", fact: STOPS[0]!.facts[0] },
      { kind: "write-evidence", evidence: expect.objectContaining({ factSlug: "softmax-positive", verdict: "partly", misconception: "softmax picks a winner" }) },
    ]);
  });

  it("takes I'm lost during a contrast question: the check is written, and it steps down", async () => {
    scripted([{ ...judged("partly", "softmax picks a winner"), contrast: "What if every score is the same?" }]);
    const asked = await drive(fresh(), [...toCheck, answer()]);
    const { state, stores } = reduce(asked.state, { type: "control", control: "lost" });
    expect(state.steps[0]).toMatchObject({ lost: true });
    expect(stores).toContainEqual({ kind: "write-evidence", evidence: expect.objectContaining({ verdict: "partly", misconception: "softmax picks a winner" }) });
    expect(state.detours).toEqual([expect.objectContaining({ factSlug: "softmax-positive", status: "planning" })]);
  });

  it("closes when the learner already holds every stop on the Route, with nothing left to teach", async () => {
    const { calls } = scripted();
    const start = startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }, { planned: { stops: STOPS, heldCold: ["softmax", "queries-keys"] } });
    const { state } = await drive(start, [{ type: "confirm-route" }]);
    expect(state.status).toBe("closed");
    expect(state.steps).toEqual([]);
    expect(calls.map((c) => c.name)).toEqual(["moment"]);
  });

  it("asks for the goal once the last Fact is moved past, then closes", async () => {
    scripted([judged("it"), judged("it"), judged("notquite")]);
    let { state } = await drive(fresh(), [
      { type: "start" },
      { type: "confirm-route" },
      ...[0, 1, 2].flatMap(() => [{ type: "hunch" as const, text: "" }, answer()]),
      { type: "control", control: "move-on" },
    ]);
    expect(state.goal).toEqual([{ afterStep: 4, answer: null, read: null }]);
    ({ state } = await drive(state, [explain()]));
    expect(state.status).toBe("closed");
  });

  it("reads the open Repairs only when a model call follows, once per run", async () => {
    scripted();
    const { state } = await drive(fresh(), [...toCheck]);
    const openRepairs = vi.fn(async () => ["softmax picks a winner"]);
    // Move on anyway at the check: the next hunch waits on the learner, no model call.
    const moved = await runUntangle(state, { type: "control", control: "move-on" }, { tutor: untangleTutor(), outside: { openRepairs } });
    expect(openRepairs).not.toHaveBeenCalled();
    // The hunch is answered: a teaching follows, and the tutor sees the Repair.
    const { calls } = scripted();
    await runUntangle(moved.state, { type: "hunch", text: "" }, { tutor: untangleTutor(), outside: { openRepairs } });
    expect(openRepairs).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("softmax picks a winner");
  });

  it("folds open Repairs on the Route's concepts into the wrong ideas the tutor sees, each once", async () => {
    scripted([judged("partly", "softmax picks a winner")]);
    const { state } = await drive(fresh(), [...toCheck, answer()]);
    const ctx = untangleContext(state, { openRepairs: ["Softmax picks a winner.", "scores are probabilities"] });
    expect(ctx.openWrongIdeas).toEqual(["softmax picks a winner", "scores are probabilities"]);
  });

  it("shows each Fact kept once, however many goes it took", async () => {
    scripted([judged("partly"), judged("it")]);
    const { state } = await drive(fresh(), [...toCheck, answer(), answer()]);
    expect(untangleContext(state).factsKept).toEqual([{ stopKey: "softmax", statement: "Softmax makes every weight positive." }]);
  });
});

describe("Foundation detours", () => {
  const toCheck = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "" }];
  const needs = (need: string): Judgement => ({ ...judged("notquite"), needsFoundation: need });

  it("steps down to the foundation the judge names, before the Fact, then takes the Fact up again", async () => {
    const { calls } = structuredTutorWith({ judgement: (n) => [needs("What a ratio of two amounts means")][n] ?? judged("it"), foundation: () => ({ stop: FOUNDATION }) });
    let { state, stores } = await drive(fresh(), [...toCheck, answer("No idea.")]);

    // The planner is asked for that premise, and its stop goes in before the current one, joining the region as a detour.
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "judgement", "foundation"]);
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("What a ratio of two amounts means");
    expect(currentRoute(state).map((s) => s.key)).toEqual(["ratios", "softmax", "queries-keys"]);
    expect(stores).toContainEqual({ kind: "join-region", stops: [expect.objectContaining({ key: "ratios" })], detour: true, under: "softmax" });
    expect(currentStep(state)).toMatchObject({ stopKey: "ratios", factSlug: "ratio-compares", phase: "hunch" });
    expect(detourAt(state, state.steps.length - 1)).toEqual({ kind: "into", need: "What a ratio of two amounts means", from: "Softmax" });

    // The foundation lands; the Fact it stepped down from is taught again, building on it.
    ({ state, stores } = await drive(state, [{ type: "hunch", text: "" }, answer()]));
    expect(stores).toContainEqual({ kind: "keep-fact", stopKey: "ratios", fact: FOUNDATION.facts[0], detour: true });
    expect(currentStep(state)).toMatchObject({ stopKey: "softmax", factSlug: "softmax-positive", phase: "check", angle: "worked-example" });
    expect(detourAt(state, state.steps.length - 1)).toEqual({ kind: "back", foundation: "Ratios" });
    expect(untangleContext(state).current?.cameBack).toEqual(["A ratio compares two amounts by division."]);

    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });
  });

  it("steps down after the judge reads the learner as lost, or once the Fact keeps not landing", async () => {
    structuredTutorWith({ judgement: () => ({ ...judged("notquite"), lost: true }), foundation: () => ({ stop: FOUNDATION }) });
    const lost = await drive(fresh(), [...toCheck, answer("Lost.")]);
    expect(currentStep(lost.state)).toMatchObject({ stopKey: "ratios" });

    structuredTutorWith({ judgement: () => judged("notquite"), foundation: () => ({ stop: FOUNDATION }) });
    let { state } = await drive(fresh(), [...toCheck, answer(), answer()]);
    expect(currentStep(state)).toMatchObject({ stopKey: "softmax", phase: "check" });
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ stopKey: "ratios", phase: "hunch" });
  });

  it("skips the detour when the learner already landed the foundation, in any outcome, and teaches the Fact again", async () => {
    structuredTutorWith({ judgement: () => needs("ratios"), foundation: () => ({ stop: FOUNDATION }) });
    let state = fresh();
    let stores: unknown[] = [];
    for (const e of [...toCheck, answer()]) {
      const out = await runUntangle(state, e, { tutor: untangleTutor(), outside: { landed: async (keys) => keys.filter((k) => k === "ratios") } });
      state = out.state;
      stores.push(...out.stores);
    }
    expect(currentRoute(state).map((s) => s.key)).toEqual(["softmax", "queries-keys"]);
    expect(stores).not.toContainEqual(expect.objectContaining({ kind: "join-region", detour: true }));
    expect(currentStep(state)).toMatchObject({ stopKey: "softmax", factSlug: "softmax-positive", angle: "worked-example" });

    // Demonstrated on the map counts as held too.
    ({ state } = await drive(fresh({ ratios: "demonstrated" }), [...toCheck, answer()]));
    expect(currentRoute(state).map((s) => s.key)).toEqual(["softmax", "queries-keys"]);
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", angle: "worked-example" });
  });

  it("routes back to a foundation stop already on the Route that hasn't landed, re-teaching only what didn't land", async () => {
    const { calls } = structuredTutorWith({ judgement: (n) => [judged("it"), needs("how softmax shares out")][n] ?? judged("it"), foundation: () => ({ stop: STOPS[0] }) });
    let { state, stores } = await drive(fresh(), [
      ...toCheck,
      answer(),
      { type: "control", control: "move-on" },
      { type: "hunch", text: "" },
      answer("No idea."),
    ]);
    expect(calls.filter((c) => c.name === "foundation")).toHaveLength(1);
    // Not skipped: the softmax stop is on the Route but its second Fact was moved past.
    expect(currentRoute(state).map((s) => s.key)).toEqual(["softmax", "queries-keys"]);
    expect(state.detours).toEqual([expect.objectContaining({ factSlug: "query-key-score", status: "inserted", stop: "softmax" })]);
    expect(stores).not.toContainEqual(expect.objectContaining({ kind: "join-region", detour: true }));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "check", angle: "worked-example" });

    // It lands; the landed softmax Fact isn't taught again, and the Fact it stepped down from is taken up.
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "query-key-score", phase: "check", angle: "worked-example" });
  });

  it("nests detours only so deep, then unwinds them in order back to the first Fact", async () => {
    const { calls } = structuredTutorWith({
      judgement: (n) => [needs("ratios"), needs("division"), needs("counting")][n] ?? judged("it"),
      foundation: (n) => ({ stop: planned([FOUNDATION, DIVISION])[n] }),
    });
    let { state } = await drive(fresh(), [...toCheck, answer(), { type: "hunch", text: "" }, answer()]);
    expect(currentRoute(state).map((s) => s.key)).toEqual(["division", "ratios", "softmax", "queries-keys"]);
    expect(currentStep(state)).toMatchObject({ stopKey: "division", phase: "hunch" });

    // At the depth limit, the division Fact is taught again rather than stepping further down.
    ({ state } = await drive(state, [{ type: "hunch", text: "" }, answer()]));
    expect(calls.filter((c) => c.name === "foundation")).toHaveLength(2);
    expect(currentStep(state)).toMatchObject({ factSlug: "division-shares", phase: "check", angle: "worked-example" });

    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "ratio-compares", phase: "check", angle: "worked-example" });
    ({ state } = await drive(state, [answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "check", angle: "worked-example" });
  });
});

describe("The real eˣ session, replayed (#204)", async () => {
  const stored = (await import("./fixtures/untangle-ex-session.json")).default;
  const { readUntangleState } = await import("./untangle-store");

  it("still loads as stored, and a resume picks up where it was", async () => {
    const state = readUntangleState(structuredClone(stored));
    expect(currentStep(state)).toMatchObject({ factSlug: "derivative-of-e-to-the-x", phase: "hunch" });
    scripted();
    const { state: after } = await drive(state, [{ type: "resume" }]);
    expect(after).toEqual({ ...state, stoppedFor: null });
  });

  it("teaches Stop 1 and Stop 2 again instead of moving on", async () => {
    const real = readUntangleState(structuredClone(stored));
    const [s1, s2] = real.steps;
    const verdicts = [s1!.judgement!, s2!.judgement!];
    structuredTutor({
      route: () => ({ procedural: false, stops: planned(real.routes[0]!.stops) }),
      teaching: (n) => ({ resolution: "r", fact: `Fact ${n + 1}`, because: "b", steps: [], check: { question: `Question ${n + 1}?`, vocab: [], ...CHECK_OPTIONS } }),
      judgement: (n) => verdicts[n],
      contrast: () => ({ broke: false, fix: "The fix." }),
      moment: () => ({ lean: "l", start: "s" }),
      goal: () => landedGoal,
    });
    const begin = startUntangle({ id: "unt_ex", outcomeId: "out_ex", outcomeLabel: real.outcomeLabel, held: {}, known: [] });
    const said = (s: UntangleState["steps"][number]) => ({ type: "answer" as const, answer: s.check!.answer, thinking: s.check!.thinking, gut: s.check!.gut });

    // Stop 1: Partly, and the wrong idea held after its contrast. It's taught again, not left behind.
    let { state } = await drive(begin, [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: s1!.hunch.answer! }, said(s1!), { type: "contrast-answer", text: s1!.contrast!.answer! }]);
    expect(currentStep(state)).toMatchObject({ stopKey: "definition-of-the-derivative", factSlug: "difference-quotient-limit", angle: "worked-example" });

    // The learner chooses Move on anyway; Stop 2 gets the real answers and is taught again too.
    ({ state } = await drive(state, [{ type: "control", control: "move-on" }, { type: "hunch", text: s2!.hunch.answer! }, said(s2!), { type: "contrast-answer", text: s2!.contrast!.answer! }]));
    expect(currentStep(state)).toMatchObject({ stopKey: "exponential-rate-of-change", factSlug: "proportional-slope-factor", phase: "check", angle: "worked-example" });
    expect(untangleContext(state).current?.earlier).toEqual([expect.objectContaining({ answer: "It is mostly independant.", verdict: "notquite", missing: s2!.judgement!.missing })]);
  });
});

describe("A check offers options, and the pick makes the call (#231)", () => {
  // Math.random near 1 keeps the shuffle in the order written, so option 0 stays the right one.
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.999));
  afterEach(() => vi.restoreAllMocks());

  const toCheck = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "" }];
  const pick = (p: number | null, thinking = "", gut: "guessing" | "think-so" | "sure" | null = null) => ({ type: "answer" as const, answer: "", thinking, gut, pick: p });
  const evidenceOf = (stores: Awaited<ReturnType<typeof drive>>["stores"]) => stores.filter((s) => s.kind === "write-evidence").at(-1);
  const readOf = (over: Record<string, unknown> = {}) => ({
    rightForWrongReason: false,
    wrongIdeaHeld: false,
    missing: null,
    creditedMove: null,
    quote: null,
    lost: false,
    needsFoundation: null,
    ...over,
  });
  const lengthCue = {
    ...CHECK_OPTIONS,
    options: CHECK_OPTIONS.options.map((o, i) => (i === 0 ? { ...o, text: "Every weight comes out positive, because e raised to any power is above zero" } : o)),
  };
  const teachingWith = (check: object) => ({ resolution: "Close.", fact: "Fact", because: "Because.", steps: [], check: { question: "Which is true?", vocab: [], ...check } });

  it("stores the teaching's options shuffled, the right index following its option", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    scripted();
    const { state } = await drive(fresh(), toCheck);
    const check = currentStep(state)!.teaching!.check;
    expect(check.options!.map((o) => o.text).sort()).toEqual(CHECK_OPTIONS.options.map((o) => o.text).sort());
    expect(check.right).not.toBe(0);
    expect(check.options![check.right!]!.text).toBe("Every weight comes out positive");
  });

  it("retries a teaching whose option set fails the code check once, and keeps the fair one", async () => {
    const { calls } = structuredTutorWith({ teaching: (n) => teachingWith(n === 0 ? lengthCue : CHECK_OPTIONS) });
    const { state } = await drive(fresh(), toCheck);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "teaching"]);
    expect(currentStep(state)!.teaching!.check.options).toHaveLength(3);
  });

  it("falls back to a free-text check when the option set fails twice, so the learner is never blocked", async () => {
    const { calls } = structuredTutorWith({ teaching: () => teachingWith(lengthCue), judgement: () => judged("it") });
    let { state } = await drive(fresh(), toCheck);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "teaching"]);
    const check = currentStep(state)!.teaching!.check;
    expect(check.options).toBeUndefined();
    expect(check.right).toBeUndefined();
    ({ state } = await drive(state, [answer()]));
    expect(state.steps[0]!.judgement?.verdict).toBe("it");
    expect(calls.at(-1)?.name).toBe("judgement");
  });

  it("counts a fact-check that finds other than exactly one right option as a fault", async () => {
    const { calls } = structuredTutorWith({
      teaching: () => teachingWith(CHECK_OPTIONS),
      teachingcheck: (n) => ({ problems: n === 0 ? ["Two options are right."] : [], resolution: null, because: null, steps: null, oneRight: n !== 0, options: null }),
    });
    const { state } = await drive(fresh(), toCheck);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "teachingcheck", "teaching", "teachingcheck"]);
    expect(currentStep(state)!.teaching!.check.options).toHaveLength(3);
  });

  it("applies the fact-check's corrections to the options and their replies", async () => {
    structuredTutorWith({
      teaching: () => teachingWith(CHECK_OPTIONS),
      teachingcheck: () => ({
        problems: ["The reply on the last option is wrong."],
        resolution: null,
        because: null,
        steps: null,
        oneRight: true,
        options: CHECK_OPTIONS.options.map((o, i) => ({ text: o.text, reply: i === 2 ? "No: e to a negative is a small positive number." : o.reply })),
      }),
    });
    const { state } = await drive(fresh(), toCheck);
    const options = currentStep(state)!.teaching!.check.options!;
    expect(options[2]).toEqual({ ...CHECK_OPTIONS.options[2], reply: "No: e to a negative is a small positive number." });
  });

  it("calls a right pick with no thinking That's it, with no judge call, and writes the pick on the evidence", async () => {
    const { calls } = scripted();
    const { state, stores } = await drive(fresh(), [...toCheck, pick(0)]);
    expect(state.steps[0]!.judgement).toMatchObject({ verdict: "it", misconception: null, reply: "Yes: e to any score is above zero." });
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching"]);
    expect(evidenceOf(stores)).toMatchObject({
      evidence: { verdict: "it", pickedOption: "Every weight comes out positive", wrongIdea: null, answered: "options", misconception: null },
    });
    expect(state.steps[0]!.check).toMatchObject({ pick: 0, answer: "Every weight comes out positive" });
  });

  it("calls a wrong pick Not quite at once, with its option's reply, and records its wrong idea unless guessing", async () => {
    const { calls } = scripted();
    // Its contrast question comes next (#232); the evidence is written once it is answered, here holding the idea.
    const sure = await drive(fresh(), [...toCheck, pick(1, "", "sure"), { type: "contrast-answer", text: "", pick: 1 }]);
    expect(sure.state.steps[0]!.judgement).toMatchObject({ verdict: "notquite", misconception: "softmax picks a single winner", reply: "No: every score keeps some share." });
    expect(evidenceOf(sure.stores)).toMatchObject({
      evidence: { verdict: "notquite", pickedOption: "Only the biggest score keeps weight", wrongIdea: "softmax picks a single winner", misconception: "softmax picks a single winner", answered: "options" },
    });
    expect(calls.filter((c) => c.name === "judgement" || c.name === "pickjudgement")).toHaveLength(0);

    scripted();
    const guessing = await drive(fresh(), [...toCheck, pick(1, "", "guessing")]);
    expect(guessing.state.steps[0]!.judgement).toMatchObject({ verdict: "notquite", misconception: null });
    expect(evidenceOf(guessing.stores)).toMatchObject({ evidence: { verdict: "notquite", wrongIdea: null, pickedOption: "Only the biggest score keeps weight" } });
  });

  it("calls I don't know the edge, a gap with no wrong idea and no judge call", async () => {
    const { calls } = scripted();
    const { state, stores } = await drive(fresh(), [...toCheck, pick(null, "no idea at all", "sure")]);
    expect(state.steps[0]!.judgement?.verdict).toBe("edge");
    expect(calls.filter((c) => c.name === "pickjudgement")).toHaveLength(0);
    expect(evidenceOf(stores)).toMatchObject({ evidence: { verdict: "edge", pickedOption: null, wrongIdea: null, answered: "options" } });
  });

  it("with thinking, lets the judge lower a right pick to Partly, naming what the reasoning missed", async () => {
    const { calls } = structuredTutorWith({
      teaching: () => teachingWith(CHECK_OPTIONS),
      pickjudgement: () => readOf({ rightForWrongReason: true, missing: "Squaring isn't what makes them positive.", creditedMove: "checking a negative" }),
    });
    const { state } = await drive(fresh(), [...toCheck, pick(0, "you square every score so they're positive", "sure")]);
    expect(calls.map((c) => c.name)).toContain("pickjudgement");
    expect(state.steps[0]!.judgement).toMatchObject({ verdict: "partly", missing: ["Squaring isn't what makes them positive."], reply: "Yes: e to any score is above zero.", creditedMove: "checking a negative" });
  });

  it("with thinking, never raises a wrong pick, and records its wrong idea only when the judge confirms it", async () => {
    structuredTutorWith({ teaching: () => teachingWith(CHECK_OPTIONS), pickjudgement: () => readOf({ rightForWrongReason: true, wrongIdeaHeld: true }) });
    const held = await drive(fresh(), [...toCheck, pick(2, "negatives stay negative, surely", "guessing")]);
    expect(held.state.steps[0]!.judgement).toMatchObject({ verdict: "notquite", misconception: "softmax keeps the signs" });

    structuredTutorWith({ teaching: () => teachingWith(CHECK_OPTIONS), pickjudgement: () => readOf({ wrongIdeaHeld: false }) });
    const unsure = await drive(fresh(), [...toCheck, pick(2, "torn between the last two", "sure")]);
    expect(unsure.state.steps[0]!.judgement).toMatchObject({ verdict: "notquite", misconception: null });
  });

  it("finishes a step stored before options on the open-answer path", async () => {
    const { calls } = scripted([judged("it")]);
    let { state } = await drive(fresh(), toCheck);
    const steps = [...state.steps];
    const { options: _o, right: _r, ...open } = steps[0]!.teaching!.check;
    steps[0] = { ...steps[0]!, teaching: { ...steps[0]!.teaching!, check: open } };
    state = { ...state, steps };
    // A pick on an open check is not something it can take.
    const ignored = await drive(state, [pick(0)]);
    expect(ignored.state).toEqual(state);
    ({ state } = await drive(state, [answer("They all turn positive.")]));
    expect(state.steps[0]!.judgement?.verdict).toBe("it");
    expect(calls.at(-1)?.name).toBe("judgement");
  });

  it("offers the hunch's options from the Route, and keeps the guess picked", async () => {
    const stops = STOPS.map((s, i) => (i === 0 ? { ...s, facts: s.facts.map((f) => ({ ...f, hunchOptions: ["Square them", "Add a constant", "Use e to the score"] })) } : s));
    scripted(undefined, stops);
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    expect(currentStep(state)!.hunch.options).toEqual(["Square them", "Add a constant", "Use e to the score"]);
    ({ state } = await drive(state, [{ type: "hunch", text: "", pick: 2 }]));
    expect(state.steps[0]!.hunch).toMatchObject({ pick: 2, answer: "Use e to the score" });
    expect(currentStep(state)!.phase).toBe("check");
  });
});

describe("After a miss: contrast with options, the next move and the thinking that steers it (#232)", () => {
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.999));
  afterEach(() => vi.restoreAllMocks());

  const toCheck = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "" }];
  const pick = (p: number | null, thinking = "", gut: "guessing" | "think-so" | "sure" | null = null) => ({ type: "answer" as const, answer: "", thinking, gut, pick: p });
  const readOf = (over: Record<string, unknown> = {}) => ({
    rightForWrongReason: false,
    wrongIdeaHeld: false,
    missing: null,
    creditedMove: null,
    quote: null,
    lost: false,
    needsFoundation: null,
    repeats: null,
    ...over,
  });
  const freshCheck = (n: number) => ({ question: `Fresh question ${n + 1}?`, vocab: [], ...CHECK_OPTIONS });
  const contrastOf = () => ({
    question: "Scores 3 and 3: what share does each get?",
    options: ["Half each", "All to the first", "Nothing to either"],
    right: 0,
    fix: "Equal scores share equally, so no single winner takes it all.",
  });
  const tutorWith = (answers: Record<string, (n: number) => unknown> = {}) =>
    structuredTutorWith({ freshcheck: freshCheck, contrastquestion: contrastOf, ...answers });

  it("Partly shows the reply and what the reasoning missed, then a fresh check on the same Fact with no new teaching", async () => {
    const { calls } = tutorWith({ pickjudgement: () => readOf({ rightForWrongReason: true, missing: "Squaring isn't what makes them positive." }) });
    const { state } = await drive(fresh(), [...toCheck, pick(0, "you square them", "sure")]);
    expect(state.steps[0]!.judgement).toMatchObject({ verdict: "partly", missing: ["Squaring isn't what makes them positive."] });
    // With thinking, the planning call runs first: it may make the fresh check own words (#238). Here it doesn't.
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "pickjudgement", "nextplan", "freshcheck"]);
    const next = currentStep(state)!;
    expect(next).toMatchObject({ factSlug: "softmax-positive", phase: "check", recheck: true, hunch: { answer: "" } });
    expect(next.ownWords).toBeUndefined();
    expect(next.teaching).toMatchObject({ fact: state.steps[0]!.teaching!.fact, steps: state.steps[0]!.teaching!.steps, check: { question: "Fresh question 1?" } });
  });

  it("a wrong pick that records a wrong idea gets one contrast call, writing its question with options and the fix", async () => {
    const { calls } = tutorWith();
    const { state, stores } = await drive(fresh(), [...toCheck, pick(1, "", "sure")]);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "contrastquestion"]);
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", phase: "contrast" });
    expect(state.steps[0]!.contrast).toMatchObject({ question: "Scores 3 and 3: what share does each get?", options: ["Half each", "All to the first", "Nothing to either"], right: 0, answer: null, outcome: null });
    // Nothing is written until the contrast is answered.
    expect(stores.filter((s) => s.kind === "write-evidence")).toEqual([]);
  });

  it("reads the contrast from the pick: the right one broke the idea, and a fresh check follows with no new teaching", async () => {
    const { calls } = tutorWith();
    const { state, stores } = await drive(fresh(), [...toCheck, pick(1, "", "sure"), { type: "contrast-answer", text: "", pick: 0, thinking: "oh, equal scores split it" }]);
    expect(state.steps[0]!.contrast).toMatchObject({ outcome: "broke", pick: 0, answer: "Half each", thinking: "oh, equal scores split it", fix: "Equal scores share equally, so no single winner takes it all." });
    expect(stores.filter((s) => s.kind === "write-evidence").at(-1)).toMatchObject({ evidence: { verdict: "notquite", misconception: null } });
    expect(calls.filter((c) => c.name === "contrast" || c.name === "judgement")).toHaveLength(0);
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", recheck: true, phase: "check" });
    expect(calls.at(-1)?.name).toBe("freshcheck");
  });

  it("a deep wrong idea the contrast broke gets another contrast: a re-teach from a contrasting case, not a fresh check (#287)", async () => {
    const deepPlan = () => ({ missKind: "wrong-idea", wrongIdeaDepth: "deep", angle: null, belief: "The biggest score takes everything." });
    const { calls } = tutorWith({ pickjudgement: () => readOf({ wrongIdeaHeld: true }), nextplan: deepPlan });
    const { state } = await drive(fresh(), [...toCheck, pick(1, "the biggest one wins", "sure"), { type: "contrast-answer", text: "", pick: 0, thinking: "ok, but that's only when they're equal" }]);
    expect(state.steps[0]!.plan).toMatchObject({ missKind: "wrong-idea", wrongIdeaDepth: "deep" });
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "pickjudgement", "contrastquestion", "nextplan", "teaching"]);
    const next = currentStep(state)!;
    expect(next).toMatchObject({ factSlug: "softmax-positive", angle: "contrasting-case", deep: true, belief: "The biggest score takes everything.", phase: "check" });
    expect(next.recheck).toBeUndefined();
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("unlike every earlier contrast");
  });

  it.each([
    ["a surface wrong idea", { missKind: "wrong-idea", wrongIdeaDepth: "surface" }],
    ["a depth given on a miss that isn't a wrong idea", { missKind: "missing-piece", wrongIdeaDepth: "deep" }],
  ])("%s keeps the one fresh check (#287)", async (_, read) => {
    const { calls } = tutorWith({ pickjudgement: () => readOf({ wrongIdeaHeld: true }), nextplan: () => ({ ...read, angle: null, belief: null }) });
    const { state } = await drive(fresh(), [...toCheck, pick(1, "the biggest one wins", "sure"), { type: "contrast-answer", text: "", pick: 0, thinking: "oh, they split it" }]);
    expect(state.steps[0]!.plan?.wrongIdeaDepth).toBe(read.missKind === "wrong-idea" ? "surface" : undefined);
    expect(currentStep(state)).toMatchObject({ recheck: true, phase: "check" });
    expect(currentStep(state)!.deep).toBeUndefined();
    expect(calls.at(-1)?.name).toBe("freshcheck");
  });

  it("a wrong pick on the contrast means the idea held: Another go from a new angle, its thinking passed to the planning call", async () => {
    const { calls } = tutorWith({ nextplan: () => ({ missKind: null, wrongIdeaDepth: null, angle: "analogy", belief: "They think the biggest score takes everything." }) });
    const { state, stores } = await drive(fresh(), [...toCheck, pick(1, "", "sure"), { type: "contrast-answer", text: "", pick: 1, thinking: "the first one is bigger, so it wins" }]);
    expect(state.steps[0]!.contrast).toMatchObject({ outcome: "held", pick: 1 });
    expect(stores.filter((s) => s.kind === "write-evidence").at(-1)).toMatchObject({ evidence: { misconception: "softmax picks a single winner" } });
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "contrastquestion", "nextplan", "teaching"]);
    expect(JSON.stringify(calls.find((c) => c.name === "nextplan")!.prompt)).toContain("the first one is bigger, so it wins");
    const next = currentStep(state)!;
    expect(next).toMatchObject({ factSlug: "softmax-positive", angle: "analogy", belief: "They think the biggest score takes everything.", phase: "check" });
    expect(next.recheck).toBeUndefined();
    expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("They think the biggest score takes everything.");
  });

  it("I don't know on the contrast also means the idea held", async () => {
    tutorWith();
    const { state } = await drive(fresh(), [...toCheck, pick(1, "", "sure"), { type: "contrast-answer", text: "", pick: null }]);
    expect(state.steps[0]!.contrast).toMatchObject({ outcome: "held", pick: null });
    expect(currentStep(state)).toMatchObject({ angle: "worked-example" });
  });

  it.each([
    ["a wrong pick while guessing", pick(1, "", "guessing")],
    ["I don't know", pick(null)],
  ])("%s leads to Another go from a new angle, with no contrast and, with no thinking, no planning call", async (_, answer) => {
    const { calls } = tutorWith();
    const { state } = await drive(fresh(), [...toCheck, answer]);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "teaching"]);
    expect(state.steps[0]!.contrast).toBeUndefined();
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", angle: "worked-example", phase: "check" });
    expect(currentStep(state)!.recheck).toBeUndefined();
  });

  it.each<[string, unknown, string]>([
    ["a valid proposal is taken", { missKind: null, wrongIdeaDepth: null, angle: "picture", belief: "Shares follow the sign." }, "picture"],
    ["a repeated angle falls back to the fixed order", { missKind: null, wrongIdeaDepth: null, angle: "worked-example", belief: null }, "interactive"],
    ["an angle outside the set falls back to the fixed order", { missKind: null, wrongIdeaDepth: null, angle: "a song", belief: null }, "worked-example"],
    ["no angle falls back to the fixed order", { missKind: null, wrongIdeaDepth: null, angle: null, belief: null }, "worked-example"],
  ])("the planning call after a miss with thinking: %s", async (_, plan, angle) => {
    // The first teaching was a worked example, so that angle is tried when the case says so.
    const repeated = (plan as { angle: string | null }).angle === "worked-example";
    const { calls } = tutorWith({ nextplan: () => plan });
    let { state } = await drive(fresh(), toCheck);
    if (repeated) state = { ...state, steps: state.steps.map((s) => ({ ...s, angle: "worked-example" as const })) };
    ({ state } = await drive(state, [pick(null, "no clue, maybe it keeps the sign")]));
    expect(calls.map((c) => c.name)).toContain("nextplan");
    expect(state.steps[0]!.plan).toEqual({ angle: (plan as { angle: string | null }).angle, belief: (plan as { belief: string | null }).belief });
    expect(currentStep(state)).toMatchObject({ angle });
  });

  it("still reads the thinking for lost: a lost read steps down to a foundation", async () => {
    tutorWith({ pickjudgement: () => readOf({ lost: true }), foundation: () => ({ stop: FOUNDATION }) });
    const { state } = await drive(fresh(), [...toCheck, pick(2, "I have no idea what any of this means", "guessing")]);
    expect(state.detours?.[0]).toMatchObject({ factSlug: "softmax-positive", status: "inserted", stop: "ratios" });
  });

  it("a right pick whose thinking repeats a wrong idea already shown drops to Partly, and the idea coming back opens a Repair Activity", async () => {
    tutorWith({ pickjudgement: () => readOf({ repeats: "softmax picks a single winner" }) });
    // The idea is shown first on a wrong pick, and the contrast leaves it held.
    let { state } = await drive(fresh(), [...toCheck, pick(1, "", "sure"), { type: "contrast-answer", text: "", pick: 1 }]);
    const { state: after, stores } = await drive(state, [pick(0, "the biggest gets most of it, the rest barely count", "sure")]);
    state = after;
    expect(state.steps[1]!.judgement).toMatchObject({ verdict: "partly", misconception: "softmax picks a single winner" });
    expect(state.steps[1]!.contrast).toBeUndefined();
    expect(stores).toContainEqual(expect.objectContaining({ kind: "open-repair", stopKey: "softmax", belief: "softmax picks a single winner" }));
  });

  it("a repeat the judge names that no earlier step showed still settles, with a Repair Activity of its own (found by the eval gate, #236)", async () => {
    tutorWith({ pickjudgement: () => readOf({ repeats: "softmax picks a single winner" }) });
    const { state, stores } = await drive(fresh(), [...toCheck, pick(0, "the biggest gets most of it", "sure")]);
    expect(state.steps[0]!.judgement).toMatchObject({ verdict: "partly", misconception: "softmax picks a single winner" });
    expect(stores).toContainEqual(expect.objectContaining({ kind: "open-repair", belief: "softmax picks a single winner" }));
  });

  it("the contrast question doesn't count toward the 3 misses that step down to a foundation", async () => {
    tutorWith({ foundation: () => ({ stop: FOUNDATION }) });
    // Miss 1 (with its contrast), miss 2 and miss 3 on the same Fact: only then does it step down.
    let { state } = await drive(fresh(), [...toCheck, pick(1, "", "sure"), { type: "contrast-answer", text: "", pick: 1 }, pick(1, "", "guessing")]);
    expect(state.detours ?? []).toEqual([]);
    ({ state } = await drive(state, [pick(1, "", "guessing")]));
    expect(state.detours?.[0]).toMatchObject({ factSlug: "softmax-positive", status: "inserted" });
  });
});

describe("An own-words check after a miss about why (#238)", () => {
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.999));
  afterEach(() => vi.restoreAllMocks());

  const toCheck = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "" }];
  const pick = (p: number | null, thinking = "", gut: "guessing" | "think-so" | "sure" | null = null) => ({ type: "answer" as const, answer: "", thinking, gut, pick: p });
  const readOf = (over: Record<string, unknown> = {}) => ({
    rightForWrongReason: false,
    wrongIdeaHeld: false,
    missing: null,
    creditedMove: null,
    quote: null,
    lost: false,
    needsFoundation: null,
    repeats: null,
    ...over,
  });
  const ownWordsPlan = () => ({ missKind: null, wrongIdeaDepth: null, angle: null, belief: "They think squaring makes them positive.", ownWords: true });
  const rightForWrongReason = () => readOf({ rightForWrongReason: true, missing: "Squaring isn't what makes them positive." });
  const open = (text = "e to any power is above zero, so each weight is positive") => ({ type: "answer" as const, answer: text, thinking: "e^x never goes below zero", gut: "think-so" as const });

  it("a right pick for the wrong reason: the planning call may make the fresh check own words, open, judged as open answers are, and That's it lands it", async () => {
    const { calls } = structuredTutorWith({ pickjudgement: rightForWrongReason, nextplan: ownWordsPlan, judgement: () => judged("it") });
    let { state } = await drive(fresh(), [...toCheck, pick(0, "you square them", "sure")]);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "pickjudgement", "nextplan", "freshcheck"]);
    const next = currentStep(state)!;
    expect(next).toMatchObject({ factSlug: "softmax-positive", recheck: true, ownWords: true, phase: "check" });
    // The fresh check keeps the teaching before it: no new teaching, and no options to pick from.
    expect(next.teaching!.fact).toBe(state.steps[0]!.teaching!.fact);
    expect(next.teaching!.check.options).toBeUndefined();
    expect(next.teaching!.check.right).toBeUndefined();
    const out = await drive(state, [open()]);
    state = out.state;
    expect(calls.at(-1)?.name).toBe("judgement");
    expect(state.steps[1]!.judgement).toMatchObject({ verdict: "it" });
    expect(out.stores.filter((s) => s.kind === "write-evidence").at(-1)).toMatchObject({
      evidence: { factSlug: "softmax-positive", verdict: "it", answered: "own-words", pickedOption: null },
    });
    // Landed: the Route moves on to the next Fact.
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one" });
  });

  it("never replaces a new teaching: on Another go the own-words check ends a fresh teaching from the new angle", async () => {
    const { calls } = structuredTutorWith({ pickjudgement: () => readOf(), nextplan: () => ({ missKind: null, wrongIdeaDepth: null, angle: "analogy", belief: "Shares follow the sign.", ownWords: true }) });
    const { state } = await drive(fresh(), [...toCheck, pick(2, "a negative stays negative, I think", "guessing")]);
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "pickjudgement", "nextplan", "teaching"]);
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", angle: "analogy", ownWords: true, phase: "check", teaching: { fact: "Fact 2" } });
    expect(currentStep(state)!.recheck).toBeUndefined();
    expect(currentStep(state)!.teaching!.check.options).toBeUndefined();
  });

  it("without thinking there is no planning call, so never own words", async () => {
    const { calls } = structuredTutorWith({ nextplan: ownWordsPlan });
    const { state } = await drive(fresh(), [...toCheck, pick(2, "", "guessing")]);
    expect(calls.map((c) => c.name)).not.toContain("nextplan");
    expect(currentStep(state)!.ownWords).toBeUndefined();
    expect(currentStep(state)!.teaching!.check.options).toHaveLength(3);
  });

  it("code caps it at one own-words check per Fact per Untangle, and it counts toward the 3 misses that step down", async () => {
    const { calls } = structuredTutorWith({
      pickjudgement: () => readOf(),
      nextplan: () => ({ missKind: null, wrongIdeaDepth: null, angle: null, belief: null, ownWords: true }),
      judgement: () => judged("notquite"),
      foundation: () => ({ stop: FOUNDATION }),
    });
    // Miss 1: a wrong pick, with thinking. The planning call makes the next check own words.
    let { state } = await drive(fresh(), [...toCheck, pick(2, "a negative stays negative", "guessing")]);
    expect(currentStep(state)).toMatchObject({ ownWords: true });
    // Miss 2: the own-words check, judged Not quite. Written as own words.
    const out = await drive(state, [open("they keep their sign")]);
    state = out.state;
    expect(out.stores.filter((s) => s.kind === "write-evidence").at(-1)).toMatchObject({ evidence: { verdict: "notquite", answered: "own-words", pickedOption: null } });
    expect(state.detours ?? []).toEqual([]);
    // The planner asks for own words again; the cap says no: the next check has options.
    expect(calls.filter((c) => c.name === "nextplan")).toHaveLength(2);
    expect(currentStep(state)!.ownWords).toBeUndefined();
    expect(currentStep(state)!.teaching!.check.options).toHaveLength(3);
    // Miss 3: the Fact steps down to a foundation.
    ({ state } = await drive(state, [pick(2, "still think the sign stays", "guessing")]));
    expect(state.detours?.[0]).toMatchObject({ factSlug: "softmax-positive", status: "inserted" });
    expect(state.steps.filter((s) => s.ownWords)).toHaveLength(1);
  });
});

describe("Report a problem (#233)", () => {
  // Math.random near 1 keeps the shuffle in the order written, so option 0 stays the right one.
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.999));
  afterEach(() => vi.restoreAllMocks());

  const toCheck = [{ type: "start" as const }, { type: "confirm-route" as const }, { type: "hunch" as const, text: "" }];
  const pick = (p: number | null) => ({ type: "answer" as const, answer: "", thinking: "", gut: null, pick: p });
  const report = (step: number, about: "check" | "teaching", reason: "unclear" | "my-answer-was-right" | "teaching-wrong" | "other", note = "") =>
    ({ type: "report" as const, step, about, reason, note });
  /** The state without its record of what was reported, which every report adds to. */
  const unmarked = (s: UntangleState): UntangleState => ({ ...s, steps: s.steps.map(({ reportedOn: _on, ...step }) => step) });

  it("sets a live check aside with no evidence, and asks for a fresh check on the same Fact without teaching it again", async () => {
    const { calls } = scripted();
    let { state, stores } = await drive(fresh(), [...toCheck, report(0, "check", "unclear", "Which weights?")]);
    expect(stores.filter((s) => s.kind === "write-evidence" || s.kind === "keep-fact")).toEqual([]);
    expect(stores).toContainEqual({
      kind: "report-problem",
      report: { stepIndex: 0, about: "check", reason: "unclear", note: "Which weights?", question: "Question 1?", options: CHECK_OPTIONS.options.map((o) => o.text) },
    });
    // The reported check is set aside unanswered; a call that writes only a check follows, for the teaching already shown.
    expect(state.steps[0]).toMatchObject({ reported: "unclear", check: null, judgement: null });
    expect(calls.map((c) => c.name)).toEqual(["route", "teaching", "freshcheck"]);
    expect(JSON.stringify(calls.at(-1)!.prompt)).toMatch(/reported a problem with their last check[^]*Question 1\?[^]*the question was unclear/);
    expect(state.steps).toHaveLength(2);
    const step = currentStep(state)!;
    expect(step).toMatchObject({ phase: "check", recheck: true, factSlug: "softmax-positive" });
    expect(step.teaching).toMatchObject({ fact: "Fact 1", check: { question: "Fresh question 1?" } });

    // The fresh check is answered as any check is.
    ({ state, stores } = await drive(state, [pick(0)]));
    expect(state.steps[1]!.judgement?.verdict).toBe("it");
    expect(stores.filter((s) => s.kind === "write-evidence")).toHaveLength(1);
  });

  it("never changes a verdict or its evidence: a report on an answered check, or on a teaching, is only stored", async () => {
    const { calls } = scripted();
    let { state } = await drive(fresh(), [...toCheck, pick(1)]);
    const before = state;
    const n = calls.length;
    let stores;
    ({ state, stores } = await drive(state, [report(0, "check", "my-answer-was-right", "It does pick one.")]));
    expect(state.steps[0]!.reportedOn).toEqual(["check"]);
    expect(unmarked(state)).toEqual(before);
    expect(stores).toEqual([expect.objectContaining({ kind: "report-problem", report: expect.objectContaining({ stepIndex: 0, reason: "my-answer-was-right" }) })]);
    expect(calls).toHaveLength(n);

    // On the live check's teaching: stored, and the check stays live.
    scripted();
    ({ state } = await drive(fresh(), toCheck));
    const live = state;
    ({ state, stores } = await drive(state, [report(0, "teaching", "teaching-wrong")]));
    expect(unmarked(state)).toEqual(live);
    expect(currentStep(state)!.phase).toBe("check");
    expect(stores).toEqual([{ kind: "report-problem", report: expect.objectContaining({ about: "teaching", note: null, question: "Question 1?" }) }]);
  });

  it("asks for at most two fresh checks on a Fact; past that, a report is only stored", async () => {
    scripted();
    const { state } = await drive(fresh(), [...toCheck, report(0, "check", "unclear"), report(1, "check", "other")]);
    expect(currentStep(state)!.teaching!.check.question).toBe("Fresh question 2?");
    const twice = state;
    const { state: after, stores } = await drive(state, [report(2, "check", "unclear")]);
    expect(unmarked(after)).toEqual(unmarked(twice));
    expect(after.steps).toHaveLength(3);
    expect(stores.map((s) => s.kind)).toEqual(["report-problem"]);
  });

  const readOf = (over: Record<string, unknown> = {}) => ({
    rightForWrongReason: false,
    wrongIdeaHeld: false,
    missing: null,
    creditedMove: null,
    quote: null,
    lost: false,
    needsFoundation: null,
    repeats: null,
    ...over,
  });
  const partly = (thinking = "you square them") => ({ type: "answer" as const, answer: "", thinking, gut: "sure" as const, pick: 0 });
  const rightForWrongReason = () => readOf({ rightForWrongReason: true, missing: "Squaring isn't what makes them positive." });

  it("a report's replacement isn't a Partly's fresh check: a Partly on it still gets its one fresh check", async () => {
    structuredTutorWith({ pickjudgement: rightForWrongReason });
    const { state } = await drive(fresh(), [...toCheck, report(0, "check", "unclear"), partly()]);
    expect(state.steps[1]!.judgement?.verdict).toBe("partly");
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive", recheck: true, phase: "check" });
    expect(state.steps).toHaveLength(3);
  });

  it("a report on a Partly's fresh check keeps it spent: a Partly on the replacement gets Another go", async () => {
    structuredTutorWith({ pickjudgement: rightForWrongReason });
    const { state } = await drive(fresh(), [...toCheck, partly(), report(1, "check", "unclear"), partly()]);
    expect(state.steps.map((s) => !!s.recheck)).toEqual([false, true, true, false]);
    expect(currentStep(state)!.angle).toBeDefined();
  });

  it("the replacement keeps the reported check's own words", async () => {
    structuredTutorWith({ pickjudgement: rightForWrongReason, nextplan: () => ({ missKind: null, wrongIdeaDepth: null, angle: null, belief: null, ownWords: true }) });
    const { state } = await drive(fresh(), [...toCheck, partly(), report(1, "check", "unclear")]);
    expect(state.steps[1]).toMatchObject({ ownWords: true, reported: "unclear" });
    const next = currentStep(state)!;
    expect(next).toMatchObject({ recheck: true, ownWords: true, phase: "check" });
    expect(next.teaching!.check.options).toBeUndefined();
  });

  it("stores one report per step and kind: sending it again stores nothing", async () => {
    scripted();
    let { state } = await drive(fresh(), toCheck);
    let stores;
    ({ state, stores } = await drive(state, [report(0, "teaching", "teaching-wrong")]));
    expect(stores.map((s) => s.kind)).toEqual(["report-problem"]);
    ({ state, stores } = await drive(state, [report(0, "teaching", "other", "again")]));
    expect(stores).toEqual([]);
    // The check on the same step is a different thing to report.
    ({ state, stores } = await drive(state, [report(0, "check", "unclear")]));
    expect(stores.map((s) => s.kind)).toEqual(["report-problem"]);
    const once = state;
    ({ state, stores } = await drive(state, [report(0, "check", "unclear")]));
    expect(stores).toEqual([]);
    expect(state).toEqual(once);
  });
});

describe("reportOpensRecheck", () => {
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.999));
  afterEach(() => vi.restoreAllMocks());

  it("is true only on the live, unanswered check, while the Fact has fresh checks left", async () => {
    scripted();
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "" }]);
    expect(reportOpensRecheck(state, { step: 0, about: "check" })).toBe(true);
    expect(reportOpensRecheck(state, { step: 0, about: "teaching" })).toBe(false);
    ({ state } = await drive(state, [
      { type: "report", step: 0, about: "check", reason: "unclear", note: "" },
      { type: "report", step: 1, about: "check", reason: "unclear", note: "" },
    ]));
    expect(reportOpensRecheck(state, { step: 2, about: "check" })).toBe(false);
  });
});

describe("support fades as the learner shows they hold it, and comes back on a miss (#287)", () => {
  const support = (state: UntangleState) => untangleContext(state).current?.support;

  it("a first teaching starts with the usual support", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    expect(support(state)).toBeNull();
  });

  it("once a Fact under the stop lands, the next Fact under it gets less; a miss on it brings the support back", async () => {
    scripted([judged("it"), judged("notquite")]);
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "" }, answer()]);
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one" });
    expect(support(state)).toBe("less");
    ({ state } = await drive(state, [{ type: "hunch", text: "" }, answer("No idea, honestly.")]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", angle: "worked-example" });
    expect(support(state)).toBeNull();
  });

  it("a lost learner is taught from one concrete case, back on the Fact after the detour", async () => {
    structuredTutorWith({ foundation: () => ({ stop: FOUNDATION }), judgement: () => judged("it") });
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }, { type: "hunch", text: "" }, { type: "control", control: "lost" }]);
    expect(currentStep(state)).toMatchObject({ factSlug: "ratio-compares" });
    ({ state } = await drive(state, [{ type: "hunch", text: "" }, answer()]));
    expect(currentStep(state)).toMatchObject({ factSlug: "softmax-positive" });
    expect(support(state)).toBe("concrete");
  });
});

describe("Grounding on the Untangle", () => {
  const page = { url: "https://example.org/a", title: "A" };
  const SOURCES = { pages: [page], passages: [{ text: "t", pages: [1] }] };
  const start = () => startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] });

  it("stores the Route's pages, and hands them to a Detour's context", () => {
    const { state } = reduce(start(), { type: "route-planned", stops: STOPS, sources: SOURCES });
    expect(state.sources).toEqual(SOURCES);
    expect(untangleContext(state).sources).toEqual(SOURCES);
  });

  it("reads the Route as procedural when the plan marked it so, and as unknown on a Route from before (#307)", () => {
    expect(proceduralRoute(STOPS.map((s) => ({ ...s, procedural: true })))).toBe(true);
    expect(proceduralRoute(STOPS.map((s) => ({ ...s, procedural: false })))).toBe(false);
    // A detour's foundation carries no mark; the Route's stops decide.
    expect(proceduralRoute([{ ...STOPS[0]!, procedural: true }, STOPS[1]!])).toBe(true);
    expect(proceduralRoute(STOPS)).toBeNull();
  });

  it("stores nothing when the search found nothing", () => {
    const { state } = reduce(start(), { type: "route-planned", stops: STOPS, sources: { pages: [], passages: [] } });
    expect(state.sources).toBeUndefined();
    expect(untangleContext(state).sources).toEqual({ pages: [], passages: [] });
  });

  it("closes untaught when the Route comes out empty, and asks nothing more of the model", async () => {
    const { state } = await runUntangle(start(), { type: "route-planned", stops: [], sources: { pages: [], passages: [] } }, { tutor: untangleTutor() });
    expect(state).toMatchObject({ status: "closed", groundless: true, steps: [], moment: null });
    expect(offerAtClose(state)).toBeNull();
  });

  it("closes groundless when the plan comes out empty, even with parts Edge Finding found held", () => {
    const question = { factSlug: "f", fact: "A fact.", question: "q?", options: ["a", "b"], answer: 0, level: "foundation" };
    const part = { key: "held", label: "Held", definition: "d", why: "w", role: "core", questions: [question] };
    const edge = { parts: [part], answers: [{ partKey: "held", factSlug: "f", choice: 0, thinking: "" }], skipped: true };
    const { state } = reduce({ ...start(), edge } as never, { type: "route-planned", stops: [] });
    expect(state).toMatchObject({ status: "closed", groundless: true });
  });

  it("a stored Route from before Grounding still loads", () => {
    const old = { ...start(), status: "context", routes: [{ version: 1, stops: [{ key: "k", label: "l", definition: "d", why: "w", role: "core", facts: [{ slug: "s", statement: "t", premises: [], hunch: "h" }] }] }] };
    const parsed = untangleState.parse(old);
    expect(parsed.routes[0]!.stops[0]!.facts[0]).not.toHaveProperty("grounding");
  });

  it("stored Facts keep null apart from missing", () => {
    const fact = { slug: "s", statement: "t", premises: [], hunch: "h", grounding: null, exact: true };
    expect(routeFact.parse(fact)).toEqual(fact);
  });
});

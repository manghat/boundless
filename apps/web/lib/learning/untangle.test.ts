import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { untangleTutor } = await import("@/lib/ai/untangle-tutor");
const { runUntangle, startUntangle, currentStep, offerAtClose, stepsLeft, needsReadmission, reduce, stopStatus, currentRoute, untangleContext, whereWereWe } = await import("./untangle");
type Judgement = import("./schemas").Judgement;
type RouteStop = import("./schemas").RouteStop;
type UntangleState = import("./untangle").UntangleState;

afterEach(() => useTestTutor(null));

const STOPS: RouteStop[] = [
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
];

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
    route: () => ({ stops }),
    teaching: (n) => ({
      resolution: "Close to something real.",
      fact: `Fact ${n + 1}`,
      because: "Because shares can't be negative.",
      steps: [{ head: "Exponentiate", body: "e to each score." }],
      check: { question: `Question ${n + 1}?`, vocab: ["softmax"] },
    }),
    judgement: (n) => verdicts[n] ?? judged("it"),
    moment: () => ({ lean: "You leaned on picking the biggest.", start: "Queries & keys starts right there." }),
  });
}

/** The scripted tutor with some of its answers swapped. */
function structuredTutorWith(answers: Record<string, (n: number) => unknown>) {
  return structuredTutor({
    route: () => ({ stops: STOPS }),
    teaching: (n) => ({
      resolution: "Close.",
      fact: `Fact ${n + 1}`,
      because: "Because.",
      steps: [],
      check: { question: `Question ${n + 1}?`, vocab: [] },
    }),
    moment: () => ({ lean: "l", start: "s" }),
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
    const { state } = await drive(fresh({ "queries-keys": "in-view" }), [
      { type: "start" },
      { type: "confirm-route" },
      ...[0, 1, 2].flatMap(() => [{ type: "hunch" as const, text: "" }, answer()]),
    ]);
    expect(state.status).toBe("closed");
    expect(state.moment).toEqual({ lean: "You leaned on picking the biggest.", start: "Queries & keys starts right there." });
    expect(calls.filter((c) => c.name === "moment")).toHaveLength(1);
    expect(offerAtClose(state)).toEqual({ to: "engaged", stopKeys: ["softmax", "queries-keys"] });
  });

  it("never offers a stop the learner already holds at engaged or beyond", async () => {
    scripted();
    const { state } = await drive(fresh({ softmax: "engaged" }), [
      { type: "start" },
      { type: "confirm-route" },
      ...[0, 1, 2].flatMap(() => [{ type: "hunch" as const, text: "" }, answer()]),
    ]);
    expect(offerAtClose(state)).toEqual({ to: "engaged", stopKeys: ["queries-keys"] });
  });

  it("lets the learner accept or decline the offer once, and only at the close", async () => {
    scripted();
    let { state } = await drive(fresh(), [{ type: "start" }, { type: "confirm-route" }]);
    const early = await drive(state, [{ type: "settle-offer", accepted: true }]);
    expect(early.state.offerSettled).toBeNull();
    ({ state } = await drive(state, [...[0, 1, 2].flatMap(() => [{ type: "hunch" as const, text: "" }, answer()]), { type: "settle-offer", accepted: true }]));
    expect(state.offerSettled).toBe("accepted");
    const again = await drive(state, [{ type: "settle-offer", accepted: false }]);
    expect(again.state.offerSettled).toBe("accepted");
  });

  it("counts the model steps a resume still needs, so a later day admits only those", async () => {
    scripted();
    let { state } = await drive(fresh(), [{ type: "start" }]);
    // Three Facts to teach (a teaching and a check each) and the close.
    expect(stepsLeft(state)).toBe(7);
    ({ state } = await drive(state, [{ type: "confirm-route" }, { type: "hunch", text: "" }, answer()]));
    expect(stepsLeft(state)).toBe(5);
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
      const { state } = await drive(fresh(), [...toCheck, answer(), { type: "hunch", text: "" }, answer(), { type: "hunch", text: "" }, answer()]);
      expect(state.steps.map((s) => s.judgement?.verdict)).toEqual(["notquite", "it", "partly"]);
      expect(state.steps[2]!.judgement).toMatchObject({ held: ["The weights are positive."], missing: ["They add up to one."] });
    });

    it("credits one move from the thinking even on a miss", async () => {
      const { calls } = scripted([{ ...judged("notquite"), creditedMove: "checking it on 2, 1, 0" }]);
      const { state } = await drive(fresh(), [...toCheck, answer()]);
      expect(state.steps[0]!.judgement).toMatchObject({ verdict: "notquite", creditedMove: "checking it on 2, 1, 0" });
      expect(JSON.stringify(calls.at(-1)!.prompt)).toContain("even on a miss");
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

    it("re-reads the answer when the learner thinks they were right, and keeps the call unless the re-read changes it", async () => {
      const { calls } = structuredTutorWith({
        judgement: () => judged("notquite"),
        reread: (n) => (n === 0 ? { ...judged("notquite"), reply: "Read again: it still misses the sum." } : { ...judged("it"), reply: "You're right, I misread it." }),
      });
      let { state, stores } = await drive(fresh(), [...toCheck, answer(), { type: "dispute" }]);
      expect(calls.filter((c) => c.name === "reread")).toHaveLength(1);
      expect(state.steps[0]!.judgement?.verdict).toBe("notquite");
      expect(state.steps[0]!.dispute).toEqual({ status: "kept", reply: "Read again: it still misses the sum." });
      expect(stores.filter((s) => s.kind === "write-evidence")).toHaveLength(1);
      // Once per check: a second dispute does nothing.
      const again = await drive(state, [{ type: "dispute" }]);
      expect(again.state).toEqual(state);

      ({ state, stores } = await drive(state, [{ type: "hunch", text: "" }, answer(), { type: "dispute" }]));
      expect(state.steps[1]!.judgement?.verdict).toBe("it");
      expect(state.steps[1]!.dispute).toEqual({ status: "revised", reply: "You're right, I misread it." });
      expect(stores.filter((s) => s.kind === "write-evidence").map((s) => s.kind === "write-evidence" && s.evidence.verdict)).toEqual(["notquite", "it"]);
    });

    it("never takes a dispute on a check that already landed, or once the learner has moved on", async () => {
      const { calls } = scripted([judged("it"), judged("notquite")]);
      let { state } = await drive(fresh(), [...toCheck, answer(), { type: "dispute" }]);
      expect(state.steps[0]!.dispute).toBeUndefined();
      ({ state } = await drive(state, [{ type: "hunch", text: "" }, answer(), { type: "hunch", text: "a guess" }, { type: "dispute" }]));
      expect(state.steps[1]!.dispute).toBeUndefined();
      expect(calls.some((c) => c.name === "reread")).toBe(false);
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
      expect(stores.at(-1)).toMatchObject({ kind: "write-evidence", evidence: { factSlug: "softmax-positive", misconception: null } });
      expect(currentStep(state)).toMatchObject({ factSlug: "softmax-sums-to-one", phase: "hunch" });

      // A different wrong idea gets its own contrast; if it holds, it stays open on the evidence.
      ({ state, stores } = await drive(state, [{ type: "hunch", text: "" }, { ...answer(), answer: "the biggest takes it" }]));
      expect(currentStep(state)).toMatchObject({ phase: "contrast", contrast: { question: "Can a share of a cake be below zero?" } });
      expect(calls.filter((c) => c.name === "contrast")).toHaveLength(1);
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
      const { state, stores } = await drive(fresh(), [...toCheck, answer(), { type: "contrast-answer", text: "neither" }, { type: "hunch", text: "" }, answer()]);
      expect(calls.filter((c) => c.name === "contrast")).toHaveLength(1);
      expect(state.steps[1]!.contrast ?? null).toBeNull();
      expect(stores.filter((s) => s.kind === "open-repair")).toEqual([
        { kind: "open-repair", stopKey: "softmax", belief: "softmax picks a winner.", activity: "Work three score sets by hand and watch every weight stay above zero." },
      ]);
      expect(stores.at(-1)).toMatchObject({ kind: "write-evidence", evidence: { factSlug: "softmax-sums-to-one", misconception: "softmax picks a winner." } });
      expect(currentStep(state)).toMatchObject({ stopKey: "queries-keys", phase: "hunch" });
    });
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

describe("Fact-checking the Route at planning", () => {
  it("fixes a wrong Fact before the Route is shown, and teaches the checked statement", async () => {
    const { calls } = structuredTutorWith({
      factcheck: () => ({
        corrections: [{ slug: "softmax-sums-to-one", problem: "They sum to one, not two.", statement: "Softmax weights add up to one, every time.", hunch: null }],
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
      }),
    });
    const { state } = await drive(fresh(), [{ type: "start" }]);
    expect(state.routes.at(-1)!.stops).toEqual([
      { ...STOPS[0], facts: [{ ...STOPS[0]!.facts[1]!, premises: [] }] },
    ]);
  });

  it("keeps the Route as planned when the check itself fails", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }]);
    expect(state.routes.at(-1)?.stops).toEqual(STOPS);
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { practiceTutor } = await import("@/lib/ai/practice-tutor");
const { PRACTICE_PROMPT_VERSION, practiceJudgePrompt, practiceProblemPrompt } = await import("@/lib/ai/prompts");
const { factModels } = await import("./learner-model");
const { practiceContext, practiceView, reduce, runPractice, startPractice } = await import("./practice");
const { practiceState } = await import("./schemas");
const { pointingHint, WORKED_STEP_MAX_WORDS, workedFault } = await import("./spot-the-mistake");
type PracticeFact = import("./practice").PracticeFact;
type PracticeState = import("./practice").PracticeState;
type PracticeStore = import("./practice").PracticeStore;

afterEach(() => useTestTutor(null));

const PLANT = "heavier things fall faster";
const fact = (id: string, patch: Partial<PracticeFact> = {}): PracticeFact => ({ id, conceptKey: "falling", conceptLabel: "Falling", statement: `Statement of ${id}.`, recent: false, ...patch });
const mistake = (id = "f1", plant: string | null = PLANT) => fact(id, { mode: "mistake", plant });
const session = (facts: PracticeFact[]) => startPractice({ id: "prc_1", outcomeId: "out_1", outcomeLabel: "Explain falling", facts });

const written = {
  question: "What's wrong here, and how would you put it right?",
  hints: ["a nudge", "a narrower nudge", "look again at the step about the two balls"],
  worked: ["Two balls drop from one height.", "The steel ball weighs more, so it lands first."],
  plantedWrongIdea: "mass sets the speed of a fall",
  plantedStep: 2,
};
const judged = { verdict: "it", held: [], missing: [], creditedMove: null, misconception: null, reply: "Yes." };
const tutorFor = (answers: { mistake?: (n: number) => unknown; judgement?: () => unknown } = {}) =>
  structuredTutor({
    problem: () => ({ question: "A plain recall?", hints: ["a", "b", "c"] }),
    mistake: answers.mistake ?? (() => written),
    judgement: answers.judgement ?? (() => judged),
    moment: () => ({ lean: "A lean.", start: "A start." }),
  });
const textOf = (call: { prompt: unknown } | undefined) => JSON.stringify(call?.prompt);

async function setFirst(facts: PracticeFact[], answers?: Parameters<typeof tutorFor>[0], learnerContext?: () => Promise<string | null>) {
  const mock = tutorFor(answers);
  const { state } = await runPractice(session(facts), { type: "start" }, { tutor: practiceTutor(undefined, learnerContext) });
  return { state, calls: mock.calls };
}

describe("Setting a Spot the mistake problem", () => {
  it("plants the learner's own moved-past wrong idea, kept word for word on the stored problem", async () => {
    const { state, calls } = await setFirst([mistake()]);
    expect(state.items[0]).toMatchObject({ mode: "mistake", problem: { worked: written.worked, plantedWrongIdea: PLANT, plantedStep: 2 } });
    expect(textOf(calls[0])).toContain(`Wrong idea to plant: ${PLANT}`);
  });

  it("writes the third hint itself: it names the step that holds the mistake and nothing about what's wrong", async () => {
    const { state } = await setFirst([mistake()]);
    expect(state.items[0]?.problem?.hints).toEqual([written.hints[0], written.hints[1], pointingHint(2)]);
    expect(pointingHint(2)).toContain("step 2");
  });

  it("lets the model write a common wrong idea when there's none of the learner's to plant", async () => {
    const { state, calls } = await setFirst([mistake("f1", null)]);
    expect(state.items[0]?.problem?.plantedWrongIdea).toBe(written.plantedWrongIdea);
    expect(textOf(calls[0])).toContain("Wrong idea to plant: choose one yourself.");
  });

  it("writes a worked answer that fails the code check once more", async () => {
    const tooLong = { ...written, worked: ["one step only"] };
    const { state, calls } = await setFirst([mistake()], { mistake: (n) => (n === 0 ? tooLong : written) });
    expect(calls.map((c) => c.name)).toEqual(["mistake", "mistake"]);
    expect(state.items[0]).toMatchObject({ mode: "mistake", problem: { worked: written.worked } });
  });

  it("falls to a recall problem when the worked answer fails the check twice", async () => {
    const { state, calls } = await setFirst([mistake()], { mistake: () => ({ ...written, plantedStep: 9 }) });
    expect(calls.map((c) => c.name)).toEqual(["mistake", "mistake", "problem"]);
    expect(state.items[0]).toMatchObject({ mode: "recall", problem: { question: "A plain recall?" } });
    expect(textOf(calls[2])).not.toContain("spot the mistake problem");
    expect(textOf(calls[2])).not.toContain(PLANT);
  });

  it("never plants a wrong idea this session showed", async () => {
    const shown = { ...judged, verdict: "partly", misconception: "Mass Sets The Speed Of A Fall." };
    const mock = tutorFor({ judgement: () => shown });
    let { state } = await runPractice(session([fact("f0"), mistake("f1", null)]), { type: "start" }, { tutor: practiceTutor() });
    ({ state } = await runPractice(state, { type: "answer", answer: "An answer.", thinking: "", gut: null }, { tutor: practiceTutor() }));
    expect(state.items[1]?.mode).toBe("recall");
    expect(mock.calls.filter((c) => c.name === "mistake")).toHaveLength(2);
  });

  it("carries the Learner Context to the setter and never to the judge", async () => {
    const LINE = "I'm a nurse.";
    const { state, calls } = await setFirst([mistake()], undefined, async () => LINE);
    expect(textOf(calls[0])).toContain(LINE);
    const { state: judgedState } = reduce(state, { type: "answer", answer: "Weight doesn't matter.", thinking: "", gut: null });
    expect(practiceJudgePrompt(practiceContext(judgedState))).not.toContain(LINE);
    expect(practiceJudgePrompt.length).toBe(1);
  });

  it("asks for one mistake, no persona, and a third hint that points without telling", () => {
    const prompt = practiceProblemPrompt(practiceContext(reduce(session([mistake()]), { type: "start" }).state));
    expect(prompt).toContain("exactly one mistake");
    expect(prompt).toContain('never "a student"');
    expect(prompt).toContain("Broadly writes the third hint itself");
    expect(prompt).toContain("Mode: spot the mistake");
    expect(PRACTICE_PROMPT_VERSION).toBe("1.6.0");
  });
});

describe("workedFault: the code check on a worked answer", () => {
  it("passes one that fits", () => expect(workedFault(written, [])).toBeNull());

  it("caps the steps and the words, and holds the step in range", () => {
    expect(workedFault({ ...written, worked: ["a", "b", "c", "d", "e"], plantedStep: 1 }, [])).toBe("steps");
    expect(workedFault({ ...written, worked: ["a", "word ".repeat(WORKED_STEP_MAX_WORDS + 1)] }, [])).toBe("length");
    expect(workedFault({ ...written, plantedStep: 0 }, [])).toBe("step");
    expect(workedFault({ ...written, plantedWrongIdea: " " }, [])).toBe("no-idea");
  });

  it("refuses a wrong idea still open, compared loosely", () => {
    expect(workedFault(written, ["Mass sets the speed of a fall."])).toBe("still-open");
  });
});

describe("Which mode it runs in", () => {
  const miss = { ...judged, verdict: "notquite" };

  it("drops to recall after a miss just before it", async () => {
    tutorFor({ judgement: () => miss });
    let { state } = await runPractice(session([fact("f0"), mistake()]), { type: "start" }, { tutor: practiceTutor() });
    ({ state } = await runPractice(state, { type: "answer", answer: "An answer.", thinking: "", gut: null }, { tutor: practiceTutor() }));
    expect(state.items[1]?.mode).toBe("recall");
  });

  it("drops to recall when its given plant came back on any Fact this session, so no call is spent on it", async () => {
    const shown = { ...judged, verdict: "partly", misconception: PLANT };
    const mock = tutorFor({ judgement: () => shown });
    let { state } = await runPractice(session([fact("f0"), mistake()]), { type: "start" }, { tutor: practiceTutor() });
    ({ state } = await runPractice(state, { type: "answer", answer: "An answer.", thinking: "", gut: null }, { tutor: practiceTutor() }));
    expect(state.items[1]?.mode).toBe("recall");
    expect(mock.calls.filter((c) => c.name === "mistake")).toHaveLength(0);
  });

  it("with the model to choose, drops to recall on any wrong idea this session showed on the Fact", () => {
    let s = reduce(session([fact("f0", { with: [fact("f1")], mode: "composition" }), mistake("f1", null)]), { type: "start" }).state;
    s = reduce(s, { type: "problem-set", problem: { question: "q", hints: ["a", "b", "c"] } }).state;
    s = { ...s, items: s.items.map((i) => ({ ...i, factIds: ["f0", "f1"] })) };
    s = reduce(s, { type: "answer", answer: "An answer.", thinking: "", gut: null }).state;
    s = reduce(s, { type: "judged", judgement: { ...judged, verdict: "partly", misconception: "some other idea" } as never }).state;
    expect(s.items[1]?.mode).toBe("recall");
  });

  it("gives later prompts the worked answer as part of what was asked, and never the plant", async () => {
    tutorFor();
    let { state } = await runPractice(session([mistake(), fact("f2")]), { type: "start" }, { tutor: practiceTutor() });
    ({ state } = await runPractice(state, { type: "answer", answer: "Step two is wrong.", thinking: "", gut: null }, { tutor: practiceTutor() }));
    const [before] = practiceContext(state).recent;
    expect(before?.question).toContain(written.worked[1]);
    expect(before?.question).toContain(written.question);
    expect(JSON.stringify(practiceContext(state).recent)).not.toContain(PLANT);
  });

  it("drops to recall when its plant came back on its Fact this session", () => {
    let s = reduce(session([fact("f0", { with: [fact("f1")], mode: "composition" }), mistake()]), { type: "start" }).state;
    s = reduce(s, { type: "problem-set", problem: { question: "q", hints: ["a", "b", "c"] } }).state;
    s = { ...s, items: s.items.map((i) => ({ ...i, factIds: ["f0", "f1"] })) };
    s = reduce(s, { type: "answer", answer: "An answer.", thinking: "", gut: null }).state;
    s = reduce(s, { type: "judged", judgement: { ...judged, verdict: "partly", misconception: `${PLANT}.` } as never }).state;
    expect(s.items[1]?.mode).toBe("recall");
  });
});

describe("The planted wrong idea stays server-side", () => {
  const leaks = (s: PracticeState) => {
    const page = JSON.stringify(practiceView(s));
    return [PLANT, written.plantedWrongIdea, "plantedStep", "plantedWrongIdea", '"plant"'].filter((secret) => page.includes(secret));
  };

  it("while the problem is open, after its verdict, and from a session reloaded from the store", async () => {
    tutorFor();
    let { state } = await runPractice(session([mistake(), fact("f2")]), { type: "start" }, { tutor: practiceTutor() });
    expect(practiceView(state).items[0]?.problem).toEqual({ question: written.question, hints: [], worked: written.worked });
    expect(leaks(state)).toEqual([]);
    expect(leaks(practiceState.parse(JSON.parse(JSON.stringify(state))))).toEqual([]);

    ({ state } = await runPractice(state, { type: "answer", answer: "Weight doesn't matter.", thinking: "", gut: null }, { tutor: practiceTutor() }));
    expect(leaks(state)).toEqual([]);
    expect(leaks(practiceState.parse(JSON.parse(JSON.stringify(state))))).toEqual([]);
  });

  it("gives a stored problem from before worked answers, which still loads, none of it", () => {
    const old = practiceState.parse({ ...session([fact("f1")]), items: [{ factIds: ["f1"], mode: "recall", problem: { question: "q", hints: ["a"] }, rung: 0, answer: null, judgement: null }] });
    expect(practiceView(old).items[0]?.problem).toEqual({ question: "q", hints: [] });
  });
});

describe("Judging a Spot the mistake answer", () => {
  it("shows the judge the worked answer and the planted idea, and how to call it", async () => {
    const { state } = await setFirst([mistake()]);
    const prompt = practiceJudgePrompt(practiceContext(reduce(state, { type: "answer", answer: "An answer.", thinking: "", gut: null }).state));
    expect(prompt).toContain(`Worked answer shown:\n1. ${written.worked[0]}\n2. ${written.worked[1]}`);
    expect(prompt).toContain(`The mistake in it (step 2): ${PLANT}`);
    expect(prompt).toContain('"fix" something that was right');
    expect(prompt).toContain("naming it as the mistake is not showing it");
  });

  it("records an endorsed plant as the misconception, and the Fact reads as shaky with the idea open", async () => {
    const endorsed = { ...judged, verdict: "notquite", misconception: PLANT };
    tutorFor({ judgement: () => endorsed });
    const { state } = await runPractice(session([mistake()]), { type: "start" }, { tutor: practiceTutor() });
    const { stores } = await runPractice(state, { type: "answer", answer: "That all looks right to me.", thinking: "", gut: "sure" }, { tutor: practiceTutor() });
    const evidence = stores.flatMap((s: PracticeStore) => s.evidence);
    expect(evidence).toEqual([expect.objectContaining({ factId: "f1", mode: "mistake", verdict: "notquite", misconception: PLANT })]);
    const before = factModels([{ kind: "checked", fact: "f1", verdict: "it", misconception: null }]);
    const after = factModels(evidence.map((e) => ({ kind: "checked" as const, fact: e.factId, verdict: e.verdict, misconception: e.misconception })), before).get("f1");
    expect(after).toMatchObject({ grasp: "shaky", openWrongIdeas: [PLANT] });
  });
});

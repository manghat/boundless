import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { practiceTutor } = await import("@/lib/ai/practice-tutor");
const { nutshellJudgePrompt } = await import("@/lib/ai/prompts");
const { nutshellToKeep, practiceContext, practiceView, reduce, runPractice, startPractice, stepsLeft } = await import("./practice");
const { practiceState, storedJudgement } = await import("./schemas");
const { NUTSHELL_MAX_CHARS } = await import("./nutshell");
type PracticeFact = import("./practice").PracticeFact;
type PracticeState = import("./practice").PracticeState;
type PracticeStore = import("./practice").PracticeStore;

afterEach(() => useTestTutor(null));

const met = (id: string, recent = false) => ({ id, conceptKey: "attention", conceptLabel: "Attention", statement: `Statement of ${id}.`, recent });
const nutshell: PracticeFact = { ...met("n1"), mode: "nutshell", conceptId: "c_attention", with: [met("n2"), met("n3")] };
const recall = (id: string): PracticeFact => ({ id, conceptKey: "softmax", conceptLabel: "Softmax", statement: `Statement of ${id}.`, recent: false });

const session = (facts: PracticeFact[] = [nutshell]) => startPractice({ id: "prc_1", outcomeId: "out_1", outcomeLabel: "Explain attention", facts });
const landedRead = { verdict: "it", wrong: [], stated: ["n1", "n2"], misconception: null, reply: "That's the idea." };

function tutorFor(read: unknown = landedRead) {
  return structuredTutor({
    problem: () => ({ question: "A problem?", hints: ["a", "b", "c"] }),
    judgement: () => ({ verdict: "it", held: [], missing: [], creditedMove: null, misconception: null, reply: "Yes." }),
    nutshell: () => read,
    moment: () => ({ lean: "A lean.", start: "A start." }),
  });
}

/** Open the session and answer the Nutshell, through the real tutor on a stub model. */
async function answered(read: unknown, event: Partial<{ answer: string; dontKnow: boolean }> = {}) {
  const stub = tutorFor(read);
  const tutor = practiceTutor();
  const opened = await runPractice(session(), { type: "start" }, { tutor });
  const ran = await runPractice(opened.state, { type: "answer", answer: event.answer ?? "A word blends the others by how much they matter.", thinking: "", gut: "sure", dontKnow: event.dontKnow }, { tutor });
  return { ...ran, calls: stub.calls };
}
const written = (stores: PracticeStore[]) => stores.map(({ evidence: e }) => [e.factId, e.verdict]);

describe("asking a Nutshell", () => {
  it("opens set, in fixed wording with no hints and no model call", async () => {
    const stub = tutorFor();
    const { state } = await runPractice(session(), { type: "start" }, { tutor: practiceTutor() });
    expect(stub.calls).toEqual([]);
    expect(state.items[0]).toMatchObject({ mode: "nutshell", factIds: ["n1", "n2", "n3"], rung: 0, problem: { question: "Put Attention in a nutshell: one sentence, your words.", hints: [] } });
  });

  it("takes no hint", () => {
    const opened = reduce(session(), { type: "start" }).state;
    expect(reduce(opened, { type: "hint" }).state).toBe(opened);
  });

  it("is set last, after a miss on another concept", async () => {
    let s = reduce(session([recall("f1"), nutshell]), { type: "start" }).state;
    s = reduce(s, { type: "problem-set", problem: { question: "Q?", hints: ["a", "b", "c"] } }).state;
    s = reduce(s, { type: "answer", answer: "No idea really", thinking: "", gut: null }).state;
    s = reduce(s, { type: "judged", judgement: { verdict: "notquite", held: [], missing: [], creditedMove: null, misconception: null, reply: "r" } }).state;
    expect(s.items[1]).toMatchObject({ mode: "nutshell", factIds: ["n1", "n2", "n3"] });
  });

  it("falls to recall of its first Fact when this session shook one of its Facts", () => {
    let s = reduce(session([{ ...recall("n2") }, nutshell]), { type: "start" }).state;
    s = reduce(s, { type: "problem-set", problem: { question: "Q?", hints: ["a", "b", "c"] } }).state;
    s = reduce(s, { type: "answer", answer: "Partly this", thinking: "", gut: null }).state;
    s = reduce(s, { type: "judged", judgement: { verdict: "partly", held: [], missing: [], creditedMove: null, misconception: null, reply: "r" } }).state;
    expect(s.items[1]).toMatchObject({ mode: "recall", factIds: ["n1"], problem: null });
  });

  it("costs one call, the judge's, when reckoning the steps left", () => {
    expect(stepsLeft(session([recall("f1"), nutshell]))).toBe(2 + 1 + 1);
    let s = reduce(session([recall("n2"), nutshell]), { type: "start" }).state;
    s = reduce(s, { type: "problem-set", problem: { question: "Q?", hints: ["a", "b", "c"] } }).state;
    s = { ...reduce(s, { type: "answer", answer: "Partly this", thinking: "", gut: null }).state };
    s = { ...s, items: [{ ...s.items[0]!, judgement: { verdict: "partly", held: [], missing: [], creditedMove: null, misconception: null, reply: "r" } }] };
    expect(stepsLeft(s)).toBe(2 + 1);
  });
});

describe("judging a Nutshell", () => {
  it("reads the concept's met Facts, on its own schema, with no Learner Context", async () => {
    const stub = tutorFor();
    const learnerContext = vi.fn(async () => "A nurse, on her phone.");
    const opened = reduce(session(), { type: "start" }).state;
    const s = reduce(opened, { type: "answer", answer: "Blends by relevance.", thinking: "", gut: "sure" }).state;
    const judged = await practiceTutor(undefined, learnerContext).judge(practiceContext(s));
    expect(judged).toMatchObject({ verdict: "it", statedFactIds: ["n1", "n2"], wrongFactIds: [] });
    expect(stub.calls.map((c) => c.name)).toEqual(["nutshell"]);
    expect(learnerContext).not.toHaveBeenCalled();
    const prompt = JSON.stringify(stub.calls[0]!.prompt);
    for (const line of ["The concept: Attention", "[n1] Statement of n1.", "[n3] Statement of n3.", "Blends by relevance."]) expect(prompt).toContain(line);
    expect(prompt).not.toContain("A nurse");
  });

  it("asks the reply to say lightly when it's more than a nutshell, and calls it the same", () => {
    const s = reduce(reduce(session(), { type: "start" }).state, { type: "answer", answer: Array(41).fill("word").join(" "), thinking: "", gut: null }).state;
    expect(nutshellJudgePrompt(practiceContext(s))).toContain("more than a nutshell");
    const short = reduce(reduce(session(), { type: "start" }).state, { type: "answer", answer: "Short.", thinking: "", gut: null }).state;
    expect(nutshellJudgePrompt(practiceContext(short))).not.toContain("say lightly");
  });
});

describe("the evidence a Nutshell writes", () => {
  it("gives a stated Fact the call and a left-out Fact nothing", async () => {
    const { stores } = await answered(landedRead);
    expect(written(stores)).toEqual([["n1", "it"], ["n2", "it"]]);
    expect(stores[0]!.evidence).toMatchObject({ mode: "nutshell", cameToMindUnprompted: true, misconception: null, hintRung: 0, gut: "sure" });
  });

  it("gives a wrong Fact not quite with the wrong idea, and a stated one the call", async () => {
    const { stores } = await answered({ ...landedRead, verdict: "partly", wrong: ["n3"], stated: ["n1"], misconception: "Weights can be any size" });
    expect(written(stores)).toEqual([["n1", "partly"], ["n3", "notquite"]]);
    expect(stores[1]!.evidence.misconception).toBe("Weights can be any size");
    expect(stores[0]!.evidence.misconception).toBeNull();
  });

  it("writes nothing for an off-topic sentence", async () => {
    expect((await answered({ ...landedRead, verdict: "notquite", stated: [] })).stores).toEqual([]);
  });

  it("calls I don't know as the edge with no model call, and leaves every Fact as it was", async () => {
    const { state, stores, calls } = await answered(landedRead, { answer: "", dontKnow: true });
    expect(state.items[0]!.judgement?.verdict).toBe("edge");
    expect(stores).toEqual([]);
    expect(calls.map((c) => c.name)).toEqual(["moment"]);
  });

  it("never counts a recent Fact as unprompted", async () => {
    const stub = tutorFor();
    const tutor = practiceTutor();
    const opened = await runPractice(session([{ ...nutshell, ...met("n1", true) }]), { type: "start" }, { tutor });
    const { stores } = await runPractice(opened.state, { type: "answer", answer: "Blends.", thinking: "", gut: null }, { tutor });
    expect(stub.calls.map((c) => c.name)).toEqual(["nutshell", "moment"]);
    expect(stores[0]!.evidence).toMatchObject({ factId: "n1", recent: true, cameToMindUnprompted: false });
  });
});

describe("keeping a Nutshell", () => {
  const landed = async () => (await answered(landedRead)).state;

  it("offers the keep only after That's it, and names no one Fact", async () => {
    const view = practiceView(await landed());
    expect(view.items[0]).toMatchObject({ keep: { kept: false }, target: null });
    expect(JSON.stringify(view)).not.toContain("wrongFactIds");
    const partly = (await answered({ ...landedRead, verdict: "partly" })).state;
    expect(practiceView(partly).items[0]!.keep).toBeNull();
  });

  it("keeps the stored answer, on the stored concept", async () => {
    expect(nutshellToKeep(await landed(), "Words sent by the client")).toEqual({ kind: "keep", index: 0, conceptId: "c_attention", text: "A word blends the others by how much they matter." });
  });

  it("refuses anything the judge didn't call That's it, whatever is sent", async () => {
    for (const verdict of ["partly", "notquite"]) expect(nutshellToKeep((await answered({ ...landedRead, verdict })).state, "Words")).toEqual({ kind: "not-landed" });
    expect(nutshellToKeep((await answered(landedRead, { answer: "", dontKnow: true })).state, "Words")).toEqual({ kind: "not-landed" });
    expect(nutshellToKeep(session([recall("f1")]), "Words")).toEqual({ kind: "not-landed" });
  });

  it("holds the limit, taking the learner's cut of an answer too long to fit", async () => {
    const long = (await answered(landedRead, { answer: "x".repeat(NUTSHELL_MAX_CHARS + 1) })).state;
    expect(nutshellToKeep(long)).toEqual({ kind: "too-long" });
    expect(nutshellToKeep(long, "Cut down.")).toMatchObject({ kind: "keep", text: "Cut down." });
  });

  it("doesn't keep twice", async () => {
    const s = await landed();
    expect(nutshellToKeep({ ...s, items: [{ ...s.items[0]!, nutshellKept: true }] })).toEqual({ kind: "kept" });
  });
});

describe("stored rows", () => {
  it("still parse from before the Nutshell, and a Nutshell's round-trips", async () => {
    const before: PracticeState = session([recall("f1")]);
    expect(practiceState.parse(JSON.parse(JSON.stringify(before)))).toEqual(before);
    expect(storedJudgement.parse({ verdict: "it", held: [], missing: [], creditedMove: null, misconception: null, reply: "r" }).wrongFactIds).toBeUndefined();
    const { state } = await answered(landedRead);
    expect(practiceState.parse(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
});

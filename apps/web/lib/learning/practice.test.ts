import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { practiceTutor } = await import("@/lib/ai/practice-tutor");
const { runPractice, startPractice, pickFacts, practiceView, stepsLeft, currentItem, PROBLEM_COUNT, RECENT_MS } = await import("./practice");
type Judgement = import("./schemas").Judgement;
type PracticeState = import("./practice").PracticeState;
type PracticeFact = import("./practice").PracticeFact;

afterEach(() => useTestTutor(null));

const fact = (id: string, conceptKey = "softmax", recent = false): PracticeFact => ({
  id,
  conceptKey,
  conceptLabel: conceptKey === "softmax" ? "Softmax" : "Queries & keys",
  statement: `Statement of ${id}.`,
  recent,
});

const judged = (verdict: Judgement["verdict"], misconception: string | null = null): Judgement => ({
  verdict,
  held: verdict === "notquite" ? [] : ["The weights are positive."],
  missing: verdict === "it" ? [] : ["They add up to one."],
  creditedMove: null,
  misconception,
  reply: "Close.",
});

function scripted(verdicts: Judgement[] = []) {
  return structuredTutor({
    problem: (n) => ({ question: `Problem ${n + 1}?`, hints: [`Nudge ${n + 1}`, `Narrower ${n + 1}`, `Worked step ${n + 1}`] }),
    judgement: (n) => verdicts[n] ?? judged("it"),
    moment: () => ({ lean: "You leaned on picking the biggest.", start: "Queries & keys starts right there." }),
  });
}

const fresh = (facts: PracticeFact[] = [fact("f1"), fact("f2", "queries-keys")]) =>
  startPractice({ id: "prc_1", outcomeId: "out_1", outcomeLabel: "Explain attention", facts });

async function drive(state: PracticeState, events: Parameters<typeof runPractice>[1][], mayContinue?: () => Promise<boolean>) {
  const stores = [];
  for (const e of events) {
    const out = await runPractice(state, e, { tutor: practiceTutor(), mayContinue });
    state = out.state;
    stores.push(...out.stores);
  }
  return { state, stores };
}

const answer = (text = "They become positive shares.", gut: "guessing" | "think-so" | "sure" | null = "think-so") => ({ type: "answer" as const, answer: text, thinking: "I tried another case", gut });

describe("Practice Session", () => {
  it("sets the first problem at the start and waits on the learner", async () => {
    const { calls } = scripted();
    const { state, stores } = await drive(fresh(), [{ type: "start" }]);
    expect(calls.map((c) => c.name)).toEqual(["problem"]);
    expect(currentItem(state)).toMatchObject({ factIds: ["f1"], phase: "answer", rung: 0 });
    expect(currentItem(state)?.problem?.question).toBe("Problem 1?");
    expect(stores).toEqual([]);
  });

  it("sets the next problem only after a verdict, and writes one evidence entry per target Fact", async () => {
    const { calls } = scripted([judged("partly", "softmax picks a winner")]);
    const { state, stores } = await drive(fresh(), [{ type: "start" }, answer()]);
    expect(calls.map((c) => c.name)).toEqual(["problem", "judgement", "problem"]);
    expect(state.items[0]?.judgement?.verdict).toBe("partly");
    expect(currentItem(state)).toMatchObject({ factIds: ["f2"], phase: "answer" });
    expect(stores).toEqual([
      {
        kind: "write-evidence",
        evidence: {
          factId: "f1",
          outcomeId: "out_1",
          mode: "recall",
          verdict: "partly",
          gut: "think-so",
          hintRung: 0,
          recent: false,
          cameToMindUnprompted: false,
          misconception: "softmax picks a winner",
        },
      },
    ]);
  });

  it("climbs the hint ladder one rung at a time, ending in a worked step, with no model call", async () => {
    const { calls } = scripted();
    const { state } = await drive(fresh(), [{ type: "start" }, { type: "hint" }, { type: "hint" }, { type: "hint" }, { type: "hint" }]);
    expect(currentItem(state)?.rung).toBe(3);
    expect(calls.map((c) => c.name)).toEqual(["problem"]);
  });

  it("never counts a hinted answer as unprompted, but the verdict stands: help is never a penalty", async () => {
    scripted([judged("it")]);
    const { stores } = await drive(fresh(), [{ type: "start" }, { type: "hint" }, answer()]);
    expect(stores[0]).toMatchObject({ evidence: { verdict: "it", hintRung: 1, cameToMindUnprompted: false } });
  });

  it("counts a solid answer with no help on a Fact met after a gap as unprompted", async () => {
    scripted([judged("it")]);
    const { stores } = await drive(fresh(), [{ type: "start" }, answer()]);
    expect(stores[0]).toMatchObject({ evidence: { verdict: "it", hintRung: 0, recent: false, cameToMindUnprompted: true } });
  });

  it("marks a recent Fact recent, and never counts it as unprompted", async () => {
    scripted([judged("it")]);
    const { state, stores } = await drive(fresh([fact("f1", "softmax", true)]), [{ type: "start" }, answer()]);
    expect(stores[0]).toMatchObject({ evidence: { recent: true, cameToMindUnprompted: false } });
    expect(practiceView(state).items[0]?.recent).toBe(true);
  });

  it("calls \"I don't know\" the edge without asking the model", async () => {
    const { calls } = scripted();
    const { stores } = await drive(fresh(), [{ type: "start" }, { type: "answer", answer: "", thinking: "", gut: null, dontKnow: true }]);
    expect(stores[0]).toMatchObject({ evidence: { verdict: "edge", cameToMindUnprompted: false } });
    expect(calls.map((c) => c.name)).toEqual(["problem", "problem"]);
  });

  it("closes on one teachable moment once every problem has a verdict", async () => {
    const { calls } = scripted();
    const { state } = await drive(fresh(), [{ type: "start" }, answer(), answer()]);
    expect(state.status).toBe("closed");
    expect(state.moment).toEqual({ lean: "You leaned on picking the biggest.", start: "Queries & keys starts right there." });
    expect(calls.map((c) => c.name)).toEqual(["problem", "judgement", "problem", "judgement", "moment"]);
    expect(stepsLeft(state)).toBe(0);
  });

  it("stops between steps when the session's ceiling says no, and a resume picks it up", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }], async () => false);
    expect(state.stoppedFor).toBe("ceiling");
    expect(currentItem(state)?.phase).toBe("setting");
    const { state: resumed } = await drive(state, [{ type: "resume" }]);
    expect(resumed.stoppedFor).toBeNull();
    expect(currentItem(resumed)?.phase).toBe("answer");
  });

  it("names no target until after the verdict", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }, answer()]);
    const view = practiceView(state);
    expect(view.items[0]?.target).toEqual({ conceptLabel: "Softmax", statement: "Statement of f1." });
    expect(view.items[0]?.wrote).toEqual([expect.objectContaining({ fact: "Statement of f1.", verdict: "it", cameToMindUnprompted: true })]);
    expect(view.items[1]?.target).toBeNull();
    expect(view.items[1]?.wrote).toBeNull();
    expect(JSON.stringify(view)).not.toContain("Statement of f2.");
  });

  it("keeps a suspected wrong idea server-side", async () => {
    scripted([judged("notquite", "softmax picks a winner")]);
    const { state } = await drive(fresh(), [{ type: "start" }, answer()]);
    expect(JSON.stringify(practiceView(state))).not.toContain("picks a winner");
  });
});

describe("Choosing the Facts", () => {
  const now = new Date("2026-10-28T12:00:00Z");
  const metAt = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 3_600_000).toISOString();
  const met = (id: string, conceptKey: string, hoursAgo: number) => ({ id, conceptKey, conceptLabel: conceptKey, statement: id, metAt: metAt(hoursAgo) });

  it("sets about six problems, spread across the chosen concepts, favouring Facts met after a gap", () => {
    const eligible = [
      met("a1", "a", 1),
      met("a2", "a", 48),
      met("a3", "a", 72),
      met("a4", "a", 96),
      met("a5", "a", 120),
      met("b1", "b", 50),
      met("b2", "b", 60),
      met("c1", "c", 70),
    ];
    const picked = pickFacts(eligible, [], now);
    expect(picked).toHaveLength(PROBLEM_COUNT);
    expect(new Set(picked.map((f) => f.conceptKey))).toEqual(new Set(["a", "b", "c"]));
    expect(picked.map((f) => f.id)).not.toContain("a1");
  });

  it("marks a Fact met within the last day recent", () => {
    const picked = pickFacts([met("a1", "a", 1), met("a2", "a", RECENT_MS / 3_600_000 + 1)], [], now);
    expect(Object.fromEntries(picked.map((f) => [f.id, f.recent]))).toEqual({ a1: true, a2: false });
  });

  it("favours Facts with the least evidence so far", () => {
    const picked = pickFacts(
      Array.from({ length: 8 }, (_, i) => met(`a${i}`, "a", 48)),
      [{ factId: "a0" }, { factId: "a1" }],
      now,
    );
    expect(picked.map((f) => f.id)).not.toContain("a0");
    expect(picked.map((f) => f.id)).not.toContain("a1");
  });
});

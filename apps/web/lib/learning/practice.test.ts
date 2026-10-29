import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { practiceTutor } = await import("@/lib/ai/practice-tutor");
const { runPractice, startPractice, pickFacts, practiceView, stepsLeft, currentItem, closeIfIdle, heldCold, IDLE_CLOSE_MS, PROBLEM_COUNT, RECENT_MS } = await import("./practice");
type PracticeEntry = import("./practice").PracticeEntry;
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
          coldStart: false,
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

describe("Modes and steering", () => {
  const tellApart = (id: string): PracticeFact => ({ ...fact(id), mode: "discrimination", contrast: { label: "Sigmoid", definition: "Squashes one score into (0, 1)." } });
  const chain = (id: string): PracticeFact => ({
    ...fact(id),
    mode: "composition",
    with: [{ id: "f_scores", conceptKey: "queries-keys", conceptLabel: "Queries & keys", statement: "A score is a query dotted with a key.", recent: false }],
  });
  const promptOf = (calls: { name: string; prompt: unknown }[], n: number) => JSON.stringify(calls.filter((c) => c.name === "problem")[n]?.prompt).replaceAll("\\n", "\n");

  it("sets each Fact in the mode the map chose: a tell-apart problem sees the concept beside it", async () => {
    const { calls } = scripted();
    const { state } = await drive(fresh([tellApart("f1")]), [{ type: "start" }]);
    expect(currentItem(state)).toMatchObject({ mode: "discrimination", factIds: ["f1"] });
    expect(promptOf(calls, 0)).toContain("Mode: tell apart");
    expect(promptOf(calls, 0)).toContain("Tell it apart from: Sigmoid (Squashes one score into (0, 1).)");
  });

  it("chains a Fact with the Facts its reasoning joins, and writes evidence for every one of them", async () => {
    const { calls } = scripted([judged("it")]);
    const { state, stores } = await drive(fresh([chain("f1")]), [{ type: "start" }, answer()]);
    expect(promptOf(calls, 0)).toContain("Mode: chain");
    expect(promptOf(calls, 0)).toContain("A score is a query dotted with a key.");
    expect(stores.map((s) => [s.evidence.factId, s.evidence.mode])).toEqual([
      ["f1", "composition"],
      ["f_scores", "composition"],
    ]);
    expect(practiceView(state).items[0]?.wrote).toHaveLength(2);
  });

  it("steers the next problem a step harder after a clean answer, and gentler after a miss", async () => {
    const { calls } = scripted([judged("it"), judged("notquite")]);
    await drive(fresh([fact("f1"), fact("f2"), fact("f3")]), [{ type: "start" }, answer(), answer()]);
    expect(promptOf(calls, 1)).toMatch(/Steer: .*a step harder/);
    expect(promptOf(calls, 2)).toMatch(/Steer: .*gentler/);
  });

  it("holds the difficulty band near 85% success: one miss outweighs several clean answers", async () => {
    scripted([judged("it"), judged("it"), judged("it"), judged("notquite")]);
    const { state } = await drive(fresh([fact("f1"), fact("f2"), fact("f3"), fact("f4"), fact("f5")]), [{ type: "start" }, answer(), answer(), answer()]);
    const climbed = state.band!;
    const { state: after } = await drive(state, [answer()]);
    expect(climbed).toBeGreaterThan(fresh().band!);
    expect(after.band!).toBeLessThan(fresh().band!);
  });

  it("drops the next problem back a mode after a miss", async () => {
    scripted([judged("notquite")]);
    const { state } = await drive(fresh([tellApart("f1"), chain("f2")]), [{ type: "start" }, answer()]);
    expect(currentItem(state)).toMatchObject({ factIds: ["f2"], mode: "recall" });
  });

  it("never shows the difficulty band to the learner", async () => {
    scripted();
    const { state } = await drive(fresh(), [{ type: "start" }, answer()]);
    expect(JSON.stringify(practiceView(state))).not.toMatch(/band|harder|gentler/);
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

  it("picks Facts left shaky first, even recent ones, ahead of the gap and evidence rules", () => {
    const eligible = Array.from({ length: 8 }, (_, i) => met(`a${i}`, "a", 48 + i));
    const shaky = new Set(["a7", "a6"]);
    const picked = pickFacts([...eligible, met("b0", "b", 1)], [{ factId: "a7" }, { factId: "a7" }], now, 3, new Set([...shaky, "b0"]));
    expect(picked.map((f) => f.id).sort()).toEqual(["a6", "a7", "b0"]);
  });

  it("spreads shaky Facts across concepts before any steady one, then fills as before", () => {
    const eligible = [met("a1", "a", 48), met("a2", "a", 50), met("b1", "b", 60), met("b2", "b", 70)];
    const picked = pickFacts(eligible, [], now, 3, new Set(["a1", "a2"]));
    expect(picked.map((f) => f.id)).toEqual(["a2", "a1", "b2"]);
  });

  it("with nothing shaky, picks as it always has", () => {
    const eligible = Array.from({ length: 8 }, (_, i) => met(`a${i}`, "a", 48 + i));
    expect(pickFacts(eligible, [], now, 4, new Set())).toEqual(pickFacts(eligible, [], now, 4));
  });
});

describe("Ways into practice", () => {
  it("each answer's evidence names the outcome its Fact came from, so a Desk session crosses outcomes", async () => {
    scripted();
    const desk = startPractice({
      id: "prc_d",
      outcomeId: null,
      outcomeLabel: "What's due across your outcomes",
      facts: [{ ...fact("f1"), outcomeId: "out_a" }, { ...fact("f2", "queries-keys"), outcomeId: "out_b" }],
      entry: { kind: "desk" },
    });
    const { stores } = await drive(desk, [{ type: "start" }, answer(), answer()]);
    expect(stores.map((s) => [s.evidence.factId, s.evidence.outcomeId])).toEqual([
      ["f1", "out_a"],
      ["f2", "out_b"],
    ]);
  });

  it("a cold start never marks a Fact recent, so a clean first answer counts as having come to mind", async () => {
    scripted();
    const cold = startPractice({ id: "prc_s", outcomeId: "out_1", outcomeLabel: "Explain attention", facts: [fact("f1", "softmax", true)], entry: { kind: "straight" }, coldStart: true });
    const { stores } = await drive(cold, [{ type: "start" }, answer()]);
    expect(stores[0]!.evidence).toMatchObject({ recent: false, coldStart: true, cameToMindUnprompted: true });
    scripted();
    const warm = await drive(fresh([fact("f1", "softmax", true)]), [{ type: "start" }, answer()]);
    expect(warm.stores[0]!.evidence).toMatchObject({ recent: true, coldStart: false, cameToMindUnprompted: false });
  });

  it("what held cold is where an Untangle would begin: concepts whose every answer came cleanly, unhelped", async () => {
    scripted([judged("it"), judged("it"), judged("partly")]);
    const cold = startPractice({
      id: "prc_s",
      outcomeId: "out_1",
      outcomeLabel: "Explain attention",
      facts: [fact("f1"), fact("f2", "queries-keys"), fact("f3", "queries-keys")],
      entry: { kind: "straight" },
      coldStart: true,
    });
    const { state } = await drive(cold, [{ type: "start" }, answer(), answer(), answer()]);
    expect(heldCold(state)).toEqual(["softmax"]);
    expect(heldCold({ ...state, coldStart: false })).toEqual([]);
  });

  it("the strip says where the learner came from", () => {
    const strip = (entry: PracticeEntry) => practiceView(startPractice({ id: "p", outcomeId: "o", outcomeLabel: "Explain attention", facts: [fact("f1")], entry })).origin;
    expect(strip({ kind: "desk" }).eyebrow).toBe("From your Desk");
    expect(strip({ kind: "video", title: "Attention in 5 minutes" }).line).toContain("Attention in 5 minutes");
    expect(strip({ kind: "taught" }).eyebrow).toBe("After teaching");
    expect(strip({ kind: "map", concepts: ["Softmax", "Queries & keys"] }).line).toContain("Softmax and Queries & keys");
    expect(strip({ kind: "straight" }).eyebrow).toBe("Straight to practice");
    expect(practiceView(fresh()).origin.eyebrow).toBe("From the workspace");
  });
});

describe("The idle close", () => {
  const at = new Date("2026-10-28T10:00:00Z");
  it("an open session idle about two hours closes quietly, with no teachable moment", () => {
    const s = fresh();
    expect(closeIfIdle(s, at, new Date(at.getTime() + IDLE_CLOSE_MS - 1000))).toBe(s);
    expect(closeIfIdle(s, at, new Date(at.getTime() + IDLE_CLOSE_MS))).toMatchObject({ status: "closed", moment: null, closedIdle: true });
  });

  it("a closed session stays as it was", () => {
    const s = { ...fresh(), status: "closed" as const };
    expect(closeIfIdle(s, at, new Date(at.getTime() + 10 * IDLE_CLOSE_MS))).toBe(s);
  });
});

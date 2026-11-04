/**
 * Teaching prompts: decide before writing, fade support, judge fairly (#287).
 * Each block holds one change's instructions, so a revert shows here too.
 */
import { describe, expect, it, vi } from "vitest";
import { startUntangle, untangleContext, type UntangleContext } from "@/lib/learning/untangle";
import { practiceContext, startPractice } from "@/lib/learning/practice";

vi.mock("server-only", () => ({}));

const prompts = await import("./prompts");

const base = untangleContext(startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }));

type Current = NonNullable<UntangleContext["current"]>;
const current = (over: Partial<Current> = {}): Current => ({
  stop: { key: "softmax", label: "Softmax", definition: "Turns scores into positive weights." },
  fact: { slug: "softmax-positive", statement: "Softmax makes every weight positive.", premises: [], hunch: "h" },
  hunchAnswer: null,
  teaching: null,
  check: null,
  contrast: null,
  angle: null,
  recheckOf: null,
  belief: null,
  deep: false,
  support: null,
  ownWords: false,
  fallback: null,
  played: false,
  earlier: [],
  wrongIdeas: [],
  lost: false,
  beneath: null,
  cameBack: null,
  reopened: null,
  ...over,
});
const withCurrent = (over: Partial<Current> = {}): UntangleContext => ({ ...base, current: current(over) });
const planning = (freshCheck: boolean): UntangleContext => ({
  ...base,
  nextPlan: { fact: "Softmax makes every weight positive.", goes: [], angles: ["analogy", "contrasting-case"], freshCheck, ownWords: false },
});

describe("edge questions only a holder can answer (#287, change 2)", () => {
  const edge = prompts.untangleEdgePrompt(base);

  it("asks for questions a non-holder can't reach by elimination, wording or general sense, with a test and a never-say guard", () => {
    expect(edge).toMatch(/Only a learner who holds the Fact gets it right/);
    expect(edge).toMatch(/ruling options out, by the wording, or by general good sense/);
    expect(edge).toMatch(/must still have to guess/);
    expect(edge).toMatch(/never say this to the learner/);
  });

  it("prefers three or four options where real wrong ideas exist, two only with one", () => {
    expect(edge).toMatch(/Prefer three or four options/);
    expect(edge).toMatch(/Two options in all only when there is just one real wrong idea/);
    expect(edge).not.toMatch(/two options in all is fine/);
  });

  it("never says diagnostic, here or in the harness persona's Edge Finding ask", () => {
    expect(edge).not.toMatch(/diagnostic/i);
    const persona = { id: "p", label: "P", brief: "b", holds: {} } as unknown as Parameters<typeof prompts.harnessPersonaPrompt>[0];
    const outcome = { id: "o", label: "Explain seasons", wrongIdeas: [] } as unknown as Parameters<typeof prompts.harnessPersonaPrompt>[1];
    const ask = prompts.harnessPersonaPrompt(persona, outcome, { kind: "edge", soFar: "", question: "Why?", options: ["A", "B", "C"] } as Parameters<typeof prompts.harnessPersonaPrompt>[2]);
    expect(ask).not.toMatch(/diagnostic/i);
    expect(ask).toMatch(/where your understanding ends/);
  });
});

describe("name the miss before re-teaching (#287, change 1)", () => {
  it("asks for the kind of miss, and a wrong idea's depth, before the angle", () => {
    const p = prompts.untangleNextPlanPrompt(planning(false));
    for (const kind of ["missing-piece", "wrong-idea", "slip", "lost", "surface", "deep"]) expect(p).toContain(`"${kind}"`);
    expect(p.indexOf("`missKind`")).toBeLessThan(p.indexOf("`angle`"));
    expect(p.indexOf("`wrongIdeaDepth`")).toBeLessThan(p.indexOf("`angle`"));
    expect(p).toMatch(/never guess one/);
  });

  it("before a fresh check, still lets a deep wrong idea propose the angle for its next contrast", () => {
    expect(prompts.untangleNextPlanPrompt(planning(true))).toMatch(/For a deep wrong idea, the angle offered that best sets it against a new case/);
  });

  it("a deep wrong idea's re-teach sets it against a case unlike the earlier ones, and never names it to the learner", () => {
    const deep = prompts.untangleTeachPrompt(withCurrent({ earlier: [{ question: "q", answer: "a", thinking: null, verdict: "notquite", missing: [], asked: null, taught: null }], angle: "contrasting-case", belief: "The biggest wins.", deep: true }));
    expect(deep).toMatch(/unlike every earlier contrast/);
    expect(deep).toMatch(/Never call it deep, or a misconception, to the learner/);
    expect(prompts.untangleTeachPrompt(withCurrent())).not.toMatch(/unlike every earlier contrast/);
  });
});

describe("fade support as the learner shows they hold it (#287, change 3)", () => {
  it("less support: fewer, larger moves, the worked example's last step left for the check, never named to the learner", () => {
    const p = prompts.untangleTeachPrompt(withCurrent({ support: "less" }));
    expect(p).toMatch(/two or three moves, not every step, each still in short plain sentences/);
    expect(p).toMatch(/stop before its last step and let the check ask for that step/);
    expect(p).toMatch(/expertise-reversal effect; never say this to the learner/);
  });

  it("a lost learner: one concrete case first, the general rule last, never named to the learner", () => {
    const p = prompts.untangleTeachPrompt(withCurrent({ support: "concrete" }));
    expect(p).toMatch(/Start from one concrete case/);
    expect(p).toMatch(/concreteness fading; never say this to the learner/);
  });

  it("says nothing about support when there is no reason to change it", () => {
    const p = prompts.untangleTeachPrompt(withCurrent());
    expect(p).not.toMatch(/expertise-reversal|concreteness fading/);
  });
});

describe("judge fairly (#287, change 4)", () => {
  const practice = practiceContext(
    startPractice({ id: "prc_1", outcomeId: "out_1", outcomeLabel: "Explain attention", facts: [{ id: "f1", conceptKey: "softmax", conceptLabel: "Softmax", statement: "Softmax makes every weight positive.", recent: false }] }),
  );
  const judges = {
    untangle: prompts.untangleJudgePrompt(withCurrent()),
    pick: prompts.untanglePickJudgePrompt(withCurrent()),
    practice: prompts.practiceJudgePrompt(practice),
  };

  it.each(Object.entries(judges))("the %s judge says what the Gut Check means, and keeps the term from the learner", (_, p) => {
    expect(p).toMatch(/"sure" on a wrong answer means the wrong idea is firmly held/);
    expect(p).toMatch(/"guessing" on a right answer is weak evidence/);
    expect(p).toMatch(/hypercorrection effect; never say this to the learner/);
  });

  it.each(Object.entries(judges))("the %s judge counts sound reasoning by another path and never fishes for wording", (_, p) => {
    expect(p).toMatch(/another path than the one taught/);
    expect(p).toMatch(/Never fish for the teaching's wording|never fish for an expected phrase/);
  });

  it("a sure wrong idea is worth a contrast in the Untangle, and is held on a pick", () => {
    expect(judges.untangle).toMatch(/the one most worth a contrast question/);
    expect(judges.pick).toMatch(/set `wrongIdeaHeld`/);
  });
});

describe("detail no source checked (#280)", () => {
  const ctx = (exact: boolean) =>
    ({ ...base, current: { stop: { key: "k", label: "l", definition: "d" }, fact: { slug: "s", statement: "t", premises: [], hunch: "h", exact }, hunchAnswer: "", teaching: null, check: null, contrast: null, angle: null, recheckOf: null, belief: null, deep: false, support: null, ownWords: false, fallback: null, played: false, earlier: [], wrongIdeas: [], lost: false, beneath: null, cameBack: null, reopened: null } }) as never;

  it("keeps a teaching to what an exact Fact gives", () => {
    expect(prompts.untangleTeachPrompt(ctx(true))).toContain("add none it doesn't give");
  });

  it("keeps an exact Fact's check from reading its detail back, without loosening the detail", () => {
    const prompt = prompts.untangleTeachPrompt(ctx(true));
    expect(prompt).toContain("never ask which month, number, name or command the Fact states");
    expect(prompt).toContain("exactly as it gives them, and add none it doesn't give");
    expect(prompts.untangleTeachPrompt(ctx(false))).not.toContain("never ask which month");
  });

  it("keeps moves and commands off a Fact that isn't exact too", () => {
    expect(prompts.untangleTeachPrompt(ctx(false))).toContain("Write no sequence of moves, commands or keystrokes");
  });

  it("keeps sequences out of hunches the passages don't back, and out of Edge Finding, which runs before the search", () => {
    expect(prompts.untanglePlanPrompt(ctx(false))).toContain("A hunch and its guesses hold no move or command sequence");
    expect(prompts.untangleEdgePrompt(ctx(false))).toContain("write no sequence of moves, commands or keystrokes");
  });

  it("has the teaching check keep a corrected option on its wrong idea", () => {
    const words = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q", vocab: [] } };
    expect(prompts.untangleTeachingCheckPrompt("g", words as never)).toContain("keep it standing for the wrong idea it names");
  });

  it("has the teaching check read each wrong option against its wrong idea", () => {
    const words = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q", vocab: [] } };
    expect(prompts.untangleTeachingCheckPrompt("g", words as never)).toContain("read each wrong option against the wrong idea named beside it");
  });

  it("has the fact-check turn back a hunch that hands over the premise", () => {
    expect(prompts.untangleFactCheckPrompt("g", [])).toContain("leaves one step of arithmetic");
  });

  it("has the teaching check correct them", () => {
    const words = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q", vocab: [] } };
    expect(prompts.untangleTeachingCheckPrompt("g", words as never)).toContain("that the Fact doesn't give is an error too");
  });
});


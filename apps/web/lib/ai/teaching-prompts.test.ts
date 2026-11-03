/**
 * Teaching prompts: decide before writing, fade support, judge fairly (#287).
 * Each block holds one change's instructions, so a revert shows here too.
 */
import { describe, expect, it, vi } from "vitest";
import { startUntangle, untangleContext, type UntangleContext } from "@/lib/learning/untangle";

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

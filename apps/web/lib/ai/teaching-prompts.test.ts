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

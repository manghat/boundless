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
  reopened: null, reopenedIdea: null, procedural: null,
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
    ({ ...base, current: { stop: { key: "k", label: "l", definition: "d" }, fact: { slug: "s", statement: "t", premises: [], hunch: "h", exact }, hunchAnswer: "", teaching: null, check: null, contrast: null, angle: null, recheckOf: null, belief: null, deep: false, support: null, ownWords: false, fallback: null, played: false, earlier: [], wrongIdeas: [], lost: false, beneath: null, cameBack: null, reopened: null, reopenedIdea: null, procedural: null } }) as never;

  it("keeps a teaching to what an exact Fact gives", () => {
    expect(prompts.untangleTeachPrompt(ctx(true))).toContain("add none it doesn't give");
  });

  it("keeps an exact Fact's check from reading its detail back, without loosening the detail", () => {
    const prompt = prompts.untangleTeachPrompt(ctx(true));
    expect(prompt).toContain("never ask which month, number, name or command the Fact states");
    expect(prompt).toContain("exactly as it gives them, and add none it doesn't give");
    expect(prompts.untangleTeachPrompt(ctx(false))).not.toContain("never ask which month");
  });

  it("counts a mechanical claim in a procedural topic as exact, in the plan and the fact-check alike (#307)", () => {
    const means = "or, in a procedural topic, on what a step or action does to the state of things: which pieces move or stay put, what a command changes, what order steps must come in";
    expect(prompts.untanglePlanPrompt(ctx(false))).toContain(`Set \`exact\` true when the Fact's truth turns on precise detail (notation, a move or command sequence, a number, a name or a date) ${means}.`);
    expect(prompts.untangleFactCheckPrompt("g", [])).toContain(`flip \`exact\`, which is true when the Fact's truth turns on precise detail (notation, a move or command sequence, a number, a name or a date) ${means}.`);
  });

  it("keeps a derivation's reasoning steps out of exact: only a procedure on a thing or a tool counts (#307)", () => {
    const notProcedural = "a proof, a derivation or an explanation of why something is true is not";
    const words = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q", vocab: [] } };
    for (const prompt of [prompts.untanglePlanPrompt(ctx(false)), prompts.untangleFactCheckPrompt("g", []), prompts.untangleTeachPrompt(ctx(false)), prompts.untangleTeachPrompt(ctx(true)), prompts.untangleTeachingCheckPrompt("g", words as never), prompts.untangleSearchPrompt(ctx(false))])
      expect(prompt).toContain(notProcedural);
    expect(prompts.untanglePlanPrompt(ctx(false))).toContain("its reasoning steps don't make a Fact exact");
  });

  it("has the searches write down the pages' method, so a mechanical Fact has a passage to stand on (#307)", () => {
    const method = "In a procedural topic, write down the pages' method too, step by step: what a step or action does to the state of things";
    expect(prompts.untangleSearchPrompt(ctx(false))).toContain(method);
    expect(prompts.untangleFoundationSearchPrompt("g", { key: "k", label: "l", definition: "d", why: "w", role: "core", facts: [] } as never)).toContain(method);
  });

  it("forbids a mechanical claim the Fact doesn't give, exact or not, and has the teaching check correct one (#307)", () => {
    const claim = "what a step or action does to the state of things: which pieces move or stay put, what a command changes, what order steps must come in: claim no more of that than this Fact gives";
    expect(prompts.untangleTeachPrompt(ctx(false))).toContain(claim);
    expect(prompts.untangleTeachPrompt(ctx(true))).toContain(claim);
    const words = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q", vocab: [] } };
    const checked = prompts.untangleTeachingCheckPrompt("g", words as never);
    expect(checked).toContain("that goes beyond what the Fact gives, a worked example's extra steps included: correct it back to what the Fact gives");
    expect(checked).toContain("the check's question, the right option or a reply");
    expect(checked).toContain("A wrong option is meant to state its wrong idea, so its being false is no error here; a move sequence the Fact doesn't give still is.");
  });

  it("no longer tells a teaching to say what a step does beyond its Fact", () => {
    expect(prompts.untangleTeachPrompt(ctx(false))).not.toContain("Say what the step does in plain words instead");
    expect(prompts.untangleTeachPrompt(ctx(false))).toContain("Say what the Fact says the step does, in plain words.");
    expect(prompts.untangleTeachPrompt(ctx(false))).toContain("in a procedural topic an example walks only through what this Fact says: no steps of your own");
  });

  it("gives the mechanical rule only to a goal the plan read as procedural, and keeps it with its definition on a Route from before (#307)", () => {
    const claim = "claim no more of that than this Fact gives";
    const words = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q", vocab: [] } };
    const read = (exact: boolean, procedural: boolean | null) => {
      const c = ctx(exact) as unknown as { current: object };
      return prompts.untangleTeachPrompt({ ...c, current: { ...c.current, procedural } } as never);
    };
    for (const exact of [true, false]) {
      expect(read(exact, false)).not.toContain(claim);
      expect(read(exact, false)).not.toContain("procedural");
      expect(read(exact, true)).toContain(`The same goes for what a step or action does`);
      expect(read(exact, true)).not.toContain("A topic is procedural when");
      expect(read(exact, null)).toContain("In a procedural topic the same goes");
    }
    expect(read(false, false)).toContain("Say what the step does in plain words instead. Your own example's numbers and working are fine.");
    expect(prompts.untangleTeachingCheckPrompt("g", words as never, undefined, false)).not.toContain("goes beyond what the Fact gives");
    expect(prompts.untangleTeachingCheckPrompt("g", words as never, undefined, true)).toContain("the right option or a reply about what a step or action does");
    expect(prompts.untangleTeachingCheckPrompt("g", words as never, undefined, true)).not.toContain("A topic is procedural when");
  });

  it("keeps moves and commands off a Fact that isn't exact too", () => {
    expect(prompts.untangleTeachPrompt(ctx(false))).toContain("Write no sequence of moves, commands or keystrokes");
  });

  it("keeps sequences out of hunches the passages don't back, and out of Edge Finding, which runs before the search", () => {
    expect(prompts.untanglePlanPrompt(ctx(false))).toContain("A hunch and its guesses hold no move or command sequence");
    expect(prompts.untangleEdgePrompt(ctx(false))).toContain("write no sequence of moves, commands or keystrokes");
  });

  it("gives a reopened Fact the explanation and its wrong idea, on a Fact with no earlier goes too (#307)", () => {
    const prompt = prompts.untangleTeachPrompt({ ...base, current: current({ reopened: "A solved piece stays.", reopenedIdea: "a solved piece never moves", earlier: [] }) });
    expect(prompt).toContain('the learner said "A solved piece stays."');
    expect(prompt).toContain("That explanation stated a wrong idea: a solved piece never moves.");
  });

  it("has the goal judge stop a stated wrong idea landing, and only a clear one (#307)", () => {
    const prompt = prompts.untangleGoalPrompt({ ...base, goalCheck: { facts: [], answer: "a", earlier: [{ answer: "Earlier go.", missed: ["Fact one."], wrongIdea: "a solved piece never moves" }] } });
    expect(prompt).toContain("clearly states something false about the goal or a Fact doesn't land, even with every Fact there and joined");
    expect(prompt).toContain("Name it in `misconception`");
    expect(prompt).toContain("list the Fact it contradicts as missed");
    // #286's rules stay.
    expect(prompt).toContain("Only a clear false claim counts. A vague or partial sentence");
    expect(prompt).toContain("by another path than the Route's counts");
    expect(prompt).toContain("Never require the Facts' wording");
    expect(prompt).toContain("Wrong idea stated: a solved piece never moves");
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


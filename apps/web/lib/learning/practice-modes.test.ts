import { describe, expect, it } from "vitest";
import type { MapConceptEdge } from "./learner-map";
import { practiceModes, type PracticeModeMap } from "./learner-map-practice";

const concepts = [
  { id: "c_softmax", label: "Softmax", definition: "Turns scores into shares that add up to one." },
  { id: "c_sigmoid", label: "Sigmoid", definition: "Squashes one score into (0, 1)." },
  { id: "c_argmax", label: "Argmax", definition: null },
  { id: "c_attention", label: "Attention", definition: null },
  { id: "c_scores", label: "Scores", definition: null },
];
const partOf = (from: string, to: string): MapConceptEdge => ({ id: `e_${from}_${to}`, fromConceptId: from, toConceptId: to, type: "part-of", source: { kind: "migration", outcomeId: "o", nodeId: from } });

const map = (over: Partial<PracticeModeMap> = {}): PracticeModeMap => ({
  concepts,
  edges: [],
  stacks: [],
  notSame: [],
  chains: [],
  metFactIds: ["f_soft", "f_scores", "f_att"],
  evidence: [],
  wrongIdeas: {},
  ...over,
});
const heldRecall = { factId: "f_soft", mode: "recall" as const, verdict: "it" as const, cameToMindUnprompted: true };
const soft = { id: "f_soft", conceptId: "c_softmax" };

describe("practiceModes: Spot the mistake, the second rung", () => {
  const noIdeas = { f_soft: { past: [], open: [] } };
  const mistakePlan = (plant: string | null) => ({ mode: "mistake", contrast: null, withFactIds: [], plant });
  const beside = { notSame: [{ aId: "c_softmax", bId: "c_sigmoid" }] };

  it("is offered once recall has come to mind unprompted, before telling apart, planting the idea the learner moved past", () => {
    const m = map({ ...beside, evidence: [heldRecall], wrongIdeas: { f_soft: { past: ["shares can pass one", "softmax picks a winner"], open: [] } } });
    expect(practiceModes([soft], m).f_soft).toEqual(mistakePlan("softmax picks a winner"));
  });

  it("leaves the model to write a common wrong idea when the learner has shown none on the Fact", () => {
    expect(practiceModes([soft], map({ evidence: [heldRecall], wrongIdeas: noIdeas })).f_soft).toEqual(mistakePlan(null));
  });

  it("waits until recall last came to mind unprompted", () => {
    const m = map({ evidence: [{ ...heldRecall, cameToMindUnprompted: false }], wrongIdeas: noIdeas });
    expect(practiceModes([soft], m).f_soft?.mode).toBe("recall");
  });

  it("never plants an idea still open, loosely compared: it takes one moved past beside it", () => {
    const m = map({ evidence: [heldRecall], wrongIdeas: { f_soft: { past: ["Shares can pass one", "softmax picks a winner."], open: ["  softmax PICKS a winner"] } } });
    expect(practiceModes([soft], m).f_soft).toEqual(mistakePlan("Shares can pass one"));
  });

  it("skips to the next mode when the only ideas shown are still open: the model could write one back", () => {
    const m = map({ ...beside, evidence: [heldRecall], wrongIdeas: { f_soft: { past: ["softmax picks a winner"], open: ["softmax picks a winner"] } } });
    expect(practiceModes([soft], m).f_soft?.mode).toBe("discrimination");
  });

  it("skips to the next mode with nothing to plant: a Fact the learner model doesn't read", () => {
    expect(practiceModes([soft], map({ ...beside, evidence: [heldRecall] })).f_soft?.mode).toBe("discrimination");
  });

  it("is held once its latest answer is That's it, and not before", () => {
    const answered = (verdicts: ("it" | "notquite")[]) => verdicts.map((verdict) => ({ factId: "f_soft", mode: "mistake" as const, verdict, cameToMindUnprompted: false }));
    const at = (verdicts: ("it" | "notquite")[]) => practiceModes([soft], map({ ...beside, evidence: [heldRecall, ...answered(verdicts)], wrongIdeas: noIdeas })).f_soft?.mode;
    expect(at(["it"])).toBe("discrimination");
    expect(at(["notquite"])).toBe("mistake");
    expect(at(["it", "notquite"])).toBe("mistake");
  });

  it("goes back to recall when held with nothing further, so spaced recalls can still earn the offer", () => {
    const evidence = [heldRecall, { factId: "f_soft", mode: "mistake" as const, verdict: "it" as const, cameToMindUnprompted: true }];
    expect(practiceModes([soft], map({ evidence, wrongIdeas: noIdeas })).f_soft?.mode).toBe("recall");
  });

  it("sets at most one a session: the first Fact that can takes it, and later ones go to their next mode", () => {
    const second = { id: "f_scores", conceptId: "c_scores" };
    const third = { id: "f_att", conceptId: "c_attention" };
    const held = [heldRecall, { ...heldRecall, factId: "f_scores" }, { ...heldRecall, factId: "f_att" }];
    const plans = practiceModes([soft, second, third], map({ evidence: held, wrongIdeas: { ...noIdeas, f_scores: { past: [], open: [] }, f_att: { past: [], open: [] } }, stacks: [{ aId: "c_scores", bId: "c_argmax" }] }));
    expect(Object.values(plans).filter((p) => p.mode === "mistake")).toHaveLength(1);
    expect(plans).toMatchObject({ f_soft: { mode: "mistake" }, f_scores: { mode: "discrimination" }, f_att: { mode: "recall" } });
  });
});

describe("practiceModes: each Fact moves recall → tell apart → chain", () => {
  it("starts every Fact on recall until it has come to mind unprompted", () => {
    const m = map({ notSame: [{ aId: "c_softmax", bId: "c_sigmoid" }], evidence: [{ ...heldRecall, cameToMindUnprompted: false }] });
    expect(practiceModes([soft], m)).toEqual({ f_soft: { mode: "recall", contrast: null, withFactIds: [] } });
  });

  it("moves a recalled Fact to telling it apart from a concept the learner said is Not the same, before a Stack or a sibling", () => {
    const m = map({
      evidence: [heldRecall],
      notSame: [{ aId: "c_sigmoid", bId: "c_softmax" }],
      stacks: [{ aId: "c_softmax", bId: "c_argmax" }],
      edges: [partOf("c_softmax", "c_attention"), partOf("c_scores", "c_attention")],
    });
    expect(practiceModes([soft], m).f_soft).toEqual({
      mode: "discrimination",
      contrast: { conceptId: "c_sigmoid", label: "Sigmoid", definition: "Squashes one score into (0, 1)." },
      withFactIds: [],
    });
  });

  it("tells a Fact apart from a Stack, else from a sibling concept part of the same whole", () => {
    const stack = map({ evidence: [heldRecall], stacks: [{ aId: "c_argmax", bId: "c_softmax" }] });
    expect(practiceModes([soft], stack).f_soft?.contrast?.label).toBe("Argmax");
    const sibling = map({ evidence: [heldRecall], edges: [partOf("c_softmax", "c_attention"), partOf("c_scores", "c_attention")] });
    expect(practiceModes([soft], sibling).f_soft?.contrast?.label).toBe("Scores");
  });

  it("chains a Fact once told apart, with the met Facts its reasoning chains join it to", () => {
    const m = map({
      evidence: [heldRecall, { factId: "f_soft", mode: "discrimination", verdict: "it", cameToMindUnprompted: true }],
      notSame: [{ aId: "c_softmax", bId: "c_sigmoid" }],
      chains: [{ premiseFactIds: ["f_scores", "f_soft", "f_unmet"], conclusionFactId: "f_att" }],
    });
    expect(practiceModes([soft], m).f_soft).toEqual({ mode: "composition", contrast: null, withFactIds: ["f_scores", "f_att"] });
  });

  it("skips telling apart when nothing sits beside the concept, and stays on what it can when there's no chain", () => {
    const chained = map({ evidence: [heldRecall], chains: [{ premiseFactIds: ["f_soft"], conclusionFactId: "f_att" }] });
    expect(practiceModes([soft], chained).f_soft).toMatchObject({ mode: "composition", withFactIds: ["f_att"] });
    const alone = map({ evidence: [heldRecall] });
    expect(practiceModes([soft], alone).f_soft?.mode).toBe("recall");
    const toldApart = map({ evidence: [heldRecall, { factId: "f_soft", mode: "discrimination", verdict: "it", cameToMindUnprompted: true }], notSame: [{ aId: "c_softmax", bId: "c_sigmoid" }] });
    expect(practiceModes([soft], toldApart).f_soft?.mode).toBe("discrimination");
  });

  it("goes back to telling apart when the latest try at it missed", () => {
    const m = map({
      evidence: [
        heldRecall,
        { factId: "f_soft", mode: "discrimination", verdict: "it", cameToMindUnprompted: true },
        { factId: "f_soft", mode: "discrimination", verdict: "notquite", cameToMindUnprompted: false },
      ],
      notSame: [{ aId: "c_softmax", bId: "c_sigmoid" }],
      chains: [{ premiseFactIds: ["f_soft"], conclusionFactId: "f_att" }],
    });
    expect(practiceModes([soft], m).f_soft?.mode).toBe("discrimination");
  });
});

describe("practiceModes and a Nutshell", () => {
  it("never moves a Fact up the ladder on Nutshell evidence", () => {
    const m = map({ notSame: [{ aId: "c_softmax", bId: "c_sigmoid" }], evidence: [{ factId: "f_soft", mode: "nutshell", verdict: "it", cameToMindUnprompted: true }] });
    expect(practiceModes([soft], m).f_soft?.mode).toBe("recall");
  });

  it("doesn't count it as held for telling apart either", () => {
    const m = map({ notSame: [{ aId: "c_softmax", bId: "c_sigmoid" }], evidence: [heldRecall, { factId: "f_soft", mode: "nutshell", verdict: "it", cameToMindUnprompted: true }] });
    expect(practiceModes([soft], m).f_soft?.mode).toBe("discrimination");
  });
});

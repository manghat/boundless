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
  ...over,
});
const heldRecall = { factId: "f_soft", mode: "recall" as const, verdict: "it" as const, cameToMindUnprompted: true };
const soft = { id: "f_soft", conceptId: "c_softmax" };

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

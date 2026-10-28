import { describe, expect, it } from "vitest";
import { conceptReasoning, reasoningDepth, wholeMapOf, type WholeMapSnapshot } from "./learner-map-read";

const fact = (conceptId: string, n = 1) => ({ id: `fct_${conceptId}_${n}`, conceptId });
const chain = (premises: string[], conclusion: string) => ({ premiseFactIds: premises, conclusionFactId: conclusion });

describe("reasoningDepth: how many steps of reasoning stand beneath each concept (the Pillars height)", () => {
  it("makes a concept nothing derives a root", () => {
    expect(reasoningDepth(["con_a", "con_b"], [fact("con_a"), fact("con_b")], [])).toEqual({ con_a: 0, con_b: 0 });
  });

  it("raises a concept one step above each concept its Facts rest on, taking the longest path", () => {
    const facts = [fact("con_a"), fact("con_b"), fact("con_c")];
    const chains = [chain(["fct_con_a_1"], "fct_con_b_1"), chain(["fct_con_b_1", "fct_con_a_1"], "fct_con_c_1")];
    expect(reasoningDepth(["con_a", "con_b", "con_c"], facts, chains)).toEqual({ con_a: 0, con_b: 1, con_c: 2 });
  });

  it("does not raise a concept for reasoning among its own Facts", () => {
    const facts = [fact("con_a", 1), fact("con_a", 2), fact("con_a", 3)];
    expect(reasoningDepth(["con_a"], facts, [chain(["fct_con_a_1", "fct_con_a_2"], "fct_con_a_3")])).toEqual({ con_a: 0 });
  });

  it("puts concepts that support each other on equal footing, and anything resting on them above both", () => {
    const facts = [fact("con_a"), fact("con_b"), fact("con_r"), fact("con_top")];
    const chains = [
      chain(["fct_con_r_1"], "fct_con_a_1"),
      chain(["fct_con_a_1"], "fct_con_b_1"),
      chain(["fct_con_b_1"], "fct_con_a_1"),
      chain(["fct_con_b_1"], "fct_con_top_1"),
    ];
    expect(reasoningDepth(["con_a", "con_b", "con_r", "con_top"], facts, chains)).toEqual({ con_r: 0, con_a: 1, con_b: 1, con_top: 2 });
  });

  it("ignores reasoning through concepts outside the map it was asked about", () => {
    const facts = [fact("con_a"), fact("con_gone")];
    expect(reasoningDepth(["con_a"], facts, [chain(["fct_con_gone_1"], "fct_con_a_1"), chain(["fct_missing"], "fct_con_a_1")])).toEqual({ con_a: 0 });
  });
});

/** Two outcomes sharing "Chain rule": calculus derives it from "Derivative"; networks build "Backprop" on it. */
function twoRegions(): WholeMapSnapshot {
  const c = (key: string, label: string) => ({ id: `con_${key}`, key, label, definition: null, source: { kind: "migration" as const, outcomeId: "out_calc", nodeId: key } });
  const l = (outcomeId: string, key: string) => ({ id: `lnk_${outcomeId}_${key}`, outcomeId, conceptId: `con_${key}`, role: "core" as const, coverage: "covered" as const, wording: key, bloom: "understand" as const, attachmentId: null });
  const f = (key: string, n: number, statement: string) => ({ id: `fct_${key}_${n}`, conceptId: `con_${key}`, statement });
  return {
    concepts: [c("derivative", "Derivative"), c("chain", "Chain rule"), c("backprop", "Backpropagation"), c("unlinked", "Unlinked")],
    edges: [],
    links: [l("out_calc", "derivative"), l("out_calc", "chain"), l("out_nn", "chain"), l("out_nn", "backprop")],
    progress: [{ conceptId: "con_derivative", state: "demonstrated", evidenceIds: ["ev_1"], updatedAt: "2026-10-01T00:00:00.000Z", outcomeId: "out_calc" }],
    outcomes: [
      { id: "out_calc", label: "Differentiate composite functions" },
      { id: "out_nn", label: "Explain how neural networks learn" },
    ],
    facts: [
      f("derivative", 1, "A derivative is a rate of change"),
      f("chain", 1, "Rates of change multiply through a composition"),
      f("chain", 2, "The chain rule differentiates a composition"),
      f("backprop", 1, "Backprop applies the chain rule layer by layer"),
      f("unlinked", 1, "Something nobody linked"),
    ],
    chains: [
      { id: "chn_1", premiseFactIds: ["fct_derivative_1", "fct_chain_1"], conclusionFactId: "fct_chain_2" },
      { id: "chn_2", premiseFactIds: ["fct_chain_2"], conclusionFactId: "fct_backprop_1" },
      { id: "chn_3", premiseFactIds: ["fct_unlinked_1"], conclusionFactId: "fct_backprop_1" },
      { id: "chn_4", premiseFactIds: ["fct_derivative_1"], conclusionFactId: "fct_backprop_1" },
    ],
  };
}

describe("wholeMapOf: every region of the one Learning Map at once", () => {
  it("lists each outcome as a pillar and each linked concept once, with the outcomes it stands in, its Progress State and its height", () => {
    const whole = wholeMapOf(twoRegions());
    expect(whole.outcomes.map((o) => o.id)).toEqual(["out_calc", "out_nn"]);
    expect(whole.concepts.map((c) => [c.label, c.outcomeIds, c.state, c.depth])).toEqual([
      ["Derivative", ["out_calc"], "demonstrated", 0],
      ["Chain rule", ["out_calc", "out_nn"], "not-yet", 1],
      ["Backpropagation", ["out_nn"], "not-yet", 2],
    ]);
    expect(whole.levels).toBe(3);
  });

  it("leaves out concepts no outcome links, and the reasoning that runs through them", () => {
    const whole = wholeMapOf(twoRegions());
    expect(whole.concepts.find((c) => c.label === "Unlinked")).toBeUndefined();
    expect(whole.chains.map((ch) => ch.id)).toEqual(["chn_1", "chn_2", "chn_4"]);
  });

  it("reads each chain at the concept level: which concepts its premises sit in and where it concludes", () => {
    const [own, onward, across] = wholeMapOf(twoRegions()).chains;
    expect(own).toMatchObject({ premiseConceptIds: ["con_derivative"], conclusionConceptId: "con_chain", crossOutcome: false });
    expect(onward).toMatchObject({ premiseConceptIds: ["con_chain"], conclusionConceptId: "con_backprop", crossOutcome: false });
    expect(across).toMatchObject({ premiseConceptIds: ["con_derivative"], conclusionConceptId: "con_backprop", crossOutcome: true });
  });

  it("says how sure Broadly is of each read: charted with evidence behind it, sketched without, foggy before any read", () => {
    const snap = twoRegions();
    snap.progress.push({ conceptId: "con_chain", state: "engaged", evidenceIds: [], updatedAt: "2026-10-02T00:00:00.000Z", outcomeId: "out_calc" });
    const whole = wholeMapOf(snap);
    expect(whole.concepts.map((c) => [c.label, c.confidence])).toEqual([
      ["Derivative", "charted"],
      ["Chain rule", "sketched"],
      ["Backpropagation", "foggy"],
    ]);
  });

  it("has no levels to draw for a learner with no map yet", () => {
    const whole = wholeMapOf({ concepts: [], edges: [], links: [], progress: [], outcomes: [], facts: [], chains: [] });
    expect(whole).toMatchObject({ concepts: [], chains: [], levels: 0 });
  });
});

describe("conceptReasoning: a tapped concept opened into its Facts", () => {
  it("shows its Facts, the chains it rests on and the chains it helps explain, in words", () => {
    const whole = wholeMapOf(twoRegions());
    const chainRule = conceptReasoning(whole, "con_chain")!;
    expect(chainRule.facts.map((f) => f.statement)).toEqual(["Rates of change multiply through a composition", "The chain rule differentiates a composition"]);
    expect(chainRule.restsOn.map((ch) => [ch.premises.map((p) => p.statement), ch.conclusion.statement])).toEqual([
      [["A derivative is a rate of change", "Rates of change multiply through a composition"], "The chain rule differentiates a composition"],
    ]);
    expect(chainRule.helpsExplain.map((ch) => ch.conclusion.statement)).toEqual(["Backprop applies the chain rule layer by layer"]);
    expect(chainRule.concepts.sort()).toEqual(["con_backprop", "con_chain", "con_derivative"]);
  });

  it("is a root with no reasoning when nothing derives it and it explains nothing yet", () => {
    const whole = wholeMapOf(twoRegions());
    const lone = conceptReasoning({ ...whole, chains: [] }, "con_derivative")!;
    expect(lone).toMatchObject({ restsOn: [], helpsExplain: [], concepts: ["con_derivative"] });
    expect(lone.facts).toHaveLength(1);
  });

  it("is nothing for a concept not on the whole map", () => {
    expect(conceptReasoning(wholeMapOf(twoRegions()), "con_unlinked")).toBeNull();
  });
});

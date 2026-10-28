import { describe, expect, it } from "vitest";
import type { EvidenceAssessment, MapProgress } from "@/lib/learning/schemas";
import { applicableUpdates, completeProposals, humanizeId, normalizeAssessment } from "./assessment";

const known = new Set(["weights", "bias", "goal"]);

const base: EvidenceAssessment = {
  headline: "You explained a neuron in your own words.",
  demonstrated: [
    { nodeId: "weights", strength: "strong", quote: "each weight is how much that pixel matters" },
    { nodeId: "bias", strength: "emerging", quote: "it's like a threshold?" },
    { nodeId: "ghost", strength: "solid", quote: "…" },
  ],
  rubric: [{ criterion: "Names the parts", status: "shown", note: "You named weights and bias." }],
  misconceptions: [{ nodeId: "ghost", belief: "Bias is the same as a weight", repair: "Try nudging only the bias." }],
  proposedUpdates: [
    { nodeId: "weights", to: "demonstrated", reason: "Clear, correct, yours." },
    { nodeId: "bias", to: "demonstrated", reason: "Close." },
    { nodeId: "weights", to: "engaged", reason: "duplicate" },
    { nodeId: "ghost", to: "demonstrated", reason: "unknown node" },
    { nodeId: "goal", to: "not-yet", reason: "never go backwards" },
  ],
  nextStep: "Try it with a second layer.",
};

describe("normalizeAssessment", () => {
  const out = normalizeAssessment(base, known);

  it("drops evidence about nodes that are not on the map", () => {
    expect(out.demonstrated.map((d) => d.nodeId)).toEqual(["weights", "bias"]);
  });

  it("keeps a misconception but detaches it from an unknown node", () => {
    expect(out.misconceptions).toHaveLength(1);
    expect(out.misconceptions[0]?.nodeId).toBeNull();
  });

  it("never offers Demonstrated: a conversation is evidence, not a shortcut, so it proposes engaged at most, once per node, never backwards", () => {
    expect(out.proposedUpdates).toEqual([
      { nodeId: "weights", to: "engaged", reason: "Clear, correct, yours." },
      { nodeId: "bias", to: "engaged", reason: "Close." },
    ]);
  });

  it("tolerates a partial, in-flight assessment without inventing fields", () => {
    const partial = normalizeAssessment({ headline: "You got" }, known);
    expect(partial).toEqual({ headline: "You got" });
    const mid = normalizeAssessment({ proposedUpdates: [{ nodeId: undefined }, { nodeId: "weights", to: "demonstrated" }] }, known);
    expect(mid.proposedUpdates).toHaveLength(2);
  });
});

describe("applicableUpdates", () => {
  const assessment = normalizeAssessment(base, known);
  const progress: MapProgress = {};

  it("applies only what was proposed, exactly as proposed", () => {
    const applied = applicableUpdates(
      [
        { nodeId: "weights", to: "engaged" },
        { nodeId: "bias", to: "demonstrated" }, // was only proposed as 'engaged'
        { nodeId: "goal", to: "engaged" }, // never proposed
      ],
      assessment,
      progress,
    );
    expect(applied).toEqual([{ nodeId: "weights", to: "engaged" }]);
  });

  it("never moves a node backwards or repeats it", () => {
    const ahead: MapProgress = { weights: { state: "demonstrated", evidenceIds: ["e1"], updatedAt: "2026-01-01" } };
    expect(applicableUpdates([{ nodeId: "weights", to: "engaged" }], assessment, ahead)).toEqual([]);
    expect(
      applicableUpdates([{ nodeId: "bias", to: "engaged" }, { nodeId: "bias", to: "engaged" }], assessment, progress),
    ).toEqual([{ nodeId: "bias", to: "engaged" }]);
  });
});

describe("completeProposals / humanizeId", () => {
  it("skips proposals that are still arriving", () => {
    expect(completeProposals({ proposedUpdates: [{ nodeId: "a", to: "engaged" }] })).toEqual([]);
    expect(completeProposals({ proposedUpdates: [{ nodeId: "a", to: "engaged", reason: "r" }] })).toHaveLength(1);
  });
  it("humanizes ids", () => {
    expect(humanizeId("weights-and-biases")).toBe("Weights and biases");
  });
});

import { describe, expect, it } from "vitest";
import { sampleFacts, sampleUnderstanding, sampleUnderstandingWithFacts } from "./fixtures";
import { needsFacts, withFacts, type FactExtraction } from "./facts";

const extraction: FactExtraction = {
  segments: Object.entries(sampleFacts).map(([index, s]) => ({ index: Number(index), ...s })),
};

describe("needsFacts", () => {
  it("is true for an understanding from before Facts existed", () => {
    expect(needsFacts(sampleUnderstanding)).toBe(true);
  });

  it("is false once every segment carries Facts, even when some have none", () => {
    expect(needsFacts(sampleUnderstandingWithFacts)).toBe(false);
  });
});

describe("withFacts", () => {
  it("gives an old understanding its Facts and chains segment by segment, and empty ones where the extraction has none", () => {
    expect(withFacts(sampleUnderstanding, extraction)).toEqual(sampleUnderstandingWithFacts);
  });

  it("keeps everything else in the understanding exactly as it was, so shared ids stay shared", () => {
    const next = withFacts(sampleUnderstanding, extraction);
    expect({ ...next, segments: next.segments.map(({ facts: _f, chains: _c, ...s }) => s) }).toEqual(sampleUnderstanding);
  });

  it("drops Facts under concepts the understanding doesn't name, repeated Fact ids, and chains leaning on a missing Fact", () => {
    const messy: FactExtraction = {
      segments: [
        ...extraction.segments.filter((s) => s.index !== 6),
        {
          index: 6,
          facts: [
            { id: "neuron-holds-a-number", conceptId: "artificial-neuron", statement: "Said again." },
            { id: "made-up", conceptId: "not-a-concept", statement: "Not in this video." },
          ],
          chains: [
            { premises: ["made-up"], conclusion: "neuron-holds-a-number" },
            { premises: ["neuron-holds-a-number"], conclusion: "neuron-holds-a-number" },
            { premises: ["sigmoid-squashes-into-zero-one"], conclusion: "activation-is-sigmoid-of-sum-plus-bias" },
          ],
        },
        { index: 99, facts: [{ id: "no-segment", conceptId: "artificial-neuron", statement: "Nowhere." }], chains: [] },
      ],
    };
    const segment = withFacts(sampleUnderstanding, messy).segments[6]!;
    expect(segment.facts).toEqual([]);
    expect(segment.chains).toEqual([{ premises: ["sigmoid-squashes-into-zero-one"], conclusion: "activation-is-sigmoid-of-sum-plus-bias" }]);
  });
});

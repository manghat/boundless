import { describe, it, expect } from "vitest";
import {
  parseOutcomeCandidateGeneration,
  outcomeCandidateGenerationFixture,
} from "../tasks/outcome-candidate-generation/index.js";

describe("OutcomeCandidateGeneration contract", () => {
  it("parses a valid output", () => {
    const result = parseOutcomeCandidateGeneration(outcomeCandidateGenerationFixture);
    expect(result.supported.length).toBeGreaterThan(0);
  });

  it("each supported candidate has label, bloomLevel, and rationale", () => {
    const result = parseOutcomeCandidateGeneration(outcomeCandidateGenerationFixture);
    for (const c of result.supported) {
      expect(typeof c.label).toBe("string");
      expect(c.label.length).toBeGreaterThan(0);
      expect(typeof c.bloomLevel).toBe("string");
      expect(typeof c.rationale).toBe("string");
    }
  });

  it("each extension candidate explains what the resource cannot cover", () => {
    const result = parseOutcomeCandidateGeneration(outcomeCandidateGenerationFixture);
    for (const c of result.extension) {
      expect(typeof c.label).toBe("string");
      expect(typeof c.coverageGap).toBe("string");
      expect(c.coverageGap.length).toBeGreaterThan(0);
    }
  });

  it("parses partial candidates with a learning gap rationale", () => {
    const result = parseOutcomeCandidateGeneration({
      supported: [
        {
          label: "Explain Big-O notation with examples",
          bloomLevel: "understand",
          rationale: "The resource defines Big-O and walks through examples.",
        },
      ],
      partial: [
        {
          label: "Evaluate whether one complexity tradeoff is worth another",
          bloomLevel: "evaluate",
          rationale: "The resource introduces tradeoffs but does not model a full evaluation decision.",
          coverageGap: "Learners still need practice weighing constraints and defending a judgment.",
        },
      ],
      extension: [],
    });

    expect(result.partial).toEqual([
      {
        label: "Evaluate whether one complexity tradeoff is worth another",
        bloomLevel: "evaluate",
        rationale: "The resource introduces tradeoffs but does not model a full evaluation decision.",
        coverageGap: "Learners still need practice weighing constraints and defending a judgment.",
      },
    ]);
  });

  it("rejects output missing supported candidates", () => {
    expect(() => parseOutcomeCandidateGeneration({ supported: [] })).toThrow();
    expect(() => parseOutcomeCandidateGeneration({})).toThrow();
  });
});

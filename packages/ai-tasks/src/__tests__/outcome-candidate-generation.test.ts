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

  it("rejects output missing supported candidates", () => {
    expect(() => parseOutcomeCandidateGeneration({ supported: [] })).toThrow();
    expect(() => parseOutcomeCandidateGeneration({})).toThrow();
  });
});

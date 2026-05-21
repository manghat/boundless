import { describe, it, expect } from "vitest";
import {
  parseResourceUnderstanding,
  resourceUnderstandingFixture,
} from "../tasks/resource-understanding/index.js";

describe("ResourceUnderstanding contract", () => {
  it("parses a valid resource understanding output", () => {
    const result = parseResourceUnderstanding(resourceUnderstandingFixture);
    expect(result.concepts.length).toBeGreaterThan(0);
    expect(result.scope).toBeTruthy();
    expect(result.candidateSegments.length).toBeGreaterThan(0);
  });

  it("each concept has a label and rationale", () => {
    const result = parseResourceUnderstanding(resourceUnderstandingFixture);
    for (const concept of result.concepts) {
      expect(typeof concept.label).toBe("string");
      expect(concept.label.length).toBeGreaterThan(0);
      expect(typeof concept.rationale).toBe("string");
    }
  });

  it("each candidate segment has a timestamp range, summary, and confidence signal", () => {
    const result = parseResourceUnderstanding(resourceUnderstandingFixture);
    for (const seg of result.candidateSegments) {
      expect(typeof seg.startSeconds).toBe("number");
      expect(typeof seg.endSeconds).toBe("number");
      expect(seg.endSeconds).toBeGreaterThan(seg.startSeconds);
      expect(typeof seg.summary).toBe("string");
      expect(["low", "medium", "high"]).toContain(seg.confidenceSignal);
    }
  });

  it("rejects output missing required fields", () => {
    expect(() => parseResourceUnderstanding({})).toThrow();
    expect(() => parseResourceUnderstanding({ concepts: [] })).toThrow();
  });
});

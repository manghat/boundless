import { describe, it, expect } from "vitest";
import {
  parseResourceFit,
  resourceFitHighFitFixture,
  resourceFitPartialFitFixture,
  resourceFitLowFitFixture,
} from "../tasks/resource-fit/index.js";
import { resourceFitZodSchema } from "../tasks/resource-fit/zod-schema.js";

describe("ResourceFit zod-schema alignment", () => {
  for (const [name, fixture] of [
    ["high-fit", resourceFitHighFitFixture] as const,
    ["partial-fit", resourceFitPartialFitFixture] as const,
    ["low-fit", resourceFitLowFitFixture] as const,
  ]) {
    it(`zod schema accepts the ${name} fixture`, () => {
      const result = resourceFitZodSchema.safeParse(fixture);
      expect(result.success, result.error?.message).toBe(true);
    });
  }
});

describe("ResourceFit contract — fixtures", () => {
  it("parses the high-fit fixture", () => {
    const result = parseResourceFit(resourceFitHighFitFixture);
    expect(result.wholeResourceFit.verdict).toBe("high");
    expect(result.segments.length).toBeGreaterThan(0);
    expect(result.topRecommendedSegmentIndexes.length).toBeGreaterThan(0);
  });

  it("parses the partial-fit fixture with a salvageNote", () => {
    const result = parseResourceFit(resourceFitPartialFitFixture);
    expect(result.wholeResourceFit.verdict).toBe("partial");
    expect(result.wholeResourceFit.salvageNote).not.toBeNull();
  });

  it("parses the low-fit fixture and salvages segments", () => {
    const result = parseResourceFit(resourceFitLowFitFixture);
    expect(result.wholeResourceFit.verdict).toBe("low");
    expect(result.wholeResourceFit.salvageNote).not.toBeNull();
  });
});

describe("ResourceFit contract — validation", () => {
  function highFitBase() {
    // structuredClone keeps tests independent
    return structuredClone(resourceFitHighFitFixture);
  }

  it("rejects an unknown verdict", () => {
    const bad = highFitBase();
    (bad.wholeResourceFit as { verdict: string }).verdict = "mediocre";
    expect(() => parseResourceFit(bad)).toThrow();
  });

  it("rejects missing salvageNote when verdict is partial or low", () => {
    const partial = structuredClone(resourceFitPartialFitFixture);
    partial.wholeResourceFit.salvageNote = null;
    expect(() => parseResourceFit(partial)).toThrow(/salvageNote/);

    const low = structuredClone(resourceFitLowFitFixture);
    low.wholeResourceFit.salvageNote = null;
    expect(() => parseResourceFit(low)).toThrow(/salvageNote/);
  });

  it("accepts a null salvageNote when verdict is high", () => {
    const high = highFitBase();
    high.wholeResourceFit.salvageNote = null;
    expect(() => parseResourceFit(high)).not.toThrow();
  });

  it("rejects a segment marked skip with no skipReason", () => {
    const bad = highFitBase();
    bad.segments.push({
      startSeconds: 9999,
      endSeconds: 10000,
      summary: "Stray content",
      fit: "skip",
      rationale: "Off-topic",
      tieToOutcome: "none",
      skipReason: null,
      watchNote: null,
      confidence: "low",
    });
    expect(() => parseResourceFit(bad)).toThrow(/skipReason/);
  });

  it("rejects a partial-fit segment without a watchNote", () => {
    const bad = highFitBase();
    bad.segments[0].fit = "partial";
    bad.segments[0].skipReason = null;
    bad.segments[0].watchNote = null;
    expect(() => parseResourceFit(bad)).toThrow(/watchNote/);
  });

  it("rejects a high-fit segment that carries a watchNote", () => {
    const bad = highFitBase();
    bad.segments[0].watchNote = "should be null";
    expect(() => parseResourceFit(bad)).toThrow(/watchNote/);
  });

  it("accepts a partial-fit segment with a watchNote", () => {
    const ok = highFitBase();
    ok.segments[0].fit = "partial";
    ok.segments[0].skipReason = null;
    ok.segments[0].watchNote = "Useful framing, but stop before the off-topic tangent.";
    ok.topRecommendedSegmentIndexes = ok.topRecommendedSegmentIndexes.filter((i) => i !== 0);
    expect(() => parseResourceFit(ok)).not.toThrow();
  });

  it("rejects a high-fit segment that carries a skipReason", () => {
    const bad = highFitBase();
    bad.segments[0].skipReason = "should be null";
    expect(() => parseResourceFit(bad)).toThrow(/skipReason/);
  });

  it("rejects topRecommendedSegmentIndexes pointing to a skip segment", () => {
    const bad = highFitBase();
    const skipIndex = bad.segments.findIndex((s) => s.fit === "skip");
    if (skipIndex < 0) {
      // Ensure the fixture is suitable; if no skip segments exist, the test is vacuous.
      throw new Error("Test setup: high-fit fixture must include at least one skip segment");
    }
    bad.topRecommendedSegmentIndexes = [skipIndex];
    expect(() => parseResourceFit(bad)).toThrow(/topRecommended/);
  });

  it("rejects topRecommendedSegmentIndexes out of range", () => {
    const bad = highFitBase();
    bad.topRecommendedSegmentIndexes = [bad.segments.length + 10];
    expect(() => parseResourceFit(bad)).toThrow(/topRecommended/);
  });

  it("rejects more than 5 coverageGaps", () => {
    const bad = highFitBase();
    bad.coverageGaps = Array.from({ length: 6 }, (_, i) => ({
      description: `Gap ${i}`,
      severity: "minor" as const,
    }));
    expect(() => parseResourceFit(bad)).toThrow(/coverageGaps/);
  });

  it("rejects unknown severity values", () => {
    const bad = highFitBase();
    bad.coverageGaps = [{ description: "x", severity: "critical" as never }];
    expect(() => parseResourceFit(bad)).toThrow(/severity/);
  });

  it("rejects unknown confidence on segments", () => {
    const bad = highFitBase();
    (bad.segments[0] as { confidence: string }).confidence = "vibes";
    expect(() => parseResourceFit(bad)).toThrow(/confidence/);
  });
});

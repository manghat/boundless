import { describe, it, expect } from "vitest";
import {
  parseEvidenceAssessment,
  evidenceAssessmentFixture,
} from "../tasks/evidence-assessment/index.js";

describe("EvidenceAssessment contract", () => {
  it("parses a valid output", () => {
    const result = parseEvidenceAssessment(evidenceAssessmentFixture);
    expect(typeof result.assessment).toBe("string");
    expect(result.assessment.length).toBeGreaterThan(0);
    expect(typeof result.evidenceCoverage).toBe("string");
  });

  it("each suspected misconception has a description and a recommended clarification", () => {
    const result = parseEvidenceAssessment(evidenceAssessmentFixture);
    for (const m of result.suspectedMisconceptions) {
      expect(typeof m.description).toBe("string");
      expect(typeof m.recommendedClarification).toBe("string");
    }
  });

  it("each repair activity has a label and a rationale", () => {
    const result = parseEvidenceAssessment(evidenceAssessmentFixture);
    for (const r of result.repairActivities) {
      expect(typeof r.label).toBe("string");
      expect(typeof r.rationale).toBe("string");
    }
  });

  it("progress update proposal has a proposed state and a confidence signal", () => {
    const result = parseEvidenceAssessment(evidenceAssessmentFixture);
    if (result.progressUpdateProposal) {
      expect(typeof result.progressUpdateProposal.proposedState).toBe("string");
      expect(["low", "medium", "high"]).toContain(
        result.progressUpdateProposal.confidenceSignal
      );
    }
  });

  it("rejects output missing assessment field", () => {
    expect(() => parseEvidenceAssessment({})).toThrow();
    expect(() => parseEvidenceAssessment({ assessment: "" })).toThrow();
  });
});

import { describe, it, expect } from "vitest";
import { FIXTURE_LEARNING_RESOURCES } from "../fixtures/index.js";
import { parseResourceUnderstanding } from "../tasks/resource-understanding/index.js";
import { parseOutcomeCandidateGeneration } from "../tasks/outcome-candidate-generation/index.js";
import { parseOutcomeCenteredMapping } from "../tasks/outcome-centered-mapping/index.js";
import { parseEvidenceDesign } from "../tasks/evidence-design/index.js";
import { parseEvidenceAssessment } from "../tasks/evidence-assessment/index.js";

describe("Fixture learning resources", () => {
  it("has at least 3 fixture learning resources", () => {
    expect(FIXTURE_LEARNING_RESOURCES.length).toBeGreaterThanOrEqual(3);
  });

  for (const fixture of FIXTURE_LEARNING_RESOURCES) {
    describe(`Fixture: ${fixture.title}`, () => {
      it("resource understanding output is valid", () => {
        expect(() => parseResourceUnderstanding(fixture.outputs.resourceUnderstanding)).not.toThrow();
      });

      it("outcome candidate generation output is valid", () => {
        expect(() =>
          parseOutcomeCandidateGeneration(fixture.outputs.outcomeCandidateGeneration)
        ).not.toThrow();
      });

      it("outcome-centered mapping output is valid", () => {
        expect(() =>
          parseOutcomeCenteredMapping(fixture.outputs.outcomeCenteredMapping)
        ).not.toThrow();
      });

      it("evidence design output is valid", () => {
        expect(() => parseEvidenceDesign(fixture.outputs.evidenceDesign)).not.toThrow();
      });

      it("evidence assessment output is valid", () => {
        expect(() => parseEvidenceAssessment(fixture.outputs.evidenceAssessment)).not.toThrow();
      });
    });
  }
});

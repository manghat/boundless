import { describe, it, expect } from "vitest";
import { resourceUnderstandingZodSchema } from "../tasks/resource-understanding/zod-schema.js";
import { outcomeCandidateGenerationZodSchema } from "../tasks/outcome-candidate-generation/zod-schema.js";
import { outcomeCenteredMappingZodSchema } from "../tasks/outcome-centered-mapping/zod-schema.js";
import { evidenceDesignZodSchema } from "../tasks/evidence-design/zod-schema.js";
import { evidenceAssessmentZodSchema } from "../tasks/evidence-assessment/zod-schema.js";
import { FIXTURE_LEARNING_RESOURCES } from "../fixtures/index.js";

describe("Zod schemas validate all fixtures", () => {
  for (const fixture of FIXTURE_LEARNING_RESOURCES) {
    describe(`Fixture: ${fixture.title}`, () => {
      it("resource understanding", () => {
        const result = resourceUnderstandingZodSchema.safeParse(fixture.outputs.resourceUnderstanding);
        expect(result.success, result.error?.message).toBe(true);
      });

      it("outcome candidate generation", () => {
        const result = outcomeCandidateGenerationZodSchema.safeParse(
          fixture.outputs.outcomeCandidateGeneration
        );
        expect(result.success, result.error?.message).toBe(true);
      });

      it("outcome-centered mapping", () => {
        const result = outcomeCenteredMappingZodSchema.safeParse(
          fixture.outputs.outcomeCenteredMapping
        );
        expect(result.success, result.error?.message).toBe(true);
      });

      it("evidence design", () => {
        const result = evidenceDesignZodSchema.safeParse(fixture.outputs.evidenceDesign);
        expect(result.success, result.error?.message).toBe(true);
      });

      it("evidence assessment", () => {
        const result = evidenceAssessmentZodSchema.safeParse(fixture.outputs.evidenceAssessment);
        expect(result.success, result.error?.message).toBe(true);
      });
    });
  }
});

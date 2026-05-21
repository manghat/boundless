import { z } from "zod";

const fitLevel = z.enum(["low", "medium", "high"]);

export const evidenceAssessmentZodSchema = z.object({
  assessment: z.string().min(1),
  evidenceCoverage: z.string(),
  suspectedMisconceptions: z.array(
    z.object({ description: z.string().min(1), recommendedClarification: z.string().min(1) })
  ),
  repairActivities: z.array(
    z.object({ label: z.string().min(1), rationale: z.string().min(1) })
  ),
  progressUpdateProposal: z
    .object({
      proposedState: z.string().min(1),
      rationale: z.string().min(1),
      confidenceSignal: fitLevel,
    })
    .optional(),
});

export type EvidenceAssessmentZod = z.infer<typeof evidenceAssessmentZodSchema>;

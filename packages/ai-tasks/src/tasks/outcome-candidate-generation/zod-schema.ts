import { z } from "zod";

const bloomLevel = z.enum(["remember", "understand", "apply", "analyze", "evaluate", "create"]);

export const outcomeCandidateGenerationZodSchema = z.object({
  supported: z
    .array(z.object({ label: z.string().min(1), bloomLevel, rationale: z.string() }))
    .min(1),
  partial: z.array(
    z.object({
      label: z.string().min(1),
      bloomLevel,
      rationale: z.string().min(1),
      coverageGap: z.string().min(1),
    })
  ),
  extension: z.array(
    z.object({ label: z.string().min(1), bloomLevel, coverageGap: z.string().min(1) })
  ),
});

export type OutcomeCandidateGenerationZod = z.infer<typeof outcomeCandidateGenerationZodSchema>;

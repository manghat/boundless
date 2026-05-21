import { z } from "zod";

const confidenceSignal = z.enum(["low", "medium", "high"]);

export const resourceUnderstandingZodSchema = z.object({
  scope: z.string().min(1),
  concepts: z
    .array(z.object({ label: z.string().min(1), rationale: z.string() }))
    .min(1),
  candidateSegments: z
    .array(
      z.object({
        startSeconds: z.number(),
        endSeconds: z.number(),
        summary: z.string().min(1),
        confidenceSignal,
      })
    )
    .min(1),
});

export type ResourceUnderstandingZod = z.infer<typeof resourceUnderstandingZodSchema>;

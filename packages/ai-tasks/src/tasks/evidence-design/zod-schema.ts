import { z } from "zod";

export const evidenceDesignZodSchema = z.object({
  rubricPreview: z
    .array(z.object({ criterion: z.string().min(1), whatGoodLooksLike: z.string().min(1) }))
    .min(1),
  reflectionPrompt: z.string().min(1),
  evidenceConversationPlan: z.object({
    turns: z
      .array(z.object({ prompt: z.string().min(1), purpose: z.string().min(1) }))
      .min(1),
  }),
  creationChallenge: z.object({
    description: z.string().min(1),
    payoff: z.string().min(1),
  }),
});

export type EvidenceDesignZod = z.infer<typeof evidenceDesignZodSchema>;

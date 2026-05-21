import { z } from "zod";

const fitLevel = z.enum(["low", "medium", "high"]);

const ontologyNode = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string(),
});

const ontologyEdge = z.object({
  fromNodeId: z.string().min(1),
  toNodeId: z.string().min(1),
  relationshipType: z.string().min(1),
  rationale: z.string(),
  confidenceSignal: fitLevel,
});

export const outcomeCenteredMappingZodSchema = z.object({
  ontologyNodes: z.array(ontologyNode).min(1),
  ontologyEdges: z.array(ontologyEdge).min(1),
  learningGaps: z.array(
    z.object({ kind: z.string(), label: z.string().min(1), rationale: z.string() })
  ),
  resourceFit: z.object({ level: fitLevel, rationale: z.string() }),
  queueItems: z
    .array(z.object({ kind: z.string(), label: z.string().min(1), segmentId: z.string().optional() }))
    .min(1),
});

export type OutcomeCenteredMappingZod = z.infer<typeof outcomeCenteredMappingZodSchema>;

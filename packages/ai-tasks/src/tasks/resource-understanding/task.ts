import type { TaskDefinition } from "../../runner/index.js";
import {
  resourceUnderstandingZodSchema,
} from "./zod-schema.js";
import type { ResourceUnderstandingOutput } from "./schema.js";

export const RESOURCE_UNDERSTANDING_TASK_VERSION = "1.0.0";
export const RESOURCE_UNDERSTANDING_PROMPT_VERSION = "1.0.0";
export const RESOURCE_UNDERSTANDING_SCHEMA_VERSION = "1.0.0";

export interface ResourceUnderstandingTaskInput {
  readonly resourceId: string;
  readonly title: string;
  readonly channelName: string;
  readonly transcriptText: string;
}

export const resourceUnderstandingTask: TaskDefinition<ResourceUnderstandingOutput> = {
  name: "resource-understanding",
  version: RESOURCE_UNDERSTANDING_TASK_VERSION,
  schema: resourceUnderstandingZodSchema,
  promptTemplate: (input) => {
    const typed = input as unknown as ResourceUnderstandingTaskInput;
    return [
      "You are analyzing a learning resource to extract its concepts, scope, and candidate segments.",
      "",
      `Title: ${typed.title}`,
      `Channel: ${typed.channelName}`,
      `Resource ID: ${typed.resourceId}`,
      "",
      "Transcript:",
      typed.transcriptText,
      "",
      "Return a JSON object that matches the schema:",
      "- `scope`: a one-sentence summary of what the resource teaches",
      "- `concepts`: 3-8 key concepts with a `label` and a short `rationale` for why it matters in this resource",
      "- `candidateSegments`: 3-8 watch-worthy segments with `startSeconds`, `endSeconds`, `summary`, and `confidenceSignal` (low | medium | high)",
      "Confidence signals should reflect how clearly each segment supports a learning outcome.",
    ].join("\n");
  },
};

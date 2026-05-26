import type { TaskDefinition } from "../../runner/index.js";
import { outcomeCandidateGenerationZodSchema } from "./zod-schema.js";
import type { OutcomeCandidateGenerationOutput } from "./schema.js";

export const OUTCOME_CANDIDATE_GENERATION_TASK_VERSION = "1.0.0";
export const OUTCOME_CANDIDATE_GENERATION_PROMPT_VERSION = "1.0.0";
export const OUTCOME_CANDIDATE_GENERATION_SCHEMA_VERSION = "1.0.0";

export interface OutcomeCandidateGenerationTaskInput {
  readonly resourceId: string;
  readonly title: string;
  readonly channelName: string;
  readonly transcriptText: string;
  readonly resourceScope?: string;
  readonly resourceConcepts?: ReadonlyArray<{ label: string; rationale: string }>;
}

export const outcomeCandidateGenerationTask: TaskDefinition<OutcomeCandidateGenerationOutput> = {
  name: "outcome-candidate-generation",
  version: OUTCOME_CANDIDATE_GENERATION_TASK_VERSION,
  schema: outcomeCandidateGenerationZodSchema,
  promptTemplate: (input) => {
    const typed = input as unknown as OutcomeCandidateGenerationTaskInput;
    const conceptLines = typed.resourceConcepts?.length
      ? typed.resourceConcepts.map((c) => `- ${c.label}: ${c.rationale}`).join("\n")
      : "(none provided)";
    return [
      "You generate Bloom-framed Learning Outcome Candidates for a specific Learning Resource and a specific learner.",
      "",
      `Resource title: ${typed.title}`,
      `Channel: ${typed.channelName}`,
      `Resource ID: ${typed.resourceId}`,
      typed.resourceScope ? `Resource scope: ${typed.resourceScope}` : "",
      "",
      "Key concepts identified in the resource:",
      conceptLines,
      "",
      "Transcript (truncated if very long):",
      typed.transcriptText.slice(0, 12_000),
      "",
      "Return outcome candidates grouped by status:",
      "- `supported`: outcomes the resource directly enables. Each item has `label` (a concrete learner outcome in Bloom-aligned verbs), `bloomLevel` (one of remember | understand | apply | analyze | evaluate | create), and `rationale` (why this resource supports it).",
      "- `partial`: outcomes the resource partly enables. Each item additionally has a `coverageGap` (what the learner would still need).",
      "- `extension`: outcomes that build on this resource but are not covered. Each item has a `coverageGap` explaining what is missing.",
      "",
      "Constraints:",
      "- 2-5 supported outcomes; 0-3 partial; 1-3 extension.",
      "- Outcomes must be specific to THIS resource's actual content. Do not invent topics that are not present.",
      "- Labels should be concrete learner outcomes, not topic names. Prefer 'Apply X to Y' over 'X'.",
    ].filter(Boolean).join("\n");
  },
};

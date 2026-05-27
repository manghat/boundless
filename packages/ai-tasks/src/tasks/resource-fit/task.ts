import type { TaskDefinition } from "../../runner/index.js";
import { resourceFitZodSchema } from "./zod-schema.js";
import type { ResourceFitOutput, ResourceFitTaskInput } from "./schema.js";

export const RESOURCE_FIT_TASK_VERSION = "1.1.0";
export const RESOURCE_FIT_PROMPT_VERSION = "1.1.0";
export const RESOURCE_FIT_SCHEMA_VERSION = "1.1.0";

const TRANSCRIPT_LIMIT = 12_000;

export const resourceFitTask: TaskDefinition<ResourceFitOutput> = {
  name: "resource-fit",
  version: RESOURCE_FIT_TASK_VERSION,
  schema: resourceFitZodSchema,
  promptTemplate: (input) => {
    const typed = input as unknown as ResourceFitTaskInput;
    const segmentLines = typed.candidateSegments
      .map(
        (s, i) =>
          `[${i}] ${s.startSeconds}s–${s.endSeconds}s (confidence: ${s.confidenceSignal}): ${s.summary}`,
      )
      .join("\n");

    return [
      "You judge whether a Learning Resource is worth using for a learner's selected Primary Learning Outcome.",
      "Be candid. If the resource is a poor fit, say so plainly and salvage what you can.",
      "",
      `Resource title: ${typed.resourceTitle}`,
      `Resource scope: ${typed.resourceScope}`,
      "",
      "Primary Learning Outcome:",
      `- Label: ${typed.primaryOutcome.label}`,
      `- Bloom level: ${typed.primaryOutcome.bloomLevel}`,
      `- Rationale: ${typed.primaryOutcome.rationale}`,
      "",
      "Learner calibration (self-reported, not evidence — use it to shape recommendations):",
      `- Familiarity: ${typed.calibration.familiarity}`,
      `- Intended use: ${typed.calibration.intendedUse}`,
      `- Preferred path: ${typed.calibration.preferredPath}`,
      `- Prior application: ${typed.calibration.priorApplication}`,
      "",
      "Candidate segments (index, time range, summary):",
      segmentLines,
      "",
      "Transcript (may be truncated):",
      typed.transcriptText.slice(0, TRANSCRIPT_LIMIT),
      "",
      "Return a JSON object with these fields:",
      "- `wholeResourceFit`: { verdict: 'high'|'partial'|'low', rationale, confidence: 'low'|'medium'|'high', salvageNote: string|null }",
      "    * salvageNote MUST be non-null when verdict is 'partial' or 'low'.",
      "- `segments`: array of EXACTLY one entry per candidate segment, in the same order.",
      "    * Each entry: { startSeconds, endSeconds, summary, fit: 'high'|'partial'|'skip', rationale, tieToOutcome, skipReason: string|null, watchNote: string|null, confidence }",
      "    * fit values: 'high' = clearly worth watching for this outcome; 'partial' = watch with caveats (relevant but mismatched depth, missing context, or only partially on-outcome); 'skip' = not worth the learner's time.",
      "    * skipReason MUST be a non-empty string when fit is 'skip' and MUST be null otherwise.",
      "    * watchNote MUST be a non-empty string when fit is 'partial' (explain what to take away and what to ignore) and MUST be null otherwise.",
      "- `topRecommendedSegmentIndexes`: up to 3 indices into `segments`, ordered by best fit first. Only include indexes whose fit is 'high'.",
      "- `coverageGaps`: 0–5 entries describing what the resource will NOT teach about the outcome. Each entry: { description, severity: 'minor'|'moderate'|'significant' }.",
      "",
      "Constraints:",
      "- Use only information present in the transcript and segments. Do not invent content.",
      "- Rationales must reference the outcome or calibration explicitly.",
      "- Be candid when the resource is low-fit; salvage at most a handful of useful segments rather than overclaiming.",
      "- When the whole-resource verdict is 'partial' or 'low', prefer marking salvageable-but-imperfect segments as 'partial' (with a clear watchNote) over 'skip' so the learner still has something useful to watch.",
    ].join("\n");
  },
};

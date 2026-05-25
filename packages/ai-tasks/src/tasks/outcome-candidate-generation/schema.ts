export type BloomLevel =
  | "remember"
  | "understand"
  | "apply"
  | "analyze"
  | "evaluate"
  | "create";

export interface SupportedOutcomeCandidate {
  label: string;
  bloomLevel: BloomLevel;
  rationale: string;
}

export interface PartialOutcomeCandidate {
  label: string;
  bloomLevel: BloomLevel;
  rationale: string;
  coverageGap: string;
}

export interface ExtensionOutcomeCandidate {
  label: string;
  bloomLevel: BloomLevel;
  coverageGap: string;
}

export interface OutcomeCandidateGenerationOutput {
  supported: SupportedOutcomeCandidate[];
  partial: PartialOutcomeCandidate[];
  extension: ExtensionOutcomeCandidate[];
}

const BLOOM_LEVELS: BloomLevel[] = [
  "remember", "understand", "apply", "analyze", "evaluate", "create",
];

export function parseOutcomeCandidateGeneration(raw: unknown): OutcomeCandidateGenerationOutput {
  if (!raw || typeof raw !== "object") throw new Error("Invalid output: not an object");
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj["supported"]) || obj["supported"].length === 0) {
    throw new Error("Invalid output: supported must be a non-empty array");
  }

  const supported: SupportedOutcomeCandidate[] = (obj["supported"] as unknown[]).map((c, i) => {
    const candidate = c as Record<string, unknown>;
    if (
      typeof candidate["label"] !== "string" ||
      !BLOOM_LEVELS.includes(candidate["bloomLevel"] as BloomLevel) ||
      typeof candidate["rationale"] !== "string"
    ) {
      throw new Error(`Invalid supported candidate at index ${i}`);
    }
    return {
      label: candidate["label"],
      bloomLevel: candidate["bloomLevel"] as BloomLevel,
      rationale: candidate["rationale"],
    };
  });

  const partial: PartialOutcomeCandidate[] = Array.isArray(obj["partial"])
    ? (obj["partial"] as unknown[]).map((c, i) => {
        const candidate = c as Record<string, unknown>;
        if (
          typeof candidate["label"] !== "string" ||
          !BLOOM_LEVELS.includes(candidate["bloomLevel"] as BloomLevel) ||
          typeof candidate["rationale"] !== "string" ||
          typeof candidate["coverageGap"] !== "string" ||
          candidate["coverageGap"].length === 0
        ) {
          throw new Error(`Invalid partial candidate at index ${i}`);
        }
        return {
          label: candidate["label"],
          bloomLevel: candidate["bloomLevel"] as BloomLevel,
          rationale: candidate["rationale"],
          coverageGap: candidate["coverageGap"],
        };
      })
    : [];

  const extension: ExtensionOutcomeCandidate[] = Array.isArray(obj["extension"])
    ? (obj["extension"] as unknown[]).map((c, i) => {
        const candidate = c as Record<string, unknown>;
        if (
          typeof candidate["label"] !== "string" ||
          !BLOOM_LEVELS.includes(candidate["bloomLevel"] as BloomLevel) ||
          typeof candidate["coverageGap"] !== "string" ||
          candidate["coverageGap"].length === 0
        ) {
          throw new Error(`Invalid extension candidate at index ${i}`);
        }
        return {
          label: candidate["label"],
          bloomLevel: candidate["bloomLevel"] as BloomLevel,
          coverageGap: candidate["coverageGap"],
        };
      })
    : [];

  return { supported, partial, extension };
}

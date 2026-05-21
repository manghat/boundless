import type { FitLevel } from "../outcome-centered-mapping/schema.js";

export interface SuspectedMisconception {
  description: string;
  recommendedClarification: string;
}

export interface RepairActivity {
  label: string;
  rationale: string;
}

export interface ProgressUpdateProposal {
  proposedState: string;
  rationale: string;
  confidenceSignal: FitLevel;
}

export interface EvidenceAssessmentOutput {
  assessment: string;
  evidenceCoverage: string;
  suspectedMisconceptions: SuspectedMisconception[];
  repairActivities: RepairActivity[];
  progressUpdateProposal?: ProgressUpdateProposal;
}

const FIT_LEVELS: FitLevel[] = ["low", "medium", "high"];

export function parseEvidenceAssessment(raw: unknown): EvidenceAssessmentOutput {
  if (!raw || typeof raw !== "object") throw new Error("Invalid output: not an object");
  const obj = raw as Record<string, unknown>;

  if (typeof obj["assessment"] !== "string" || obj["assessment"].length === 0) {
    throw new Error("Invalid output: assessment must be a non-empty string");
  }
  if (typeof obj["evidenceCoverage"] !== "string") {
    throw new Error("Invalid output: evidenceCoverage must be a string");
  }

  const suspectedMisconceptions: SuspectedMisconception[] = Array.isArray(
    obj["suspectedMisconceptions"]
  )
    ? (obj["suspectedMisconceptions"] as unknown[]).map((m, i) => {
        const item = m as Record<string, unknown>;
        if (
          typeof item["description"] !== "string" ||
          typeof item["recommendedClarification"] !== "string"
        ) {
          throw new Error(`Invalid suspected misconception at index ${i}`);
        }
        return {
          description: item["description"],
          recommendedClarification: item["recommendedClarification"],
        };
      })
    : [];

  const repairActivities: RepairActivity[] = Array.isArray(obj["repairActivities"])
    ? (obj["repairActivities"] as unknown[]).map((r, i) => {
        const item = r as Record<string, unknown>;
        if (typeof item["label"] !== "string" || typeof item["rationale"] !== "string") {
          throw new Error(`Invalid repair activity at index ${i}`);
        }
        return { label: item["label"], rationale: item["rationale"] };
      })
    : [];

  let progressUpdateProposal: ProgressUpdateProposal | undefined;
  if (obj["progressUpdateProposal"]) {
    const p = obj["progressUpdateProposal"] as Record<string, unknown>;
    if (
      typeof p["proposedState"] !== "string" ||
      typeof p["rationale"] !== "string" ||
      !FIT_LEVELS.includes(p["confidenceSignal"] as FitLevel)
    ) {
      throw new Error("Invalid output: progressUpdateProposal is malformed");
    }
    progressUpdateProposal = {
      proposedState: p["proposedState"],
      rationale: p["rationale"],
      confidenceSignal: p["confidenceSignal"] as FitLevel,
    };
  }

  return {
    assessment: obj["assessment"],
    evidenceCoverage: obj["evidenceCoverage"],
    suspectedMisconceptions,
    repairActivities,
    progressUpdateProposal,
  };
}

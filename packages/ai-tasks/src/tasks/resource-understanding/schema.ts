export type ConfidenceSignal = "low" | "medium" | "high";

export interface ResourceConcept {
  label: string;
  rationale: string;
}

export interface CandidateSegment {
  startSeconds: number;
  endSeconds: number;
  summary: string;
  confidenceSignal: ConfidenceSignal;
}

export interface ResourceUnderstandingOutput {
  concepts: ResourceConcept[];
  scope: string;
  candidateSegments: CandidateSegment[];
}

export function parseResourceUnderstanding(raw: unknown): ResourceUnderstandingOutput {
  if (!raw || typeof raw !== "object") throw new Error("Invalid output: not an object");
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj["concepts"]) || obj["concepts"].length === 0) {
    throw new Error("Invalid output: concepts must be a non-empty array");
  }
  if (typeof obj["scope"] !== "string" || obj["scope"].length === 0) {
    throw new Error("Invalid output: scope must be a non-empty string");
  }
  if (!Array.isArray(obj["candidateSegments"]) || obj["candidateSegments"].length === 0) {
    throw new Error("Invalid output: candidateSegments must be a non-empty array");
  }

  const concepts: ResourceConcept[] = (obj["concepts"] as unknown[]).map((c, i) => {
    const concept = c as Record<string, unknown>;
    if (typeof concept["label"] !== "string" || typeof concept["rationale"] !== "string") {
      throw new Error(`Invalid concept at index ${i}`);
    }
    return { label: concept["label"], rationale: concept["rationale"] };
  });

  const candidateSegments: CandidateSegment[] = (obj["candidateSegments"] as unknown[]).map(
    (s, i) => {
      const seg = s as Record<string, unknown>;
      if (
        typeof seg["startSeconds"] !== "number" ||
        typeof seg["endSeconds"] !== "number" ||
        typeof seg["summary"] !== "string" ||
        !["low", "medium", "high"].includes(seg["confidenceSignal"] as string)
      ) {
        throw new Error(`Invalid segment at index ${i}`);
      }
      return {
        startSeconds: seg["startSeconds"] as number,
        endSeconds: seg["endSeconds"] as number,
        summary: seg["summary"] as string,
        confidenceSignal: seg["confidenceSignal"] as ConfidenceSignal,
      };
    }
  );

  return { concepts, scope: obj["scope"] as string, candidateSegments };
}

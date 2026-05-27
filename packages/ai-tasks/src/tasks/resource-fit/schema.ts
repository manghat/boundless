import type { ConfidenceSignal } from "../resource-understanding/schema.js";
import type { BloomLevel } from "../outcome-candidate-generation/schema.js";
import {
  isValidFitVerdict,
  isValidSegmentFit,
  isValidCoverageGapSeverity,
  type FitVerdict,
  type SegmentFit,
  type CoverageGapSeverity,
} from "@broadly/domain";

export interface WholeResourceFit {
  verdict: FitVerdict;
  rationale: string;
  confidence: ConfidenceSignal;
  salvageNote: string | null;
}

export interface SegmentFitResult {
  startSeconds: number;
  endSeconds: number;
  summary: string;
  fit: SegmentFit;
  rationale: string;
  tieToOutcome: string;
  skipReason: string | null;
  watchNote: string | null;
  confidence: ConfidenceSignal;
}

export interface CoverageGap {
  description: string;
  severity: CoverageGapSeverity;
}

export interface ResourceFitOutput {
  wholeResourceFit: WholeResourceFit;
  segments: SegmentFitResult[];
  topRecommendedSegmentIndexes: number[];
  coverageGaps: CoverageGap[];
}

export interface ResourceFitTaskInputCalibration {
  readonly familiarity: string;
  readonly intendedUse: string;
  readonly preferredPath: string;
  readonly priorApplication: string;
}

export interface ResourceFitTaskInputSegment {
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly summary: string;
  readonly confidenceSignal: ConfidenceSignal;
}

export interface ResourceFitTaskInput {
  readonly resourceTitle: string;
  readonly resourceScope: string;
  readonly transcriptText: string;
  readonly candidateSegments: ReadonlyArray<ResourceFitTaskInputSegment>;
  readonly primaryOutcome: {
    readonly label: string;
    readonly bloomLevel: BloomLevel;
    readonly rationale: string;
  };
  readonly calibration: ResourceFitTaskInputCalibration;
}

const CONFIDENCE_SIGNALS: ConfidenceSignal[] = ["low", "medium", "high"];
const MAX_COVERAGE_GAPS = 5;

export function parseResourceFit(raw: unknown): ResourceFitOutput {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid output: not an object");
  }
  const obj = raw as Record<string, unknown>;

  const wholeRaw = obj["wholeResourceFit"];
  if (!wholeRaw || typeof wholeRaw !== "object") {
    throw new Error("Invalid output: wholeResourceFit must be an object");
  }
  const whole = wholeRaw as Record<string, unknown>;
  if (!isValidFitVerdict(whole["verdict"])) {
    throw new Error("Invalid wholeResourceFit.verdict");
  }
  if (typeof whole["rationale"] !== "string" || whole["rationale"].length === 0) {
    throw new Error("Invalid wholeResourceFit.rationale");
  }
  if (!CONFIDENCE_SIGNALS.includes(whole["confidence"] as ConfidenceSignal)) {
    throw new Error("Invalid wholeResourceFit.confidence");
  }
  const verdict = whole["verdict"] as FitVerdict;
  const salvageNoteRaw = whole["salvageNote"];
  const salvageNote =
    salvageNoteRaw === null
      ? null
      : typeof salvageNoteRaw === "string"
        ? salvageNoteRaw
        : undefined;
  if (salvageNote === undefined) {
    throw new Error("Invalid wholeResourceFit.salvageNote: must be string or null");
  }
  if (verdict !== "high" && salvageNote === null) {
    throw new Error(
      "wholeResourceFit.salvageNote is required when verdict is 'partial' or 'low'",
    );
  }

  if (!Array.isArray(obj["segments"]) || obj["segments"].length === 0) {
    throw new Error("Invalid output: segments must be a non-empty array");
  }
  const segments: SegmentFitResult[] = (obj["segments"] as unknown[]).map((s, i) => {
    if (!s || typeof s !== "object") {
      throw new Error(`Invalid segment at index ${i}`);
    }
    const seg = s as Record<string, unknown>;
    if (
      typeof seg["startSeconds"] !== "number" ||
      typeof seg["endSeconds"] !== "number" ||
      typeof seg["summary"] !== "string" ||
      typeof seg["rationale"] !== "string" ||
      typeof seg["tieToOutcome"] !== "string"
    ) {
      throw new Error(`Invalid segment at index ${i}: required string/number fields`);
    }
    if (!isValidSegmentFit(seg["fit"])) {
      throw new Error(`Invalid segment.fit at index ${i}`);
    }
    if (!CONFIDENCE_SIGNALS.includes(seg["confidence"] as ConfidenceSignal)) {
      throw new Error(`Invalid segment.confidence at index ${i}`);
    }
    const fit = seg["fit"] as SegmentFit;
    const skipReasonRaw = seg["skipReason"];
    const skipReason =
      skipReasonRaw === null
        ? null
        : typeof skipReasonRaw === "string"
          ? skipReasonRaw
          : undefined;
    if (skipReason === undefined) {
      throw new Error(`Invalid segment.skipReason at index ${i}: must be string or null`);
    }
    if (fit === "skip" && skipReason === null) {
      throw new Error(`segment.skipReason is required at index ${i} when fit is 'skip'`);
    }
    if (fit !== "skip" && skipReason !== null) {
      throw new Error(`segment.skipReason must be null at index ${i} when fit is not 'skip'`);
    }
    const watchNoteRaw = seg["watchNote"];
    const watchNote =
      watchNoteRaw === null
        ? null
        : typeof watchNoteRaw === "string"
          ? watchNoteRaw
          : undefined;
    if (watchNote === undefined) {
      throw new Error(`Invalid segment.watchNote at index ${i}: must be string or null`);
    }
    if (fit === "partial" && watchNote === null) {
      throw new Error(`segment.watchNote is required at index ${i} when fit is 'partial'`);
    }
    if (fit !== "partial" && watchNote !== null) {
      throw new Error(`segment.watchNote must be null at index ${i} when fit is not 'partial'`);
    }
    return {
      startSeconds: seg["startSeconds"] as number,
      endSeconds: seg["endSeconds"] as number,
      summary: seg["summary"] as string,
      fit,
      rationale: seg["rationale"] as string,
      tieToOutcome: seg["tieToOutcome"] as string,
      skipReason,
      watchNote,
      confidence: seg["confidence"] as ConfidenceSignal,
    };
  });

  if (!Array.isArray(obj["topRecommendedSegmentIndexes"])) {
    throw new Error("Invalid topRecommendedSegmentIndexes: must be an array");
  }
  const topRecommendedSegmentIndexes: number[] = (
    obj["topRecommendedSegmentIndexes"] as unknown[]
  ).map((n, i) => {
    if (typeof n !== "number" || !Number.isInteger(n)) {
      throw new Error(`Invalid topRecommendedSegmentIndexes[${i}]: must be integer`);
    }
    if (n < 0 || n >= segments.length) {
      throw new Error(`topRecommendedSegmentIndexes[${i}] is out of range`);
    }
    if (segments[n]!.fit !== "high") {
      throw new Error(
        `topRecommendedSegmentIndexes[${i}] points to a non-high-fit segment`,
      );
    }
    return n;
  });

  if (!Array.isArray(obj["coverageGaps"])) {
    throw new Error("Invalid coverageGaps: must be an array");
  }
  if ((obj["coverageGaps"] as unknown[]).length > MAX_COVERAGE_GAPS) {
    throw new Error(`coverageGaps may not exceed ${MAX_COVERAGE_GAPS} entries`);
  }
  const coverageGaps: CoverageGap[] = (obj["coverageGaps"] as unknown[]).map((g, i) => {
    if (!g || typeof g !== "object") throw new Error(`Invalid coverageGap at index ${i}`);
    const gap = g as Record<string, unknown>;
    if (typeof gap["description"] !== "string" || gap["description"].length === 0) {
      throw new Error(`Invalid coverageGap.description at index ${i}`);
    }
    if (!isValidCoverageGapSeverity(gap["severity"])) {
      throw new Error(`Invalid coverageGap.severity at index ${i}`);
    }
    return {
      description: gap["description"],
      severity: gap["severity"] as CoverageGapSeverity,
    };
  });

  return {
    wholeResourceFit: {
      verdict,
      rationale: whole["rationale"] as string,
      confidence: whole["confidence"] as ConfidenceSignal,
      salvageNote,
    },
    segments,
    topRecommendedSegmentIndexes,
    coverageGaps,
  };
}

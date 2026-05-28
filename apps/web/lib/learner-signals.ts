import type { ProgressState, MisconceptionState } from "@broadly/domain";

export const ProgressSignalKind = {
  OutcomeSelected: "outcome-selected",
  OutcomeRefined: "outcome-refined",
  GapMarkedRelevant: "gap-marked-relevant",
  EvidenceCompleted: "evidence-completed",
  RepairActivityAccepted: "repair-activity-accepted",
  ProgressUpdateConfirmed: "progress-update-confirmed",
} as const;

export type ProgressSignalKind =
  (typeof ProgressSignalKind)[keyof typeof ProgressSignalKind];

export const WeakContextSignalKind = {
  WatchTime: "watch-time",
  Click: "click",
  Open: "open",
  QueueItemViewed: "queue-item-viewed",
} as const;

export type WeakContextSignalKind =
  (typeof WeakContextSignalKind)[keyof typeof WeakContextSignalKind];

export type SignalClass = "progress" | "weak-context";

export type WorkspaceVisibility = "private" | "learner-approved-share";

export interface SignalRecordBase {
  readonly id: string;
  readonly recordedAt: string;
  readonly learnerId: string;
  readonly workspaceVisibility: WorkspaceVisibility;
  readonly reusableLearningIntelligence: false;
}

export type ProgressSignalPayload =
  | {
      readonly kind: typeof ProgressSignalKind.OutcomeSelected;
      readonly outcomeId: string;
      readonly resourceId: string;
    }
  | {
      readonly kind: typeof ProgressSignalKind.OutcomeRefined;
      readonly outcomeId: string;
      readonly refinementId: string;
    }
  | {
      readonly kind: typeof ProgressSignalKind.GapMarkedRelevant;
      readonly gapId: string;
      readonly outcomeId: string;
    }
  | {
      readonly kind: typeof ProgressSignalKind.EvidenceCompleted;
      readonly evidenceId: string;
      readonly outcomeId: string;
      readonly evidenceTextHash: string;
    }
  | {
      readonly kind: typeof ProgressSignalKind.RepairActivityAccepted;
      readonly repairActivityId: string;
      readonly misconceptionId: string;
    }
  | {
      readonly kind: typeof ProgressSignalKind.ProgressUpdateConfirmed;
      readonly outcomeId: string;
      readonly proposedState: ProgressState;
      readonly misconceptionState?: MisconceptionState;
    };

export type WeakContextSignalPayload =
  | {
      readonly kind: typeof WeakContextSignalKind.WatchTime;
      readonly resourceId: string;
      readonly seconds: number;
    }
  | {
      readonly kind: typeof WeakContextSignalKind.Click;
      readonly target: string;
    }
  | {
      readonly kind: typeof WeakContextSignalKind.Open;
      readonly target: string;
    }
  | {
      readonly kind: typeof WeakContextSignalKind.QueueItemViewed;
      readonly itemId: string;
    };

export interface ProgressSignalRecord extends SignalRecordBase {
  readonly signalClass: "progress";
  readonly payload: ProgressSignalPayload;
}

export interface WeakContextSignalRecord extends SignalRecordBase {
  readonly signalClass: "weak-context";
  readonly payload: WeakContextSignalPayload;
}

export type LearnerSignalRecord = ProgressSignalRecord | WeakContextSignalRecord;

export interface LearnerSignalLog {
  readonly learnerId: string;
  readonly records: readonly LearnerSignalRecord[];
}

export function createLearnerSignalLog(learnerId: string): LearnerSignalLog {
  return { learnerId, records: [] };
}

export interface RecordSignalContext {
  readonly recordedAt: string;
  readonly recordId: string;
}

export function recordProgressSignal(
  log: LearnerSignalLog,
  payload: ProgressSignalPayload,
  context: RecordSignalContext,
): LearnerSignalLog {
  const record: ProgressSignalRecord = {
    id: context.recordId,
    recordedAt: context.recordedAt,
    learnerId: log.learnerId,
    workspaceVisibility: "private",
    reusableLearningIntelligence: false,
    signalClass: "progress",
    payload,
  };
  return { ...log, records: [...log.records, record] };
}

export function recordWeakContextSignal(
  log: LearnerSignalLog,
  payload: WeakContextSignalPayload,
  context: RecordSignalContext,
): LearnerSignalLog {
  const record: WeakContextSignalRecord = {
    id: context.recordId,
    recordedAt: context.recordedAt,
    learnerId: log.learnerId,
    workspaceVisibility: "private",
    reusableLearningIntelligence: false,
    signalClass: "weak-context",
    payload,
  };
  return { ...log, records: [...log.records, record] };
}

export function hashLearnerText(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const unsigned = hash >>> 0;
  return `sha-fnv1a:${unsigned.toString(16).padStart(8, "0")}`;
}

export interface GuidanceQualityScore {
  readonly progressSignalCount: number;
  readonly weakContextSignalCount: number;
  readonly progressSignalDensity: number;
}

export function scoreGuidanceQuality(log: LearnerSignalLog): GuidanceQualityScore {
  let progress = 0;
  let weak = 0;
  for (const record of log.records) {
    if (record.signalClass === "progress") progress += 1;
    else weak += 1;
  }
  const total = progress + weak;
  return {
    progressSignalCount: progress,
    weakContextSignalCount: weak,
    progressSignalDensity: total === 0 ? 0 : progress / total,
  };
}

export interface GuidanceQualityComparison {
  readonly preferred: "a" | "b" | "tie";
  readonly a: GuidanceQualityScore;
  readonly b: GuidanceQualityScore;
}

export function compareGuidanceQuality(
  a: LearnerSignalLog,
  b: LearnerSignalLog,
): GuidanceQualityComparison {
  const scoreA = scoreGuidanceQuality(a);
  const scoreB = scoreGuidanceQuality(b);
  let preferred: GuidanceQualityComparison["preferred"] = "tie";
  if (scoreA.progressSignalCount !== scoreB.progressSignalCount) {
    preferred =
      scoreA.progressSignalCount > scoreB.progressSignalCount ? "a" : "b";
  } else if (scoreA.progressSignalDensity !== scoreB.progressSignalDensity) {
    preferred =
      scoreA.progressSignalDensity > scoreB.progressSignalDensity ? "a" : "b";
  }
  return { preferred, a: scoreA, b: scoreB };
}

export function recordsExposedAsReusableLearningIntelligence(
  log: LearnerSignalLog,
): readonly LearnerSignalRecord[] {
  return log.records.filter((record) => record.reusableLearningIntelligence);
}

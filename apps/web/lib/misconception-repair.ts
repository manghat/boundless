import { MisconceptionState } from "@broadly/domain";
import type {
  LearningGapKind,
  CoverageGapSeverity,
} from "@broadly/domain";
import type {
  RepairActivity,
  SuspectedMisconception,
} from "@broadly/ai-tasks";
import type { LearningQueueItem } from "@/lib/learning-queue";
import type { LearningGap } from "@/lib/learning-gaps";

export interface SuspectedMisconceptionRecord {
  readonly id: string;
  readonly description: string;
  readonly clarifyingPrompt: string;
  readonly state: typeof MisconceptionState.ReadyToExplore;
}

export interface ConfirmedMisconceptionRecord {
  readonly id: string;
  readonly description: string;
  readonly clarifyingPrompt: string;
  readonly learnerEvidence: string;
  readonly evidenceRationale: string;
  readonly state: Exclude<
    MisconceptionState,
    typeof MisconceptionState.ReadyToExplore
  >;
}

export type MisconceptionRecord =
  | SuspectedMisconceptionRecord
  | ConfirmedMisconceptionRecord;

const MIN_CONFIRMATION_LENGTH = 40;

export interface DetectSuspectedMisconceptionsInput {
  readonly resourceId: string;
  readonly suspectedFromAssessment: readonly SuspectedMisconception[];
}

export function detectSuspectedMisconceptions({
  resourceId,
  suspectedFromAssessment,
}: DetectSuspectedMisconceptionsInput): SuspectedMisconceptionRecord[] {
  return suspectedFromAssessment.map((entry, index) => ({
    id: `${resourceId}:misconception:suspected:${index}`,
    description: entry.description,
    clarifyingPrompt: entry.recommendedClarification,
    state: MisconceptionState.ReadyToExplore,
  }));
}

export interface ConfirmMisconceptionInput {
  readonly suspected: SuspectedMisconceptionRecord;
  readonly clarificationResponse: string;
}

export interface ConfirmMisconceptionResult {
  readonly confirmed: boolean;
  readonly record: MisconceptionRecord;
  readonly reason: string;
}

export function confirmMisconception({
  suspected,
  clarificationResponse,
}: ConfirmMisconceptionInput): ConfirmMisconceptionResult {
  const trimmed = clarificationResponse.trim();
  const normalized = trimmed.toLowerCase();
  const looksLikeRetraction =
    /\b(actually|i meant|you'?re right|i was wrong|i mixed up|i confused)\b/.test(
      normalized,
    );
  const restatesMistake =
    suspected.description
      .toLowerCase()
      .split(/\W+/)
      .filter((token) => token.length > 4)
      .some((token) => normalized.includes(token));

  if (trimmed.length < MIN_CONFIRMATION_LENGTH) {
    return {
      confirmed: false,
      record: suspected,
      reason:
        "Clarification is too short to confirm a misconception — ask one more clarifying question before labeling.",
    };
  }

  if (looksLikeRetraction && !restatesMistake) {
    return {
      confirmed: false,
      record: suspected,
      reason:
        "The learner stepped back from the original framing, so this stays a Suspected Misconception.",
    };
  }

  const confirmedRecord: ConfirmedMisconceptionRecord = {
    id: suspected.id.replace(":suspected:", ":confirmed:"),
    description: suspected.description,
    clarifyingPrompt: suspected.clarifyingPrompt,
    learnerEvidence: trimmed,
    evidenceRationale:
      "The learner restated the misconception in their own words after the clarifying prompt, which is enough to confirm.",
    state: MisconceptionState.InMotion,
  };

  return {
    confirmed: true,
    record: confirmedRecord,
    reason: "The clarification surfaced enough evidence to confirm the misconception.",
  };
}

const ALLOWED_TRANSITIONS: Record<MisconceptionState, MisconceptionState[]> = {
  [MisconceptionState.ReadyToExplore]: [MisconceptionState.InMotion],
  [MisconceptionState.InMotion]: [MisconceptionState.Reframed],
  [MisconceptionState.Reframed]: [MisconceptionState.Resolved],
  [MisconceptionState.Resolved]: [],
};

export type ConfirmedMisconceptionState = Exclude<
  MisconceptionState,
  typeof MisconceptionState.ReadyToExplore
>;

export interface AdvanceMisconceptionStateInput {
  readonly record: ConfirmedMisconceptionRecord;
  readonly to: ConfirmedMisconceptionState;
  readonly supportingEvidence: string;
}

export function advanceMisconceptionState({
  record,
  to,
  supportingEvidence,
}: AdvanceMisconceptionStateInput): ConfirmedMisconceptionRecord {
  const allowed = ALLOWED_TRANSITIONS[record.state] ?? [];
  if (!allowed.includes(to)) {
    throw new Error(
      `Cannot move misconception from ${record.state} to ${to} — only ${allowed.join(", ") || "(no further states)"} allowed.`,
    );
  }
  const evidence = supportingEvidence.trim();
  if (
    (to === MisconceptionState.Reframed || to === MisconceptionState.Resolved) &&
    evidence.length < MIN_CONFIRMATION_LENGTH
  ) {
    throw new Error(
      `Moving to ${to} requires learner evidence — keep the state as ${record.state} until that arrives.`,
    );
  }
  if (to === MisconceptionState.Resolved) {
    return {
      ...record,
      state: to,
      learnerEvidence: evidence,
      evidenceRationale:
        "The learner produced fresh evidence showing the revised understanding holds.",
    };
  }
  return {
    ...record,
    state: to,
    learnerEvidence: evidence,
    evidenceRationale:
      "The learner reframed the original mistake with their own explanation.",
  };
}

export interface BuildMisconceptionLearningGapInput {
  readonly resourceId: string;
  readonly primaryOutcomeLabel: string;
  readonly misconception: ConfirmedMisconceptionRecord;
}

export function buildMisconceptionLearningGap({
  resourceId,
  primaryOutcomeLabel,
  misconception,
}: BuildMisconceptionLearningGapInput): LearningGap {
  const kind: LearningGapKind = "coverage";
  const severity: CoverageGapSeverity = "moderate";
  return {
    id: `${resourceId}:gap:misconception:${misconception.id}`,
    kind,
    title: `Reframe: ${shortenSentence(misconception.description)}`,
    description: misconception.description,
    outcomeTie: `This misconception blocks "${primaryOutcomeLabel}" until the learner reframes it with their own explanation.`,
    severity,
  };
}

export interface BuildRepairQueueItemsInput {
  readonly resourceId: string;
  readonly misconceptionId: string;
  readonly repairActivities: readonly RepairActivity[];
}

export function buildRepairQueueItems({
  resourceId,
  misconceptionId,
  repairActivities,
}: BuildRepairQueueItemsInput): LearningQueueItem[] {
  return repairActivities.map((activity, index): LearningQueueItem => ({
    id: `${resourceId}:repair:${misconceptionId}:${index}`,
    kind: "repair",
    label: activity.label,
    summary: framePositively(activity.label),
    rationale: activity.rationale,
    confidence: "medium",
    status: "ready",
  }));
}

function framePositively(label: string): string {
  return `A short next step that helps move from confusion to a cleaner mental model: ${label}.`;
}

function shortenSentence(text: string): string {
  const first = text.split(/[.!?]/)[0]?.trim() ?? text.trim();
  if (first.length <= 80) return first;
  return `${first.slice(0, 77)}…`;
}

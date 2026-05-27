import type { ResourceFitOutput } from "@broadly/ai-tasks";

export type LearningQueueItemKind =
  | "watch"
  | "skip"
  | "gap"
  | "evidence"
  | "repair"
  | "exploration";

export type LearningQueueItemStatus = "ready" | "completed" | "dismissed";

export interface LearningQueueItem {
  readonly id: string;
  readonly kind: LearningQueueItemKind;
  readonly label: string;
  readonly summary: string;
  readonly rationale: string;
  readonly confidence?: "low" | "medium" | "high";
  readonly status: LearningQueueItemStatus;
}

export interface BuildLearningQueueInput {
  readonly resourceId: string;
  readonly primaryOutcomeLabel: string;
  readonly fit: ResourceFitOutput;
  readonly extraItems?: readonly LearningQueueItem[];
}

export function buildLearningQueue({
  resourceId,
  fit,
  extraItems = [],
}: BuildLearningQueueInput): LearningQueueItem[] {
  const watchItems = fit.topRecommendedSegmentIndexes
    .map((segmentIndex) => fit.segments[segmentIndex])
    .filter((segment): segment is NonNullable<typeof segment> => Boolean(segment))
    .map((segment): LearningQueueItem => ({
      id: `${resourceId}:watch:${segment.startSeconds}-${segment.endSeconds}`,
      kind: "watch",
      label: `Watch ${formatTimestampRange(segment.startSeconds, segment.endSeconds)}`,
      summary: segment.summary,
      rationale: segment.tieToOutcome,
      confidence: segment.confidence,
      status: "ready",
    }));

  const skipItems = fit.segments
    .filter((segment) => segment.fit === "skip")
    .map((segment): LearningQueueItem => ({
      id: `${resourceId}:skip:${segment.startSeconds}-${segment.endSeconds}`,
      kind: "skip",
      label: `Skip ${formatTimestampRange(segment.startSeconds, segment.endSeconds)}`,
      summary: segment.summary,
      rationale: segment.skipReason ?? segment.rationale,
      confidence: segment.confidence,
      status: "ready",
    }));

  const gapItems = fit.coverageGaps.map((gap, index): LearningQueueItem => ({
    id: `${resourceId}:gap:${index}`,
    kind: "gap",
    label: `Close a ${gap.severity} coverage gap`,
    summary: gap.description,
    rationale: gap.description,
    status: "ready",
  }));

  return [...watchItems, ...skipItems, ...gapItems, ...extraItems];
}

export function updateLearningQueueItemState(
  queue: readonly LearningQueueItem[],
  itemId: string,
  status: LearningQueueItemStatus,
): LearningQueueItem[] {
  return queue.map((item) => (item.id === itemId ? { ...item, status } : item));
}

function formatTimestampRange(startSeconds: number, endSeconds: number): string {
  return `${formatTimestamp(startSeconds)}-${formatTimestamp(endSeconds)}`;
}

function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

"use client";
/**
 * CONTRACT STUB — owned by the Coach agent, who replaces the body.
 * The props interface is shared. Adding optional props is fine.
 */
import type { Challenge, MapNode, ProgressState } from "@/lib/learning/schemas";

export type CoachPanelProps = {
  outcomeId: string;
  outcomeLabel: string;
  /** The attachment the learner is working from, if any (gives the coach segment context). */
  attachmentId: string | null;
  challenge: Challenge;
  nodes: MapNode[];
  /** Index of the segment being watched, when opened from the Study View. */
  segmentIndex?: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after the learner accepts map updates, so the host can animate its map. */
  onProgressAccepted?: (updates: { nodeId: string; to: ProgressState }[]) => void;
};

export function CoachPanel({ challenge, open }: CoachPanelProps) {
  if (!open) return null;
  return <aside className="card p-6">{challenge.prompt}</aside>;
}

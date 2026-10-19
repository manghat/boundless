/**
 * Pure Follow-up Challenge logic. No IO — safe to use on server and client.
 *
 * When the learner accepts a node as demonstrated, Broadly offers to revisit it
 * later in a new situation: round 1 a few days on, then a little further out
 * each time the learner comes back. Never a streak, never "overdue" — a due
 * follow-up simply waits on the Desk until the learner feels like it.
 */
import type { MapProgress, ProgressState } from "./schemas";

/** Days from the moment that earned a round (demonstrating, or finishing the round before) until it's due. */
export const FOLLOW_UP_DAYS = [3, 10, 30] as const;
export const FOLLOW_UP_ROUNDS = FOLLOW_UP_DAYS.length;

/** The Desk shows at most this many, so it never reads like a backlog. */
export const DESK_FOLLOW_UPS = 2;

const DAY_MS = 24 * 60 * 60 * 1000;

export type FollowUpSlot = { nodeId: string; round: number; dueAt: Date };

/** When a round is due, counted from the moment that earned it. Null past the last round. */
export function dueAtFor(round: number, from: Date): Date | null {
  const days = FOLLOW_UP_DAYS[round - 1];
  return days === undefined ? null : new Date(from.getTime() + days * DAY_MS);
}

/** Nodes an accepted read moves to demonstrated that weren't demonstrated before. */
export function newlyDemonstrated(before: MapProgress, accepted: { nodeId: string; to: ProgressState }[]): string[] {
  const ids = accepted.filter((u) => u.to === "demonstrated" && before[u.nodeId]?.state !== "demonstrated").map((u) => u.nodeId);
  return [...new Set(ids)];
}

/**
 * The follow-ups to create for these nodes at this round: one per node and
 * round, skipping any that already exist (or rounds past the last).
 */
export function followUpsToSchedule(nodeIds: string[], round: number, existing: { nodeId: string; round: number }[], from: Date): FollowUpSlot[] {
  const dueAt = dueAtFor(round, from);
  if (!dueAt) return [];
  const taken = new Set(existing.map((f) => `${f.nodeId}:${f.round}`));
  const out: FollowUpSlot[] = [];
  for (const nodeId of nodeIds) {
    const key = `${nodeId}:${round}`;
    if (taken.has(key)) continue;
    taken.add(key);
    out.push({ nodeId, round, dueAt });
  }
  return out;
}

/** Due follow-ups for the Desk: earliest first, a gentle few, and only nodes still on their map. */
export function deskFollowUps<T extends { status: string; dueAt: Date; nodeLabel: string | null }>(rows: T[], now: Date, limit = DESK_FOLLOW_UPS): T[] {
  return rows
    .filter((r) => r.status === "scheduled" && r.dueAt.getTime() <= now.getTime() && r.nodeLabel)
    .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())
    .slice(0, limit);
}

const WARM_LINES = [
  (idea: string) => `A few days on, ${idea} might feel different in a new setting. Ten minutes to find out.`,
  (idea: string) => `You showed ${idea} a while back. Here's a fresh situation to try it in.`,
  (idea: string) => `It's been a month with ${idea}. One new puzzle to see how it's settled.`,
];

/** One warm line for a due follow-up. No counts, no overdue language. */
export function followUpLine(round: number, nodeLabel: string): string {
  const line = WARM_LINES[Math.min(Math.max(round, 1), WARM_LINES.length) - 1]!;
  return line(nodeLabel);
}

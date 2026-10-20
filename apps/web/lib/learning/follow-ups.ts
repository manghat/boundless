/**
 * Pure Follow-up Challenge logic. No IO — safe to use on server and client.
 *
 * When the learner accepts a node as demonstrated, Broadly offers to revisit it
 * later in a new situation: round 1 a few days on, then a little further out
 * each time the learner comes back. Never a streak, never "overdue" — a due
 * follow-up simply waits on the Desk until the learner feels like it.
 *
 * Each round's read settles one of three ways: the node held up (the next
 * round is scheduled, none after the last), the learner chose to re-open it
 * (back to engaged, with a Repair Activity), or neither — and the same round
 * comes back later with a fresh situation.
 */
import type { DeepPartial } from "ai";
import type { EvidenceAssessment, MapProgress, ProgressState } from "./schemas";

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

// ---------------------------------------------------------------------------
// Settling a round
// ---------------------------------------------------------------------------

/** A read as it streams or as it was saved: every field may be missing. */
type Read = DeepPartial<EvidenceAssessment> | undefined;

export type FollowUpResult = "held-up" | "reopened" | "later";

/** The new situation showed the node solidly. */
export function heldUp(nodeId: string, read: Read): boolean {
  return (read?.demonstrated ?? []).some((d) => d?.nodeId === nodeId && (d.strength === "solid" || d.strength === "strong"));
}

export type ReopenProposal = { nodeId: string; to: "engaged"; reason: string; repair: string };

/**
 * The move back a follow-up's read proposes, only when it clearly warrants
 * one: its own node, back to engaged, not shown solidly in this read, and with
 * a gentle reason and a repair to go with it. Anything less is no proposal.
 */
export function reopenProposal(nodeId: string, read: Read): ReopenProposal | null {
  if (heldUp(nodeId, read)) return null;
  const update = (read?.proposedUpdates ?? []).find((u) => u?.nodeId === nodeId && u.to === "engaged");
  const reason = update?.reason?.trim();
  const repair = (read?.misconceptions ?? []).find((m) => m?.nodeId === nodeId && m.repair?.trim())?.repair?.trim();
  return reason && repair ? { nodeId, to: "engaged", reason, repair } : null;
}

/** How accepting a follow-up's read settles its round. Declining a re-open (or a read that settles nothing) is "later". */
export function followUpResult(nodeId: string, read: Read, reopenAccepted: boolean): FollowUpResult {
  if (heldUp(nodeId, read)) return "held-up";
  return reopenAccepted && reopenProposal(nodeId, read) ? "reopened" : "later";
}

/** The round a held-up round earns, or null after the last. */
export function nextRound(round: number): number | null {
  return round >= 1 && round < FOLLOW_UP_ROUNDS ? round + 1 : null;
}

/** When a round that didn't settle comes back: the same round, spaced as it was the first time. */
export function laterDueAt(round: number, from: Date): Date {
  return dueAtFor(round, from) ?? new Date(from.getTime() + FOLLOW_UP_DAYS[FOLLOW_UP_DAYS.length - 1]! * DAY_MS);
}

/** Record that a demonstrated node held up at this round. Nothing else about its progress changes. */
export function markHeldUp(progress: MapProgress, nodeId: string, round: number, evidenceId: string, at: string): MapProgress {
  const entry = progress[nodeId];
  if (entry?.state !== "demonstrated") return progress;
  return { ...progress, [nodeId]: { ...entry, evidenceIds: [...new Set([...entry.evidenceIds, evidenceId])], heldUp: { round, at } } };
}

/**
 * Of a follow-up read's suspected misconceptions, the ones that become
 * repairs: those about its own node only when the learner re-opened it —
 * declining keeps the node demonstrated, with nothing to repair.
 */
export function repairableMisconceptions<M extends { nodeId: string | null }>(misconceptions: M[], nodeId: string, result: FollowUpResult): M[] {
  return result === "reopened" ? misconceptions : misconceptions.filter((m) => m.nodeId !== nodeId);
}

/** Re-opened rounds to bring back when their node is shown again: the same round, not a new one. */
export function followUpsToRevive<T extends { nodeId: string; status: string }>(nodeIds: string[], existing: T[]): T[] {
  const ids = new Set(nodeIds);
  return existing.filter((f) => f.status === "reopened" && ids.has(f.nodeId));
}

const HELD_WHEN = ["a few days on", "a couple of weeks on", "a month on"];

/** The inspector's line for a node that held up. Spoken in time, never as a count. */
export function heldUpLine(round: number): string {
  const when = HELD_WHEN[Math.min(Math.max(round, 1), HELD_WHEN.length) - 1]!;
  return `Held up ${when}, in a situation you hadn't seen.`;
}

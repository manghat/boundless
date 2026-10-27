/** Non-owners get this many coach turns and finder searches per rolling 24 hours, shared across both. */
export const AI_DAILY_LIMIT = 40;
export const AI_WINDOW_MS = 24 * 60 * 60 * 1000;

/** The metered requests: only these count against `AI_DAILY_LIMIT`. */
export const METERED_KINDS = ["coach", "find"] as const;
export type AiUsageKind = (typeof METERED_KINDS)[number];

/** Every kind of AI call recorded on `ai_usage`. The unmetered ones are recorded for cost only. */
export type AiCallKind = AiUsageKind | "understand" | "plan" | "assess" | "challenge";

/** Whether one more AI call is allowed. Owners are never limited. */
export function withinBudget(input: { isOwner: boolean; usedInWindow: number; limit: number }): boolean {
  return input.isOwner || input.usedInWindow < input.limit;
}

/** The warm refusal, saying roughly when the oldest call in the window ages out. */
export function budgetMessage(input: { oldest: Date; now: Date }): string {
  const ms = Math.max(0, input.oldest.getTime() + AI_WINDOW_MS - input.now.getTime());
  const hours = Math.round(ms / 3_600_000);
  const when =
    ms < 3_600_000
      ? `in about ${Math.max(1, Math.round(ms / 60_000))} minutes`
      : hours === 1
        ? "in about an hour"
        : `in about ${hours} hours`;
  return `You've used today's share of coach chats and video searches. A little room frees up ${when}, and everything you've already built is still here to study.`;
}

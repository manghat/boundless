/**
 * The AI allowance: one pool of estimated dollars per learner per rolling 24
 * hours. Teaching sessions (Untangle, Practice Session) are admitted at their
 * start on estimated spend and never cut off mid-step; a per-session ceiling is
 * checked between steps. Coach turns and finder searches draw from the same
 * pool, and search queries have their own cap. So does a generated-HTML
 * interactive, when that fallback is on: one build, admitted on its own estimate. Videos, speaking minutes and
 * identity keep their own allowances. The owner is costed but never capped.
 *
 * Pure: the service gathers spend from `ai_usage` and enforces the decisions.
 */
import { DEFAULT_PRICED_MODEL, estimatedCostUsd, type AiCallRecord, type CallUsage } from "./cost";

export const AI_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * Dollars per learner per window. Sized for about two Untangles a day today
 * (~$0.18 each, with the Route's search); at the doubled 2027 prices (~$0.29
 * each) that is one, and the Desk's room-left line follows by itself.
 */
export const DAILY_POOL_USD = 0.5;

/**
 * A guest's pool: about one full Untangle, so a visitor can be taught before
 * deciding to sign in. Signing in moves their spend to the account's pool.
 */
export const GUEST_POOL_USD = 0.25;

/** The pool a learner draws from. */
export const poolUsd = (learner: { isGuest?: boolean }) => (learner.isGuest ? GUEST_POOL_USD : DAILY_POOL_USD);

export const DEFAULT_GUEST_CEILING_USD = 15;

/** All guests together, per UTC day (`BROADLY_GUEST_DAILY_USD`): past it, guests are asked to sign in. */
export function guestCeilingUsd(env: string | undefined): number {
  const n = Number(env);
  return env && Number.isFinite(n) && n >= 0 ? n : DEFAULT_GUEST_CEILING_USD;
}

/** Google Search grounding queries per learner per window. */
export const SEARCH_QUERY_DAILY_CAP = 40;

/** The most queries one Route's search may run, at about $0.056 today. */
export const ROUTE_SEARCH_QUERIES = 4;
/** The most queries a Detour's search may run. */
export const DETOUR_SEARCH_QUERIES = 2;

/** A session may spend up to this many times its own estimate before it stops, between steps. */
export const SESSION_CEILING_FACTOR = 2;

/** The teaching sessions admitted against the pool. */
export type SessionKind = "untangle" | "practice";

/** The requests that draw from the pool one call at a time. An `interactive` is one generated-HTML build: generation plus its vision check. */
export type AiUsageKind = "coach" | "find" | "interactive";

/** Every kind of `ai_usage` row that draws from the pool. */
export const METERED_KINDS = ["coach", "find", "untangle", "practice", "interactive"] as const;

/** Every kind of AI call recorded on `ai_usage`. The unmetered ones are recorded for cost only. */
/** `articulate`: the Outcome Reflection's drafting calls (spec #254), unmetered so articulating is never blocked. */
export type AiCallKind = (typeof METERED_KINDS)[number] | "understand" | "facts" | "plan" | "assess" | "challenge" | "identity" | "articulate";

/** Model calls in a whole session (research: Untangle ~24, Practice Session ~20). */
export const SESSION_STEPS: Record<SessionKind, number> = { untangle: 24, practice: 20 };

const usage = (inputTokens: number, outputTokens: number, searchQueries = 0): CallUsage => ({
  inputTokens,
  cachedInputTokens: 0,
  outputTokens,
  searchQueries,
});

/** A typical step of each session, uncached so the estimate errs high. */
const STEP_USAGE: Record<SessionKind, CallUsage> = { untangle: usage(4000, 500), practice: usage(3500, 350) };

/**
 * A typical single call of each pool-drawing request. An interactive is a
 * build (prototype B, #224: ~1,150 in, ~5,300 out, thinking included) plus a
 * vision check of three screenshots (~2,500 in, ~400 out), rounded up.
 */
const CALL_USAGE: Record<AiUsageKind, CallUsage> = {
  coach: usage(6000, 600),
  find: usage(3000, 800, 4),
  interactive: usage(4000, 6000),
};

const costAt = (u: CallUsage, at: Date) => estimatedCostUsd({ ...u, model: DEFAULT_PRICED_MODEL, createdAt: at });

/** Estimated dollars for a session, or for its remaining steps on a resume. A whole Untangle includes its Route's search; a resume past it doesn't. */
export function sessionEstimateUsd(kind: SessionKind, at: Date, stepsLeft?: number): number {
  const search = kind === "untangle" && stepsLeft === undefined ? costAt(usage(0, 0, ROUTE_SEARCH_QUERIES), at) : 0;
  return costAt(STEP_USAGE[kind], at) * Math.max(0, stepsLeft ?? SESSION_STEPS[kind]) + search;
}

/** Estimated dollars for one coach turn, find or interactive build. */
export function callEstimateUsd(kind: AiUsageKind, at: Date): number {
  return costAt(CALL_USAGE[kind], at);
}

/**
 * What a held meter's `ai_usage` row says (a background build's, #247): the
 * kind's estimate while it's open (`calls` null), so a build cut off mid-way
 * is still charged near its real cost and never left partly metered; once
 * closed, exactly the calls it recorded.
 */
export function heldUsage(kind: AiUsageKind, calls: readonly AiCallRecord[] | null): CallUsage & { model: string | null; latencyMs: number | null } {
  if (!calls) return { model: DEFAULT_PRICED_MODEL, ...CALL_USAGE[kind], latencyMs: null };
  const sum = (f: (c: AiCallRecord) => number) => calls.reduce((n, c) => n + f(c), 0);
  const timed = calls.filter((c) => c.latencyMs !== undefined);
  return {
    model: calls.at(-1)?.model ?? null,
    inputTokens: sum((c) => c.inputTokens),
    cachedInputTokens: sum((c) => c.cachedInputTokens),
    outputTokens: sum((c) => c.outputTokens),
    searchQueries: sum((c) => c.searchQueries),
    latencyMs: timed.length ? sum((c) => c.latencyMs ?? 0) : null,
  };
}

export type Admission = { ok: true } | { ok: false; reason: "pool" | "search" };

/** Whether a session (or a later-day resume, for its `stepsLeft`) may start. */
export function admitSession(input: {
  isOwner: boolean;
  kind: SessionKind;
  /** The learner's estimated spend in the window. */
  spentUsd: number;
  at: Date;
  stepsLeft?: number;
  /** The learner's pool; a guest's is smaller. Defaults to a signed-in learner's. */
  poolUsd?: number;
}): Admission {
  if (input.isOwner) return { ok: true };
  const estimate = sessionEstimateUsd(input.kind, input.at, input.stepsLeft);
  return input.spentUsd + estimate <= (input.poolUsd ?? DAILY_POOL_USD) ? { ok: true } : { ok: false, reason: "pool" };
}

/** Checked between steps, never mid-step: whether an admitted session may take another step. */
export function mayTakeNextStep(input: { isOwner: boolean; kind: SessionKind; spentInSessionUsd: number; at: Date }): boolean {
  if (input.isOwner) return true;
  return input.spentInSessionUsd < SESSION_CEILING_FACTOR * sessionEstimateUsd(input.kind, input.at);
}

/** Whether a grounded search may run: the finder's, a Route's or a Detour's. Past the cap, a Route or Detour goes on without one. */
export function searchRoom(input: { isOwner: boolean; searchQueriesUsed: number }): boolean {
  return input.isOwner || input.searchQueriesUsed < SEARCH_QUERY_DAILY_CAP;
}

/** Whether one coach turn, find or interactive build may draw from the pool. */
export function admitCall(input: {
  isOwner: boolean;
  kind: AiUsageKind;
  spentUsd: number;
  /** Search queries the learner used in the window. */
  searchQueriesUsed: number;
  at: Date;
  poolUsd?: number;
}): Admission {
  if (input.isOwner) return { ok: true };
  if (input.kind === "find" && !searchRoom(input)) return { ok: false, reason: "search" };
  return input.spentUsd + callEstimateUsd(input.kind, input.at) <= (input.poolUsd ?? DAILY_POOL_USD) ? { ok: true } : { ok: false, reason: "pool" };
}

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** The room left, in words and in teaching sessions, for the Desk. Null for the owner, who isn't capped. */
export function roomLeftWords(input: { isOwner: boolean; spentUsd: number; at: Date; poolUsd?: number }): string | null {
  if (input.isOwner) return null;
  const left = (input.poolUsd ?? DAILY_POOL_USD) - input.spentUsd;
  const sessions = Math.floor(left / sessionEstimateUsd("untangle", input.at));
  if (sessions >= 2) return `Room for about ${NUMBER_WORDS[Math.min(sessions, 10)]} teaching sessions today`;
  if (sessions === 1) return "Room for one more teaching session today";
  if (left >= callEstimateUsd("coach", input.at)) return "Room for a little more today, though not a whole session";
  return "Today’s room is used up — it frees up through the day";
}

/** Usage summed per model per UTC day (`YYYY-MM-DD`), as the service reads it from `ai_usage`. */
export type UsageTotals = CallUsage & { model: string | null; day: string };

/** Estimated dollars for grouped usage, each group at the price in force on its day. Exact, since cost is linear. */
export function spendFromTotals(totals: readonly UsageTotals[]): number {
  return totals.reduce((sum, t) => sum + estimatedCostUsd({ ...t, createdAt: new Date(`${t.day}T12:00:00Z`) }), 0);
}

export const DEFAULT_SYSTEM_ALERT_USD = 20;

/** The system-wide daily spend past which the owner is alerted (`BROADLY_SPEND_ALERT_USD`). */
export function systemAlertLineUsd(env: string | undefined): number {
  const n = Number(env);
  return env && Number.isFinite(n) && n > 0 ? n : DEFAULT_SYSTEM_ALERT_USD;
}

/** The warm refusal, saying roughly when the oldest spend in the window ages out. */
export function budgetMessage(input: { oldest: Date; now: Date }): string {
  const ms = Math.max(0, input.oldest.getTime() + AI_WINDOW_MS - input.now.getTime());
  const hours = Math.round(ms / 3_600_000);
  const when =
    ms < 3_600_000
      ? `in about ${Math.max(1, Math.round(ms / 60_000))} minutes`
      : hours === 1
        ? "in about an hour"
        : `in about ${hours} hours`;
  return `You've used today's room for teaching, coaching and video searches. A little room frees up ${when}, and everything you've already built is still here to study.`;
}


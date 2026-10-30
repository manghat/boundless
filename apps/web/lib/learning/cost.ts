/**
 * Estimated dollars for AI usage. One dated price table, read by date, so a
 * usage row is always costed at the price in force when the call was made
 * (Gemini 3.8 Flash token prices double on 2027-01-01). Pure: no clock, no DB.
 *
 * Source: docs/research/gemini-tutoring-sessions.md on `research/gemini-tutoring-sessions`
 * (Standard tier). Search's 5,000 free queries a month are ignored, so search
 * is costed as if the free quota were used up: an estimate that errs high.
 */

export type ModelPrice = {
  /** Dollars per million uncached input tokens. */
  inputPerM: number;
  /** Dollars per million output tokens, thinking included. */
  outputPerM: number;
  /** Dollars per million input tokens read from the implicit cache. */
  cacheReadPerM: number;
  /** Dollars per Google Search grounding query. */
  perSearchQuery: number;
};

type DatedPrice = { model: string; from: string } & ModelPrice;

/** Models we don't have a price for are costed as this one, never at zero. */
export const DEFAULT_PRICED_MODEL = "gemini-3.8-flash";

const SEARCH_QUERY = 14 / 1000;

/** Each entry holds from its `from` date (UTC, inclusive) until a later entry for the same model. */
export const PRICE_TABLE: readonly DatedPrice[] = [
  {
    model: "gemini-3.8-flash",
    from: "2026-01-01",
    inputPerM: 0.75,
    outputPerM: 3.75,
    cacheReadPerM: 0.075,
    perSearchQuery: SEARCH_QUERY,
  },
  {
    model: "gemini-3.8-flash",
    from: "2027-01-01",
    inputPerM: 1.5,
    outputPerM: 7.5,
    cacheReadPerM: 0.15,
    perSearchQuery: SEARCH_QUERY,
  },
  // Same Idea embeddings (docs/research/learner-graph-node-identity.md, standard tier); no scheduled change.
  { model: "gemini-embedding-2", from: "2026-01-01", inputPerM: 0.2, outputPerM: 0, cacheReadPerM: 0.2, perSearchQuery: 0 },
];

/** The price in force for `model` at `at`. */
export function priceOn(model: string | null | undefined, at: Date): ModelPrice {
  const known = PRICE_TABLE.some((p) => p.model === model);
  const name = known ? model : DEFAULT_PRICED_MODEL;
  const day = at.toISOString().slice(0, 10);
  const inForce = PRICE_TABLE.filter((p) => p.model === name && p.from <= day).sort((a, b) =>
    a.from < b.from ? 1 : -1,
  );
  // Before the first dated entry, the earliest price is the best estimate.
  const entry = inForce[0] ?? PRICE_TABLE.filter((p) => p.model === name).sort((a, b) => (a.from < b.from ? -1 : 1))[0]!;
  const { inputPerM, outputPerM, cacheReadPerM, perSearchQuery } = entry;
  return { inputPerM, outputPerM, cacheReadPerM, perSearchQuery };
}

/** What one AI call used, as stored on an `ai_usage` row. */
export type CallUsage = {
  /** All input tokens, cached ones included. */
  inputTokens: number;
  /** The part of `inputTokens` read from the cache. */
  cachedInputTokens: number;
  /** Output tokens, thinking included. */
  outputTokens: number;
  searchQueries: number;
};

/** A usage row's estimated cost in dollars, at the price in force when it was made. */
export function estimatedCostUsd(row: CallUsage & { model: string | null; createdAt: Date }): number {
  const price = priceOn(row.model, row.createdAt);
  const cached = Math.min(row.cachedInputTokens, row.inputTokens);
  const uncached = row.inputTokens - cached;
  return (
    (uncached * price.inputPerM + cached * price.cacheReadPerM + row.outputTokens * price.outputPerM) / 1_000_000 +
    row.searchQueries * price.perSearchQuery
  );
}

/** The subset of the AI SDK's `LanguageModelUsage` we read. */
type SdkUsage = {
  inputTokens: number | undefined;
  inputTokenDetails: { cacheReadTokens: number | undefined };
  outputTokens: number | undefined;
};

/**
 * Turns an AI SDK call's usage (and, for a grounded call, Gemini's provider
 * metadata) into the numbers an `ai_usage` row stores.
 */
export function usageFromCall(input: { usage: SdkUsage; providerMetadata?: unknown }): CallUsage {
  return {
    inputTokens: input.usage.inputTokens ?? 0,
    cachedInputTokens: input.usage.inputTokenDetails.cacheReadTokens ?? 0,
    outputTokens: input.usage.outputTokens ?? 0,
    searchQueries: searchQueryCount(input.providerMetadata),
  };
}

/** One model call as recorded: what it used and which model answered. */
export type AiCallRecord = CallUsage & {
  model: string;
  /**
   * Wall-clock milliseconds from sending the request to the whole answer
   * (the end of the stream, for a streamed call). Absent where the call
   * wasn't timed.
   */
  latencyMs?: number;
  /** The structured call's name (e.g. "teaching", "teachingcheck"), when it has one. Not stored. */
  name?: string;
};

/** Milliseconds since `startedAt` (a `Date.now()` reading), never negative. */
export function latencySince(startedAt: number, now: number = Date.now()): number {
  return Math.max(0, Math.round(now - startedAt));
}

/**
 * Reads an AI SDK `onEnd` event (from `streamText` or `generateText`) into a
 * call record. `startedAt`, a `Date.now()` reading taken before the call,
 * gives it its latency.
 */
export function callRecordFromEnd(
  event: {
    model: { modelId: string };
    totalUsage: SdkUsage;
    providerMetadata?: unknown;
  },
  startedAt?: number,
): AiCallRecord {
  return {
    model: event.model.modelId,
    ...usageFromCall({ usage: event.totalUsage, providerMetadata: event.providerMetadata }),
    ...(startedAt === undefined ? {} : { latencyMs: latencySince(startedAt) }),
  };
}

function searchQueryCount(providerMetadata: unknown): number {
  const queries = (providerMetadata as { google?: { groundingMetadata?: { webSearchQueries?: unknown } } } | undefined)
    ?.google?.groundingMetadata?.webSearchQueries;
  return Array.isArray(queries) ? queries.length : 0;
}

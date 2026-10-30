import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { callRecordFromEnd, estimatedCostUsd, latencySince, priceOn, usageFromCall } from "./cost";

const FLASH = "gemini-3.8-flash";

describe("priceOn", () => {
  it("gives 2026 Gemini 3.8 Flash prices through the last day of 2026", () => {
    const price = priceOn(FLASH, new Date("2026-12-31T23:59:59Z"));
    expect(price).toMatchObject({ inputPerM: 0.75, outputPerM: 3.75, cacheReadPerM: 0.075, perSearchQuery: 0.014 });
  });

  it("doubles token prices from 2027-01-01, leaving search as it was", () => {
    const price = priceOn(FLASH, new Date("2027-01-01T00:00:00Z"));
    expect(price).toMatchObject({ inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.15, perSearchQuery: 0.014 });
  });

  it("prices Same Idea embeddings at the embedding model's own input rate", () => {
    expect(priceOn("gemini-embedding-2", new Date("2027-06-01T00:00:00Z"))).toMatchObject({ inputPerM: 0.2, outputPerM: 0 });
  });

  it("keeps the 2027 prices in force long after", () => {
    expect(priceOn(FLASH, new Date("2028-06-01T00:00:00Z")).inputPerM).toBe(1.5);
  });

  it("prices an unknown model as the default model, so a model swap is never costed at zero", () => {
    expect(priceOn("gemini-unknown", new Date("2026-10-01T00:00:00Z"))).toEqual(
      priceOn(FLASH, new Date("2026-10-01T00:00:00Z")),
    );
  });
});

describe("estimatedCostUsd", () => {
  const row = {
    model: FLASH,
    inputTokens: 0,
    cachedInputTokens: 0,
    outputTokens: 0,
    searchQueries: 0,
    createdAt: new Date("2026-10-27T12:00:00Z"),
  };

  it("costs a usage row with nothing in it at zero", () => {
    expect(estimatedCostUsd(row)).toBe(0);
  });

  it("costs a million uncached input tokens at the input price", () => {
    expect(estimatedCostUsd({ ...row, inputTokens: 1_000_000 })).toBeCloseTo(0.75, 10);
  });

  it("costs cached input at the cache-read price, not the input price", () => {
    // 1M input of which 600k came from the cache: 400k × $0.75/M + 600k × $0.075/M.
    expect(estimatedCostUsd({ ...row, inputTokens: 1_000_000, cachedInputTokens: 600_000 })).toBeCloseTo(0.345, 10);
  });

  it("costs output, including thinking, at the output price", () => {
    expect(estimatedCostUsd({ ...row, outputTokens: 2_000 })).toBeCloseTo(0.0075, 10);
  });

  it("costs each search query", () => {
    expect(estimatedCostUsd({ ...row, searchQueries: 3 })).toBeCloseTo(0.042, 10);
  });

  it("costs a typical coach turn at about half a cent today and double from 2027", () => {
    const turn = { ...row, inputTokens: 8_000, cachedInputTokens: 5_600, outputTokens: 700 };
    // 2,400 × 0.75/M + 5,600 × 0.075/M + 700 × 3.75/M = 0.0018 + 0.00042 + 0.002625
    expect(estimatedCostUsd(turn)).toBeCloseTo(0.004845, 10);
    expect(estimatedCostUsd({ ...turn, createdAt: new Date("2027-01-02T00:00:00Z") })).toBeCloseTo(0.00969, 10);
  });

  it("never lets cached tokens exceed the input they belong to", () => {
    expect(estimatedCostUsd({ ...row, inputTokens: 100, cachedInputTokens: 1_000_000 })).toBeCloseTo(
      100 * (0.075 / 1_000_000),
      12,
    );
  });

  it("costs a row with no model recorded as the default model", () => {
    expect(estimatedCostUsd({ ...row, model: null, inputTokens: 1_000_000 })).toBeCloseTo(0.75, 10);
  });
});

describe("callRecordFromEnd", () => {
  it("records the model that answered alongside what the whole call used", () => {
    const event = {
      model: { provider: "google.generative-ai", modelId: "gemini-3.8-flash" },
      totalUsage: {
        inputTokens: 5000,
        inputTokenDetails: { noCacheTokens: 1000, cacheReadTokens: 4000, cacheWriteTokens: undefined },
        outputTokens: 800,
      },
      providerMetadata: { google: { groundingMetadata: { webSearchQueries: ["chain rule intuition"] } } },
    };
    expect(callRecordFromEnd(event)).toEqual({
      model: "gemini-3.8-flash",
      inputTokens: 5000,
      cachedInputTokens: 4000,
      outputTokens: 800,
      searchQueries: 1,
    });
  });

  it("times the call from when it was started, when told", () => {
    const event = {
      model: { modelId: "gemini-3.8-flash" },
      totalUsage: { inputTokens: 10, inputTokenDetails: { cacheReadTokens: undefined }, outputTokens: 5 },
    };
    const record = callRecordFromEnd(event, Date.now() - 1500);
    expect(record.latencyMs).toBeGreaterThanOrEqual(1500);
    expect(record.latencyMs).toBeLessThan(10_000);
    expect(callRecordFromEnd(event)).not.toHaveProperty("latencyMs");
  });
});

describe("latencySince", () => {
  it("gives whole milliseconds since the start, never negative", () => {
    expect(latencySince(1000, 2234.6)).toBe(1235);
    expect(latencySince(2000, 1000)).toBe(0);
  });
});

describe("usageFromCall", () => {
  const usage = (over: Partial<LanguageModelUsage> = {}): LanguageModelUsage => ({
    inputTokens: 1200,
    inputTokenDetails: { noCacheTokens: 200, cacheReadTokens: 1000, cacheWriteTokens: undefined },
    outputTokens: 300,
    outputTokenDetails: { textTokens: 100, reasoningTokens: 200 },
    totalTokens: 1500,
    ...over,
  });

  it("reads input, cached and output tokens from the AI SDK's usage", () => {
    expect(usageFromCall({ usage: usage() })).toEqual({
      inputTokens: 1200,
      cachedInputTokens: 1000,
      outputTokens: 300,
      searchQueries: 0,
    });
  });

  it("treats missing counts as zero", () => {
    expect(
      usageFromCall({
        usage: usage({
          inputTokens: undefined,
          outputTokens: undefined,
          inputTokenDetails: { noCacheTokens: undefined, cacheReadTokens: undefined, cacheWriteTokens: undefined },
        }),
      }),
    ).toEqual({ inputTokens: 0, cachedInputTokens: 0, outputTokens: 0, searchQueries: 0 });
  });

  it("counts the search queries Gemini's grounding ran", () => {
    const providerMetadata = { google: { groundingMetadata: { webSearchQueries: ["a", "b", "c"] } } };
    expect(usageFromCall({ usage: usage(), providerMetadata }).searchQueries).toBe(3);
  });
});

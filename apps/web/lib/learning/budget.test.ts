import { describe, expect, it } from "vitest";
import {
  AI_WINDOW_MS,
  DAILY_POOL_USD,
  METERED_KINDS,
  searchRoom,
  SEARCH_QUERY_DAILY_CAP,
  admitCall,
  admitSession,
  budgetMessage,
  callEstimateUsd,
  heldUsage,
  mayTakeNextStep,
  roomLeftWords,
  sessionEstimateUsd,
  spendFromTotals,
  systemAlertLineUsd,
  type AiCallKind,
} from "./budget";

const before = new Date("2026-10-27T12:00:00Z");
const after = new Date("2027-03-01T12:00:00Z");

describe("the daily pool", () => {
  it("is a rolling 24 hours", () => {
    expect(AI_WINDOW_MS).toBe(24 * 60 * 60 * 1000);
  });
  it("holds two Untangles a day before prices double, and one after", () => {
    expect(2 * sessionEstimateUsd("untangle", before)).toBeLessThanOrEqual(DAILY_POOL_USD);
    expect(sessionEstimateUsd("untangle", after)).toBeLessThanOrEqual(DAILY_POOL_USD);
    expect(2 * sessionEstimateUsd("untangle", after)).toBeGreaterThan(DAILY_POOL_USD);
  });
  it("estimates an Untangle at about $0.12 plus its Route's search ($0.056) and a Practice Session at about $0.08 before the doubling", () => {
    expect(sessionEstimateUsd("untangle", before)).toBeCloseTo(0.12 + 0.056, 2);
    expect(sessionEstimateUsd("practice", before)).toBeCloseTo(0.08, 1);
  });
  it("estimates a resume for its remaining steps only, past the Route's search", () => {
    const steps = sessionEstimateUsd("untangle", before, 24);
    expect(sessionEstimateUsd("untangle", before) - steps).toBeCloseTo(0.056, 10);
    expect(sessionEstimateUsd("untangle", before, 6)).toBeCloseTo(steps / 4, 10);
  });
});

describe("admitSession", () => {
  const learner = { isOwner: false };

  it("admits a session whose estimate fits in what's left", () => {
    expect(admitSession({ ...learner, kind: "untangle", spentUsd: 0, at: after })).toEqual({ ok: true });
  });
  it("refuses a session whose estimate doesn't fit", () => {
    const spentUsd = DAILY_POOL_USD - sessionEstimateUsd("untangle", after) / 2;
    expect(admitSession({ ...learner, kind: "untangle", spentUsd, at: after })).toEqual({ ok: false, reason: "pool" });
  });
  it("admits a later-day resume when its remaining steps fit, though a fresh session wouldn't", () => {
    const spentUsd = DAILY_POOL_USD - sessionEstimateUsd("untangle", after) / 2;
    expect(admitSession({ ...learner, kind: "untangle", spentUsd, at: after, stepsLeft: 6 })).toEqual({ ok: true });
  });
  it("never limits the owner", () => {
    expect(admitSession({ isOwner: true, kind: "practice", spentUsd: 100, at: after })).toEqual({ ok: true });
  });
});

describe("mayTakeNextStep", () => {
  it("lets a session over its estimate keep going, up to its ceiling", () => {
    const est = sessionEstimateUsd("untangle", after);
    expect(mayTakeNextStep({ isOwner: false, kind: "untangle", spentInSessionUsd: est * 1.5, at: after })).toBe(true);
  });
  it("stops between steps once the session has spent its ceiling", () => {
    const est = sessionEstimateUsd("untangle", after);
    expect(mayTakeNextStep({ isOwner: false, kind: "untangle", spentInSessionUsd: est * 2, at: after })).toBe(false);
  });
  it("never stops the owner", () => {
    expect(mayTakeNextStep({ isOwner: true, kind: "untangle", spentInSessionUsd: 50, at: after })).toBe(true);
  });
});

describe("admitCall", () => {
  const learner = { isOwner: false };

  it("lets a coach turn draw from the pool while there's room", () => {
    expect(admitCall({ ...learner, kind: "coach", spentUsd: 0, searchQueriesUsed: 0, at: after })).toEqual({ ok: true });
  });
  it("refuses a coach turn once the pool is spent", () => {
    expect(admitCall({ ...learner, kind: "coach", spentUsd: DAILY_POOL_USD, searchQueriesUsed: 0, at: after })).toEqual({
      ok: false,
      reason: "pool",
    });
  });
  it("refuses a find once search queries hit their cap, even with dollars left", () => {
    expect(admitCall({ ...learner, kind: "find", spentUsd: 0, searchQueriesUsed: SEARCH_QUERY_DAILY_CAP, at: after })).toEqual({
      ok: false,
      reason: "search",
    });
  });
  it("doesn't cap a coach turn on search queries", () => {
    expect(admitCall({ ...learner, kind: "coach", spentUsd: 0, searchQueriesUsed: SEARCH_QUERY_DAILY_CAP, at: after })).toEqual({
      ok: true,
    });
  });
  it("never limits the owner", () => {
    expect(admitCall({ isOwner: true, kind: "find", spentUsd: 100, searchQueriesUsed: 10_000, at: after })).toEqual({ ok: true });
  });
});

describe("an interactive (generated-HTML build)", () => {
  const learner = { isOwner: false, searchQueriesUsed: 0 };

  it("draws from the daily pool", () => {
    expect(METERED_KINDS).toContain("interactive");
  });
  it("is estimated at the prototype's measured ~$0.021 build plus the vision check, erring high", () => {
    const est = callEstimateUsd("interactive", before);
    expect(est).toBeGreaterThan(0.021);
    expect(est).toBeLessThan(0.035);
  });
  it("is admitted on its own estimate, not a coach turn's", () => {
    const spentUsd = DAILY_POOL_USD - callEstimateUsd("coach", after) * 1.5;
    expect(admitCall({ ...learner, kind: "coach", spentUsd, at: after })).toEqual({ ok: true });
    expect(admitCall({ ...learner, kind: "interactive", spentUsd, at: after })).toEqual({ ok: false, reason: "pool" });
  });
  it("is admitted while its estimate fits", () => {
    const spentUsd = DAILY_POOL_USD - callEstimateUsd("interactive", after) * 1.01;
    expect(admitCall({ ...learner, kind: "interactive", spentUsd, at: after })).toEqual({ ok: true });
  });
  it("never limits the owner", () => {
    expect(admitCall({ isOwner: true, kind: "interactive", spentUsd: 100, searchQueriesUsed: 0, at: after })).toEqual({ ok: true });
  });
});

describe("a grounded search", () => {
  it("may run until the search cap, past which a Route goes on without one", () => {
    expect(searchRoom({ isOwner: false, searchQueriesUsed: SEARCH_QUERY_DAILY_CAP - 1 })).toBe(true);
    expect(searchRoom({ isOwner: false, searchQueriesUsed: SEARCH_QUERY_DAILY_CAP })).toBe(false);
  });
  it("is never capped for the owner", () => {
    expect(searchRoom({ isOwner: true, searchQueriesUsed: SEARCH_QUERY_DAILY_CAP * 2 })).toBe(true);
  });
});

describe("roomLeftWords", () => {
  it("counts room in teaching sessions, in words", () => {
    expect(roomLeftWords({ isOwner: false, spentUsd: 0, at: before })).toBe("Room for about two teaching sessions today");
  });
  it("says one more when one session fits", () => {
    const spentUsd = DAILY_POOL_USD - sessionEstimateUsd("untangle", after) * 1.5;
    expect(roomLeftWords({ isOwner: false, spentUsd, at: after })).toBe("Room for one more teaching session today");
  });
  it("speaks of shorter work when a whole session no longer fits", () => {
    const spentUsd = DAILY_POOL_USD - sessionEstimateUsd("untangle", after) / 2;
    expect(roomLeftWords({ isOwner: false, spentUsd, at: after })).toBe("Room for a little more today, though not a whole session");
  });
  it("says the room frees up when it's all used", () => {
    expect(roomLeftWords({ isOwner: false, spentUsd: DAILY_POOL_USD, at: after })).toBe("Today’s room is used up — it frees up through the day");
  });
  it("never shows numbers, dollars or calls", () => {
    for (const spentUsd of [0, 0.1, 0.3, 0.45, 1]) {
      const words = roomLeftWords({ isOwner: false, spentUsd, at: before })!;
      expect(words).not.toMatch(/\d|\$|call|%/);
    }
  });
  it("shows nothing to the owner, who isn't capped", () => {
    expect(roomLeftWords({ isOwner: true, spentUsd: 0, at: after })).toBeNull();
  });
});

describe("spendFromTotals", () => {
  it("costs grouped usage totals at the price on each day", () => {
    const totals = [
      { model: "gemini-3.8-flash", day: "2026-12-31", inputTokens: 1_000_000, cachedInputTokens: 0, outputTokens: 0, searchQueries: 0 },
      { model: "gemini-3.8-flash", day: "2027-01-01", inputTokens: 1_000_000, cachedInputTokens: 0, outputTokens: 0, searchQueries: 2 },
    ];
    // 0.75 + 1.50 + 2 × 0.014
    expect(spendFromTotals(totals)).toBeCloseTo(2.278, 10);
  });
  it("is zero for no usage", () => {
    expect(spendFromTotals([])).toBe(0);
  });
});

describe("systemAlertLineUsd", () => {
  it("defaults when unset or unreadable", () => {
    expect(systemAlertLineUsd(undefined)).toBe(20);
    expect(systemAlertLineUsd("lots")).toBe(20);
  });
  it("reads a configured line", () => {
    expect(systemAlertLineUsd("7.5")).toBe(7.5);
  });
});

describe("budgetMessage", () => {
  const now = new Date("2026-01-01T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const H = 3_600_000;

  it("says roughly when the oldest spend leaves the window, in hours", () => {
    expect(budgetMessage({ oldest: ago(21 * H), now })).toContain("in about 3 hours");
  });
  it("uses singular for an hour", () => {
    expect(budgetMessage({ oldest: ago(23 * H), now })).toContain("in about an hour");
  });
  it("falls back to minutes when under an hour", () => {
    expect(budgetMessage({ oldest: ago(24 * H - 20 * 60_000), now })).toContain("in about 20 minutes");
  });
  it("never says error or calls", () => {
    const msg = budgetMessage({ oldest: ago(H), now }).toLowerCase();
    expect(msg).not.toContain("error");
    expect(msg).not.toContain("call");
  });
});

describe("heldUsage", () => {
  const call = (inputTokens: number, outputTokens: number, latencyMs?: number) => ({
    model: "gemini-3.8-flash",
    inputTokens,
    cachedInputTokens: 0,
    outputTokens,
    searchQueries: 0,
    ...(latencyMs === undefined ? {} : { latencyMs }),
  });

  it("holds the kind's estimate until the meter closes, so a build cut off mid-way is still charged", () => {
    expect(heldUsage("interactive", null)).toEqual({ model: "gemini-3.8-flash", inputTokens: 4000, cachedInputTokens: 0, outputTokens: 6000, searchQueries: 0, latencyMs: null });
  });

  it("settles to exactly what was recorded once it closes", () => {
    expect(heldUsage("interactive", [call(1150, 5300, 30_000), call(2500, 400, 4000)])).toEqual({
      model: "gemini-3.8-flash",
      inputTokens: 3650,
      cachedInputTokens: 0,
      outputTokens: 5700,
      searchQueries: 0,
      latencyMs: 34_000,
    });
    // Closed with nothing recorded (dropped before any model call): nothing charged.
    expect(heldUsage("interactive", [])).toEqual({ model: null, inputTokens: 0, cachedInputTokens: 0, outputTokens: 0, searchQueries: 0, latencyMs: null });
  });
});

describe("articulation calls", () => {
  it("are recorded for cost but never drawn from the daily pool, so articulating is never blocked", () => {
    const kind: AiCallKind = "articulate";
    expect((METERED_KINDS as readonly string[]).includes(kind)).toBe(false);
  });
});

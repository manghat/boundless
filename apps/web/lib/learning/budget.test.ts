import { describe, expect, it } from "vitest";
import { AI_DAILY_LIMIT, AI_WINDOW_MS, budgetMessage, withinBudget } from "./budget";

describe("withinBudget", () => {
  it("never limits an owner", () => {
    expect(withinBudget({ isOwner: true, usedInWindow: 10_000, limit: AI_DAILY_LIMIT })).toBe(true);
  });
  it("allows a non-owner under the limit", () => {
    expect(withinBudget({ isOwner: false, usedInWindow: 0, limit: 40 })).toBe(true);
    expect(withinBudget({ isOwner: false, usedInWindow: 39, limit: 40 })).toBe(true);
  });
  it("blocks a non-owner at the limit, so the 41st call is refused", () => {
    expect(withinBudget({ isOwner: false, usedInWindow: 40, limit: 40 })).toBe(false);
  });
  it("blocks a non-owner over the limit", () => {
    expect(withinBudget({ isOwner: false, usedInWindow: 55, limit: 40 })).toBe(false);
  });
  it("is 40 per rolling 24 hours", () => {
    expect(AI_DAILY_LIMIT).toBe(40);
    expect(AI_WINDOW_MS).toBe(24 * 60 * 60 * 1000);
  });
});

describe("budgetMessage", () => {
  const now = new Date("2026-01-01T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const H = 3_600_000;

  it("says roughly when the oldest call leaves the window, in hours", () => {
    expect(budgetMessage({ oldest: ago(21 * H), now })).toContain("in about 3 hours");
  });
  it("uses singular for an hour", () => {
    expect(budgetMessage({ oldest: ago(23 * H), now })).toContain("in about an hour");
  });
  it("falls back to minutes when under an hour", () => {
    expect(budgetMessage({ oldest: ago(24 * H - 20 * 60_000), now })).toContain("in about 20 minutes");
  });
  it("never says error", () => {
    expect(budgetMessage({ oldest: ago(H), now }).toLowerCase()).not.toContain("error");
  });
});

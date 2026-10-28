import { describe, expect, it } from "vitest";
import { admitSpeaking, chargedSeconds, joinSpoken, SPEAKING_DAILY_SECONDS, vocabularyFor } from "./speaking";

describe("admitSpeaking", () => {
  it("grants a section up to ten minutes when there's plenty of room", () => {
    expect(admitSpeaking({ isOwner: false, isGuest: false, usedSeconds: 0 })).toEqual({ ok: true, grantSeconds: 600 });
  });

  it("grants only what's left of the day's minutes", () => {
    expect(admitSpeaking({ isOwner: false, isGuest: false, usedSeconds: SPEAKING_DAILY_SECONDS - 90 })).toEqual({ ok: true, grantSeconds: 90 });
  });

  it("refuses warmly when the day's minutes are spent, pointing back to typing", () => {
    const a = admitSpeaking({ isOwner: false, isGuest: false, usedSeconds: SPEAKING_DAILY_SECONDS - 5 });
    expect(a.ok).toBe(false);
    if (!a.ok) {
      expect(a.reason).toBe("minutes");
      expect(a.message).toMatch(/typ/i);
    }
  });

  it("refuses guests, who can't teach or practise", () => {
    expect(admitSpeaking({ isOwner: false, isGuest: true, usedSeconds: 0 })).toMatchObject({ ok: false, reason: "guest" });
  });

  it("never caps the owner", () => {
    expect(admitSpeaking({ isOwner: true, isGuest: false, usedSeconds: 99_999 })).toEqual({ ok: true, grantSeconds: 600 });
  });
});

describe("chargedSeconds", () => {
  const startedAt = new Date("2026-10-28T10:00:00Z");
  const at = (s: number) => new Date(startedAt.getTime() + s * 1000);

  it("charges what the learner reports, rounded up", () => {
    expect(chargedSeconds({ grantSeconds: 600, reportedSeconds: 41.2, startedAt, now: at(60) })).toBe(42);
  });

  it("never charges more than was granted or more than has passed", () => {
    expect(chargedSeconds({ grantSeconds: 120, reportedSeconds: 500, startedAt, now: at(900) })).toBe(120);
    expect(chargedSeconds({ grantSeconds: 600, reportedSeconds: 500, startedAt, now: at(30) })).toBe(30);
  });

  it("charges the time elapsed, up to the grant, when nothing was reported", () => {
    expect(chargedSeconds({ grantSeconds: 600, reportedSeconds: null, startedAt, now: at(75) })).toBe(75);
    expect(chargedSeconds({ grantSeconds: 600, reportedSeconds: null, startedAt, now: at(5000) })).toBe(600);
  });
});

describe("vocabularyFor", () => {
  it("keeps the question's whole terms and its distinctive words, without filler", () => {
    const v = vocabularyFor(["What does the derivative of x² tell you about the slope?", "Derivative", "Rates of change"]);
    expect(v).toContain("Derivative");
    expect(v).toContain("Rates of change");
    expect(v).toContain("x²");
    expect(v).toContain("slope");
    expect(v).not.toContain("What");
    expect(v).not.toContain("about");
  });

  it("dedupes case-insensitively and stays under a hundred terms", () => {
    const many = Array.from({ length: 300 }, (_, i) => `term${i}word`).join(" ");
    const v = vocabularyFor(["slope Slope SLOPE", many]);
    expect(v.filter((t) => t.toLowerCase() === "slope")).toHaveLength(1);
    expect(v.length).toBeLessThanOrEqual(100);
  });
});

describe("joinSpoken", () => {
  it("adds a spoken phrase after what's already in the box", () => {
    expect(joinSpoken("so the slope", "is rise over run", 0)).toBe("so the slope is rise over run");
    expect(joinSpoken("", "first words", 0)).toBe("first words");
  });

  it("marks a long pause before the phrase, in whole seconds", () => {
    expect(joinSpoken("so the slope", "wait, it's negative", 6400)).toBe("so the slope …(6s)… wait, it's negative");
  });

  it("doesn't mark short pauses or a pause before the first words", () => {
    expect(joinSpoken("a", "b", 2000)).toBe("a b");
    expect(joinSpoken("", "b", 9000)).toBe("b");
  });
});

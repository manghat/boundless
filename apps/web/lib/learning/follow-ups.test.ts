import { describe, expect, it } from "vitest";
import { DESK_FOLLOW_UPS, dueAtFor, deskFollowUps, followUpLine, followUpsToSchedule, newlyDemonstrated } from "./follow-ups";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-10-20T09:00:00Z");
const daysFrom = (d: Date | null) => (d ? (d.getTime() - now.getTime()) / DAY : null);

describe("dueAtFor", () => {
  it("spaces the rounds about 3, 10 and 30 days out", () => {
    expect([1, 2, 3].map((r) => daysFrom(dueAtFor(r, now)))).toEqual([3, 10, 30]);
  });

  it("has nothing past the last round", () => {
    expect(dueAtFor(4, now)).toBeNull();
    expect(dueAtFor(0, now)).toBeNull();
  });
});

describe("newlyDemonstrated", () => {
  const before = { a: { state: "demonstrated" as const, evidenceIds: [], updatedAt: "" }, b: { state: "engaged" as const, evidenceIds: [], updatedAt: "" } };

  it("is only nodes that just became demonstrated", () => {
    const accepted = [
      { nodeId: "a", to: "demonstrated" as const },
      { nodeId: "b", to: "demonstrated" as const },
      { nodeId: "c", to: "engaged" as const },
      { nodeId: "d", to: "demonstrated" as const },
      { nodeId: "d", to: "demonstrated" as const },
    ];
    expect(newlyDemonstrated(before, accepted)).toEqual(["b", "d"]);
  });
});

describe("followUpsToSchedule", () => {
  it("schedules round 1 per node, due in about 3 days", () => {
    const out = followUpsToSchedule(["a", "b"], 1, [], now);
    expect(out.map((f) => [f.nodeId, f.round, daysFrom(f.dueAt)])).toEqual([
      ["a", 1, 3],
      ["b", 1, 3],
    ]);
  });

  it("never duplicates a follow-up for the same node and round", () => {
    const out = followUpsToSchedule(["a", "a", "b", "c"], 2, [{ nodeId: "b", round: 2 }, { nodeId: "c", round: 1 }], now);
    expect(out.map((f) => f.nodeId)).toEqual(["a", "c"]);
    expect(out.every((f) => daysFrom(f.dueAt) === 10)).toBe(true);
  });

  it("stops after the last round", () => {
    expect(followUpsToSchedule(["a"], 4, [], now)).toEqual([]);
  });
});

describe("deskFollowUps", () => {
  const row = (id: string, dueDays: number, over: Partial<{ status: string; nodeLabel: string | null }> = {}) => ({
    id,
    status: "scheduled",
    nodeLabel: "Bias",
    dueAt: new Date(now.getTime() + dueDays * DAY),
    ...over,
  });

  it("shows at most two due follow-ups, earliest first", () => {
    const out = deskFollowUps([row("late", -1), row("early", -9), row("mid", -4), row("future", 2)], now);
    expect(out.map((r) => r.id)).toEqual(["early", "mid"]);
    expect(out).toHaveLength(DESK_FOLLOW_UPS);
  });

  it("is empty when nothing is due, and skips done rounds and nodes no longer on the map", () => {
    expect(deskFollowUps([row("future", 1)], now)).toEqual([]);
    expect(deskFollowUps([row("done", -1, { status: "done" }), row("gone", -1, { nodeLabel: null })], now)).toEqual([]);
  });
});

describe("followUpLine", () => {
  it("is warm and never counts or scolds", () => {
    const lines = [1, 2, 3, 7].map((r) => followUpLine(r, "Bias"));
    for (const l of lines) {
      expect(l).toContain("Bias");
      expect(l).not.toMatch(/overdue|late|missed|streak|\d+ (follow|challenge)/i);
    }
  });
});

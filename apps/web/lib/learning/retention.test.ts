import { describe, expect, it } from "vitest";
import { cameBack, heldAtThreeDays, readShare, type EvidenceRow } from "./retention";

const now = new Date("2026-11-20T12:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
const row = (over: Partial<EvidenceRow>): EvidenceRow => ({
  learnerId: "usr_a",
  factId: "f1",
  sessionId: "unt_1",
  verdict: "it",
  cameToMindUnprompted: false,
  diagnostic: false,
  createdAt: daysAgo(5),
  ...over,
});

describe("held at three days", () => {
  it("counts a landed Fact whose first practice answer came unprompted, and only the first answer", () => {
    const rows = [
      row({}),
      row({ sessionId: "prc_1", cameToMindUnprompted: true, createdAt: daysAgo(2) }),
      row({ sessionId: "prc_2", cameToMindUnprompted: false, createdAt: daysAgo(1) }),
      row({ factId: "f2" }),
      row({ factId: "f2", sessionId: "prc_1", verdict: "partly", createdAt: daysAgo(2) }),
    ];
    expect(heldAtThreeDays(rows, now)).toEqual({ held: 1, answered: 2, dueUnanswered: 0, notYetDue: 0 });
  });

  it("leaves out Facts that never landed, Edge Finding answers, and practice from before the landing", () => {
    const rows = [
      row({ verdict: "partly" }),
      row({ factId: "f2", diagnostic: true }),
      row({ factId: "f3", sessionId: "prc_0", cameToMindUnprompted: true, createdAt: daysAgo(9) }),
      row({ factId: "f3", createdAt: daysAgo(8) }),
    ];
    expect(heldAtThreeDays(rows, now)).toEqual({ held: 0, answered: 0, dueUnanswered: 1, notYetDue: 0 });
  });

  it("says which landed Facts are not due yet rather than counting them as forgotten", () => {
    expect(heldAtThreeDays([row({ createdAt: daysAgo(1) })], now)).toEqual({ held: 0, answered: 0, dueUnanswered: 0, notYetDue: 1 });
  });

  it("keeps two learners' copies of a Fact apart", () => {
    const rows = [row({}), row({ learnerId: "usr_b" }), row({ learnerId: "usr_b", sessionId: "prc_9", cameToMindUnprompted: true, createdAt: daysAgo(1) })];
    expect(heldAtThreeDays(rows, now)).toMatchObject({ held: 1, answered: 1, dueUnanswered: 1 });
  });
});

describe("came back", () => {
  it("counts learners who practised after their first Untangle closed at least three days ago", () => {
    const closed = [
      { learnerId: "usr_a", closedAt: daysAgo(6) },
      { learnerId: "usr_b", closedAt: daysAgo(5) },
      { learnerId: "usr_c", closedAt: daysAgo(1) },
    ];
    const rows = [row({ sessionId: "prc_1", createdAt: daysAgo(2) }), row({ learnerId: "usr_c", sessionId: "prc_2", createdAt: daysAgo(0) })];
    expect(cameBack(closed, rows, now)).toEqual({ cameBack: 1, eligible: 2 });
  });
});

describe("reading a share", () => {
  it("refuses a percentage on a small count", () => {
    expect(readShare(3, 4)).toBe("3 of 4: too few to read");
    expect(readShare(15, 20)).toBe("15 of 20 (75%)");
  });
});

import { describe, expect, it } from "vitest";
import { type ConceptProgress, type LearnerMapView } from "./learner-map-read";
import { dueDatesAfter, firstDueDates, heldUpFrom, nextDue, shakyDueDates, worthRevisiting } from "./learner-map-due";

const DAY = 24 * 60 * 60 * 1000;
const t0 = new Date("2026-10-01T09:00:00.000Z");
const at = (days: number) => new Date(t0.getTime() + days * DAY).toISOString();
const came = (factId: string, days: number) => ({ factId, cameToMindUnprompted: true, recent: false, at: at(days) });
const missed = (factId: string, days: number) => ({ factId, cameToMindUnprompted: false, recent: false, at: at(days) });
const recent = (factId: string, days: number) => ({ factId, cameToMindUnprompted: false, recent: true, at: at(days) });

describe("nextDue: each Fact's own due date, from how its last answer went", () => {
  it("brings a Fact that came to mind unprompted back a few days on, then further out each time", () => {
    const first = nextDue(null, came("f", 0));
    expect(first).toEqual({ factId: "f", round: 1, dueAt: at(3) });
    const second = nextDue(first, came("f", 3));
    expect(second).toEqual({ factId: "f", round: 2, dueAt: at(13) });
    const third = nextDue(second, came("f", 13));
    expect(third).toEqual({ factId: "f", round: 3, dueAt: at(43) });
  });

  it("keeps spacing at its widest once the steps run out", () => {
    let due = { factId: "f", round: 4, dueAt: at(0) };
    due = nextDue(due, came("f", 0));
    expect(due).toEqual({ factId: "f", round: 4, dueAt: at(90) });
  });

  it("brings a missed or helped Fact back soon, starting its spacing again", () => {
    expect(nextDue({ factId: "f", round: 3, dueAt: at(0) }, missed("f", 0))).toEqual({ factId: "f", round: 1, dueAt: at(1) });
  });

  it("doesn't earn a wider gap from an answer before the Fact was due", () => {
    const due = { factId: "f", round: 2, dueAt: at(10) };
    expect(nextDue(due, came("f", 2))).toEqual(due);
  });

  it("dates a recent Fact for after a gap, without moving one already dated", () => {
    expect(nextDue(null, recent("f", 0))).toEqual({ factId: "f", round: 1, dueAt: at(3) });
    const due = { factId: "f", round: 2, dueAt: at(10) };
    expect(nextDue(due, recent("f", 0))).toEqual(due);
  });
});

describe("dueDatesAfter: a session's answers, applied in order", () => {
  it("returns only the due dates the answers changed, latest answer last", () => {
    const current = [
      { factId: "a", round: 1, dueAt: at(0) },
      { factId: "b", round: 2, dueAt: at(20) },
    ];
    const changed = dueDatesAfter(current, [came("a", 0), came("b", 0), missed("c", 0), came("c", 0)]);
    expect(changed).toEqual([
      { factId: "a", round: 2, dueAt: at(10) },
      { factId: "c", round: 1, dueAt: at(1) },
    ]);
  });
});

describe("firstDueDates: a newly Demonstrated concept's Facts come back a few days on", () => {
  it("dates each Fact without one, and leaves dated Facts alone", () => {
    expect(firstDueDates(["a", "b"], [{ factId: "b", round: 2, dueAt: at(5) }], new Date(at(0)))).toEqual([{ factId: "a", round: 1, dueAt: at(3) }]);
  });
});

describe("shakyDueDates: a Fact left shaky comes back soon", () => {
  it("dates a shaky Fact a day on, at the first spacing step", () => {
    expect(shakyDueDates(["a"], [], new Date(at(0)))).toEqual([{ factId: "a", round: 1, dueAt: at(1) }]);
  });

  it("brings a later due date forward and starts the spacing again", () => {
    expect(shakyDueDates(["a"], [{ factId: "a", round: 3, dueAt: at(30) }], new Date(at(0)))).toEqual([{ factId: "a", round: 1, dueAt: at(1) }]);
  });

  it("leaves a Fact already due sooner alone, so dating it again changes nothing", () => {
    expect(shakyDueDates(["a", "a"], [{ factId: "a", round: 1, dueAt: at(1) }], new Date(at(0.5)))).toEqual([]);
  });
});

const demonstrated = (heldUp?: { round: number; at: string }): ConceptProgress => ({
  conceptId: "con_a",
  state: "demonstrated",
  evidenceIds: [],
  updatedAt: at(0),
  outcomeId: "out_1",
  ...(heldUp ? { heldUp } : {}),
});
const ev = (cameToMindUnprompted: boolean, days: number) => ({ cameToMindUnprompted, at: at(days) });

describe("heldUpFrom: Held Up, read from practice", () => {
  it("marks a Demonstrated concept Held Up when it keeps coming to mind after a gap", () => {
    expect(heldUpFrom(demonstrated(), [ev(true, 1), ev(true, 4)])).toEqual({ round: 1, at: at(4) });
  });

  it("speaks in time: two weeks on, a month on", () => {
    expect(heldUpFrom(demonstrated(), [ev(true, 3), ev(true, 12)])).toEqual({ round: 2, at: at(12) });
    expect(heldUpFrom(demonstrated(), [ev(true, 3), ev(true, 31)])).toEqual({ round: 3, at: at(31) });
  });

  it("needs it to come to mind more than once, and the latest answer to hold", () => {
    expect(heldUpFrom(demonstrated(), [ev(true, 5)])).toBeNull();
    expect(heldUpFrom(demonstrated(), [ev(true, 4), ev(true, 5), ev(false, 6)])).toBeNull();
  });

  it("needs a gap after Demonstrated, and ignores answers from before it", () => {
    expect(heldUpFrom(demonstrated(), [ev(true, 1), ev(true, 2)])).toBeNull();
    expect(heldUpFrom(demonstrated(), [ev(true, -5), ev(true, 4)])).toBeNull();
  });

  it("is only for Demonstrated concepts", () => {
    expect(heldUpFrom({ ...demonstrated(), state: "engaged" }, [ev(true, 4), ev(true, 5)])).toBeNull();
    expect(heldUpFrom(undefined, [ev(true, 4), ev(true, 5)])).toBeNull();
  });

  it("never takes back a Held Up already marked, or lowers its round", () => {
    const held = { round: 3, at: at(30) };
    expect(heldUpFrom(demonstrated(held), [ev(false, 31)])).toEqual(held);
    expect(heldUpFrom(demonstrated(held), [ev(true, 32), ev(true, 33)])).toEqual({ round: 3, at: at(33) });
  });
});

const view: LearnerMapView = {
  concepts: [
    { id: "con_a", key: "softmax", label: "Softmax", definition: null, source: { kind: "migration", outcomeId: "out_1", nodeId: "softmax" } },
    { id: "con_b", key: "attention", label: "Attention", definition: null, source: { kind: "migration", outcomeId: "out_2", nodeId: "attention" } },
  ],
  edges: [],
  links: [
    { id: "l1", outcomeId: "out_1", conceptId: "con_a", role: "core", coverage: "full", wording: "", bloom: "understand", attachmentId: null },
    { id: "l2", outcomeId: "out_2", conceptId: "con_b", role: "core", coverage: "full", wording: "", bloom: "understand", attachmentId: null },
    { id: "l3", outcomeId: "out_2", conceptId: "con_a", role: "prerequisite", coverage: "full", wording: "", bloom: "understand", attachmentId: null },
  ],
  progress: [],
  outcomes: [
    { id: "out_1", label: "Explain softmax" },
    { id: "out_2", label: "Explain attention" },
  ],
  aliasOf: { con_old: "con_b" },
} as unknown as LearnerMapView;

describe("worthRevisiting: due Facts, the way into practice from the Desk", () => {
  const facts = [
    { id: "f1", conceptId: "con_a" },
    { id: "f2", conceptId: "con_a" },
    { id: "f3", conceptId: "con_old" },
    { id: "f4", conceptId: "con_b" },
  ];
  const now = new Date(at(10));

  it("groups due Facts by an outcome they sit on, earliest due first", () => {
    const due = [
      { factId: "f1", round: 1, dueAt: at(5) },
      { factId: "f2", round: 1, dueAt: at(20) },
      { factId: "f3", round: 2, dueAt: at(2) },
    ];
    expect(worthRevisiting(view, facts, due, now)).toEqual([
      { outcomeId: "out_2", outcomeLabel: "Explain attention", concepts: ["Attention"], factIds: ["f3"], round: 2 },
      { outcomeId: "out_1", outcomeLabel: "Explain softmax", concepts: ["Softmax"], factIds: ["f1"], round: 1 },
    ]);
  });

  it("shows a gentle few, and nothing when nothing is due", () => {
    expect(worthRevisiting(view, facts, [], now)).toEqual([]);
    const due = facts.map((f, i) => ({ factId: f.id, round: 1, dueAt: at(i) }));
    expect(worthRevisiting(view, facts, due, now, 1)).toHaveLength(1);
  });
});

import { describe, expect, it } from "vitest";
import {
  KIND_WORDS,
  capabilityOf,
  outcomeStatement,
  planFor,
  planIsStale,
  purposeFromIntent,
  purposeWords,
  showsPlanFor,
  type StatementVersion,
} from "./outcome-statement";

const v1: StatementVersion = {
  id: "stv_1",
  version: 1,
  capability: "Build a small React app that fetches and shows data",
  shownBy: "I ship a weather widget for my team",
  kind: "create",
  kindSource: "inferred",
  entry: "goal",
};

const articulated = { label: "learn React", statement: v1, purpose: { option: "for-work" as const } };
const legacy = { label: "Explain how attention weighs tokens", statement: null, purpose: null };

describe("Outcome Statement accessor", () => {
  it("gives the capability, not the headline, for an articulated outcome", () => {
    expect(capabilityOf(articulated)).toBe(v1.capability);
    expect(outcomeStatement(articulated)).toMatchObject({
      headline: "learn React",
      capability: v1.capability,
      shownBy: v1.shownBy,
      kind: "create",
      kindSource: "inferred",
      purpose: "For work",
      articulated: true,
    });
  });

  it("falls back to the label for a legacy outcome, with no Shown By, kind or purpose", () => {
    expect(capabilityOf(legacy)).toBe(legacy.label);
    expect(outcomeStatement(legacy)).toEqual({
      headline: legacy.label,
      capability: legacy.label,
      shownBy: null,
      kind: null,
      kindSource: null,
      purpose: null,
      articulated: false,
    });
  });
});

describe("Here's what I'll plan for", () => {
  it("shows when the capability differs from the headline", () => {
    expect(showsPlanFor(articulated)).toBe(true);
  });

  it("stays hidden when the headline already says the capability, give or take case and punctuation", () => {
    expect(showsPlanFor({ ...articulated, label: "build a small React app that fetches and shows data." })).toBe(false);
  });

  it("never shows for a legacy outcome", () => {
    expect(showsPlanFor(legacy)).toBe(false);
  });
});

describe("Kind vocabulary", () => {
  it("names every Bloom level in plain words, once", () => {
    expect(Object.values(KIND_WORDS)).toEqual(["Recall it", "Explain it", "Use it", "Take it apart", "Weigh it up", "Build with it"]);
  });

  it("never reads as a ladder", () => {
    for (const w of Object.values(KIND_WORDS)) expect(w).not.toMatch(/higher|step up|level/i);
  });
});

describe("Outcome Purpose", () => {
  it("reads a tapped option in its words, and the learner's own words as they wrote them", () => {
    expect(purposeWords({ option: "a-project" })).toBe("A project of mine");
    expect(purposeWords({ words: "  I'm switching teams " })).toBe("I'm switching teams");
    expect(purposeWords(null)).toBeNull();
  });

  it("maps a legacy intent loosely to a purpose option, and build-something to nothing", () => {
    expect(purposeFromIntent("curious")).toEqual({ option: "curiosity" });
    expect(purposeFromIntent("for-work")).toEqual({ option: "for-work" });
    expect(purposeFromIntent("teach-others")).toEqual({ option: "to-teach" });
    expect(purposeFromIntent("build-something")).toBeNull();
    expect(purposeFromIntent(undefined)).toBeNull();
  });
});

describe("Plan staleness", () => {
  const planMadeFor = (o: typeof articulated) => ({ planForLabel: o.label, planStatement: planFor(o) });

  it("isn't stale for the version it was made for", () => {
    expect(planIsStale(planMadeFor(articulated), articulated)).toBe(false);
  });

  it("never goes stale when the headline is reworded", () => {
    expect(planIsStale(planMadeFor(articulated), { ...articulated, label: "get properly good at React" })).toBe(false);
  });

  it("never goes stale when the purpose changes", () => {
    expect(planIsStale(planMadeFor(articulated), { ...articulated, purpose: { words: "a side project" } })).toBe(false);
  });

  it("goes stale when the capability, Shown By or kind changes", () => {
    const plan = planMadeFor(articulated);
    const next = (patch: Partial<StatementVersion>) => ({ ...articulated, statement: { ...v1, id: "stv_2", version: 2, entry: "refinement" as const, ...patch } });
    expect(planIsStale(plan, next({ capability: "Debug a React app's data fetching" }))).toBe(true);
    expect(planIsStale(plan, next({ shownBy: "I explain hooks to a friend" }))).toBe(true);
    expect(planIsStale(plan, next({ kind: "apply" }))).toBe(true);
  });

  it("isn't stale when a new version keeps the same planning parts", () => {
    const plan = planMadeFor(articulated);
    expect(planIsStale(plan, { ...articulated, statement: { ...v1, id: "stv_2", version: 2, kindSource: "chosen" } })).toBe(false);
  });

  it("keeps the label match for a legacy outcome", () => {
    expect(planIsStale({ planForLabel: legacy.label, planStatement: null }, legacy)).toBe(false);
    expect(planIsStale({ planForLabel: "An older sentence", planStatement: null }, legacy)).toBe(true);
  });

  it("treats a plan from before parts as made for the old label alone", () => {
    expect(planIsStale({ planForLabel: v1.capability, planStatement: null }, articulated)).toBe(true);
  });

  it("is never stale when there's no plan yet", () => {
    expect(planIsStale({ planForLabel: null, planStatement: null }, legacy)).toBe(false);
    expect(planIsStale({ planForLabel: null, planStatement: null }, articulated)).toBe(false);
  });
});

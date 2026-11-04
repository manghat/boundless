import { describe, expect, it } from "vitest";
import {
  KIND_WORDS,
  canConfirm,
  capabilityOf,
  confirmClass,
  confirmFlags,
  kindTension,
  outcomeStatement,
  planFor,
  planIsStale,
  purposeClause,
  purposeFromIntent,
  purposeKind,
  purposeWords,
  showsPlanFor,
  slotSentence,
  type ConfirmFlags,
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

describe("The slot sentence", () => {
  const full = { capability: "Build a small React app that fetches live data", purpose: { option: "for-work" as const }, purposeSkipped: false, shownBy: "building one that fetches live data, no tutorial" };

  it("reads as a guess in second person, each part a slot, ending in Close?", () => {
    const s = slotSentence(full, "second");
    expect(s.text).toBe("Sounds like you want to build a small React app that fetches live data, for work, and you'd show it by building one that fetches live data, no tutorial. Close?");
    expect(s.segments.filter((x) => x.type === "slot").map((x) => x.part)).toEqual(["capability", "purpose", "shownBy"]);
  });

  it("reads in first person", () => {
    expect(slotSentence({ ...full, purpose: { option: "a-project" } }, "first").text).toBe(
      "I want to be able to build a small React app that fetches live data, for a project of mine, and I'd show it by building one that fetches live data, no tutorial.",
    );
  });

  it("keeps an own-words purpose grammatical: because …, in the sentence's person", () => {
    expect(purposeClause({ words: "I'm switching teams next month" }, "second")).toBe("because you're switching teams next month");
    expect(purposeClause({ words: "I'm switching teams next month" }, "first")).toBe("because I'm switching teams next month");
    expect(purposeClause({ words: "My boss asked me to" }, "second")).toBe("because your boss asked you to");
    // Words that already carry their own joint keep it.
    expect(purposeClause({ words: "So I can help my daughter" }, "second")).toBe("so you can help your daughter");
    expect(purposeClause({ words: "because it's fun" }, "first")).toBe("because it's fun");
  });

  it("shows an empty slot as a dashed placeholder, never as text", () => {
    const s = slotSentence({ capability: "learn React", purpose: null, purposeSkipped: false, shownBy: null }, "second");
    const empty = s.segments.filter((x) => x.type === "slot" && x.value === null);
    expect(empty.map((x) => x.type === "slot" && x.part)).toEqual(["purpose", "shownBy"]);
    expect(empty.every((x) => x.type === "slot" && x.placeholder.length > 0)).toBe(true);
    expect(s.text).toContain("___");
  });

  it("says a skipped purpose plainly, without inventing one", () => {
    const s = slotSentence({ ...full, purpose: null, purposeSkipped: true }, "second");
    expect(s.text).toContain(", for no particular reason, ");
  });

  it("never puts a ladder word in the sentence", () => {
    expect(slotSentence(full, "second").text).not.toMatch(/higher|step up|level up/i);
  });
});

describe("The confirm gate", () => {
  const ready = { capability: "Explain when a component re-renders", shownBy: "explaining it to a teammate", kind: "understand" as const, purposeTapped: false, shownBySource: "picked" as const };

  it("opens on a Shown By pick", () => {
    expect(canConfirm(ready)).toBe(true);
  });

  it("opens on an own-words Shown By", () => {
    expect(canConfirm({ ...ready, shownBySource: "own-words" })).toBe(true);
  });

  it("opens on a purpose tap with a Shown By in place", () => {
    expect(canConfirm({ ...ready, shownBySource: "offered", purposeTapped: true })).toBe(true);
  });

  it("stays shut when nothing of the learner's is in it: a pre-filled starting point never counts", () => {
    expect(canConfirm({ ...ready, shownBySource: "offered", purposeTapped: false })).toBe(false);
  });

  it("stays shut until there's a capability, a Shown By and a kind", () => {
    expect(canConfirm({ ...ready, shownBy: null, shownBySource: "none", purposeTapped: true })).toBe(false);
    expect(canConfirm({ ...ready, capability: " " })).toBe(false);
    expect(canConfirm({ ...ready, kind: null })).toBe(false);
  });
});

describe("Purpose and kind", () => {
  it("keeps drafts to Explain it for To teach someone", () => {
    expect(purposeKind({ option: "to-teach" })).toBe("understand");
  });

  it("spreads across kinds for every other option, a skipped purpose and own words", () => {
    expect(purposeKind({ option: "for-work" })).toBeNull();
    expect(purposeKind({ option: "a-project" })).toBeNull();
    expect(purposeKind({ option: "curiosity" })).toBeNull();
    expect(purposeKind(null)).toBeNull();
    expect(purposeKind({ words: "to teach my nephew" })).toBeNull();
  });
});

describe("The confirm event", () => {
  const flags: ConfirmFlags = {
    entry: "goal",
    purpose: "option",
    shownBy: "draft",
    levelSource: "inferred",
    reflection: "thats-it",
    notQuitePart: null,
    kindTension: "none",
    headlineEdited: false,
    secondsToConfirm: 21,
  };

  it("reads a confirm from before Not quite existed as That's it with no tension", () => {
    const { notQuitePart: _p, kindTension: _t, ...older } = flags;
    expect(confirmFlags.strict().parse(older)).toEqual(flags);
  });

  it("records Not quite with the part, and the tension prompt with the button chosen, as flags", () => {
    const f = { ...flags, reflection: "not-quite" as const, notQuitePart: "shownBy" as const, kindTension: "kept" as const };
    expect(confirmFlags.parse(f)).toEqual(f);
    expect(() => confirmFlags.parse({ ...flags, notQuitePart: "the second bit" })).toThrow();
    expect(() => confirmFlags.parse({ ...flags, kindTension: "Explain it" })).toThrow();
  });

  it("is engaged when the learner corrected the draft through Not quite or the tension prompt", () => {
    const weak = { ...flags, purpose: "skipped" as const };
    expect(confirmClass({ ...weak, reflection: "not-quite", notQuitePart: "capability" })).toBe("engaged");
    expect(confirmClass({ ...weak, kindTension: "switched" })).toBe("engaged");
    expect(confirmClass({ ...weak, kindTension: "kept" })).toBe("engaged");
  });

  it("holds flags only: no free text gets through", () => {
    expect(confirmFlags.parse(flags)).toEqual(flags);
    expect(() => confirmFlags.parse({ ...flags, purpose: "I'm switching teams" })).toThrow();
    expect(() => confirmFlags.strict().parse({ ...flags, words: "learn React" })).toThrow();
  });

  it("is engaged when the learner gave a reason or their own words", () => {
    expect(confirmClass(flags)).toBe("engaged");
    expect(confirmClass({ ...flags, purpose: "skipped", shownBy: "own-words" })).toBe("engaged");
    expect(confirmClass({ ...flags, purpose: "skipped", headlineEdited: true })).toBe("engaged");
  });

  it("is weak when the only touch was picking a drafted Shown By", () => {
    expect(confirmClass({ ...flags, purpose: "skipped" })).toBe("weak");
    expect(confirmClass({ ...flags, purpose: "none" })).toBe("weak");
  });
});

describe("Kind tension", () => {
  it("is a guess naming the chosen kind, the learner's Shown By and the kind it sounds like", () => {
    const t = kindTension({ chosen: "create", inferred: "understand", shownBy: "explain it to a friend" });
    expect(t).toEqual({ chosen: "create", inferred: "understand", shownBy: "explain it to a friend", question: "You picked Build with it, but \u2018explain it to a friend\u2019 sounds more like Explain it. Which is closer?" });
  });

  it("isn't there when no kind was chosen, nothing was inferred, or they agree", () => {
    expect(kindTension({ chosen: null, inferred: "understand", shownBy: "x y z" })).toBeNull();
    expect(kindTension({ chosen: "create", inferred: null, shownBy: "x y z" })).toBeNull();
    expect(kindTension({ chosen: "create", inferred: "create", shownBy: "x y z" })).toBeNull();
  });

  it("never names a ladder", () => {
    const kinds = Object.keys(KIND_WORDS) as (keyof typeof KIND_WORDS)[];
    for (const chosen of kinds) for (const inferred of kinds) expect(kindTension({ chosen, inferred, shownBy: "building a thing" })?.question ?? "").not.toMatch(/higher|lower|step up|level up/i);
  });
});

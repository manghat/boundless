import { describe, expect, it } from "vitest";
import { familiaritySuggestion, ledgerConceptsForPrompt, withoutKnownGaps, type LedgerConcept, type LedgerEntry } from "./ledger";
import type { LearningGap, OutcomePlan, QueueItem, ResourceConcept } from "./schemas";

const entry = (conceptId: string, extra: Partial<LedgerEntry> = {}): LedgerEntry => ({
  conceptId, label: conceptId, state: "demonstrated", evidenceIds: ["e1"], outcomeId: "out_a", reachedAt: "2026-01-01T00:00:00.000Z", ...extra,
});

describe("ledgerConceptsForPrompt", () => {
  it("lists demonstrated, then recent, first, with their state", () => {
    const ledger = [
      entry("old-engaged", { state: "engaged", reachedAt: "2026-03-01" }),
      entry("old-shown", { reachedAt: "2026-01-01" }),
      entry("new-shown", { reachedAt: "2026-02-01" }),
    ];
    expect(ledgerConceptsForPrompt(ledger, []).map((c) => [c.id, c.state])).toEqual([
      ["new-shown", "demonstrated"],
      ["old-shown", "demonstrated"],
      ["old-engaged", "engaged"],
    ]);
    expect(ledgerConceptsForPrompt(ledger, [], 1)).toHaveLength(1);
  });

  it("skips engaged concepts already on the map but keeps demonstrated ones, which the planner treats as known", () => {
    const ledger = [entry("on-map-engaged", { state: "engaged" }), entry("on-map-shown")];
    expect(ledgerConceptsForPrompt(ledger, ["on-map-engaged", "on-map-shown"]).map((c) => c.id)).toEqual(["on-map-shown"]);
  });
});

describe("withoutKnownGaps", () => {
  const gap = (id: string, nodeId: string | null): LearningGap => ({
    id, nodeId, type: "coverage", title: id, description: "", closureTarget: "", resourceCriteria: null,
  });
  const item = (id: string, gapId: string | null): QueueItem => ({
    id, kind: "explore", title: id, why: "", segmentIndex: null, nodeIds: [], gapId, challengeId: null, minutes: 5,
  });
  const plan = (gaps: LearningGap[], queue: QueueItem[]): OutcomePlan => ({
    fit: { verdict: "strong", headline: "", rationale: "", confidence: "confident", salvage: null },
    segments: [],
    map: { nodes: [], edges: [] },
    gaps,
    queue,
    challenges: [],
  });

  it("drops gaps on concepts the learner has shown, and unhooks the queue from them", () => {
    const out = withoutKnownGaps(plan([gap("g1", "backprop"), gap("g2", "loss"), gap("g3", null)], [item("q1", "g1"), item("q2", "g2")]), [
      entry("backprop"),
      entry("loss", { state: "engaged" }),
    ]);
    expect(out.gaps.map((g) => g.id)).toEqual(["g2", "g3"]);
    expect(out.queue.map((q) => q.gapId)).toEqual([null, "g2"]);
  });

  it("returns the plan untouched when nothing is known", () => {
    const p = plan([gap("g1", "backprop")], []);
    expect(withoutKnownGaps(p, [entry("backprop", { state: "engaged" })])).toBe(p);
  });
});

describe("familiaritySuggestion", () => {
  const concept = (id: string, role: ResourceConcept["role"] = "core", label = id): Pick<ResourceConcept, "id" | "label" | "role"> => ({ id, label, role });
  const known = (conceptId: string, extra: Partial<LedgerConcept> = {}) => ({ ...entry(conceptId), outcomeLabel: "Train a tiny net", ...extra });

  it("starts at 'used it' when the learner has shown at least half of what this teaches, and says why", () => {
    const s = familiaritySuggestion([concept("backprop"), concept("gradient-descent"), concept("loss"), concept("algebra", "assumed")], [
      known("backprop", { label: "Backprop" }),
      known("gradient-descent", { label: "Gradient descent" }),
    ]);
    expect(s?.familiarity).toBe("used-it");
    expect(s?.reason).toContain("shown Backprop and Gradient descent in “Train a tiny net”");
  });

  it("matches across slug spellings of ids and labels", () => {
    const s = familiaritySuggestion([concept("back_propagation"), concept("chain", "core", "Chain Rule")], [known("back-propagation"), known("chain-rule", { label: "chain rule" })]);
    expect(s?.familiarity).toBe("used-it");
  });

  it("starts at 'heard of it' when the overlap is mostly engaged, naming each outcome generically when there are several", () => {
    const s = familiaritySuggestion([concept("a"), concept("b"), concept("c"), concept("d"), concept("e")], [
      known("a", { state: "engaged" }),
      known("b", { outcomeLabel: "Other" }),
    ]);
    expect(s?.familiarity).toBe("heard-of-it");
    expect(s?.reason).toContain("worked on a and b in other outcomes");
  });

  it("stays quiet on a thin overlap, a single concept, or only assumed ones", () => {
    const many = ["a", "b", "c", "d", "e", "f", "g"].map((id) => concept(id));
    expect(familiaritySuggestion(many, [known("a"), known("b")])).toBeNull();
    expect(familiaritySuggestion([concept("a"), concept("b")], [known("a")])).toBeNull();
    expect(familiaritySuggestion([concept("a", "assumed"), concept("b", "assumed")], [known("a"), known("b")])).toBeNull();
    expect(familiaritySuggestion([concept("a")], [])).toBeNull();
  });
});

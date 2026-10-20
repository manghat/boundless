import { describe, expect, it } from "vitest";
import {
  carryOverOffer,
  familiaritySuggestion,
  ledgerConceptsForPrompt,
  ledgerEntriesFor,
  mergeLedgerEntry,
  withoutKnownGaps,
  type LedgerEntry,
  type LedgerOffer,
} from "./ledger";
import type { LearningGap, MapNode, OutcomePlan, QueueItem, ResourceConcept } from "./schemas";

const node = (id: string, extra: Partial<MapNode> = {}): MapNode => ({
  id, label: id, description: "", role: "core", bloom: "understand", coverage: "covered", ...extra,
});

const entry = (conceptId: string, extra: Partial<LedgerEntry> = {}): LedgerEntry => ({
  conceptId, label: conceptId, state: "demonstrated", evidenceIds: ["e1"], outcomeId: "out_a", reachedAt: "2026-01-01T00:00:00.000Z", ...extra,
});

describe("ledgerEntriesFor", () => {
  it("records engaged and demonstrated nodes, never the goal or earlier states", () => {
    const entries = ledgerEntriesFor({
      id: "out_a",
      nodes: [node("goal", { role: "goal" }), node("weights"), node("bias"), node("loss")],
      progress: {
        goal: { state: "demonstrated", evidenceIds: ["e1"], updatedAt: "t" },
        weights: { state: "demonstrated", evidenceIds: ["e1"], updatedAt: "t" },
        bias: { state: "engaged", evidenceIds: ["e2"], updatedAt: "t" },
        loss: { state: "in-view", evidenceIds: ["e3"], updatedAt: "t" },
      },
    });
    expect(entries.map((e) => [e.conceptId, e.state])).toEqual([
      ["weights", "demonstrated"],
      ["bias", "engaged"],
    ]);
    expect(entries[0]).toMatchObject({ outcomeId: "out_a", evidenceIds: ["e1"], label: "weights" });
  });

  it("can be limited to the nodes that just moved", () => {
    const progress = {
      weights: { state: "demonstrated" as const, evidenceIds: ["e1"], updatedAt: "t" },
      bias: { state: "demonstrated" as const, evidenceIds: ["e1"], updatedAt: "t" },
    };
    expect(ledgerEntriesFor({ id: "o", nodes: [node("weights"), node("bias")], progress }, ["bias"]).map((e) => e.conceptId)).toEqual(["bias"]);
  });

  it("keeps carried-over progress pointing at the outcome where it was shown", () => {
    const [e] = ledgerEntriesFor({
      id: "out_b",
      nodes: [node("weights")],
      progress: { weights: { state: "demonstrated", evidenceIds: ["e1"], updatedAt: "t", carriedFrom: { outcomeId: "out_a", outcomeLabel: "A" } } },
    });
    expect(e?.outcomeId).toBe("out_a");
  });
});

describe("mergeLedgerEntry", () => {
  it("takes a new concept as is", () => {
    expect(mergeLedgerEntry(undefined, entry("x"))).toEqual(entry("x"));
  });

  it("lets a further state win, origin and all", () => {
    const merged = mergeLedgerEntry(entry("x", { state: "engaged" }), entry("x", { outcomeId: "out_b", evidenceIds: ["e9"] }));
    expect(merged).toMatchObject({ state: "demonstrated", outcomeId: "out_b", evidenceIds: ["e9"] });
  });

  it("never moves a concept backwards", () => {
    expect(mergeLedgerEntry(entry("x"), entry("x", { state: "engaged", outcomeId: "out_b" }))).toBeNull();
  });

  it("keeps the original origin at the same state and accumulates evidence", () => {
    const merged = mergeLedgerEntry(entry("x"), entry("x", { outcomeId: "out_b", evidenceIds: ["e1", "e2"] }));
    expect(merged).toMatchObject({ outcomeId: "out_a", evidenceIds: ["e1", "e2"] });
  });

  it("reports no change when nothing new arrives", () => {
    expect(mergeLedgerEntry(entry("x"), entry("x", { outcomeId: "out_b" }))).toBeNull();
  });
});

describe("carryOverOffer", () => {
  const ledger: LedgerOffer[] = [
    { ...entry("weights"), outcomeLabel: "Explain a neuron" },
    { ...entry("bias", { state: "engaged" }), outcomeLabel: "Explain a neuron" },
    { ...entry("loss", { outcomeId: "out_b" }), outcomeLabel: "Here" },
  ];

  it("offers a concept demonstrated in another outcome and not yet demonstrated here", () => {
    expect(carryOverOffer({ node: node("weights"), state: "engaged", outcomeId: "out_b", ledger })).toMatchObject({
      outcomeId: "out_a",
      outcomeLabel: "Explain a neuron",
    });
  });

  it("stays quiet when already demonstrated here, only engaged elsewhere, from this outcome, or unknown", () => {
    expect(carryOverOffer({ node: node("weights"), state: "demonstrated", outcomeId: "out_b", ledger })).toBeNull();
    expect(carryOverOffer({ node: node("bias"), state: "not-yet", outcomeId: "out_b", ledger })).toBeNull();
    expect(carryOverOffer({ node: node("loss"), state: "not-yet", outcomeId: "out_b", ledger })).toBeNull();
    expect(carryOverOffer({ node: node("other"), state: "not-yet", outcomeId: "out_b", ledger })).toBeNull();
  });

  it("never offers the goal", () => {
    expect(carryOverOffer({ node: node("weights", { role: "goal" }), state: "not-yet", outcomeId: "out_b", ledger })).toBeNull();
  });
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
  const known = (conceptId: string, extra: Partial<LedgerOffer> = {}) => ({ ...entry(conceptId), outcomeLabel: "Train a tiny net", ...extra });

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

import { describe, expect, it } from "vitest";
import { carryOverOffer, ledgerConceptsForPrompt, ledgerEntriesFor, mergeLedgerEntry, type LedgerEntry, type LedgerOffer } from "./ledger";
import type { MapNode } from "./schemas";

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
  it("skips concepts already on the map and lists demonstrated, then recent, first", () => {
    const ledger = [
      entry("old-engaged", { state: "engaged", reachedAt: "2026-03-01" }),
      entry("old-shown", { reachedAt: "2026-01-01" }),
      entry("new-shown", { reachedAt: "2026-02-01" }),
      entry("on-map"),
    ];
    expect(ledgerConceptsForPrompt(ledger, ["on-map"]).map((c) => c.id)).toEqual(["new-shown", "old-shown", "old-engaged"]);
    expect(ledgerConceptsForPrompt(ledger, [], 1)).toHaveLength(1);
  });
});

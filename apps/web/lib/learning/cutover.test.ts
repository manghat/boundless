import { describe, expect, it } from "vitest";
import { afterCutover, cutoverLearner, noneExisting, type LegacyLearner } from "./cutover";
import { samplePlan, sampleUnderstanding, sampleUnderstandingWithFacts, sampleVideoId } from "./fixtures";
import { deriveNodeStates } from "./map";
import type { MapProgress } from "./schemas";

const ids = () => {
  let n = 0;
  return (prefix: string) => `${prefix}_${++n}`;
};

const T0 = "2026-09-01T10:00:00.000Z";

/** One learner who watched the sample video for one outcome planned from it. */
function legacy(over: Partial<LegacyLearner> = {}): LegacyLearner {
  return {
    resources: [{ id: "res_1", externalId: sampleVideoId, understanding: sampleUnderstanding }],
    outcomes: [{ id: "out_1", label: "Explain a forward pass", nodes: samplePlan.map.nodes, progress: {}, updatedAt: T0 }],
    attachments: [{ id: "att_1", outcomeId: "out_1", resourceId: "res_1", coverage: [], updatedAt: T0 }],
    ledger: [],
    followUps: [],
    ...over,
  };
}

const keyOf = (w: ReturnType<typeof cutoverLearner>, conceptId: string) => w.map.concepts.find((c) => c.id === conceptId)?.key;

describe("cutover transform", () => {
  it("old slugs become the learner's arrival keys, with nothing rewritten", () => {
    const input = legacy();
    const before = JSON.stringify(input);
    const w = cutoverLearner(input, noneExisting(), ids());

    const keys = w.map.concepts.map((c) => c.key);
    // Every non-goal node of the old map arrives under its own slug, once.
    for (const node of samplePlan.map.nodes.filter((n) => n.role !== "goal")) expect(keys.filter((k) => k === node.id)).toEqual([node.id]);
    // The video's own concepts too.
    for (const c of sampleUnderstanding.concepts) expect(keys).toContain(c.id);
    expect(keys).not.toContain("pixel-to-digit-forward-pass");
    // The old records are read, never changed.
    expect(JSON.stringify(input)).toBe(before);
    // Links point at the arrival concept for the same slug.
    const link = w.map.links.find((l) => keyOf(w, l.conceptId) === "activation-function");
    expect(link).toMatchObject({ outcomeId: "out_1", role: "core", coverage: "covered" });
  });

  it("writes the video's neutral definition on the concept, and the outcome's framing on the link", () => {
    const w = cutoverLearner(legacy(), noneExisting(), ids());
    const neuron = w.map.concepts.find((c) => c.key === "artificial-neuron")!;
    expect(neuron.definition).toBe(sampleUnderstanding.concepts.find((c) => c.id === "artificial-neuron")!.description);
    expect(neuron.source).toMatchObject({ kind: "video-understanding", resourceId: "res_1" });
    const node = samplePlan.map.nodes.find((n) => n.id === "artificial-neuron")!;
    expect(w.map.links.find((l) => l.conceptId === neuron.id)?.wording).toBe(node.description);

    // A concept only the old map named has no neutral statement yet.
    const onlyOnMap = w.map.concepts.find((c) => c.key === "activation-function")!;
    expect(onlyOnMap).toMatchObject({ definition: null, source: { kind: "migration", outcomeId: "out_1", nodeId: "activation-function" } });
  });

  it("keeps the goal node's progress as outcome history, never as a concept's Progress State", () => {
    const progress: MapProgress = {
      "pixel-to-digit-forward-pass": { state: "demonstrated", evidenceIds: ["evd_goal"], updatedAt: T0 },
      "activation-bias": { state: "engaged", evidenceIds: ["evd_1"], updatedAt: T0 },
    };
    const w = cutoverLearner(legacy({ outcomes: [{ ...legacy().outcomes[0]!, progress }] }), noneExisting(), ids());
    expect(w.goalHistory).toEqual([{ outcomeId: "out_1", nodeId: "pixel-to-digit-forward-pass", state: "demonstrated", evidenceIds: ["evd_goal"], updatedAt: T0 }]);
    expect(w.progress.map((p) => [keyOf(w, p.conceptId), p.state, p.outcomeId, p.evidenceIds])).toEqual([["activation-bias", "engaged", "out_1", ["evd_1"]]]);
  });

  it("retires carry-over: one Progress State per concept, the latest the learner accepted where it was shown", () => {
    const a = { ...legacy().outcomes[0]!, id: "out_a" };
    const b = { ...legacy().outcomes[0]!, id: "out_b", label: "Another" };
    // Demonstrated in A, carried into B, then re-opened in A.
    a.progress = { "activation-bias": { state: "engaged", evidenceIds: ["evd_1", "evd_reopen"], updatedAt: "2026-09-10T00:00:00.000Z" } };
    b.progress = {
      "activation-bias": { state: "demonstrated", evidenceIds: ["evd_1"], updatedAt: "2026-09-05T00:00:00.000Z", carriedFrom: { outcomeId: "out_a", outcomeLabel: "A" } },
    };
    const ledger = [{ conceptId: "activation-bias", label: "Bias", state: "demonstrated" as const, evidenceIds: ["evd_1"], outcomeId: "out_a", reachedAt: "2026-09-02T00:00:00.000Z" }];
    const w = cutoverLearner(legacy({ outcomes: [a, b], ledger, attachments: [] }), noneExisting(), ids());

    expect(w.progress).toHaveLength(1);
    expect(w.progress[0]).toMatchObject({ state: "engaged", outcomeId: "out_a", evidenceIds: ["evd_1", "evd_reopen"] });
  });

  it("keeps the round a demonstrated concept last held up at", () => {
    const progress: MapProgress = {
      "activation-bias": { state: "demonstrated", evidenceIds: ["evd_1", "evd_2"], updatedAt: T0, heldUp: { round: 2, at: "2026-09-20T00:00:00.000Z" } },
    };
    const w = cutoverLearner(legacy({ outcomes: [{ ...legacy().outcomes[0]!, progress }] }), noneExisting(), ids());
    expect(w.progress[0]).toMatchObject({ state: "demonstrated", heldUp: { round: 2, at: "2026-09-20T00:00:00.000Z" } });
  });

  it("every concept the ledger holds survives, even when no old map still names it", () => {
    const ledger = [{ conceptId: "chain-rule", label: "Chain rule", state: "demonstrated" as const, evidenceIds: ["evd_9"], outcomeId: "out_1", reachedAt: T0 }];
    const w = cutoverLearner(legacy({ ledger }), noneExisting(), ids());
    const concept = w.map.concepts.find((c) => c.key === "chain-rule");
    expect(concept).toMatchObject({ label: "Chain rule", definition: null });
    expect(w.progress.find((p) => p.conceptId === concept!.id)).toMatchObject({ state: "demonstrated", outcomeId: "out_1", evidenceIds: ["evd_9"] });
  });

  it("turns the 60%-watched engaged into watched marks, never a Progress State", () => {
    // Segments 3–5 watched through; a third of segment 6.
    const coverage: [number, number][] = [
      [481, 866],
      [866, 920],
    ];
    const input = legacy({ attachments: [{ id: "att_1", outcomeId: "out_1", resourceId: "res_1", coverage, updatedAt: T0 }] });
    // The old rule called these engaged on watching alone.
    const derived = deriveNodeStates({ nodes: samplePlan.map.nodes, progress: {}, attachments: [{ plan: samplePlan, segments: sampleUnderstanding.segments, coverage }] });
    expect(derived["weights-and-weighted-sums"]).toBe("engaged");
    expect(derived["activation-bias"]).toBe("engaged");

    const w = cutoverLearner(input, noneExisting(), ids());
    expect(w.progress).toEqual([]);
    expect(w.watched.map((m) => `${m.segmentIndex} ${keyOf(w, m.conceptId)}`).sort()).toEqual(
      ["3 weights-and-weighted-sums", "4 activation-bias", "4 sigmoid-function", "5 weights-and-weighted-sums", "5 activation-bias"].sort(),
    );
    expect(w.watched.every((m) => m.resourceId === "res_1" && m.watchedAt === T0)).toBe(true);
  });

  it("turns the round each Follow-up Challenge is waiting on into a due date on a Fact of its concept", () => {
    const followUps = [
      { id: "fup_1", outcomeId: "out_1", nodeId: "activation-bias", round: 1, dueAt: "2026-09-04T10:00:00.000Z", status: "done" },
      { id: "fup_2", outcomeId: "out_1", nodeId: "activation-bias", round: 2, dueAt: "2026-09-14T10:00:00.000Z", status: "scheduled" },
      { id: "fup_3", outcomeId: "out_1", nodeId: "activation-function", round: 1, dueAt: "2026-09-20T10:00:00.000Z", status: "scheduled" },
      // Re-opened: nothing is due until it's shown again.
      { id: "fup_4", outcomeId: "out_1", nodeId: "output-interpretation", round: 1, dueAt: "2026-09-04T10:00:00.000Z", status: "reopened" },
    ];
    const w = cutoverLearner(legacy({ followUps }), noneExisting(), ids());

    const bias = w.map.concepts.find((c) => c.key === "activation-bias")!;
    const fn = w.map.concepts.find((c) => c.key === "activation-function")!;
    // With no Facts of its own yet, a concept gets one: the neutral definition where the video gave one, the outcome's framing otherwise.
    expect(w.map.facts.map((f) => [f.conceptId, f.key, f.statement])).toEqual([
      [bias.id, "activation-bias#statement", sampleUnderstanding.concepts.find((c) => c.id === "activation-bias")!.description],
      [fn.id, "activation-function#statement", samplePlan.map.nodes.find((n) => n.id === "activation-function")!.description],
    ]);
    expect(w.dueDates.map((d) => [w.map.facts.find((f) => f.id === d.factId)!.conceptId, d.round, d.dueAt, d.source])).toEqual([
      [bias.id, 2, "2026-09-14T10:00:00.000Z", { kind: "migration", followUpId: "fup_2" }],
      [fn.id, 1, "2026-09-20T10:00:00.000Z", { kind: "migration", followUpId: "fup_3" }],
    ]);
    expect(w.map.log.filter((e) => e.type === "FactAdded")).toHaveLength(2);
  });

  it("puts the due date on every Fact the video already gave the concept, adding none", () => {
    const followUps = [{ id: "fup_1", outcomeId: "out_1", nodeId: "sigmoid-function", round: 1, dueAt: "2026-09-04T10:00:00.000Z", status: "scheduled" }];
    const w = cutoverLearner(legacy({ resources: [{ id: "res_1", externalId: sampleVideoId, understanding: sampleUnderstandingWithFacts }], followUps }), noneExisting(), ids());
    const due = w.dueDates.map((d) => w.map.facts.find((f) => f.id === d.factId)!.key).sort();
    expect(due).toEqual([`${sampleVideoId}/activation-is-sigmoid-of-sum-plus-bias`, `${sampleVideoId}/sigmoid-squashes-into-zero-one`]);
    expect(w.map.facts.some((f) => f.key.endsWith("#statement"))).toBe(false);
  });

  it("adds nothing when run again over what it stored", () => {
    const input = legacy({
      outcomes: [
        {
          ...legacy().outcomes[0]!,
          progress: {
            "pixel-to-digit-forward-pass": { state: "engaged", evidenceIds: ["evd_g"], updatedAt: T0 },
            "activation-bias": { state: "demonstrated", evidenceIds: ["evd_1"], updatedAt: T0 },
          },
        },
      ],
      attachments: [{ id: "att_1", outcomeId: "out_1", resourceId: "res_1", coverage: [[0, 1241]], updatedAt: T0 }],
      ledger: [{ conceptId: "activation-bias", label: "Bias", state: "demonstrated", evidenceIds: ["evd_1"], outcomeId: "out_1", reachedAt: T0 }],
      followUps: [{ id: "fup_1", outcomeId: "out_1", nodeId: "activation-bias", round: 1, dueAt: T0, status: "scheduled" }],
    });
    const first = cutoverLearner(input, noneExisting(), ids());
    expect(first.map.concepts.length && first.progress.length && first.watched.length && first.map.facts.length && first.dueDates.length && first.goalHistory.length).toBeTruthy();

    const again = cutoverLearner(input, afterCutover(noneExisting(), first), ids());
    expect(again).toEqual({ map: { concepts: [], edges: [], facts: [], chains: [], links: [], log: [] }, goalHistory: [], progress: [], watched: [], dueDates: [] });
  });

  it("drops supports edges and keeps only prerequisite and part-of", () => {
    const w = cutoverLearner(legacy(), noneExisting(), ids());
    const edges = w.map.edges.map((e) => `${keyOf(w, e.fromConceptId)} ${e.type} ${keyOf(w, e.toConceptId)}`).sort();
    expect(edges).toEqual(
      [
        "artificial-neuron part-of network-architecture",
        "weights-and-weighted-sums prerequisite sigmoid-function",
        "matrix-multiplication prerequisite matrix-vector-forward-pass",
        "weights-and-weighted-sums part-of matrix-vector-forward-pass",
        "activation-bias part-of matrix-vector-forward-pass",
        "sigmoid-function part-of matrix-vector-forward-pass",
      ].sort(),
    );
  });
});

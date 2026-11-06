import { describe, expect, it } from "vitest";
import { anotherPassFor, closeOffer, conversationEvidence, demonstratedReadiness, type BarEvidence, type CloseConcept } from "./demonstrated";
import type { ProgressState } from "./schemas";

const DAY = 24 * 60 * 60 * 1000;
const at = (days: number) => new Date(Date.UTC(2026, 9, 1) + days * DAY).toISOString();

/** A clean practice answer: right, unprompted, after a gap, sure of it. */
const answer = (factId: string, days: number, patch: Partial<BarEvidence> = {}): BarEvidence => ({
  factId,
  mode: "recall",
  verdict: "it",
  gut: "sure",
  hintRung: 0,
  recent: false,
  misconception: null,
  sessionId: `prc_${days}`,
  at: at(days),
  ...patch,
});

describe("The Demonstrated bar: Spot the mistake", () => {
  it("counts as the Fact's latest answer: a miss holds the Fact, a clean one releases it", () => {
    const earned = answer("f1", 2, { mode: "composition" });
    const missed = demonstratedReadiness({ metFactIds: ["f1"], evidence: [earned, answer("f1", 3, { mode: "mistake", verdict: "notquite" })], openWrongIdeas: [] });
    expect(missed).toEqual({ ready: false, holding: [{ kind: "fact", factId: "f1", why: "missed" }] });
    const landed = demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 1, { mode: "recall", verdict: "partly" }), earned, answer("f1", 3, { mode: "mistake" })], openWrongIdeas: [] });
    expect(landed).toEqual({ ready: true, path: "composition" });
  });

  it("never earns a structural path: not alone, and not as a spaced recall", () => {
    const alone = demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2, { mode: "mistake" }), answer("f1", 5, { mode: "mistake" })], openWrongIdeas: [] });
    expect(alone).toEqual({ ready: false, holding: [{ kind: "structure" }] });
    const withRecall = demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2), answer("f1", 5, { mode: "mistake" })], openWrongIdeas: [] });
    expect(withRecall).toEqual({ ready: false, holding: [{ kind: "structure" }] });
  });
});

describe("The Demonstrated bar: every met Fact after a gap", () => {
  it("is ready once every met Fact's latest answer came back after a gap and a chain used the concept", () => {
    const r = demonstratedReadiness({ metFactIds: ["f1", "f2"], evidence: [answer("f1", 2), answer("f2", 3, { mode: "composition" })], openWrongIdeas: [] });
    expect(r).toEqual({ ready: true, path: "composition" });
  });

  it("holds while a met Fact has no answer yet", () => {
    const r = demonstratedReadiness({ metFactIds: ["f1", "f2"], evidence: [answer("f1", 2, { mode: "composition" })], openWrongIdeas: [] });
    expect(r).toEqual({ ready: false, holding: [{ kind: "fact", factId: "f2", why: "unanswered" }] });
  });

  it("never counts a recent answer, a worked step, or a guess", () => {
    const chain = answer("f0", 1, { mode: "composition" });
    const holds = (patch: Partial<BarEvidence>) => demonstratedReadiness({ metFactIds: ["f0", "f1"], evidence: [chain, answer("f1", 2, patch)], openWrongIdeas: [] });
    expect(holds({ recent: true })).toEqual({ ready: false, holding: [{ kind: "fact", factId: "f1", why: "recent" }] });
    expect(holds({ hintRung: 3 })).toEqual({ ready: false, holding: [{ kind: "fact", factId: "f1", why: "worked-step" }] });
    expect(holds({ gut: "guessing" })).toEqual({ ready: false, holding: [{ kind: "fact", factId: "f1", why: "guessing" }] });
    expect(holds({ verdict: "partly" })).toEqual({ ready: false, holding: [{ kind: "fact", factId: "f1", why: "missed" }] });
  });

  it("counts a Nutshell as recalled again in a later sitting, but never as a structural piece alone", () => {
    const later = answer("f1", 4, { mode: "nutshell" });
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2), later], openWrongIdeas: [] })).toEqual({ ready: true, path: "spaced-recalls" });
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: [later], openWrongIdeas: [] })).toEqual({ ready: false, holding: [{ kind: "structure" }] });
  });

  it("counts an answer that took a nudge short of the worked step", () => {
    const r = demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2, { hintRung: 2, mode: "composition" })], openWrongIdeas: [] });
    expect(r).toEqual({ ready: true, path: "composition" });
  });

  it("lets the latest answer decide, whichever way it goes", () => {
    const chain = answer("f0", 1, { mode: "composition" });
    const missedLast = demonstratedReadiness({ metFactIds: ["f0", "f1"], evidence: [chain, answer("f1", 2), answer("f1", 5, { verdict: "notquite" })], openWrongIdeas: [] });
    expect(missedLast).toEqual({ ready: false, holding: [{ kind: "fact", factId: "f1", why: "missed" }] });
    // Out of order on the way in: time decides, not position.
    const heldLast = demonstratedReadiness({ metFactIds: ["f0", "f1"], evidence: [answer("f1", 5), chain, answer("f1", 2, { verdict: "notquite" })], openWrongIdeas: [] });
    expect(heldLast).toEqual({ ready: true, path: "composition" });
  });

  it("never counts an Edge Finding answer, as the Fact's answer or as the structural piece", () => {
    const edge = (factId: string, days: number) => answer(factId, days, { mode: "discrimination", diagnostic: true });
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: [edge("f1", 2)], openWrongIdeas: [] })).toEqual({
      ready: false,
      holding: [{ kind: "fact", factId: "f1", why: "unanswered" }],
    });
    // A later Edge Finding answer doesn't become the latest answer, nor supply the tell-apart piece.
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2), edge("f1", 3)], openWrongIdeas: [] })).toEqual({
      ready: false,
      holding: [{ kind: "structure" }],
    });
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2, { verdict: "notquite" }), edge("f1", 3)], openWrongIdeas: [] })).toEqual({
      ready: false,
      holding: [{ kind: "fact", factId: "f1", why: "missed" }],
    });
  });

  it("is never ready with nothing met", () => {
    expect(demonstratedReadiness({ metFactIds: [], evidence: [], openWrongIdeas: [] }).ready).toBe(false);
  });
});

describe("The Demonstrated bar: one structural piece per concept", () => {
  it("takes a chain first, then telling it apart, then two spaced recalls", () => {
    const both = [answer("f1", 2, { mode: "discrimination" }), answer("f1", 3, { mode: "composition" })];
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: both, openWrongIdeas: [] })).toEqual({ ready: true, path: "composition" });
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2, { mode: "discrimination" })], openWrongIdeas: [] })).toEqual({ ready: true, path: "discrimination" });
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2), answer("f1", 4)], openWrongIdeas: [] })).toEqual({ ready: true, path: "spaced-recalls" });
  });

  it("needs the two recalls in separate sittings, a gap apart", () => {
    const sameSitting = [answer("f1", 2, { sessionId: "prc_a" }), answer("f1", 2.01, { sessionId: "prc_a" })];
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: sameSitting, openWrongIdeas: [] })).toEqual({ ready: false, holding: [{ kind: "structure" }] });
    const sameDay = [answer("f1", 2, { sessionId: "prc_a" }), answer("f1", 2.2, { sessionId: "prc_b" })];
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: sameDay, openWrongIdeas: [] })).toEqual({ ready: false, holding: [{ kind: "structure" }] });
  });

  it("only counts a structural piece that itself came back after a gap, unaided", () => {
    const shaky = [answer("f1", 1, { mode: "composition", gut: "guessing" }), answer("f1", 3)];
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence: shaky, openWrongIdeas: [] })).toEqual({ ready: false, holding: [{ kind: "structure" }] });
  });

  it("counts a chain that used the concept through a Fact met elsewhere", () => {
    // f9 belongs to this concept's evidence but isn't one it requires; a chain through it still uses the concept.
    const r = demonstratedReadiness({ metFactIds: ["f1"], evidence: [answer("f1", 2), answer("f9", 3, { mode: "composition" })], openWrongIdeas: [] });
    expect(r).toEqual({ ready: true, path: "composition" });
  });
});

describe("The Demonstrated bar: an open wrong idea", () => {
  it("holds the offer and names the wrong idea", () => {
    const evidence = [answer("f1", 2, { mode: "composition" })];
    expect(demonstratedReadiness({ metFactIds: ["f1"], evidence, openWrongIdeas: ["Softmax picks the single biggest score"] })).toEqual({
      ready: false,
      holding: [{ kind: "wrong-idea", belief: "Softmax picks the single biggest score" }],
    });
  });

  it("holds while a met Fact's latest answer still shows a wrong idea", () => {
    const evidence = [answer("f0", 1, { mode: "composition" }), answer("f1", 2, { verdict: "notquite", misconception: "Weights can go negative" })];
    expect(demonstratedReadiness({ metFactIds: ["f0", "f1"], evidence, openWrongIdeas: [] })).toEqual({
      ready: false,
      holding: [
        { kind: "fact", factId: "f1", why: "missed" },
        { kind: "wrong-idea", belief: "Weights can go negative" },
      ],
    });
  });
});

describe("Give it another pass?", () => {
  const since = at(0);
  const miss = (factId: string, days: number, patch: Partial<BarEvidence> = {}) => answer(factId, days, { verdict: "notquite", gut: "think-so", ...patch });

  it("follows a confident miss on a Demonstrated concept", () => {
    expect(anotherPassFor({ demonstratedAt: since, sessionId: "prc_5", evidence: [miss("f1", 5, { gut: "sure" })] })).toBe("confident");
  });

  it("follows a second miss since it was Demonstrated", () => {
    expect(anotherPassFor({ demonstratedAt: since, sessionId: "prc_5", evidence: [miss("f1", 5)] })).toBeNull();
    expect(anotherPassFor({ demonstratedAt: since, sessionId: "prc_5", evidence: [miss("f2", 3), miss("f1", 5)] })).toBe("repeated");
  });

  it("forgets misses from before it was Demonstrated, and an edge reads as a miss", () => {
    expect(anotherPassFor({ demonstratedAt: at(4), sessionId: "prc_5", evidence: [miss("f2", 3), miss("f1", 5)] })).toBeNull();
    expect(anotherPassFor({ demonstratedAt: since, sessionId: "prc_5", evidence: [miss("f2", 3), miss("f1", 5, { verdict: "edge" })] })).toBe("repeated");
  });

  it("is asked only at the close of the session that missed", () => {
    expect(anotherPassFor({ demonstratedAt: since, sessionId: "prc_9", evidence: [miss("f2", 3), miss("f1", 5)] })).toBeNull();
  });

  it("is not a confident miss when the answer half-landed", () => {
    expect(anotherPassFor({ demonstratedAt: since, sessionId: "prc_5", evidence: [miss("f1", 5, { verdict: "partly", gut: "sure" })] })).toBeNull();
  });
});

describe("An Evidence Conversation is evidence, not a shortcut", () => {
  const met = [
    { id: "w1", conceptKey: "weights", metAt: at(0) },
    { id: "w2", conceptKey: "weights", metAt: at(4.9) },
    { id: "b1", conceptKey: "bias", metAt: at(0) },
    { id: "x1", conceptKey: "activation", metAt: at(0) },
  ];
  const read = {
    demonstrated: [
      { nodeId: "weights", strength: "strong" as const },
      { nodeId: "bias", strength: "emerging" as const },
    ],
    misconceptions: [{ nodeId: "activation", belief: "Activations are just weights" }, { nodeId: null, belief: "Unplaced" }],
  };

  it("writes an answer on each met Fact of the concepts it read, recent when just met", () => {
    const rows = conversationEvidence(read, met, at(5));
    expect(rows).toEqual([
      { factId: "w1", mode: "recall", verdict: "it", gut: null, hintRung: 0, recent: false, misconception: null },
      { factId: "w2", mode: "recall", verdict: "it", gut: null, hintRung: 0, recent: true, misconception: null },
      { factId: "b1", mode: "recall", verdict: "partly", gut: null, hintRung: 0, recent: false, misconception: null },
      { factId: "x1", mode: "recall", verdict: "notquite", gut: null, hintRung: 0, recent: false, misconception: "Activations are just weights" },
    ]);
  });

  it("counts toward the bar like any answer, but cannot reach Demonstrated on its own", () => {
    const rows = conversationEvidence(read, met, at(5)).map((r) => ({ ...r, sessionId: "evd_1", at: at(5) }));
    expect(demonstratedReadiness({ metFactIds: ["w1"], evidence: rows.filter((r) => r.factId === "w1"), openWrongIdeas: [] })).toEqual({ ready: false, holding: [{ kind: "structure" }] });
  });
});

describe("The offer at a Practice Session's close", () => {
  const concept = (key: string, state: ProgressState, evidence: BarEvidence[], extra: Partial<CloseConcept> = {}): CloseConcept => ({
    key,
    label: key.toUpperCase(),
    state,
    stateSince: at(0),
    metFactIds: [`${key}1`],
    evidence,
    openWrongIdeas: [],
    ...extra,
  });

  it("offers Demonstrated on the ready concepts, with the path that earned each", () => {
    const offer = closeOffer("prc_5", [
      concept("a", "engaged", [answer("a1", 5, { mode: "discrimination", sessionId: "prc_5" })]),
      concept("b", "engaged", [answer("b1", 5, { recent: true, sessionId: "prc_5" })]),
    ]);
    expect(offer).toEqual({ demonstrated: [{ key: "a", label: "A", path: "discrimination" }], heldBack: [], anotherPass: [] });
  });

  it("keeps an existing Demonstrated as it is, and offers another pass after a confident miss", () => {
    const offer = closeOffer("prc_5", [concept("a", "demonstrated", [answer("a1", 5, { verdict: "notquite", sessionId: "prc_5" })])]);
    expect(offer).toEqual({ demonstrated: [], heldBack: [], anotherPass: [{ key: "a", label: "A", why: "confident" }] });
  });

  it("says when a wrong idea is all that holds the offer back", () => {
    const ready = [answer("a1", 5, { mode: "composition", sessionId: "prc_5" })];
    const offer = closeOffer("prc_5", [
      concept("a", "engaged", ready, { openWrongIdeas: ["Bigger is always better"] }),
      concept("b", "engaged", [answer("b1", 5, { recent: true, sessionId: "prc_5" })], { openWrongIdeas: ["Order doesn't matter"] }),
    ]);
    expect(offer).toEqual({ demonstrated: [], heldBack: [{ key: "a", label: "A", beliefs: ["Bigger is always better"] }], anotherPass: [] });
  });

  it("is null when there is nothing to offer", () => {
    expect(closeOffer("prc_5", [concept("a", "in-view", [])])).toBeNull();
  });
});

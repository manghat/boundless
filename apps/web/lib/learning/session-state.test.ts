import { describe, expect, it } from "vitest";
import { derivative } from "@/lib/interactives/fixtures/prototype";
import { interactive } from "./schemas";
import { readPracticeState } from "./practice-store";
import { readUntangleState } from "./untangle-store";
import type { PracticeState } from "./practice";
import type { UntangleState } from "./untangle";

const stop = {
  key: "softmax",
  label: "Softmax",
  definition: "Turns scores into weights that add up to one.",
  why: "It shares attention out.",
  role: "core" as const,
  facts: [{ slug: "sum-one", statement: "Softmax weights add up to one.", premises: [], hunch: "What do the weights add up to?" }],
};
const judgement = { verdict: "partly" as const, held: ["Positive."], missing: ["Sum."], creditedMove: null, misconception: "it picks a winner", reply: "Close.", quote: null, contrast: "What if two tie?", repair: null };
const moment = { lean: "You leaned on the biggest score.", start: "Queries start right there." };

/** A Practice Session with every field, the later optional ones included. */
const practice: PracticeState = {
  id: "prc_1",
  outcomeId: "out_1",
  outcomeLabel: "Explain attention",
  status: "closed",
  facts: [
    {
      id: "f1",
      conceptKey: "softmax",
      conceptLabel: "Softmax",
      statement: "Softmax weights add up to one.",
      recent: false,
      outcomeId: "out_2",
      mode: "discrimination",
      contrast: { label: "Sigmoid", definition: null },
      with: [{ id: "f2", conceptKey: "scores", conceptLabel: "Scores", statement: "A score is a dot product.", recent: true }],
    },
  ],
  items: [
    { factIds: ["f1"], mode: "discrimination", problem: { question: "A shop splits a tip.", hints: ["a", "b", "c"] }, rung: 2, answer: { answer: "x", thinking: "y", gut: "sure", dontKnow: false }, judgement },
    { factIds: ["f1"], mode: "recall", problem: null, rung: 0, answer: null, judgement: null },
  ],
  moment,
  stoppedFor: null,
  band: 3.4,
  entry: { kind: "map", concepts: ["Softmax"] },
  coldStart: true,
  plan: [stop],
  closedIdle: false,
  offer: { demonstrated: [{ key: "softmax", label: "Softmax", path: "discrimination" }], heldBack: [], anotherPass: [{ key: "x", label: "X", why: "confident" }] },
  offerAnswer: { demonstrated: ["softmax"], anotherPass: [] },
};

/** An Untangle with every field, the later optional ones included. */
const untangle: UntangleState = {
  id: "unt_1",
  outcomeId: "out_1",
  outcomeLabel: "Explain attention",
  status: "lesson",
  edge: {
    parts: [{ key: "softmax", label: "Softmax", definition: "d", why: "w", role: "core", questions: [{ factSlug: "edge-softmax", fact: "f", question: "q", options: ["a", "b"], answer: 1 }] }],
    answers: [{ partKey: "softmax", factSlug: "edge-softmax", choice: null, thinking: "" }],
    skipped: false,
  },
  gaps: [{ key: "p/g1", kind: "prerequisite", title: "t", description: "d", closureTarget: "c", conceptKey: null, back: { attachmentId: "att_1", at: 252 } }],
  routes: [{ version: 1, stops: [stop] }],
  confirmed: true,
  dropped: ["queries"],
  steps: [
    {
      stopKey: "softmax",
      factSlug: "sum-one",
      hunch: { prompt: "What do they add up to?", answer: "one?" },
      teaching: { resolution: "r", fact: "f", because: "b", steps: [{ head: "h", body: "b" }], check: { question: "q", vocab: ["weights"] } },
      check: { answer: "a", thinking: "t", gut: null, dontKnow: true },
      judgement: { ...judgement, verdict: "edge" },
      contrast: { question: "q", answer: null, outcome: null, fix: null },
      dispute: { status: "asked", reply: null },
      angle: "interactive",
      interactive: interactive.parse(derivative),
    },
    {
      stopKey: "softmax",
      factSlug: "sum-one",
      hunch: { prompt: "What do they add up to?", answer: "" },
      teaching: { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q", vocab: [] } },
      check: null,
      judgement: null,
      angle: "interactive",
      interactiveDropped: "teachingcheck: the readout is wrong",
      asked: "play",
    },
    {
      stopKey: "softmax",
      factSlug: "sum-one",
      hunch: { prompt: "What do they add up to?", answer: "" },
      teaching: { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q", vocab: [] } },
      check: null,
      judgement: null,
      angle: "interactive",
      instead: "picture",
    },
  ],
  moment: null,
  held: { softmax: "engaged" },
  known: [{ key: "softmax", label: "Softmax" }],
  stoppedFor: "ceiling",
  offerSettled: null,
  heldCold: ["scores"],
};

/** Strip the fields added after launch, as an older row would lack them. */
function older<T extends object>(state: T, keys: string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(state).filter(([k]) => !keys.includes(k)));
}

describe("stored session state, read back", () => {
  it("a Practice Session reads back exactly as it was stored", () => {
    expect(readPracticeState(JSON.parse(JSON.stringify(practice)))).toEqual(practice);
  });

  it("an older Practice Session, without the later fields, still loads", () => {
    const old = older(practice, ["band", "entry", "coldStart", "plan", "closedIdle", "offer", "offerAnswer"]);
    expect(readPracticeState(old)).toEqual(old);
  });

  it("an Untangle reads back exactly as it was stored", () => {
    expect(readUntangleState(JSON.parse(JSON.stringify(untangle)))).toEqual(untangle);
  });

  it("an older Untangle, without the later fields, still loads", () => {
    const old = older(untangle, ["edge", "gaps", "heldCold"]);
    old.steps = [older(untangle.steps[0]!, ["contrast", "dispute", "interactive"])];
    expect(readUntangleState(old)).toEqual(old);
  });

  it("an Untangle from before interactives, its angles and controls as they were then, still loads", () => {
    const step = older(untangle.steps[0]!, ["interactive", "interactiveDropped", "instead"]);
    const before = { ...untangle, steps: [{ ...step, angle: "picture" }, { ...step, angle: "contrasting-case", asked: "example" }] };
    expect(readUntangleState(JSON.parse(JSON.stringify(before)))).toEqual(before);
  });

  it("a state past the model's size limits still loads: stored state isn't held to what the model may write", () => {
    const fact = (n: number) => ({ slug: `f${n}`, statement: "s", premises: [], hunch: "h" });
    const wideStop = { ...stop, facts: [1, 2, 3, 4].map(fact) };
    const fivePlusSteps = [1, 2, 3, 4, 5].map((n) => ({ head: `h${n}`, body: "b" }));
    const wide: UntangleState = {
      ...untangle,
      edge: { ...untangle.edge!, parts: [{ ...untangle.edge!.parts![0]!, questions: [1, 2, 3].map((n) => ({ factSlug: `e${n}`, fact: "f", question: "q", options: ["a", "b", "c", "d", "e"], answer: 0 })) }] },
      routes: [{ version: 1, stops: [wideStop] }],
      steps: [{ ...untangle.steps[0]!, teaching: { ...untangle.steps[0]!.teaching!, steps: fivePlusSteps } }],
    };
    expect(readUntangleState(JSON.parse(JSON.stringify(wide)))).toEqual(wide);
    const widePractice: PracticeState = {
      ...practice,
      plan: [wideStop],
      items: [{ ...practice.items[0]!, problem: { question: "q", hints: ["a", "b", "c", "d"] } }, { ...practice.items[0]!, problem: { question: "q", hints: ["a"] } }],
    };
    expect(readPracticeState(JSON.parse(JSON.stringify(widePractice)))).toEqual(widePractice);
  });

  it("refuses a state that isn't one", () => {
    expect(() => readPracticeState({ id: "prc_1" })).toThrow();
    expect(() => readUntangleState({ ...untangle, status: "somewhere" })).toThrow();
  });
});

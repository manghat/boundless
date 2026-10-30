/**
 * Stored Untangle steps load whether they were written before options or with
 * them (spec #229): the option fields are optional, so an old step parses
 * unchanged and a new one keeps every field it was written with.
 */
import { describe, expect, it } from "vitest";
import { factEvidence, untangleState } from "./schemas";

/** An Untangle mid-lesson as stored before options: an open-answer check, judged, with a contrast. */
const beforeOptions = {
  id: "unt_old",
  outcomeId: "out_1",
  outcomeLabel: "Explain attention",
  status: "lesson",
  edge: null,
  routes: [
    {
      version: 1,
      stops: [
        {
          key: "softmax",
          label: "Softmax",
          definition: "Turns scores into weights that sum to one.",
          why: "It shares attention out.",
          role: "core",
          facts: [{ slug: "positive", statement: "Softmax makes every weight positive.", premises: [], hunch: "What sign can a weight have?" }],
        },
      ],
    },
  ],
  confirmed: true,
  dropped: [],
  steps: [
    {
      stopKey: "softmax",
      factSlug: "positive",
      hunch: { prompt: "What sign can a weight have?", answer: "Any sign, I think" },
      teaching: {
        resolution: "Every weight comes out positive.",
        fact: "Softmax makes every weight positive.",
        because: "It raises e to each score, and e to anything is positive.",
        steps: [{ head: "Exponentiate", body: "e^x is above zero for every x." }],
        check: { question: "Why can't a weight be negative?", vocab: ["exponent"] },
      },
      check: { answer: "Because scores are positive", thinking: "", gut: "think-so", dontKnow: false },
      judgement: {
        verdict: "notquite",
        held: [],
        missing: ["Scores can be negative; the exponent makes the weight positive."],
        creditedMove: null,
        misconception: "scores are always positive",
        reply: "Scores can be negative. It's the exponent that makes each weight positive.",
        quote: null,
        contrast: "If a score is -2, what is its weight before dividing?",
        repair: null,
        lost: false,
        needsFoundation: null,
      },
      contrast: { question: "If a score is -2, what is its weight before dividing?", answer: "Still positive", outcome: "broke", fix: "e^-2 is about 0.14." },
      angle: "worked-example",
    },
  ],
  moment: null,
  held: {},
  known: [],
  stoppedFor: null,
  offerSettled: null,
  detours: [],
  goal: [],
};

describe("stored Untangle steps", () => {
  it("loads a step stored before options exactly as it was", () => {
    expect(untangleState.parse(beforeOptions)).toEqual(beforeOptions);
  });

  it("keeps the options, the right one, each option's wrong idea and reply, and every pick", () => {
    const [old] = beforeOptions.steps;
    const withOptions = {
      ...beforeOptions,
      steps: [
        {
          ...old,
          hunch: { prompt: "What sign can a weight have?", answer: null, options: ["Only positive", "Any sign", "Only negative"], pick: 1 },
          teaching: {
            ...old!.teaching,
            check: {
              question: "A score is -3. What sign is its weight?",
              vocab: ["exponent"],
              options: [
                { text: "Negative, like the score", wrongIdea: "the weight keeps the score's sign", reply: "The exponent makes it positive, whatever the score." },
                { text: "Positive", wrongIdea: null, reply: "Right: e to any power is above zero." },
                { text: "Zero", wrongIdea: "negative scores are dropped", reply: "Nothing is dropped; a low score gets a small weight." },
              ],
              right: 1,
            },
          },
          check: { answer: "", thinking: "e to the minus three is small", gut: "sure", dontKnow: false, pick: 0 },
          contrast: {
            question: "Two scores, -1 and -5. Which weight is bigger?",
            answer: null,
            outcome: "broke",
            fix: "e^-1 beats e^-5, and both are positive.",
            options: ["The one for -1", "The one for -5", "Neither, both are zero"],
            right: 0,
            pick: 0,
            thinking: "less negative means bigger",
          },
          ownWords: false,
        },
        {
          ...old,
          check: { answer: "It exponentiates first", thinking: "", gut: null, dontKnow: false, pick: null },
          ownWords: true,
        },
      ],
    };
    expect(untangleState.parse(withOptions)).toEqual(withOptions);
  });
});

describe("evidence for a Fact", () => {
  const base = {
    factSlug: "positive",
    stopKey: "softmax",
    outcomeId: "out_1",
    mode: "recall",
    verdict: "notquite",
    gut: "sure",
    hintRung: 0,
    recent: true,
    cameToMindUnprompted: false,
    misconception: null,
  };

  it("loads evidence from before options without the new fields", () => {
    expect(factEvidence.parse(base)).toEqual(base);
  });

  it("keeps the picked option, the recorded wrong idea and how it was answered", () => {
    const picked = { ...base, pickedOption: "Negative, like the score", wrongIdea: "the weight keeps the score's sign", answered: "options" };
    expect(factEvidence.parse(picked)).toEqual(picked);
    const ownWords = { ...base, verdict: "it", pickedOption: null, wrongIdea: null, answered: "own-words" };
    expect(factEvidence.parse(ownWords)).toEqual(ownWords);
  });
});

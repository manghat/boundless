import { describe, expect, it } from "vitest";
import labels from "./fixtures/plain-labels.json";
import { WORDING_KIND, type WordingField } from "./steps";
import { knownWords, measureWording, negations, optionLengthRatio, rareWords, sentences, words } from "./wording";

const none = new Set<string>();

describe("plain-wording script measures", () => {
  it("counts words, numbers and contractions as words", () => {
    expect(words("Earth's axis tilts 23 degrees, doesn't it?")).toEqual(["earth's", "axis", "tilts", "23", "degrees", "doesn't", "it"]);
  });

  it("splits sentences on end punctuation, not on decimals", () => {
    expect(sentences("e is about 2.718. Why? Because it grows!")).toEqual(["e is about 2.718.", "Why?", "Because it grows!"]);
  });

  it("counts negations, contractions included", () => {
    expect(negations("Which season is warmest?")).toBe(0);
    expect(negations("Which of these is not true, except the first?")).toBe(2);
    expect(negations("Why doesn't the Sun move? There is no reason.")).toBe(2);
  });

  it("measures the option length ratio in words, longest over shortest", () => {
    expect(optionLengthRatio(["It warms", "It cools down a lot", "Nothing"])).toBe(5);
    expect(optionLengthRatio(["One two", "Three four"])).toBe(1);
    expect(optionLengthRatio([])).toBe(1);
  });

  it("finds rare words, ignoring known ones, numbers and single letters", () => {
    expect(rareWords("The perihelion and the aphelion of the orbit", none)).toEqual(["perihelion", "aphelion"]);
    expect(rareWords("The perihelion and the aphelion of the orbit", new Set(["perihelion"]))).toEqual(["aphelion"]);
    expect(rareWords("Take x to 23 and see the slope", none)).toEqual([]);
  });

  it("matches known words through a plural", () => {
    expect(rareWords("Both perihelions", new Set(["perihelion"]))).toEqual([]);
  });

  it("passes a plain check", () => {
    expect(measureWording({ kind: "check", text: "Which season is warmest where the Sun is high?" }, none).flags).toEqual([]);
  });

  it("flags a check over the field cap", () => {
    const text = "When the northern half of the planet leans in toward the Sun in June and the days there grow long and warm while the south gets short cool days, what season do people living there get?";
    const m = measureWording({ kind: "check", text }, none);
    expect(m.words).toBe(36);
    expect(m.flags).toContain("long-field");
    expect(m.flags).toContain("long-sentence");
  });

  it("flags a negation in a check or hunch, but only measures it in a teaching", () => {
    expect(measureWording({ kind: "hunch", text: "Why is it not hot in winter?" }, none).flags).toEqual(["negation"]);
    const taught = measureWording({ kind: "teaching", text: "The Sun is not closer in summer." }, none);
    expect(taught.negations).toBe(1);
    expect(taught.flags).toEqual([]);
  });

  it("flags an option over seventeen words", () => {
    expect(measureWording({ kind: "option", text: "Because the light comes in at a low angle and spreads over much more ground" }, none).flags).toEqual([]);
    expect(measureWording({ kind: "option", text: "Because the light comes in at a low angle and spreads over much more of the flat ground there" }, none).flags).toEqual(["long-field"]);
  });

  it("flags a reply of three sentences, or over 28 words", () => {
    expect(measureWording({ kind: "reply", text: "That's it. The tilt sets it. Well done." }, none).flags).toEqual(["long-field"]);
    expect(measureWording({ kind: "reply", text: "Not quite. Distance changes very little over the year, so the light's angle, set by the tilt of the axis, is what decides how warm each half of it gets." }, none).flags).toEqual([
      "long-sentence",
      "long-field",
    ]);
  });

  it("allows a sentence up to 25 words, in a teaching or a reply", () => {
    const s = "One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two.";
    expect(measureWording({ kind: "teaching", text: s }, none).flags).toEqual([]);
    expect(measureWording({ kind: "teaching", text: `${s.slice(0, -1)} more words now.` }, none).flags).toEqual(["long-sentence"]);
  });

  it("flags a question whose options differ more than twofold in length", () => {
    const m = measureWording({ kind: "check", text: "Why is summer warm?", options: ["Tilt", "Earth is closer to the Sun then"] }, none);
    expect(m.optionRatio).toBe(7);
    expect(m.flags).toEqual(["option-ratio"]);
  });

  it("flags more than two rare words", () => {
    expect(measureWording({ kind: "teaching", text: "The perihelion and the aphelion barely change insolation." }, none).flags).toEqual(["rare-words"]);
    expect(measureWording({ kind: "teaching", text: "The perihelion and the aphelion barely change insolation." }, new Set(["insolation"])).flags).toEqual([]);
  });

  it("reports nested clauses without flagging them", () => {
    const m = measureWording({ kind: "teaching", text: "The axis, which leans (about 23 degrees), means that light slants." }, none);
    expect(m.nested).toBe(3);
    expect(m.flags).toEqual([]);
  });
});

type Labelled = { key: string; field: WordingField; text: string; options?: string[]; judgeFails: boolean; label: "plain" | "effortful"; note?: string };

describe("calibration against hand labels (#239)", () => {
  // 40 items from the 2026-11-01 eval run, labelled plain or effortful by hand.
  const labelled = labels as Labelled[];

  it("agrees with the hand labels on at least 80% of items, script and judge together", () => {
    // The Facts aren't kept with the labels, so every labelled word counts as known: rare words aren't calibrated here.
    const known = knownWords(...labelled.map((l) => l.text));
    const agree = labelled.filter((l) => {
      const kind = WORDING_KIND[l.field];
      const m = measureWording({ kind, text: l.text, ...(kind !== "option" && l.options ? { options: l.options } : {}) }, known);
      return (m.flags.length > 0 || l.judgeFails) === (l.label === "effortful");
    });
    expect(labelled).toHaveLength(40);
    expect(agree.length / labelled.length).toBeGreaterThanOrEqual(0.8);
  });
});

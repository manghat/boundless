import { describe, expect, it } from "vitest";
import { taughtTexts, untaughtNote, untaughtTerms } from "./check-terms";
import type { TeachingWords } from "./schemas";
import type { UntangleContext } from "./untangle";

const check = (question: string, options: string[] = [], vocab: string[] = []) => ({ question, vocab, options: options.map((text) => ({ text })) });

describe("untaught terms in a check (#250)", () => {
  it("names a function symbol the teaching never used", () => {
    // The miss in untangle-2026-11-03-wording-calibrated.md.
    const q = "A function f(x) has a derivative formula that outputs 50 when x = 3. What does this tell you about the graph of e^x at that same point?";
    expect(untaughtTerms(check(q), ["On eˣ, the slope at any point equals the height there."])).toEqual(["f(x)"]);
  });

  it("lets a symbol through once the teaching used it, with any argument", () => {
    expect(untaughtTerms(check("What is f(x) when x = 3?"), ["Write the curve as f(x) = eˣ."])).toEqual([]);
    expect(untaughtTerms(check("What is f(x) when x = 3?"), ["Here f(2) = 7.4."])).toEqual([]);
    // A derivative's prime is its own symbol: f taught doesn't teach f'.
    expect(untaughtTerms(check("What is f'(x) when x = 3?"), ["Write the curve as f(x) = eˣ."])).toEqual(["f'(x)"]);
  });

  it("names Leibniz notation and other symbols the teaching didn't show", () => {
    expect(untaughtTerms(check("What is dy/dx at x = 0?"), ["The slope at 0 is 1."])).toEqual(["dy/dx"]);
    expect(untaughtTerms(check("What is Δx here?"), ["Step along by a small amount."])).toEqual(["Δx"]);
    expect(untaughtTerms(check("What is dy/dx at x = 0?"), ["We write the slope as dy / dx."])).toEqual([]);
  });

  it("reads symbols in the options too", () => {
    expect(untaughtTerms(check("Which is the slope?", ["It is g(x) again", "It is twice the height"]), ["Slope equals height."])).toEqual(["g(x)"]);
  });

  it("leaves everyday brackets, plurals and powers alone", () => {
    const q = "After 12 hours (half a day), which side(s) face the Sun? What is 2^x at x = 3?";
    expect(untaughtTerms(check(q), ["Earth turns once a day."])).toEqual([]);
  });

  it("names a multi-word term from the check's vocab that the teaching never used", () => {
    expect(untaughtTerms(check("What does the tangent line at x = 1 tell you?", [], ["tangent line", "slope"]), ["The slope is how steep the curve is."])).toEqual(["tangent line"]);
  });

  it("lets a multi-word term through once taught, plural or not, and ignores vocab the check doesn't use", () => {
    expect(untaughtTerms(check("What does the tangent line at x = 1 tell you?", [], ["tangent line"]), ["Tangent lines touch the curve at one point."])).toEqual([]);
    expect(untaughtTerms(check("How steep is it?", [], ["tangent line"]), ["Slope."])).toEqual([]);
    // A single word is left to the prompt: everyday words are never untaught.
    expect(untaughtTerms(check("How steep is the slope?", [], ["slope"]), ["Height."])).toEqual([]);
  });

  it("says which terms to drop for the rewrite", () => {
    expect(untaughtNote([])).toBe("");
    const note = untaughtNote(["f(x)", "tangent line"]);
    expect(note).toContain('"f(x)"');
    expect(note).toContain('"tangent line"');
    expect(note).toMatch(/hasn't (used|shown)/);
  });
});

describe("what counts as taught", () => {
  const teaching: TeachingWords = {
    resolution: "You guessed it doubles.",
    fact: "Slope tracks height.",
    because: "Each step multiplies.",
    steps: [{ head: "Start", body: "At x = 0 the height is 1." }],
    check: { question: "Q?", vocab: [], options: [] , right: 0 },
  };

  it("takes the goal, the stop, the Fact, the teaching, earlier goes and the learner's own words", () => {
    const ctx = {
      goal: "Explain why the derivative of eˣ is eˣ",
      route: [
        { key: "a", label: "Rate of change", why: "", status: "taught", facts: ["The tangent line touches once."] },
        { key: "b", label: "Ahead stop", why: "", status: "ahead", facts: ["A secret term g(x) comes later."] },
      ],
      edge: [],
      current: {
        stop: { key: "c", label: "Natural base", definition: "The base whose slope at 0 is 1." },
        fact: { slug: "f", statement: "e is the base whose slope at 0 is 1.", premises: [], hunch: "Which base?" },
        hunchAnswer: "maybe f(x)",
        check: null,
        earlier: [{ question: "Earlier check?", answer: "a", thinking: "dy/dx", taught: { angle: null, steps: ["Old step: Δx is a nudge."] } }],
      },
    } as unknown as UntangleContext;
    const all = taughtTexts(ctx, teaching).join("\n");
    for (const s of ["Explain why", "Natural base", "slope at 0 is 1", "Which base?", "maybe f(x)", "Slope tracks height", "At x = 0", "dy/dx", "Δx is a nudge", "tangent line"]) expect(all).toContain(s);
    expect(all).not.toContain("g(x)");
  });

  it("works on a bare context", () => {
    expect(taughtTexts({ goal: "Growth", current: null } as unknown as UntangleContext, teaching).join(" ")).toContain("Slope tracks height");
  });
});

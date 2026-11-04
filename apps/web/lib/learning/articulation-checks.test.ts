import { describe, expect, it } from "vitest";
import { checkAlternatives, checkLevel } from "./articulation-checks";

const shownBy = { slot: "shownBy" as const, words: "learn React", capability: "Explain when a React component re-renders", shownBy: null, purpose: null, kind: "understand" as const, current: "explaining re-renders to a teammate" };
const capability = { ...shownBy, slot: "capability" as const, shownBy: "explaining re-renders to a teammate", current: "Explain when a React component re-renders" };

describe("The articulation eval's rule checks", () => {
  it("passes 2-3 fresh Shown By demonstrations", () => {
    const r = checkAlternatives(shownBy, ["sketching the render cycle on a whiteboard", "answering a teammate's question about re-renders"]);
    expect(r.filter((c) => !c.pass)).toEqual([]);
    expect(r.every((c) => c.pass)).toBe(true);
  });

  it("flags too few, a repeat of the replaced wording, a score and a non-demonstration", () => {
    const fails = (alts: string[]) => checkAlternatives(shownBy, alts).filter((c) => !c.pass).map((c) => c.check);
    expect(fails(["sketching the render cycle on a whiteboard"])).toContain("2-3 alternatives");
    expect(fails(["Explaining re-renders to a teammate.", "sketching it out"])).toContain("none repeats the replaced wording");
    expect(fails(["passing the React quiz with a high score", "sketching it out"])).toContain("a demonstration, never a score");
    expect(fails(["a whiteboard sketch of renders", "sketching it out"])).toContain("an -ing phrase");
    expect(fails(["walking a friend through a research result", "making a video about common misconceptions"])).toContain("keeps the learner's topic");
    expect(fails(["walking a friend through a research result", "sketching re-renders out"])).not.toContain("keeps the learner's topic");
    expect(fails(["writing notes on re-renders in your pull request", "sketching re-renders out"])).toContain("in the learner's voice (no you/your)");
  });

  it("checks rewordings for an observable verb, length and the learner's content", () => {
    const fails = (alts: string[]) => checkAlternatives(capability, alts).filter((c) => !c.pass).map((c) => c.check);
    expect(fails(["Walk a teammate through why a React component re-renders", "Point out what makes a component re-render"])).toEqual([]);
    expect(fails(["Understand React re-renders deeply", "Point out what makes a component re-render"])).toContain("an observable verb");
    expect(fails(["Explain to a colleague in a careful and patient way exactly why and when a single React component decides to re-render itself", "Point out re-renders"])).toContain("under 14 words");
    expect(fails(["Bake a sourdough loaf", "Point out what makes a component re-render"])).toContain("keeps the learner's content");
  });

  it("checks a re-read level against the accepted kinds", () => {
    expect(checkLevel(["understand"], "understand")).toEqual([{ check: "kind accepted", pass: true, detail: "understand" }]);
    expect(checkLevel(["understand", "apply"], "create")[0]!.pass).toBe(false);
  });
});

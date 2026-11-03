import { describe, expect, it } from "vitest";
import { callFromPick, optionFaultNotes, optionSetFaults, shuffleOptions, type ChoiceSet } from "./options";

const set = (over: Partial<ChoiceSet> = {}): ChoiceSet => ({
  options: [
    { text: "They all become positive", wrongIdea: null, reply: "Yes: e to anything is positive." },
    { text: "The biggest one wins it all", wrongIdea: "softmax picks a single winner", reply: "No: every score keeps a share." },
    { text: "The negative one stays below 0", wrongIdea: "softmax keeps the signs", reply: "No: e to a negative is still positive." },
  ],
  right: 0,
  ...over,
});

describe("the option-set check", () => {
  it("passes a fair set", () => {
    expect(optionSetFaults(set())).toEqual([]);
  });

  it("rejects a set whose right option is noticeably the longest", () => {
    const options = set().options.map((o, i) => (i === 0 ? { ...o, text: "They all become positive numbers, because e raised to any power is above zero" } : o));
    expect(optionSetFaults(set({ options }))).toContain("length-cue");
  });

  it("allows a right option a little longer than the rest", () => {
    const options = set().options.map((o, i) => (i === 0 ? { ...o, text: "They all become positive ones" } : o));
    expect(optionSetFaults(set({ options }))).toEqual([]);
  });

  it("rejects a wrong option without a wrong-idea tag", () => {
    const options = set().options.map((o, i) => (i === 2 ? { ...o, wrongIdea: " " } : o));
    expect(optionSetFaults(set({ options }))).toContain("untagged");
  });

  it("rejects duplicate options, case and spacing aside", () => {
    const options = set().options.map((o, i) => (i === 2 ? { ...o, text: "the biggest one  wins it all." } : o));
    expect(optionSetFaults(set({ options }))).toContain("duplicate");
  });

  it("rejects all of the above and none of the above", () => {
    for (const text of ["All of the above", "None of these", "Both A and B"]) {
      const options = set().options.map((o, i) => (i === 2 ? { ...o, text } : o));
      expect(optionSetFaults(set({ options }))).toContain("all-none");
    }
  });

  it("rejects too few options, too many, and a right index off the list", () => {
    expect(optionSetFaults(set({ options: set().options.slice(0, 1) }))).toContain("count");
    const five = [...set().options, ...set().options.slice(1).map((o, i) => ({ ...o, text: `${o.text} ${i}`, wrongIdea: `${o.wrongIdea} ${i}` }))];
    expect(optionSetFaults(set({ options: five }))).toContain("count");
    expect(optionSetFaults(set({ right: 3 }))).toContain("right");
    expect(optionSetFaults({ options: undefined, right: undefined })).toContain("count");
  });
});

describe("what the rewrite is told about a failed set (#250)", () => {
  it("names the over-long right option, its length and the most it may run to", () => {
    const options = set().options.map((o, i) => (i === 0 ? { ...o, text: "They all become positive numbers, because e raised to any power is above zero" } : o));
    const note = optionFaultNotes(set({ options }), ["length-cue"]);
    // Right: 77 characters; longest wrong: "The negative one stays below 0", 30; under 1.3 x 30 = 39 means at most 38.
    expect(note).toContain("Option 1");
    expect(note).toContain("77 characters");
    expect(note).toContain("30");
    expect(note).toContain("at most 38 characters");
  });

  it("says what each other fault is, and nothing when there is none", () => {
    expect(optionFaultNotes(set(), [])).toBe("");
    const options = set().options.map((o, i) => (i === 2 ? { ...o, wrongIdea: null } : o));
    expect(optionFaultNotes(set({ options }), ["untagged"])).toContain("Option 3");
    for (const f of ["count", "right", "duplicate", "all-none", "two-right"] as const) expect(optionFaultNotes(set(), [f]).length).toBeGreaterThan(10);
  });
});

describe("shuffling options", () => {
  it("moves the right index with the right option", () => {
    // A reverse order: each draw picks the last remaining slot.
    const { options, right } = shuffleOptions(set(), () => 0);
    expect(options.map((o) => o.text).sort()).toEqual(set().options.map((o) => o.text).sort());
    expect(options[right]!.text).toBe("They all become positive");
    expect(right).not.toBe(0);
  });
});

describe("the call from a pick", () => {
  const right = { pick: 0, gut: null, thinking: "" };
  const wrong = { pick: 1, gut: null, thinking: "" };

  it("calls a right pick with no thinking That's it, with the option's reply", () => {
    expect(callFromPick(set(), right, null)).toMatchObject({ verdict: "it", wrongIdea: null, reply: "Yes: e to anything is positive." });
  });

  it("keeps That's it when the thinking holds up", () => {
    const read = { rightForWrongReason: false, wrongIdeaHeld: false, missing: null, creditedMove: "tried a negative", quote: null, lost: false, needsFoundation: null };
    expect(callFromPick(set(), { ...right, thinking: "e to -1 is still positive" }, read)).toMatchObject({ verdict: "it", creditedMove: "tried a negative" });
  });

  it("lowers a right pick to Partly when the thinking shows a wrong reason, with what it missed", () => {
    const read = { rightForWrongReason: true, wrongIdeaHeld: false, missing: "Squaring isn't what softmax does.", creditedMove: null, quote: null, lost: false, needsFoundation: null };
    expect(callFromPick(set(), { ...right, thinking: "you square them" }, read)).toMatchObject({ verdict: "partly", missing: ["Squaring isn't what softmax does."], reply: "Yes: e to anything is positive." });
  });

  it("calls a wrong pick Not quite, whatever the thinking, and never raises it", () => {
    const read = { rightForWrongReason: false, wrongIdeaHeld: false, missing: null, creditedMove: "good instinct", quote: null, lost: false, needsFoundation: null };
    expect(callFromPick(set(), { ...wrong, thinking: "the biggest wins" }, read)).toMatchObject({ verdict: "notquite", reply: "No: every score keeps a share.", creditedMove: "good instinct" });
  });

  it("records a wrong pick's idea when the judge confirms it is held", () => {
    const read = { rightForWrongReason: false, wrongIdeaHeld: true, missing: null, creditedMove: null, quote: null, lost: false, needsFoundation: null };
    expect(callFromPick(set(), { ...wrong, thinking: "only the max survives" }, read).wrongIdea).toBe("softmax picks a single winner");
    expect(callFromPick(set(), { ...wrong, thinking: "only the max survives" }, { ...read, wrongIdeaHeld: false }).wrongIdea).toBeNull();
  });

  it("with no thinking, records a wrong pick's idea unless the learner was guessing", () => {
    expect(callFromPick(set(), { ...wrong, gut: "guessing" }, null).wrongIdea).toBeNull();
    expect(callFromPick(set(), { ...wrong, gut: "think-so" }, null).wrongIdea).toBe("softmax picks a single winner");
    expect(callFromPick(set(), { ...wrong, gut: "sure" }, null).wrongIdea).toBe("softmax picks a single winner");
    expect(callFromPick(set(), { ...wrong, gut: null }, null).wrongIdea).toBe("softmax picks a single winner");
  });

  it("calls I don't know the edge, a gap with no wrong idea", () => {
    expect(callFromPick(set(), { pick: null, gut: "sure", thinking: "no idea" }, null)).toMatchObject({ verdict: "edge", wrongIdea: null });
  });

  it("keeps a quote only when it is the learner's own words", () => {
    const read = { rightForWrongReason: false, wrongIdeaHeld: false, missing: null, creditedMove: null, quote: "e to minus one", lost: false, needsFoundation: null };
    expect(callFromPick(set(), { ...right, thinking: "E to minus one is a fraction" }, read).quote).toBe("e to minus one");
    expect(callFromPick(set(), { ...right, thinking: "it's a fraction" }, read).quote).toBeNull();
  });
});

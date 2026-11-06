import { describe, expect, it } from "vitest";
import {
  ADDITION_LIMIT,
  alreadySaid,
  appendLine,
  carryAdditions,
  CEILING,
  cleanAddition,
  fitsCeiling,
  hasLine,
  invitationStage,
  isPasteBack,
  lengthNote,
  liveAdditions,
  PASTE_BACK_FROM,
  recentAdditions,
  removeLine,
  saveFault,
  typedLength,
  TYPED_LIMIT,
  type AdditionStatus,
  type ContextAddition,
} from "./learner-context";

const add = (text: string): ContextAddition => ({ id: `add_${text}`, text, source: "proposal", at: "2026-11-04T00:00:00.000Z", from: null });

describe("appending a line", () => {
  it("leaves what was there byte for byte", () => {
    for (const before of ["I'm a nurse.", "two\n\nparagraphs\n", "  spaced  \r\nand CRLF\r\n"]) expect(appendLine(before, "Use Python.").startsWith(before)).toBe(true);
    expect(appendLine("", "Use Python.")).toBe("Use Python.");
  });

  it("makes the addition a line of its own", () => {
    expect(hasLine(appendLine("I'm a nurse.", "Use Python."), "Use Python.")).toBe(true);
  });
});

describe("undo takes out exactly that line", () => {
  it("restores the text as it was, whatever it ended with", () => {
    for (const before of ["I'm a nurse.", "two\n\nparagraphs\n", "trailing space ", "a\r\nb"]) expect(removeLine(appendLine(before, "Use Python."), "Use Python.")).toBe(before);
  });

  it("finds it after the learner edited around it", () => {
    const added = appendLine("I'm a nurse.", "Use Python.");
    expect(removeLine(`Night shifts.\n${added}\nAnd I like cycling.`, "Use Python.")).toBe("Night shifts.\nI'm a nurse.\nAnd I like cycling.");
  });

  it("never touches a longer line that merely contains it", () => {
    const text = "Use Python, not Java.\nUse Python.";
    expect(removeLine(text, "Use Python.")).toBe("Use Python, not Java.");
    expect(removeLine("Use Python, not Java.", "Use Python.")).toBeNull();
  });

  it("takes the appended copy when the learner also typed the same words earlier", () => {
    expect(removeLine("Use Python.\nmiddle\nUse Python.", "Use Python.")).toBe("Use Python.\nmiddle");
  });

  it("finds nothing once the learner reworded it: that line is theirs", () => {
    expect(removeLine("I'm a nurse.\nUse Python, please.", "Use Python.")).toBeNull();
  });
});

describe("an addition", () => {
  it("is one line, trimmed, or nothing", () => {
    expect(cleanAddition("  I'm on my\nphone.  ")).toBe("I'm on my phone.");
    expect(cleanAddition("   ")).toBeNull();
    expect(cleanAddition(null)).toBeNull();
    expect(cleanAddition("x".repeat(ADDITION_LIMIT + 1))).toBeNull();
  });

  it("isn't offered when the text already says it", () => {
    expect(alreadySaid("I work as a nurse.\nI'm a Nurse in Leeds.", "I'm a nurse.")).toBe(true);
    expect(alreadySaid("I'm a nurse.", "Use Python.")).toBe(false);
    expect(alreadySaid("I'm a nursery teacher.", "I'm a nurse.")).toBe(false);
    expect(alreadySaid("Is C++ fine?", "C++ (please)")).toBe(false);
  });

  it("must fit under the ceiling", () => {
    expect(fitsCeiling("x".repeat(CEILING - 6), "12345")).toBe(true);
    expect(fitsCeiling("x".repeat(CEILING - 5), "12345")).toBe(false);
    expect(fitsCeiling("x".repeat(CEILING), "1")).toBe(false);
  });
});

describe("the limits", () => {
  it("typed text stops at 6,000", () => {
    expect(saveFault("x".repeat(TYPED_LIMIT), [], 0)).toBeNull();
    expect(saveFault("x".repeat(TYPED_LIMIT + 1), [], 0)).toBe("over-typed");
    expect(saveFault("x".repeat(TYPED_LIMIT + 1), [], TYPED_LIMIT)).toBe("over-typed");
  });

  it("additions may take it past 6,000, up to the ceiling", () => {
    const line = "y".repeat(200);
    const text = appendLine("x".repeat(TYPED_LIMIT), line);
    expect(typedLength(text, [add(line)])).toBe(TYPED_LIMIT);
    expect(saveFault(text, [add(line)], text.length)).toBeNull();
    expect(saveFault(`${text}z`, [add(line)], text.length)).toBe("over-typed");
  });

  it("an edit that doesn't grow the text is never blocked below the ceiling", () => {
    const stored = "x".repeat(8_000);
    expect(saveFault("z".repeat(8_000), [], stored.length)).toBeNull();
    expect(saveFault("z".repeat(6_500), [], stored.length)).toBeNull();
  });

  it("nothing passes the ceiling, whatever was stored", () => {
    expect(saveFault("x".repeat(CEILING + 1), [], CEILING + 1)).toBe("over-ceiling");
  });

  it("an addition the learner reworded counts as typed", () => {
    const text = "x".repeat(100);
    expect(liveAdditions(text, [add("gone")])).toEqual([]);
    expect(typedLength(text, [add("gone")])).toBe(100);
  });

  it("the page nudges past 6,000 and asks to trim at the ceiling", () => {
    expect(lengthNote("x".repeat(TYPED_LIMIT))).toBeNull();
    expect(lengthNote("x".repeat(TYPED_LIMIT + 1))).toBe("long");
    expect(lengthNote("x".repeat(CEILING))).toBe("full");
  });
});

it("recent additions list the last few, newest first", () => {
  expect(recentAdditions([1, 2, 3, 4, 5, 6, 7])).toEqual([7, 6, 5, 4, 3]);
});

describe("a settled addition survives a save in flight", () => {
  type Step = { judgement: { contextAddition: string; additionStatus: AdditionStatus; additionId?: string } | null };
  const proposed: Step = { judgement: { contextAddition: "Use Python.", additionStatus: "proposed" } };
  const kept: Step = { judgement: { contextAddition: "Use Python, please.", additionStatus: "kept", additionId: "add_1" } };

  it("carries Keep onto the state being saved, by position", () => {
    expect(carryAdditions([kept], [proposed, { judgement: null }])).toEqual([kept, { judgement: null }]);
  });

  it("changes nothing when nothing moved", () => {
    const steps = [proposed, { judgement: null }];
    const carried = carryAdditions([proposed], steps);
    expect(carried[0]).toBe(steps[0]);
    expect(carried[1]).toBe(steps[1]);
  });
});

describe("the Desk's invitation", () => {
  const seen = { hadContext: false, skipped: false, dismissed: false, finishedSinceSkip: false };

  it("stands until it's answered", () => {
    expect(invitationStage(seen)).toBe("invite");
  });

  it("never shows to someone who has or had a context, whatever else is true", () => {
    expect(invitationStage({ ...seen, hadContext: true })).toBeNull();
    expect(invitationStage({ ...seen, hadContext: true, skipped: true, finishedSinceSkip: true })).toBeNull();
  });

  it("skipped, it stays away until a session has finished, then reminds", () => {
    expect(invitationStage({ ...seen, skipped: true })).toBeNull();
    expect(invitationStage({ ...seen, skipped: true, finishedSinceSkip: true })).toBe("remind");
  });

  it("reminds once: dismissed, it's over", () => {
    expect(invitationStage({ ...seen, skipped: true, finishedSinceSkip: true, dismissed: true })).toBeNull();
  });
});

describe("what counts as a paste-back", () => {
  it("anything into a blank box", () => {
    expect(isPasteBack("", "I'm a nurse.")).toBe(true);
    expect(isPasteBack("  \n", "I'm a nurse.")).toBe(true);
  });

  it("a brief's worth into a box with something in it", () => {
    expect(isPasteBack("I'm a nurse.", "x".repeat(PASTE_BACK_FROM))).toBe(true);
    expect(isPasteBack("I'm a nurse.", "x".repeat(PASTE_BACK_FROM - 1))).toBe(false);
  });

  it("nothing readable isn't one (an image on the clipboard, say)", () => {
    expect(isPasteBack("", "")).toBe(false);
    expect(isPasteBack("", "  ")).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { FIRST_MOVES, firstMove } from "./first-move";

const base = { kind: "goal-first" as const, familiarity: "new" as const, path: "thorough" as const, shownBy: null };

describe("First Move", () => {
  it("suggests Start from the ground to a learner who's new to it", () => {
    expect(firstMove(base).suggested).toBe("from-the-ground");
  });

  it("suggests Find your edge to a learner who knows some of this", () => {
    expect(firstMove({ ...base, familiarity: "heard-of-it" }).suggested).toBe("find-your-edge");
    expect(firstMove({ ...base, familiarity: "used-it" }).suggested).toBe("find-your-edge");
  });

  it("suggests Straight to practice to a learner who could teach it", () => {
    expect(firstMove({ ...base, familiarity: "teach-it" }).suggested).toBe("straight-to-practice");
  });

  it("goes straight to practice for a learner who has used it and wants hands-on", () => {
    expect(firstMove({ ...base, familiarity: "used-it", path: "hands-on" }).suggested).toBe("straight-to-practice");
  });

  it("goes straight to practice when a learner who has used it will show it by doing", () => {
    expect(firstMove({ ...base, familiarity: "used-it", shownBy: "Build a small classifier that reads my handwriting" }).suggested).toBe("straight-to-practice");
  });

  it("still teaches a newcomer from the ground, however they'll show it", () => {
    expect(firstMove({ ...base, path: "hands-on", shownBy: "Build a classifier" }).suggested).toBe("from-the-ground");
  });

  it("keeps the other three moves a tap away, in a steady order", () => {
    const { suggested, others } = firstMove({ ...base, familiarity: "heard-of-it" });
    expect(others).toEqual(["from-the-ground", "straight-to-practice", "find-something-to-watch"]);
    expect(new Set([suggested, ...others])).toEqual(new Set(FIRST_MOVES));
  });

  it("never suggests finding a video to an outcome that already has one", () => {
    const move = firstMove({ ...base, kind: "video" });
    expect(move.suggested).toBe("from-the-ground");
    expect(move.others).not.toContain("find-something-to-watch");
  });
});

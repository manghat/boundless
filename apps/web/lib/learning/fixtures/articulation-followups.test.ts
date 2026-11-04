import { describe, expect, it } from "vitest";
import { bloomLevel } from "../schemas";
import { checkAlternatives } from "../articulation-checks";
import { ARTICULATION_FOLLOWUP_CASES } from "./articulation-followups";

describe("The articulation follow-up eval set", () => {
  it("has unique ids and covers both calls and both slots", () => {
    const ids = ARTICULATION_FOLLOWUP_CASES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const slots = new Set(ARTICULATION_FOLLOWUP_CASES.flatMap((c) => (c.call === "alternatives" ? [c.input.slot] : [])));
    expect(slots).toEqual(new Set(["capability", "shownBy"]));
    expect(ARTICULATION_FOLLOWUP_CASES.some((c) => c.call === "level")).toBe(true);
  });

  it("gives every level case accepted kinds from the vocabulary", () => {
    for (const c of ARTICULATION_FOLLOWUP_CASES) if (c.call === "level") for (const k of c.accepted) expect(bloomLevel.safeParse(k).success).toBe(true);
  });

  it("holds hand-written example answers that pass every rule check, so the checks don't fail a good answer", () => {
    for (const c of ARTICULATION_FOLLOWUP_CASES) {
      if (c.call !== "alternatives") continue;
      const failed = checkAlternatives(c.input, c.example).filter((x) => !x.pass);
      expect(failed, c.id).toEqual([]);
    }
  });
});

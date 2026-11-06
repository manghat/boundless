import { describe, expect, it } from "vitest";
import { conceptNutshells, isOverNutshell, keptWords, NUTSHELL_MAX_CHARS, pickNutshell, resolveNutshells, settleNutshellRead, worthAnotherLook, type NutshellRow } from "./nutshell";

const landed = (landedAt: string) => ({ grasp: "landed" as const, landedAt });

describe("pickNutshell", () => {
  it("asks only of a concept with 2+ met Facts, all landed, and no kept Nutshell", () => {
    const ok = { key: "ok", kept: false, facts: [landed("2026-01-01"), landed("2026-01-02")] };
    expect(pickNutshell([ok])).toBe(ok);
    expect(pickNutshell([{ ...ok, kept: true }])).toBeNull();
    expect(pickNutshell([{ ...ok, facts: [landed("2026-01-01")] }])).toBeNull();
    expect(pickNutshell([{ ...ok, facts: [landed("2026-01-01"), { grasp: "shaky", landedAt: "2026-01-02" }] }])).toBeNull();
    expect(pickNutshell([{ ...ok, facts: [landed("2026-01-01"), { grasp: "met", landedAt: null }] }])).toBeNull();
  });

  it("picks the concept whose Facts landed longest ago, by when the last of them landed", () => {
    const older = { key: "older", kept: false, facts: [landed("2026-02-01"), landed("2026-02-02")] };
    const newer = { key: "newer", kept: false, facts: [landed("2026-01-01"), landed("2026-03-01")] };
    expect(pickNutshell([newer, older])).toBe(older);
  });
});

describe("settleNutshellRead", () => {
  const read = { verdict: "it" as const, wrong: [], stated: ["a"], misconception: null, reply: "Yes." };

  it("never lets a sentence that contradicts a Fact or shows a wrong idea be That's it", () => {
    expect(settleNutshellRead({ ...read, wrong: ["b"] }, ["a", "b"]).verdict).toBe("partly");
    expect(settleNutshellRead({ ...read, misconception: "Bigger is closer" }, ["a", "b"]).verdict).toBe("partly");
    expect(settleNutshellRead({ ...read, wrong: ["b"] }, ["a", "b"]).reply).not.toBe("Yes.");
  });

  it("drops slugs that aren't the concept's Facts, and a wrong Fact isn't stated", () => {
    const j = settleNutshellRead({ ...read, verdict: "partly", wrong: ["a", "ghost"], stated: ["a", "b", "ghost"] }, ["a", "b"]);
    expect(j.wrongFactIds).toEqual(["a"]);
    expect(j.statedFactIds).toEqual(["b"]);
  });
});

describe("the words kept", () => {
  it("are the stored answer, whatever else is sent, while it fits", () => {
    expect(keptWords("  My own words. ", "Other words")).toBe("My own words.");
  });

  it("take the learner's cut only for an answer too long to fit", () => {
    const long = "x".repeat(NUTSHELL_MAX_CHARS + 1);
    expect(keptWords(long)).toBeNull();
    expect(keptWords(long, long)).toBeNull();
    expect(keptWords(long, "Shorter.")).toBe("Shorter.");
  });

  it("marks more than about 40 words as more than a nutshell", () => {
    expect(isOverNutshell(Array(40).fill("word").join(" "))).toBe(false);
    expect(isOverNutshell(Array(41).fill("word").join(" "))).toBe(true);
  });
});

describe("worthAnotherLook", () => {
  it("marks a shaky Fact, lifts when it lands, and ignores one met but unchecked", () => {
    expect(worthAnotherLook(["landed", "shaky"])).toBe(true);
    expect(worthAnotherLook(["landed", "landed"])).toBe(false);
    expect(worthAnotherLook(["landed", "met"])).toBe(false);
  });
});

describe("reading Nutshells through Same Idea", () => {
  const row = (id: string, conceptId: string, more: Partial<NutshellRow> = {}): NutshellRow => ({ id, conceptId, text: `${id} words`, removedAt: null, updatedAt: new Date("2026-01-01"), ...more });
  const merged = (id: string) => (id === "alias" ? "canon" : id);
  const none = () => [];

  it("shows the canonical concept's own when both have one, and undoing the merge brings each back", () => {
    const rows = [row("a", "alias", { updatedAt: new Date("2026-06-01") }), row("c", "canon")];
    expect(conceptNutshells(rows, merged, none)).toEqual({ canon: { nutshell: { text: "c words", worthAnotherLook: false }, canBringBack: false } });
    expect(Object.keys(conceptNutshells(rows, (id) => id, none)).sort()).toEqual(["alias", "canon"]);
  });

  it("shows the alias's when only it has one", () => {
    expect(conceptNutshells([row("a", "alias")], merged, none).canon?.nutshell?.text).toBe("a words");
  });

  it("reads a removed Nutshell as null, with a way back, and never uncovers a merged row in its place", () => {
    const removed = row("c", "canon", { removedAt: new Date() });
    expect(conceptNutshells([removed], merged, none)).toEqual({ canon: { nutshell: null, canBringBack: true } });
    expect(resolveNutshells([removed, row("a", "alias")], merged).get("canon")).toMatchObject({ kept: null, removed: { id: "c" } });
  });

  it("marks it from the Grasp of the concept as it reads now", () => {
    expect(conceptNutshells([row("a", "alias")], merged, (id) => (id === "canon" ? ["shaky"] : [])).canon?.nutshell?.worthAnotherLook).toBe(true);
  });
});

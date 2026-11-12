import { describe, expect, it } from "vitest";
import { fieldNotes, type FieldNotesInput } from "./field-notes";
import type { Grasp } from "./learner-model";
import type { MapNodeRole } from "./schemas";

const concept = (id: string, role: MapNodeRole = "core", label = id, definition: string | null = null) => ({ conceptId: id, key: `key-${id}`, label, nutshell: null, definition, role });
const fact = (factId: string, conceptId: string, day = 1) => ({ factId, conceptId, statement: `${factId} is so`, createdAt: `2026-10-${String(day).padStart(2, "0")}T00:00:00.000Z` });
const graspOf = (rows: Record<string, Grasp>) => Object.entries(rows).map(([factId, grasp]) => ({ factId, grasp }));
const notes = (input: Partial<FieldNotesInput>) => fieldNotes({ concepts: [], facts: [], chains: [], models: [], ...input });
const conceptOrder = (input: Partial<FieldNotesInput>) => notes(input).concepts.map((c) => c.conceptId);
const factOrder = (input: Partial<FieldNotesInput>) => notes(input).concepts.flatMap((c) => c.facts.map((f) => f.factId));

describe("fieldNotes", () => {
  it("is empty when nothing is on the map", () => {
    expect(notes({})).toEqual({ concepts: [] });
  });

  it("is empty when nothing has landed", () => {
    const facts = [fact("a", "c"), fact("b", "c")];
    expect(notes({ concepts: [concept("c")], facts, models: graspOf({ a: "met", b: "shaky" }) })).toEqual({ concepts: [] });
  });

  it("keeps a concept's key, label and definition, and each landed Fact's statement", () => {
    const concepts = [concept("c", "core", "Attention", "Weighing some values over others.")];
    expect(notes({ concepts, facts: [fact("a", "c")], models: graspOf({ a: "landed" }) })).toEqual({
      concepts: [{ conceptId: "c", key: "key-c", label: "Attention", nutshell: null, definition: "Weighing some values over others.", facts: [{ factId: "a", statement: "a is so" }] }],
    });
  });

  it("carries a kept Nutshell at the head of its concept, and none when it was removed", () => {
    const facts = [{ factId: "a", conceptId: "c", statement: "a is so", createdAt: "2026-01-01" }];
    const models = [{ factId: "a", grasp: "landed" as const }];
    const notes = (nutshell: string | null) => fieldNotes({ concepts: [{ ...concept("c"), nutshell }], facts, chains: [], models }).concepts[0];
    expect(notes("My own words.")?.nutshell).toBe("My own words.");
    expect(notes(null)?.nutshell).toBeNull();
  });

  it("carries no definition when the concept has none", () => {
    const [only] = notes({ concepts: [concept("c")], facts: [fact("a", "c")], models: graspOf({ a: "landed" }) }).concepts;
    expect(only?.definition).toBeNull();
  });

  it("leaves out unseen, met and shaky Facts, and a Fact with no model", () => {
    const facts = ["landed", "unseen", "met", "shaky", "unread"].map((id) => fact(id, "c"));
    expect(factOrder({ concepts: [concept("c")], facts, models: graspOf({ landed: "landed", unseen: "unseen", met: "met", shaky: "shaky" }) })).toEqual(["landed"]);
  });

  it("drops a Fact that landed and was left shaky by a later check: the model's latest read is what counts", () => {
    const input = { concepts: [concept("c")], facts: [fact("a", "c"), fact("b", "c")] };
    expect(factOrder({ ...input, models: graspOf({ a: "landed", b: "landed" }) })).toEqual(["a", "b"]);
    expect(factOrder({ ...input, models: graspOf({ a: "shaky", b: "landed" }) })).toEqual(["b"]);
  });

  it("counts a Fact landed in another outcome: the model carries no outcome, so nothing here can ask where it landed", () => {
    // The loader's real read across outcomes is covered in field-notes-store.db.test.ts.
    expect(factOrder({ concepts: [concept("shared")], facts: [fact("a", "shared")], models: graspOf({ a: "landed" }) })).toEqual(["a"]);
  });

  it("shows a merged Fact once", () => {
    const facts = [fact("a", "c"), { ...fact("a", "c"), statement: "again" }, fact("b", "c", 2)];
    const out = notes({ concepts: [concept("c")], facts, models: [...graspOf({ a: "landed", b: "landed" }), { factId: "a", grasp: "landed" }] });
    expect(out.concepts[0]?.facts).toEqual([
      { factId: "a", statement: "a is so" },
      { factId: "b", statement: "b is so" },
    ]);
  });

  it("leaves out a concept with nothing landed", () => {
    const input = { concepts: [concept("held"), concept("quiet"), concept("no-facts")], facts: [fact("a", "held"), fact("b", "quiet")], models: graspOf({ a: "landed", b: "met" }) };
    expect(conceptOrder(input)).toEqual(["held"]);
  });

  it("ignores Facts under concepts it wasn't given", () => {
    expect(notes({ concepts: [concept("c")], facts: [fact("a", "elsewhere")], models: graspOf({ a: "landed" }) })).toEqual({ concepts: [] });
  });

  it("carries a Fact's Grounding, and a Fact with none shows no tap", () => {
    const page = { url: "https://example.org/a", title: "A" };
    const facts = [{ ...fact("grounded", "a"), grounding: page }, { ...fact("ungrounded", "a", 2), grounding: null }, fact("older", "a", 3)];
    const held = notes({ concepts: [concept("a")], facts, models: graspOf({ grounded: "landed", ungrounded: "landed", older: "landed" }) }).concepts[0]!.facts;
    expect(held).toEqual([
      { factId: "grounded", statement: "grounded is so", grounding: page },
      { factId: "ungrounded", statement: "ungrounded is so" },
      { factId: "older", statement: "older is so" },
    ]);
  });

  describe("concept order, foundations first", () => {
    it("goes by role: prerequisite, supporting, core, goal, next-level", () => {
      const roles: MapNodeRole[] = ["next-level", "goal", "core", "supporting", "prerequisite"];
      const input = {
        concepts: roles.map((r) => concept(r, r)),
        facts: roles.map((r) => fact(`f-${r}`, r)),
        models: roles.map((r) => ({ factId: `f-${r}`, grasp: "landed" as const })),
      };
      expect(conceptOrder(input)).toEqual(["prerequisite", "supporting", "core", "goal", "next-level"]);
    });

    it("within a role, the concept with less reasoning beneath it comes first", () => {
      const input = {
        concepts: [concept("top", "core", "A top"), concept("mid", "core", "B mid"), concept("root", "core", "C root")],
        facts: [fact("r", "root"), fact("m", "mid"), fact("t", "top")],
        chains: [
          { premiseFactIds: ["r"], conclusionFactId: "m" },
          { premiseFactIds: ["m"], conclusionFactId: "t" },
        ],
        models: graspOf({ r: "landed", m: "landed", t: "landed" }),
      };
      expect(conceptOrder(input)).toEqual(["root", "mid", "top"]);
    });

    it("reads depth from every Fact, so a foundation stays first even when the Fact between them hasn't landed", () => {
      const input = {
        concepts: [concept("top", "core", "A top"), concept("mid", "core", "B mid"), concept("root", "core", "C root")],
        facts: [fact("r", "root"), fact("m", "mid"), fact("t", "top")],
        chains: [
          { premiseFactIds: ["r"], conclusionFactId: "m" },
          { premiseFactIds: ["m"], conclusionFactId: "t" },
        ],
        models: graspOf({ r: "landed", m: "met", t: "landed" }),
      };
      expect(conceptOrder(input)).toEqual(["root", "top"]);
    });

    it("role outranks depth", () => {
      const input = {
        concepts: [concept("deep-prereq", "prerequisite"), concept("shallow-core", "core")],
        facts: [fact("c", "shallow-core"), fact("p", "deep-prereq")],
        chains: [{ premiseFactIds: ["c"], conclusionFactId: "p" }],
        models: graspOf({ c: "landed", p: "landed" }),
      };
      expect(conceptOrder(input)).toEqual(["deep-prereq", "shallow-core"]);
    });

    it("at the same role and depth, goes by label", () => {
      const input = {
        concepts: [concept("2", "core", "Zebra"), concept("1", "core", "apple"), concept("3", "core", "Mango")],
        facts: [fact("a", "1"), fact("b", "2"), fact("c", "3")],
        models: graspOf({ a: "landed", b: "landed", c: "landed" }),
      };
      expect(conceptOrder(input)).toEqual(["1", "3", "2"]);
    });
  });

  describe("Fact order, premises before conclusions", () => {
    it("puts a Fact after the Facts it builds on, even when it was stored first", () => {
      const input = {
        concepts: [concept("c")],
        facts: [fact("conclusion", "c", 1), fact("middle", "c", 2), fact("premise", "c", 3)],
        chains: [
          { premiseFactIds: ["middle"], conclusionFactId: "conclusion" },
          { premiseFactIds: ["premise"], conclusionFactId: "middle" },
        ],
        models: graspOf({ conclusion: "landed", middle: "landed", premise: "landed" }),
      };
      expect(factOrder(input)).toEqual(["premise", "middle", "conclusion"]);
    });

    it("handles a chain with several premises", () => {
      const input = {
        concepts: [concept("c")],
        facts: [fact("z", "c", 1), fact("x", "c", 2), fact("y", "c", 3)],
        chains: [{ premiseFactIds: ["x", "y"], conclusionFactId: "z" }],
        models: graspOf({ x: "landed", y: "landed", z: "landed" }),
      };
      expect(factOrder(input)).toEqual(["x", "y", "z"]);
    });

    it("keeps the order through a Fact that hasn't landed", () => {
      const input = {
        concepts: [concept("c")],
        facts: [fact("end", "c", 1), fact("middle", "c", 2), fact("start", "c", 3)],
        chains: [
          { premiseFactIds: ["start"], conclusionFactId: "middle" },
          { premiseFactIds: ["middle"], conclusionFactId: "end" },
        ],
        models: graspOf({ end: "landed", middle: "met", start: "landed" }),
      };
      expect(factOrder(input)).toEqual(["start", "end"]);
    });

    it("only reads a chain's premises that sit in the concept", () => {
      const input = {
        concepts: [concept("c", "core", "A"), concept("d", "core", "B")],
        facts: [fact("a", "c", 1), fact("b", "c", 2), fact("other", "d", 3)],
        // The premise sits elsewhere, so it can't hold `a` back: `a` stays before `b` by age.
        chains: [{ premiseFactIds: ["other"], conclusionFactId: "a" }],
        models: graspOf({ a: "landed", b: "landed", other: "landed" }),
      };
      expect(notes(input).concepts.find((c) => c.conceptId === "c")?.facts.map((f) => f.factId)).toEqual(["a", "b"]);
    });

    it("breaks ties by when the Fact was stored, then by id", () => {
      const input = {
        concepts: [concept("c")],
        facts: [fact("later", "c", 9), fact("b", "c", 1), fact("a", "c", 1)],
        models: graspOf({ later: "landed", a: "landed", b: "landed" }),
      };
      expect(factOrder(input)).toEqual(["a", "b", "later"]);
    });

    it("falls back to the tie-break through a cycle, and still orders what sits after it", () => {
      const input = {
        concepts: [concept("c")],
        facts: [fact("after", "c", 1), fact("b", "c", 2), fact("a", "c", 3)],
        chains: [
          { premiseFactIds: ["a"], conclusionFactId: "b" },
          { premiseFactIds: ["b"], conclusionFactId: "a" },
          { premiseFactIds: ["a", "b"], conclusionFactId: "after" },
        ],
        models: graspOf({ after: "landed", a: "landed", b: "landed" }),
      };
      expect(factOrder(input)).toEqual(["b", "a", "after"]);
    });

    it("ignores a chain that concludes in its own premise, as a merge can leave", () => {
      const input = { concepts: [concept("c")], facts: [fact("a", "c", 1), fact("b", "c", 2)], chains: [{ premiseFactIds: ["a"], conclusionFactId: "a" }], models: graspOf({ a: "landed", b: "landed" }) };
      expect(factOrder(input)).toEqual(["a", "b"]);
    });
  });
});

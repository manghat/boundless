import { describe, expect, it } from "vitest";
import type { WholeMap, WholeMapConcept } from "@/lib/learning/learner-map-read";
import { layoutLens } from "./lens-layouts";
import { layoutPillars } from "./pillars-layout";

const concept = (id: string, outcomeIds: string[], depth = 0): WholeMapConcept => ({ id, key: id, label: id, definition: null, nutshell: null, canBringBack: false, outcomeIds, state: "not-yet", depth, factIds: [], confidence: "foggy" });
const chain = (id: string, premise: string, conclusion: string) => ({ id, premiseFactIds: [], conclusionFactId: "", premiseConceptIds: [premise], conclusionConceptId: conclusion, crossOutcome: false });

function map(): WholeMap {
  const own = (o: string) => Array.from({ length: 6 }, (_, i) => concept(`${o}${i}`, [o], i % 2));
  return {
    outcomes: [
      { id: "a", label: "Outcome A" },
      { id: "b", label: "Outcome B" },
      { id: "c", label: "Outcome C" },
    ],
    concepts: [...own("a"), ...own("b"), ...own("c"), concept("ab", ["a", "b"]), concept("abc", ["a", "b", "c"])],
    facts: [],
    chains: [chain("x", "a0", "b0"), chain("y", "b1", "c1"), chain("z", "c2", "a2")],
    levels: 2,
    sameIdea: {},
  };
}

const dist = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);

describe("layoutLens: Petals, outcomes as petals of one flower", () => {
  const L = layoutLens("petals", map(), 640, 640);
  const centre = { x: L.petals!.cx, y: L.petals!.cy };

  it("sits an idea nearer the centre the more outcomes it serves", () => {
    const single = Math.min(...["a0", "b0", "c0", "a3"].map((id) => dist(L.pos[id]!, centre)));
    expect(dist(L.pos.ab!, centre)).toBeLessThan(single);
    expect(dist(L.pos.abc!, centre)).toBeLessThan(dist(L.pos.ab!, centre));
  });

  it("keeps an idea in its own outcome's petal", () => {
    for (const o of ["a", "b", "c"]) {
      const anchor = L.petals!.anchors[o]!;
      const others = ["a", "b", "c"].filter((x) => x !== o).map((x) => L.petals!.anchors[x]!);
      const p = L.pos[`${o}0`]!;
      for (const q of others) expect(dist(p, anchor)).toBeLessThan(dist(p, q));
    }
  });

  it("draws the same picture every time, inside the frame", () => {
    expect(layoutLens("petals", map(), 640, 640).pos).toEqual(L.pos);
    for (const p of Object.values(L.pos)) expect(p.x >= 0 && p.x <= L.w && p.y >= 0 && p.y <= L.h).toBe(true);
  });
});

describe("layoutLens: Threads, outcomes as lanes", () => {
  const L = layoutLens("threads", map(), 800, 400);

  it("gives each outcome a lane, top to bottom in outcome order", () => {
    expect(L.lanes!.map((l) => l.outcomeId)).toEqual(["a", "b", "c"]);
    expect(L.lanes![0]!.y).toBeLessThan(L.lanes![1]!.y);
  });

  it("puts a shared idea in every lane it belongs to, so a thread can join them", () => {
    const marks = (id: string) => L.marks.filter((m) => m.conceptId === id).map((m) => m.outcomeId);
    expect(marks("abc")).toEqual(["a", "b", "c"]);
    expect(marks("ab")).toEqual(["a", "b"]);
    expect(marks("a0")).toEqual(["a"]);
    const lane = (o: string) => L.lanes!.find((l) => l.outcomeId === o)!;
    for (const m of L.marks) expect(m.at.y > lane(m.outcomeId!).y && m.at.y < lane(m.outcomeId!).y + lane(m.outcomeId!).h).toBe(true);
  });

  it("grows as tall as its lanes need", () => {
    const last = L.lanes!.at(-1)!;
    expect(L.h).toBeGreaterThanOrEqual(last.y + last.h);
  });
});

describe("layoutPillars forces: spacing and link pull, Pillars only", () => {
  it("sits ideas further apart as spacing grows", () => {
    expect(layoutPillars(map(), 800, 600, { spacing: 1.5 }).minD).toBeGreaterThan(layoutPillars(map(), 800, 600).minD);
  });

  it("draws ideas joined by reasoning closer together as the pull tightens", () => {
    const joined = (L: ReturnType<typeof layoutPillars>) => map().chains.reduce((s, ch) => s + dist(L.pos[ch.premiseConceptIds[0]!]!, L.pos[ch.conclusionConceptId]!), 0);
    expect(joined(layoutPillars(map(), 800, 600, { pull: 1 }))).toBeLessThan(joined(layoutPillars(map(), 800, 600)));
  });

  it("is what layoutLens hands back for Pillars, one mark per idea", () => {
    const L = layoutLens("pillars", map(), 800, 600);
    expect(L.pillars!.pillars.map((p) => p.outcomeId)).toEqual(["a", "b", "c"]);
    expect(L.marks).toHaveLength(map().concepts.length);
  });
});

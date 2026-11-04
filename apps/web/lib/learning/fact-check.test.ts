import { describe, expect, it } from "vitest";
import { applyFactCheck, dropUngroundedExact, needsSource } from "./fact-check";
import type { RouteFact, RouteStop } from "./schemas";

const page = { url: "https://example.org/a", title: "A" };
const other = { url: "https://example.org/b", title: "B" };
const fact = (slug: string, more: Partial<RouteFact> = {}): RouteFact => ({ slug, statement: `${slug} statement`, premises: [], hunch: `${slug}?`, ...more });
const stop = (key: string, facts: RouteFact[]): RouteStop => ({ key, label: key, definition: "d", why: "w", role: "core", facts });

describe("applyFactCheck", () => {
  const check = { corrections: [], leakingHunches: [] };

  it("clears a grounding its page doesn't support", () => {
    const [s] = applyFactCheck([stop("a", [fact("f", { grounding: page, exact: false })])], { ...check, groundings: [{ slug: "f", grounding: null, exact: false }] }, [page]);
    expect(s!.facts[0]!.grounding).toBeNull();
  });

  it("flips exact, and can move a Fact to a page that supports it", () => {
    const [s] = applyFactCheck([stop("a", [fact("f", { grounding: null, exact: false })])], { ...check, groundings: [{ slug: "f", grounding: 2, exact: true }] }, [page, other]);
    expect(s!.facts[0]).toMatchObject({ grounding: other, exact: true });
  });

  it("reads a page number off the list as none", () => {
    const [s] = applyFactCheck([stop("a", [fact("f", { grounding: page, exact: false })])], { ...check, groundings: [{ slug: "f", grounding: 7, exact: false }] }, [page]);
    expect(s!.facts[0]!.grounding).toBeNull();
  });

  it("leaves a Fact it doesn't list alone, and a corrected Fact keeps its page", () => {
    const stops = [stop("a", [fact("f", { grounding: page, exact: true }), fact("g", { grounding: other, exact: false })])];
    const [s] = applyFactCheck(stops, { ...check, corrections: [{ slug: "f", problem: "p", statement: "Fixed.", hunch: null }] }, [page, other]);
    expect(s!.facts[0]).toMatchObject({ statement: "Fixed.", grounding: page, exact: true });
    expect(s!.facts[1]).toEqual(stops[0]!.facts[1]);
  });

  it("still drops a Fact with no true version, the premises on it, and an emptied stop", () => {
    const stops = [stop("a", [fact("f")]), stop("b", [fact("g", { premises: ["f"] })])];
    const checked = applyFactCheck(stops, { ...check, corrections: [{ slug: "f", problem: "p", statement: null, hunch: null }] });
    expect(checked.map((s) => s.key)).toEqual(["b"]);
    expect(checked[0]!.facts[0]!.premises).toEqual([]);
  });
});

describe("dropUngroundedExact", () => {
  it("drops an ungrounded exact Fact", () => {
    const kept = fact("kept", { grounding: page, exact: true });
    expect(dropUngroundedExact([stop("a", [fact("f", { grounding: null, exact: true }), kept])])[0]!.facts).toEqual([kept]);
  });

  it("keeps an ungrounded Fact that isn't exact", () => {
    const f = fact("f", { grounding: null, exact: false });
    expect(dropUngroundedExact([stop("a", [f])])[0]!.facts).toEqual([f]);
  });

  it("takes the premises resting on a dropped Fact, and a stop left with no Facts", () => {
    const stops = [stop("a", [fact("f", { grounding: null, exact: true })]), stop("b", [fact("g", { grounding: null, exact: false, premises: ["f"] })])];
    const left = dropUngroundedExact(stops);
    expect(left.map((s) => s.key)).toEqual(["b"]);
    expect(left[0]!.facts[0]!.premises).toEqual([]);
  });

  it("empties the Route when every Fact is ungrounded and exact", () => {
    expect(dropUngroundedExact([stop("a", [fact("f", { grounding: null, exact: true })])])).toEqual([]);
  });

  it("has no say over a Fact planned before Grounding", () => {
    const old = fact("f", { exact: true });
    expect(dropUngroundedExact([stop("a", [old])])[0]!.facts).toEqual([old]);
  });
});

describe("an exact Fact's detail against its page", () => {
  const sources = { pages: [page, other], passages: [{ text: "$U'$ turns the top face. The bottom has 12 edges.", pages: [1] }, { text: "git rebase --onto main", pages: [2] }] };

  it("takes a page that holds the detail, in any of its marks", () => {
    const f = fact("f", { statement: "U’ turns the top, across 12 edges.", grounding: page, exact: true });
    expect(dropUngroundedExact([stop("a", [f])], sources)[0]!.facts).toEqual([f]);
  });

  it("drops a Fact whose move no passage from its page holds, whatever page the model named", () => {
    const f = fact("f", { statement: "Repeat R U R' U' to drop the corner in.", grounding: page, exact: true });
    expect(dropUngroundedExact([stop("a", [f])], sources)).toEqual([]);
  });

  it("reads only the passages drawn from the Fact's own page", () => {
    expect(dropUngroundedExact([stop("a", [fact("f", { statement: "Use --onto here.", grounding: page, exact: true })])], sources)).toEqual([]);
    expect(dropUngroundedExact([stop("a", [fact("f", { statement: "Use --onto here.", grounding: other, exact: true })])], sources)).toHaveLength(1);
  });

  it("reads a page no passage came from as no page at all", () => {
    const three = { ...sources, pages: [...sources.pages, { url: "https://example.org/c", title: "C" }] };
    const named = { grounding: three.pages[2]! };
    const [left] = dropUngroundedExact([stop("a", [fact("f", { ...named, exact: true }), fact("g", { ...named, exact: false })])], three);
    expect(left!.facts.map((f) => [f.slug, f.grounding])).toEqual([["g", null]]);
  });

  it("holds a run of moves whole: the same moves reordered aren't on the page", () => {
    const seq = { pages: [page], passages: [{ text: "Repeat R U R' U' here.", pages: [1] }] };
    expect(dropUngroundedExact([stop("a", [fact("f", { statement: "Do U' R' U R.", grounding: page, exact: true })])], seq)).toEqual([]);
    expect(dropUngroundedExact([stop("a", [fact("f", { statement: "Do R U R' U' now.", grounding: page, exact: true })])], seq)).toHaveLength(1);
  });

  it("doesn't read 15 in 150, and reads 1,000 as 1000", () => {
    const nums = { pages: [page], passages: [{ text: "It takes 150 minutes across 1,000 km.", pages: [1] }] };
    expect(dropUngroundedExact([stop("a", [fact("f", { statement: "It takes 15 minutes.", grounding: page, exact: true })])], nums)).toEqual([]);
    expect(dropUngroundedExact([stop("a", [fact("f", { statement: "About 1000 km.", grounding: page, exact: true })])], nums)).toHaveLength(1);
  });

  it("doesn't take a quoted letter, a formula or calculus for a move", () => {
    const f = (statement: string) => fact("f", { statement, grounding: page, exact: true });
    const none = { pages: [page], passages: [{ text: "Words only.", pages: [1] }] };
    expect(dropUngroundedExact([stop("a", [f("The 'U' move turns the top."), { ...f("CO2 warms the air."), slug: "g" }, { ...f("F'(x) is the slope."), slug: "h" }])], none)[0]!.facts).toHaveLength(3);
  });

  it("treats a Fact with moves as exact, whatever its mark says", () => {
    expect(dropUngroundedExact([stop("a", [fact("f", { statement: "Repeat R' U' here.", grounding: null, exact: false })])], sources)).toEqual([]);
  });

  it("takes off guesses that write a move no passage holds, leaving the hunch open", () => {
    const f = fact("f", { statement: "The top turns.", grounding: page, exact: false, hunchOptions: ["R U R' U'", "U' twice"] });
    const left = dropUngroundedExact([stop("a", [f])], sources)[0]!.facts[0]!;
    expect(left).not.toHaveProperty("hunchOptions");
    const kept = fact("g", { statement: "The top turns.", grounding: page, exact: false, hunchOptions: ["Use U'", "Words"] });
    expect(dropUngroundedExact([stop("a", [kept])], sources)[0]!.facts[0]!.hunchOptions).toHaveLength(2);
  });

  it("drops a Fact whose hunch writes a move no passage holds", () => {
    expect(dropUngroundedExact([stop("a", [fact("f", { statement: "The top turns.", hunch: "What does L' do?", grounding: page, exact: false })])], sources)).toEqual([]);
  });

  it("names a Fact that needs a source, for the Detour's search", () => {
    expect(needsSource(fact("f", { grounding: null }), sources)).toBe(true);
    expect(needsSource(fact("f", { statement: "Use --onto.", grounding: page }), sources)).toBe(true);
    expect(needsSource(fact("f", { statement: "Words.", grounding: page }), sources)).toBe(false);
    expect(needsSource(fact("f"), sources)).toBe(false);
  });

  it("leaves a Fact that isn't exact alone, and one with no such detail", () => {
    const plain = fact("f", { statement: "Across 99 steps.", grounding: page, exact: false });
    const words = fact("g", { statement: "The top face turns.", grounding: page, exact: true });
    expect(dropUngroundedExact([stop("a", [plain, words])], sources)[0]!.facts).toHaveLength(2);
  });
});


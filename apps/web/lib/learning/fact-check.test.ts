import { describe, expect, it } from "vitest";
import { applyFactCheck, dropUngroundedExact } from "./fact-check";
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

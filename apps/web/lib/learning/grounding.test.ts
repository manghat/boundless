import { describe, expect, it } from "vitest";
import { appendSources, groundedStops, groundingView, MAX_PAGES, pageAt, pageNumber, sourcesFrom } from "./grounding";
import type { PlannedStop } from "./schemas";

const page = (n: number) => ({ url: `https://example.org/${n}`, title: `Page ${n}` });

describe("a search's sources as numbered pages", () => {
  it("numbers the resolved pages, drops the rest, and maps the text onto the numbers", () => {
    const sources = sourcesFrom([page(1), null, page(3)], [{ text: "  R means clockwise. ", chunks: [0, 2] }, { text: "Only from a dead link.", chunks: [1] }]);
    expect(sources.pages).toEqual([page(1), page(3)]);
    expect(sources.passages).toEqual([{ text: "R means clockwise.", pages: [1, 2] }]);
  });

  it("keeps a page found twice once", () => {
    const sources = sourcesFrom([page(1), page(1)], [{ text: "a", chunks: [1] }]);
    expect(sources.pages).toEqual([page(1)]);
    expect(sources.passages).toEqual([{ text: "a", pages: [1] }]);
  });

  it("keeps at most six, the pages the text was drawn from first", () => {
    const found = Array.from({ length: 8 }, (_, i) => page(i));
    const sources = sourcesFrom(found, [{ text: "from the last", chunks: [7] }]);
    expect(sources.pages).toHaveLength(MAX_PAGES);
    expect(sources.pages[0]).toEqual(page(7));
    expect(sources.passages).toEqual([{ text: "from the last", pages: [1] }]);
  });
});

describe("a Detour's pages after the stored ones", () => {
  it("keeps the stored numbers, and a page found again keeps its first number", () => {
    const stored = { pages: [page(1), page(2)], passages: [{ text: "old", pages: [2] }] };
    const more = { pages: [page(2), page(3)], passages: [{ text: "new", pages: [1, 2] }] };
    expect(appendSources(stored, more)).toEqual({ pages: [page(1), page(2), page(3)], passages: [{ text: "old", pages: [2] }, { text: "new", pages: [2, 3] }] });
  });
});

describe("the model's page numbers", () => {
  const planned: PlannedStop = {
    key: "k",
    label: "l",
    definition: "d",
    why: "w",
    role: "core",
    goDeeper: 9,
    facts: [
      { slug: "a", statement: "s", premises: [], hunch: "h", grounding: 2, exact: true },
      { slug: "b", statement: "s", premises: [], hunch: "h", grounding: 0, exact: false },
      { slug: "c", statement: "s", premises: [], hunch: "h", grounding: null, exact: false },
    ],
  };

  it("map to pages, and a number off the list becomes null", () => {
    const [stop] = groundedStops([planned], [page(1), page(2)]);
    expect(stop!.facts.map((f) => f.grounding)).toEqual([page(2), null, null]);
    expect(stop!.goDeeper).toBeNull();
    expect(pageAt([page(1)], 1)).toEqual(page(1));
  });

  it("keep at most three Facts on a stop", () => {
    const fact = planned.facts[0]!;
    const many = { ...planned, facts: ["a", "b", "c", "d"].map((slug) => ({ ...fact, slug })) };
    expect(groundedStops([many], [])[0]!.facts.map((f) => f.slug)).toEqual(["a", "b", "c"]);
  });

  it("are found again from a page", () => {
    expect(pageNumber([page(1), page(2)], page(2))).toBe(2);
    expect(pageNumber([page(1)], page(2))).toBeNull();
    expect(pageNumber([page(1)], null)).toBeNull();
  });
});

describe("a Fact's Grounding as a learner reads it", () => {
  it("is its page, with the domain", () => {
    expect(groundingView({ grounding: { url: "https://www.example.org/a/b", title: "A" } })).toEqual({ kind: "page", title: "A", domain: "example.org", url: "https://www.example.org/a/b" });
  });
  it("is Broadly's own knowledge when ungrounded", () => {
    expect(groundingView({ grounding: null })).toEqual({ kind: "own" });
  });
  it("is nothing for a Fact planned before Grounding", () => {
    expect(groundingView({})).toBeNull();
    expect(groundingView(undefined)).toBeNull();
  });
});

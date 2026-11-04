/**
 * Grounding: the page a Fact rests on. A grounded search hands back its
 * pages and its text; this keeps the pages worth keeping, numbers them, maps
 * the search's text onto those numbers, and turns the page numbers the model
 * gives into pages. The model never writes a URL. Pure.
 */
import type { Grounding, PlannedStop, RouteFact, RouteSources, RouteStop } from "./schemas";

/** Pages kept from one search. */
export const MAX_PAGES = 6;

export const NO_SOURCES: RouteSources = { pages: [], passages: [] };

/** One source a search reported, by its place in the search's own list; null when it couldn't be resolved. */
export type FoundPage = Grounding | null;
/** One stretch of the search's text and the places, in its own list, of the sources it was drawn from. */
export type FoundSupport = { text: string; chunks: number[] };

/**
 * The search's sources as numbered pages (from 1), each URL once and at most
 * `MAX_PAGES`, the ones its text was drawn from first; unresolved ones are
 * dropped. Each stretch of text keeps only the pages kept: one with none left
 * can't ground anything, so it goes too.
 */
export function sourcesFrom(found: FoundPage[], supports: FoundSupport[]): RouteSources {
  const cited = new Set(supports.flatMap((s) => s.chunks));
  const order = found.map((_, i) => i).sort((a, b) => Number(cited.has(b)) - Number(cited.has(a)) || a - b);
  const pages: Grounding[] = [];
  const numberOf = new Map<number, number>();
  for (const i of order) {
    const page = found[i];
    if (!page) continue;
    const seen = pages.findIndex((p) => p.url === page.url);
    if (seen >= 0) numberOf.set(i, seen + 1);
    else if (pages.length < MAX_PAGES) numberOf.set(i, pages.push(page));
  }
  const passages = supports.flatMap((s) => {
    const numbers = [...new Set(s.chunks.flatMap((c) => numberOf.get(c) ?? []))].sort((a, b) => a - b);
    return numbers.length && s.text.trim() ? [{ text: s.text.trim(), pages: numbers }] : [];
  });
  return { pages, passages };
}

/** A later search's pages after the ones already numbered, which keep their numbers: a page found again keeps its first number. */
export function appendSources(stored: RouteSources, more: RouteSources): RouteSources {
  const pages = [...stored.pages];
  const renumbered = more.pages.map((p) => {
    const seen = pages.findIndex((s) => s.url === p.url);
    return seen >= 0 ? seen + 1 : pages.push(p);
  });
  return { pages, passages: [...stored.passages, ...more.passages.map((s) => ({ text: s.text, pages: s.pages.map((n) => renumbered[n - 1]!) }))] };
}

/** The page a number names; any number off the list is null. */
export function pageAt(pages: readonly Grounding[], n: number | null): Grounding | null {
  return n === null ? null : (pages[n - 1] ?? null);
}

/** The most Facts a stop keeps from a plan. */
const MAX_STOP_FACTS = 3;

/** A plan's page numbers turned into pages. A stop keeps its first three Facts; one with none is dropped later, with any other emptied stop. */
export function groundedStops(planned: PlannedStop[], pages: readonly Grounding[]): RouteStop[] {
  return planned.map((s) => ({ ...s, goDeeper: pageAt(pages, s.goDeeper), facts: s.facts.slice(0, MAX_STOP_FACTS).map((f) => ({ ...f, grounding: pageAt(pages, f.grounding) })) }));
}

/** The number a Fact's page has on the list, or null. */
export function pageNumber(pages: readonly Grounding[], page: Grounding | null | undefined): number | null {
  const at = page ? pages.findIndex((p) => p.url === page.url) : -1;
  return at < 0 ? null : at + 1;
}

/** A page's domain, as it's shown beside its title. */
export function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * A Fact's Grounding as a learner reads it: its page, or, when ungrounded,
 * Broadly's own knowledge. A Fact planned before Grounding shows nothing.
 */
export type GroundingView = { kind: "page"; title: string; domain: string; url: string } | { kind: "own" };

export function groundingView(fact: Pick<RouteFact, "grounding"> | undefined): GroundingView | null {
  const g = fact?.grounding;
  if (g === undefined) return null;
  return g === null ? { kind: "own" } : { kind: "page", title: g.title, domain: domainOf(g.url), url: g.url };
}

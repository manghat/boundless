import { NO_SOURCES, pageAt, pageNumber } from "./grounding";
import type { FactCheck, Grounding, RouteFact, RouteSources, RouteStop, TeachingCheck, TeachingWords } from "./schemas";

/**
 * A Route with its fact-check applied: corrected statements and hunches
 * replace the planned ones, a Fact with no true version is dropped (and any
 * premise on it), and a stop left with no Facts goes too. A hunch that gave its
 * answer away is replaced by its rewrite, with the rewrite's guesses (a
 * corrected hunch loses its old ones). A Fact's grounding and exact mark change
 * where the check says so, its page number read against `pages`.
 */
export function applyFactCheck(stops: RouteStop[], check: FactCheck, pages: readonly Grounding[] = []): RouteStop[] {
  const fixes = new Map(check.corrections.map((c) => [c.slug, c]));
  const rewrites = new Map((check.leakingHunches ?? []).filter((h) => h.hunch.trim()).map((h) => [h.slug, { hunch: h.hunch.trim(), options: h.options }]));
  const dropped = new Set(check.corrections.filter((c) => !c.statement?.trim()).map((c) => c.slug));
  const marks = new Map((check.groundings ?? []).map((g) => [g.slug, g]));
  return without(stops, dropped).map((stop) => ({
    ...stop,
    facts: stop.facts.map((f) => {
      const fix = fixes.get(f.slug);
      const mark = marks.get(f.slug);
      const rewrite = rewrites.get(f.slug);
      const hunch = rewrite?.hunch ?? (fix?.hunch?.trim() || f.hunch);
      // A rewritten hunch offers the rewrite's guesses, or none: the old ones belong to the old question.
      const { hunchOptions: _old, ...rest } = f;
      const guesses = hunch === f.hunch ? f.hunchOptions : rewrite?.options?.map((o) => o.trim()).filter(Boolean);
      const kept = { ...rest, hunch, ...(guesses?.length ? { hunchOptions: guesses } : {}), ...(mark ? { grounding: pageAt(pages, mark.grounding), exact: mark.exact } : {}) };
      return fix ? { ...kept, statement: fix.statement!.trim() } : kept;
    }),
  }));
}

/**
 * The rule, in code: a Fact that turns on exact detail and rests on no page is
 * never taught. It goes, with any premise on it, and a stop left with no Facts
 * goes too. Applied after the fact-check, or in its place when it fails or the
 * search found nothing. A Fact named to a page no passage came from is
 * ungrounded, and so is one whose detail its page's passages don't hold,
 * whatever page the model named. A move in a Fact counts as exact whatever its
 * mark says. A Fact whose hunch writes a move no passage holds goes too, and
 * guesses that do are taken off, leaving the hunch open. A Fact planned before
 * Grounding has no say here.
 */
export function dropUngroundedExact(stops: RouteStop[], sources: RouteSources = NO_SOURCES): RouteStop[] {
  const settled = stops.map((s) => ({ ...s, facts: s.facts.map((f) => withoutUncheckedGuesses(passageless(f, sources) ? { ...f, grounding: null } : f, sources)) }));
  const never = (f: RouteFact) => (turnsOnDetail(f) && needsSource(f, sources)) || (f.grounding !== undefined && offEveryPage(movesIn(f.hunch), sources));
  return without(settled, new Set(settled.flatMap((s) => s.facts.filter(never).map((f) => f.slug))));
}

/** A stop a drop emptied, named for the report: its concept and whether it was core to the goal or a prerequisite. */
export type EmptiedStop = Pick<RouteStop, "key" | "label" | "role">;
/** What the rule dropped from one plan: how many Facts reached it after the fact-check, the statements of those dropped, and the stops they emptied. */
export type UnsourcedDrop = { planned: number; facts: string[]; stops: number; emptied: EmptiedStop[]; plan: "route" | "foundation" };

/** Whether a Fact stands on no passage: no page, a page no passage came from, or a page whose passages don't hold its detail. A Fact planned before Grounding doesn't count. */
export function needsSource(fact: RouteFact, sources: RouteSources): boolean {
  return fact.grounding === null || passageless(fact, sources) || detailOffPage(fact, sources);
}

const turnsOnDetail = (f: RouteFact) => !!f.exact || movesIn(f.statement).length > 0;

/** A page no passage was drawn from grounds nothing: the search's text is the only evidence the plan sees. */
function passageless(fact: RouteFact, sources: RouteSources): boolean {
  const page = pageNumber(sources.pages, fact.grounding);
  return page !== null && !sources.passages.some((p) => p.pages.includes(page));
}

/** A run of three or more moves ("R U R' U'"), which a passage must hold whole, and a single primed or doubled move (R', U2). A prime before a bracket is calculus, F'(x). */
const MOVE_RUN = /(?<![\w'])(?:[A-Z]['2]?\s+){2,}[A-Z]['2]?(?![\w'])/g;
const MOVE = /(?<![\w'])[A-Z]['2](?![\w'(])/g;
/** The rest of the detail a passage must hold word for word: a long flag (--onto), a decimal, a number of two digits or more. */
const OTHER_DETAIL = /--[a-z][a-z-]*|(?<![\d.])\d+\.\d+|(?<![\d.])\d{2,}/g;
const plainMarks = (text: string) => text.replace(/[$\\{}]/g, "").replace(/[’′]/g, "'").replace(/(\d),(?=\d{3})/g, "$1");

const movesIn = (text: string): string[] => {
  const plain = plainMarks(text);
  return [...(plain.match(MOVE_RUN) ?? []), ...(plain.replace(MOVE_RUN, " ").match(MOVE) ?? [])];
};
const detailIn = (text: string): string[] => [...movesIn(text), ...(plainMarks(text).replace(MOVE_RUN, " ").match(OTHER_DETAIL) ?? [])];

/** Whether the text holds this detail as itself: 15 isn't in 150, and U isn't in U'. */
function holds(text: string, detail: string): boolean {
  const escaped = detail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return new RegExp(`(?<![\\w'.])${escaped}(?![\\w'])`).test(text);
}

/** Whether a grounded Fact states exact detail that no passage drawn from its page holds. */
export function detailOffPage(fact: Pick<RouteFact, "statement" | "grounding">, sources: RouteSources): boolean {
  const page = pageNumber(sources.pages, fact.grounding);
  if (page === null) return false;
  const passages = plainMarks(sources.passages.filter((p) => p.pages.includes(page)).map((p) => p.text).join("\n"));
  return detailIn(fact.statement).some((detail) => !holds(passages, detail));
}

/** Whether any of these moves is in no passage at all. */
function offEveryPage(moves: string[], sources: RouteSources): boolean {
  const passages = plainMarks(sources.passages.map((p) => p.text).join("\n"));
  return moves.some((move) => !holds(passages, move));
}

/** A hunch's guesses go when one writes a move no passage holds: they're shown to a learner as real candidates. */
function withoutUncheckedGuesses(fact: RouteFact, sources: RouteSources): RouteFact {
  if (fact.grounding === undefined || !fact.hunchOptions?.some((o) => offEveryPage(movesIn(o), sources))) return fact;
  const { hunchOptions: _guesses, ...rest } = fact;
  return rest;
}

/** The Route without these Facts, any premise on them, or a stop they emptied. */
function without(stops: RouteStop[], dropped: ReadonlySet<string>): RouteStop[] {
  return stops
    .map((stop) => ({ ...stop, facts: stop.facts.filter((f) => !dropped.has(f.slug)).map((f) => ({ ...f, premises: f.premises.filter((p) => !dropped.has(p)) })) }))
    .filter((stop) => stop.facts.length);
}

/**
 * A teaching with its fact-check applied: when the check found a problem, the
 * corrected resolution, because, steps and options it gave replace the taught
 * ones (an option keeps its wrong-idea tag; a corrected list that doesn't
 * match the options one for one is ignored). Nothing changes when it found none.
 */
export function applyTeachingCheck<T extends TeachingWords>(t: T, check: TeachingCheck): T {
  if (!check.problems.length) return t;
  const steps = check.steps?.filter((s) => s.head.trim() || s.body.trim());
  const fixed = check.options;
  const options =
    t.check.options && fixed && fixed.length === t.check.options.length
      ? t.check.options.map((o, i) => ({ ...o, text: fixed[i]!.text.trim() || o.text, reply: fixed[i]!.reply.trim() || o.reply }))
      : t.check.options;
  return {
    ...t,
    resolution: check.resolution?.trim() || t.resolution,
    because: check.because?.trim() || t.because,
    steps: steps?.length ? steps : t.steps,
    ...(options ? { check: { ...t.check, options } } : {}),
  };
}

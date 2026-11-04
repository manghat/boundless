import { pageAt } from "./grounding";
import type { FactCheck, Grounding, RouteStop, TeachingCheck, TeachingWords } from "./schemas";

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
 * search found nothing. A Fact planned before Grounding has no say here.
 */
export function dropUngroundedExact(stops: RouteStop[]): RouteStop[] {
  return without(stops, new Set(stops.flatMap((s) => s.facts.filter((f) => f.exact && f.grounding === null).map((f) => f.slug))));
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

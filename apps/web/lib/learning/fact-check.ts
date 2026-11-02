import type { FactCheck, RouteStop, TeachingCheck, TeachingWords } from "./schemas";

/**
 * A Route with its fact-check applied: corrected statements and hunches
 * replace the planned ones, a Fact with no true version is dropped (and any
 * premise on it), and a stop left with no Facts goes too. A hunch that gave its
 * answer away is replaced by its rewrite, with the rewrite's guesses (a
 * corrected hunch loses its old ones).
 */
export function applyFactCheck(stops: RouteStop[], check: FactCheck): RouteStop[] {
  const fixes = new Map(check.corrections.map((c) => [c.slug, c]));
  const rewrites = new Map((check.leakingHunches ?? []).filter((h) => h.hunch.trim()).map((h) => [h.slug, { hunch: h.hunch.trim(), options: h.options }]));
  const dropped = new Set(check.corrections.filter((c) => !c.statement?.trim()).map((c) => c.slug));
  return stops
    .map((stop) => ({
      ...stop,
      facts: stop.facts
        .filter((f) => !dropped.has(f.slug))
        .map((f) => {
          const fix = fixes.get(f.slug);
          const premises = f.premises.filter((p) => !dropped.has(p));
          const rewrite = rewrites.get(f.slug);
          const hunch = rewrite?.hunch ?? (fix?.hunch?.trim() || f.hunch);
          // A rewritten hunch offers the rewrite's guesses, or none: the old ones belong to the old question.
          const { hunchOptions: _old, ...rest } = f;
          const guesses = hunch === f.hunch ? f.hunchOptions : rewrite?.options?.map((o) => o.trim()).filter(Boolean);
          const kept = { ...rest, premises, hunch, ...(guesses?.length ? { hunchOptions: guesses } : {}) };
          return fix ? { ...kept, statement: fix.statement!.trim() } : kept;
        }),
    }))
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

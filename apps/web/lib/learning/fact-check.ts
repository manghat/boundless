import type { FactCheck, RouteStop, TeachingCheck, TeachingWords } from "./schemas";

/**
 * A Route with its fact-check applied: corrected statements and hunches
 * replace the planned ones, a Fact with no true version is dropped (and any
 * premise on it), and a stop left with no Facts goes too. A hunch that gave its
 * answer away is replaced by its rewrite.
 */
export function applyFactCheck(stops: RouteStop[], check: FactCheck): RouteStop[] {
  const fixes = new Map(check.corrections.map((c) => [c.slug, c]));
  const rewrites = new Map((check.leakingHunches ?? []).filter((h) => h.hunch.trim()).map((h) => [h.slug, h.hunch.trim()]));
  const dropped = new Set(check.corrections.filter((c) => !c.statement?.trim()).map((c) => c.slug));
  return stops
    .map((stop) => ({
      ...stop,
      facts: stop.facts
        .filter((f) => !dropped.has(f.slug))
        .map((f) => {
          const fix = fixes.get(f.slug);
          const premises = f.premises.filter((p) => !dropped.has(p));
          const hunch = rewrites.get(f.slug) ?? (fix?.hunch?.trim() || f.hunch);
          return fix ? { ...f, premises, statement: fix.statement!.trim(), hunch } : { ...f, premises, hunch };
        }),
    }))
    .filter((stop) => stop.facts.length);
}

/**
 * A teaching with its fact-check applied: when the check found a problem, the
 * corrected resolution, because and steps it gave replace the taught ones.
 * Nothing changes when it found none.
 */
export function applyTeachingCheck<T extends TeachingWords>(t: T, check: TeachingCheck): T {
  if (!check.problems.length) return t;
  const steps = check.steps?.filter((s) => s.head.trim() || s.body.trim());
  return {
    ...t,
    resolution: check.resolution?.trim() || t.resolution,
    because: check.because?.trim() || t.because,
    steps: steps?.length ? steps : t.steps,
  };
}

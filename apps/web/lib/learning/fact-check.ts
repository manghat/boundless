import type { FactCheck, RouteStop } from "@/lib/learning/schemas";

/**
 * A Route with its fact-check applied: corrected statements and hunches
 * replace the planned ones, a Fact with no true version is dropped (and any
 * premise on it), and a stop left with no Facts goes too.
 */
export function applyFactCheck(stops: RouteStop[], check: FactCheck): RouteStop[] {
  const fixes = new Map(check.corrections.map((c) => [c.slug, c]));
  const dropped = new Set(check.corrections.filter((c) => !c.statement?.trim()).map((c) => c.slug));
  return stops
    .map((stop) => ({
      ...stop,
      facts: stop.facts
        .filter((f) => !dropped.has(f.slug))
        .map((f) => {
          const fix = fixes.get(f.slug);
          const premises = f.premises.filter((p) => !dropped.has(p));
          return fix ? { ...f, premises, statement: fix.statement!.trim(), hunch: fix.hunch?.trim() || f.hunch } : { ...f, premises };
        }),
    }))
    .filter((stop) => stop.facts.length);
}

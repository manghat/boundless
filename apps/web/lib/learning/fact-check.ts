import type { FactCheck, RouteStop } from "@/lib/learning/schemas";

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

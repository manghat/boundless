// PROTOTYPE (#224, throwaway, never merged). Prototype A: a typed widget kit.
// Renders the 12 shared Facts from saved fixtures. No Gemini, no DB, no auth.
import type { Metadata } from "next";
import runs from "./fixtures/runs.json";
import { FACTS } from "./gen/facts";
import { FactSection, type FactRow, type Run } from "./gallery";

export const metadata: Metadata = { title: "Prototype A · widget kit" };

export default function KitPrototype() {
  const all = Object.values(runs as Record<string, Run>);
  const rows: FactRow[] = FACTS.map((f) => ({ ...f, runs: all.filter((r) => r.fact === f.n).sort((a, b) => a.try - b.try) }));
  const passed = all.filter((r) => r.ok).length;
  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-8 sm:px-6">
      <div className="eyebrow">Prototype A · #224 · throwaway</div>
      <h1 className="display mt-1 text-display-lg text-ink">Fiddles from a typed widget kit</h1>
      <p className="mt-2 max-w-2xl text-body text-ink-soft">
        Twelve Facts, three Gemini tries each, all generated ahead of time and checked with zod plus deterministic checks. {passed} of {all.length} tries passed. Each Fact opens on its first passing try; failed tries are viewable for inspection.
      </p>
      <nav className="mt-4 flex flex-wrap gap-1.5" aria-label="Facts">
        {rows.map((r) => (
          <a key={r.n} href={`#fact-${r.n}`} className="rounded-full border border-rule px-2.5 py-1 font-mono text-caption text-ink-soft">
            {r.n} {r.subject}
          </a>
        ))}
      </nav>
      {rows.map((r) => (
        <FactSection key={r.n} f={r} />
      ))}
    </main>
  );
}

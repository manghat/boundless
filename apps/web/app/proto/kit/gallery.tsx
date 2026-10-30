"use client";
// PROTOTYPE (#224, throwaway). One section per Fact, with a tab per try.
import { useState } from "react";
import { interactive } from "./kit";
import { InteractiveView } from "./widgets";

export type Run = { fact: number; try: number; ok: boolean; errors: string[]; outTok: number; ms: number; usd: number; output: any; firstValidation?: { ok: boolean; errors: string[] } };
export type FactRow = { n: number; subject: string; fact: string; hunch: string; answer: string; runs: Run[] };

export function FactSection({ f }: { f: FactRow }) {
  const firstPass = f.runs.find((r) => r.ok)?.try ?? f.runs[0]?.try ?? 1;
  const [t, setT] = useState(firstPass);
  const run = f.runs.find((r) => r.try === t)!;
  const o = run.output;
  const parsed = o?.interactive ? interactive.safeParse(o.interactive) : null;
  return (
    <section id={`fact-${f.n}`} className="border-t border-rule-soft py-8">
      <div className="eyebrow">
        {String(f.n).padStart(2, "0")} · {f.subject}
      </div>
      <h2 className="display mt-1 text-display text-ink">{f.fact}</h2>
      <div className="mt-3 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Generation tries">
        {f.runs.map((r) => (
          <button
            key={r.try}
            role="tab"
            aria-selected={r.try === t}
            onClick={() => setT(r.try)}
            className={`h-9 rounded-full border px-3 text-small ${r.try === t ? "border-ink bg-ink text-paper" : "border-rule text-ink-soft"}`}
          >
            Try {r.try} {r.ok ? "✓ passed" : "✕ failed"}
          </button>
        ))}
        <span className="ml-auto font-mono text-caption text-ink-faint">
          {run.outTok} tok · {(run.ms / 1000).toFixed(1)} s · ${run.usd.toFixed(4)}
        </span>
      </div>

      {!run.ok ? (
        <div className="mt-3 rounded-[var(--radius-control)] border border-ember bg-ember-wash p-3 text-ui text-ink">
          <span className="font-medium">Failed checks; a learner would never see this.</span> Shown here for inspection.
          <ul className="mt-1 list-disc pl-5">
            {run.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {o ? (
        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-8">
          <div>
            <p className="text-small text-ink-faint">
              Hunch: {f.hunch} <span className="italic">“{f.answer}”</span>
            </p>
            <p className="mt-3 text-body text-ink">{o.resolution}</p>
            <p className="mt-3 text-body text-ink">
              <span className="font-medium">{o.fact}</span> {o.because}
            </p>
            <ol className="mt-3 grid gap-2">
              {o.steps?.map((s: { head: string; body: string }, i: number) => (
                <li key={i} className="text-body">
                  <span className="font-medium text-ink">{s.head}.</span> <span className="text-ink-soft">{s.body}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-rule-soft pt-3 text-body text-ink">
              <span className="eyebrow mr-2">Check</span>
              {o.check?.question}
            </p>
          </div>
          <div>
            {parsed?.success ? (
              <InteractiveView key={`${f.n}-${t}`} w={parsed.data} />
            ) : o.interactive === null ? (
              <div className="card p-4 text-body text-ink-soft">
                <div className="eyebrow">No fiddle</div>
                {o.noInteractiveReason}
              </div>
            ) : (
              <div className="card p-4 text-ui text-ink-soft">This spec doesn&apos;t fit the kit schema, so it can&apos;t render.</div>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-4 text-body text-ink-soft">No usable output (not valid JSON).</p>
      )}
      <details className="mt-4 text-small text-ink-faint">
        <summary className="cursor-pointer py-2">Spec JSON</summary>
        <pre className="max-h-80 overflow-auto rounded-[var(--radius-control)] bg-paper-sunk p-3 font-mono text-caption whitespace-pre-wrap break-all">{JSON.stringify(o?.interactive ?? o, null, 1)}</pre>
      </details>
    </section>
  );
}

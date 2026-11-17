"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { EdgeView } from "./view-model";

const field =
  "block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2.5 text-ui leading-relaxed outline-none placeholder:text-ink-faint focus:border-ink-faint";

/** What each word means, said plainly. Never a number. */
const CONFIDENCE_GLOSS: Record<EdgeView["overall"], string> = {
  foggy: "I can't see where you stand yet.",
  sketched: "I have a rough idea where you stand.",
  charted: "I'm fairly sure where you stand.",
};

/** Where Broadly stands on each part of the goal, in words: foggy, sketched or charted. */
export function EdgeConfidence({ view, className }: { view: EdgeView; className?: string }) {
  return (
    <div className={className}>
      <p className="text-ui">
        <span className="text-ink-soft">Where you stand: </span>
        <span className="font-medium">{view.overall}</span>
        <span className="text-ink-soft">. {CONFIDENCE_GLOSS[view.overall]}</span>
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {view.parts.map((p) => (
          <li
            key={p.key}
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-small",
              p.confidence === "charted" ? "border-living/60 text-ink" : p.confidence === "sketched" ? "border-rule text-ink-soft" : "border-dashed border-rule text-ink-faint",
            )}
          >
            {p.label} · {p.confidence}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Edge Finding: a few questions, each with "I don't know" and a thinking box,
 * skippable at any point. Progress is parts of the goal located, never a
 * count of questions or a score; no answer is called right or wrong here.
 */
export function EdgeFindingView({ view, busy, onAnswer, onSkip }: { view: EdgeView; busy: boolean; onAnswer: (choice: number | null, thinking: string) => void; onSkip: () => void }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [thinking, setThinking] = useState("");
  const q = view.question;
  const send = (c: number | null) => {
    onAnswer(c, thinking);
    setChoice(null);
    setThinking("");
  };
  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,44rem)_1fr]">
      <main>
        <p className="eyebrow">
          Finding your edge · {view.located} of {view.total} parts located
        </p>
        {q && (
          <section aria-label={`About ${q.partLabel}`} className="mt-3 space-y-4">
            <p className="text-small text-ink-soft">{q.partLabel}</p>
            <p className="display text-lead">{q.question}</p>
            <div role="radiogroup" className="grid gap-2">
              {q.options.map((o, i) => (
                <button
                  key={`${i}-${o}`}
                  type="button"
                  role="radio"
                  aria-checked={choice === i}
                  disabled={busy}
                  onClick={() => setChoice(choice === i ? null : i)}
                  className={cn(
                    "rounded-[var(--radius-control)] border px-3 py-2 text-left text-ui transition-colors",
                    choice === i ? "border-ink bg-paper-sunk" : "border-rule hover:border-ink-faint",
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
            <div>
              <label className="eyebrow" htmlFor="edge-thinking">
                Thinking out loud <span className="normal-case tracking-normal text-ink-faint">· optional</span>
              </label>
              <textarea id="edge-thinking" value={thinking} onChange={(e) => setThinking(e.target.value)} rows={2} placeholder="Why that one, however rough." className={cn(field, "mt-1")} />
              <p className="mt-1 text-caption text-ink-faint">Questions welcome. I&apos;ll take them up when I show you the route.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" disabled={busy || choice === null} onClick={() => choice !== null && send(choice)}>
                {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
                Next
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => send(null)}>
                I don&apos;t know
              </Button>
            </div>
          </section>
        )}
        <div className="mt-8 border-t border-rule-soft pt-4">
          <Button variant="secondary" disabled={busy} onClick={onSkip}>
            Skip the rest, start learning
          </Button>
          <p className="mt-1 text-caption text-ink-faint">The route starts from whatever&apos;s located so far.</p>
        </div>
      </main>
      <aside>
        <EdgeConfidence view={view} />
      </aside>
    </div>
  );
}

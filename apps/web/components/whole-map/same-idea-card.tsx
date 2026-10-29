"use client";
/**
 * Same Idea on a tapped concept: a Stack (it might be the same idea as
 * another) offers Same idea / Not the same, never a forced question; a merge
 * already in force says so and can be undone, which puts the Stack back.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SameIdeaOffer } from "@/lib/learning/learner-map-read";
import type { ProgressState } from "@/lib/learning/schemas";
import { STATE_COPY } from "@/components/map/visual-language";

type Verdict = "same" | "different" | "unsure";

const button = "rounded-control border border-rule bg-paper-raised px-3 py-1.5 text-small hover:bg-paper-sunk disabled:opacity-50";

export function SameIdeaOffers({ label, state, offers, onSelect }: { label: string; state: ProgressState; offers: SameIdeaOffer[]; onSelect: (conceptId: string) => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!offers.length) return null;

  const settle = async ([aId, bId]: [string, string], verdict: Verdict) => {
    setBusy(`${aId} ${bId}`);
    setError(null);
    try {
      const res = await fetch("/api/map/same-idea", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ aId, bId, verdict }) });
      if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? "That didn't go through. Try again.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't go through. Try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mt-4 border-t border-rule-soft pt-3">
      {offers.map((o) => {
        const waiting = busy === `${o.pair[0]} ${o.pair[1]}`;
        const other = (
          <button type="button" className="font-medium text-ink underline underline-offset-2" onClick={() => onSelect(o.with.conceptId)}>
            {o.with.label}
          </button>
        );
        if (o.kind === "merged")
          return (
            <div key={`m${o.pair[0]}`} className="mt-2 first:mt-0">
              <p className="eyebrow">Same idea</p>
              <p className="mt-1.5 text-ui text-ink-soft">
                <span className="font-medium text-ink">{o.with.label}</span> reads as this idea now{o.by === "learner" ? ", as you said" : ""}.
                {o.others === "different" && <> Others found these different.</>}
              </p>
              <button type="button" className={`${button} mt-2`} disabled={waiting} onClick={() => settle(o.pair, "unsure")}>
                Undo
              </button>
            </div>
          );
        const differs = o.with.state !== state;
        return (
          <div key={`s${o.with.conceptId}`} className="mt-2 first:mt-0">
            <p className="eyebrow">A Stack</p>
            <p className="mt-1.5 text-ui text-ink-soft">
              <span className="font-medium text-ink">{label}</span> and {other}
              {o.with.outcomes.length > 0 && <> (in {o.with.outcomes.map((x) => x.label).join(", ")})</>} might be the same idea.
              {o.others === "same" && <> Other learners found these are the same idea.</>}
              {o.others === "different" && <> Others found these different.</>}
              {differs && <> You&rsquo;re at different points with each: {STATE_COPY[o.with.state].label.toLowerCase()} there. Merging keeps the further one.</>}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={button} disabled={waiting} onClick={() => settle(o.pair, "same")}>
                Same idea
              </button>
              <button type="button" className={button} disabled={waiting} onClick={() => settle(o.pair, "different")}>
                Not the same
              </button>
            </div>
          </div>
        );
      })}
      {error && <p className="mt-2 text-small text-ink-soft" role="alert">{error}</p>}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { FirstMoveCard as Card, FirstMoveOption } from "./view-model";

/**
 * The opening card on a goal-first outcome: one suggested First Move, the
 * others a tap away. Once an Untangle exists, one Continue.
 */
export function FirstMoveCard({ outcomeId, card }: { outcomeId: string; card: Card }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [planning, setPlanning] = useState(false);

  if (card.kind === "continue") {
    return (
      <section aria-label="Your Untangle" className="mx-auto mb-6 max-w-5xl px-5 sm:px-8">
        <Link href={card.href} className={buttonClass({ size: "lg" })}>
          {card.label} <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </section>
    );
  }

  const start = async (option: FirstMoveOption) => {
    if (!option.ready || busy) return;
    const straight = option.move === "straight-to-practice";
    setBusy(true);
    setPlanning(straight);
    setError(null);
    // Straight to practice plans the outcome first, then sets the first problem.
    const res = await fetch(straight ? `/api/outcomes/${outcomeId}/practice` : `/api/outcomes/${outcomeId}/untangles`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(straight ? { from: "straight" } : { move: option.move }),
    }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!res?.ok || !body?.id) {
      setBusy(false);
      setPlanning(false);
      setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
      return;
    }
    router.push(straight ? `/o/${outcomeId}/practice/${body.id}` : `/o/${outcomeId}/untangle/${body.id}`);
  };

  if (planning) return <PlanningFrame />;

  return (
    <section aria-labelledby="first-move" className="mx-auto mb-6 max-w-5xl px-5 sm:px-8">
      <div className="rounded-[var(--radius-card)] border border-rule bg-paper-raised p-5">
        <p id="first-move" className="eyebrow">
          Where to start
        </p>
        <p className="display mt-1 text-lead">{card.suggested.label}</p>
        <p className="mt-1 text-ui text-ink-soft">{card.suggested.line}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="lg" disabled={busy || !card.suggested.ready} onClick={() => start(card.suggested)}>
            {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
            {busy ? "Getting ready…" : card.suggested.ready ? "Let's go" : "Coming soon"}
          </Button>
          {error && (
            <p role="alert" className="text-small text-ink-soft">
              {error}
            </p>
          )}
        </div>
        <ul className="mt-5 grid gap-2 border-t border-rule-soft pt-4 sm:grid-cols-3">
          {card.others.map((o) => (
            <li key={o.move}>
              <button
                type="button"
                disabled={!o.ready || busy}
                onClick={() => start(o)}
                className={cn("w-full rounded-[var(--radius-control)] px-2 py-1.5 text-left transition-colors", o.ready ? "hover:bg-paper-sunk" : "cursor-default")}
              >
                <span className={cn("block text-ui", o.ready ? "text-ink" : "text-ink-soft")}>{o.label}</span>
                <span className="block text-small text-ink-faint">{o.ready ? o.line : "Coming soon"}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PLANNING_STEPS = ["Reading what this outcome needs", "Writing down the ideas and the claims underneath", "Choosing problems that don't hand you the answer"];

/** The planning frame: the one wait worth showing, while Straight to practice plans the outcome before the first problem. */
export function PlanningFrame() {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= PLANNING_STEPS.length - 1) return;
    const t = setTimeout(() => setN((x) => x + 1), 2500);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <section aria-live="polite" aria-labelledby="planning-head" className="mx-auto mb-6 max-w-5xl px-5 sm:px-8">
      <div className="rounded-[var(--radius-card)] border border-rule bg-paper-raised p-5">
        <p className="eyebrow">Getting ready</p>
        <p id="planning-head" className="display mt-1 text-lead">
          Mapping this outcome before the first problem.
        </p>
        <ol className="mt-4 space-y-2">
          {PLANNING_STEPS.map((s, i) => (
            <li key={s} className={cn("flex items-center gap-3 text-ui transition-opacity duration-500", i <= n ? "opacity-100" : "opacity-30")}>
              {i < n ? <Check className="size-3.5 text-living" aria-hidden /> : i === n ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <span className="size-3.5" aria-hidden />}
              {s}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

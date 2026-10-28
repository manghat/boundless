"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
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
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/outcomes/${outcomeId}/untangles`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ move: option.move }) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!res?.ok || !body?.id) {
      setBusy(false);
      setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
      return;
    }
    router.push(`/o/${outcomeId}/untangle/${body.id}`);
  };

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

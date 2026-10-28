"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { postForId } from "@/lib/post-for-id";
import { keepMyMaps } from "@/lib/auth-client";
import { requestFindToWatch } from "@/components/workspace/find-to-watch";
import type { FirstMoveCard as Card, FirstMoveOption } from "./view-model";

/**
 * The opening card on a goal-first outcome: one suggested First Move, the
 * others a tap away. Once an Untangle exists, one Continue. Teaching and
 * practice need an account, so a guest's move starts Google sign-in instead,
 * coming back to this outcome.
 */
export function FirstMoveCard({ outcomeId, card, isGuest = false }: { outcomeId: string; card: Card; isGuest?: boolean }) {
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
    setError(null);
    // Nothing to start: the Sources tab beside opens, ready for a video.
    if (option.move === "find-something-to-watch") return requestFindToWatch();
    if (isGuest) {
      setBusy(true);
      const res = await keepMyMaps(`/o/${outcomeId}`).catch(() => null);
      if (!res || res.error) {
        setBusy(false);
        setError(res?.error?.message ?? "Couldn't reach Google just now. Try again in a moment.");
      }
      return;
    }
    const straight = option.move === "straight-to-practice";
    setBusy(true);
    setPlanning(straight);
    // Straight to practice plans the outcome first, then sets the first problem.
    const out = await postForId(
      straight ? `/api/outcomes/${outcomeId}/practice` : `/api/outcomes/${outcomeId}/untangles`,
      straight ? { from: "straight" } : { move: option.move },
    );
    if ("error" in out) {
      setBusy(false);
      setPlanning(false);
      setError(out.error);
      return;
    }
    router.push(straight ? `/o/${outcomeId}/practice/${out.id}` : `/o/${outcomeId}/untangle/${out.id}`);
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
            {busy ? "Getting ready…" : !card.suggested.ready ? "Coming soon" : isGuest && card.suggested.move !== "find-something-to-watch" ? "Sign in with Google to start" : "Let's go"}
          </Button>
          {isGuest && !error && <p className="text-small text-ink-soft">Teaching and practice need an account. Everything you've started comes with you.</p>}
          {error && (
            <p role="alert" className="text-small text-ink">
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

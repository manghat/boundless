"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export type PracticeChoice = { key: string; label: string; facts: number };

/**
 * Practise from a workspace: the learner picks concepts (all of them when
 * none is picked), Broadly picks the Facts. Only concepts with Facts the
 * learner has met are offered. An open session shows one Continue.
 */
export function PracticeCard({ outcomeId, choices, openHref }: { outcomeId: string; choices: PracticeChoice[]; openHref: string | null }) {
  const router = useRouter();
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (openHref) {
    return (
      <section aria-label="Your practice" className="mx-auto mb-6 max-w-5xl px-4 sm:px-8">
        <Link href={openHref} className={buttonClass({ variant: "secondary" })}>
          Carry on practising <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </section>
    );
  }
  if (!choices.length) return null;

  const start = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/outcomes/${outcomeId}/practice`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(picked.length ? { conceptKeys: picked, from: "map" } : {}),
    }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!res?.ok || !body?.id) {
      setBusy(false);
      setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
      return;
    }
    router.push(`/o/${outcomeId}/practice/${body.id}`);
  };

  const toggle = (key: string) => setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));

  return (
    <section aria-labelledby="practice-head" className="mx-auto mb-6 max-w-5xl px-4 sm:px-8">
      <div className="rounded-[var(--radius-card)] border border-rule bg-paper-raised p-5">
        <p id="practice-head" className="eyebrow">
          Practise what you&apos;ve met
        </p>
        <p className="mt-1 text-ui text-ink-soft">About six problems, each in a new setting. Pick ideas to focus on, or leave them all.</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {choices.map((c) => {
            const on = picked.includes(c.key);
            return (
              <li key={c.key}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(c.key)}
                  className={cn("rounded-full border px-3 py-1 text-small transition-colors", on ? "border-ink bg-paper-sunk text-ink" : "border-rule text-ink-soft hover:border-ink-faint")}
                >
                  {c.label}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button disabled={busy} onClick={start}>
            {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
            {busy ? "Setting the first problem…" : "Start practice"}
          </Button>
          {error && (
            <p role="alert" className="text-small text-ink-soft">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

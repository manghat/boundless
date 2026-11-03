"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Calibration } from "@/lib/learning/schemas";

const STARTS: { id: Calibration["familiarity"]; label: string }[] = [
  { id: "new", label: "New to me" },
  { id: "heard-of-it", label: "I know some of this" },
  { id: "used-it", label: "I've used it" },
  { id: "teach-it", label: "I could teach it" },
];
const PATHS: { id: NonNullable<Calibration["path"]>; label: string }[] = [
  { id: "just-the-essentials", label: "Just the essentials" },
  { id: "thorough", label: "Thorough" },
  { id: "hands-on", label: "Hands-on" },
];

/**
 * Start from a goal, with no video: the learner's own words and where they're
 * starting from. Today's Outcome Statement shape; goal-first statements (#136)
 * will replace this.
 */
export function GoalForm() {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [familiarity, setFamiliarity] = useState<Calibration["familiarity"]>("new");
  const [path, setPath] = useState<NonNullable<Calibration["path"]>>("thorough");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (label.trim().length < 3 || busy) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/outcomes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ label, calibration: { familiarity, path, intent: "curious" } }),
    }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { outcomeId?: string; error?: string } | null;
    if (!res?.ok || !body?.outcomeId) {
      setBusy(false);
      return setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
    }
    router.push(`/o/${body.outcomeId}`);
  };

  const chips = <T extends string>(items: { id: T; label: string }[], value: T, set: (v: T) => void, name: string) => (
    <div role="radiogroup" aria-label={name} className="mt-2 flex flex-wrap gap-2">
      {items.map((i) => (
        <button
          key={i.id}
          type="button"
          role="radio"
          aria-checked={value === i.id}
          onClick={() => set(i.id)}
          className={cn("rounded-full border px-3 py-1 text-small transition-colors", value === i.id ? "border-ink bg-paper-sunk text-ink" : "border-rule text-ink-soft hover:border-ink-faint")}
        >
          {i.label}
        </button>
      ))}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <label htmlFor="goal" className="eyebrow">
          What do you want to be able to do?
        </label>
        <input
          id="goal"
          autoFocus
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          maxLength={200}
          placeholder="Explain why the derivative of eˣ is eˣ"
          className="mt-2 block w-full rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2.5 text-lead outline-none placeholder:text-ink-faint focus:border-ink-faint"
        />
      </div>
      <div>
        <p className="eyebrow">Where you&apos;re starting</p>
        {chips(STARTS, familiarity, setFamiliarity, "Where you're starting")}
      </div>
      <div>
        <p className="eyebrow">How you like to go</p>
        {chips(PATHS, path, setPath, "How you like to go")}
      </div>
      <div className="flex items-center gap-3">
        <Button size="lg" type="submit" disabled={busy || label.trim().length < 3}>
          {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
          Start
        </Button>
        {error && (
          <p role="alert" className="text-small text-ink-soft">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}

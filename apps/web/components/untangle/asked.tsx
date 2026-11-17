"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import type { AskedQuestion } from "@/lib/learning/schemas";
import { Button } from "@/components/ui/button";
import { SIDEWAYS } from "@/lib/post-for-id";

/** Questions from the learner's thinking, each a different direction, in the order they were asked, without repeats. */
export function wonderingsOf(steps: readonly { judgement?: { asked?: AskedQuestion[] } | null }[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of steps)
    for (const a of s.judgement?.asked ?? []) {
      const q = a.question.trim();
      const key = q.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (a.about !== "elsewhere" || !q || seen.has(key)) continue;
      seen.add(key);
      out.push(q);
    }
  return out;
}

/** Start a new Untangle on a wondering; the one in hand is kept and can be picked up again. */
function UntangleNext({ question, compact = false }: { question: string; compact?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = async () => {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/questions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question }) }).catch(() => null);
    const out = (await res?.json().catch(() => null)) as { id?: string; outcomeId?: string; error?: string } | null;
    if (!res?.ok || !out?.id || !out.outcomeId) {
      setBusy(false);
      return setError(out?.error ?? SIDEWAYS);
    }
    router.push(`/o/${out.outcomeId}/untangle/${out.id}`);
  };
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button size="sm" variant={compact ? "ghost" : "secondary"} disabled={busy} onClick={go}>
        {busy ? "Starting…" : "Untangle that next"} <ArrowRight className="size-3.5" aria-hidden />
      </Button>
      {error && <span className="text-small text-ink">{error}</span>}
    </span>
  );
}

/**
 * What the learner asked while thinking out loud, answered: a question about
 * this step gets its answer, one a later stop covers says where, and one that
 * points somewhere new is kept as a wondering they can untangle next.
 */
export function AskedLines({ asked }: { asked: readonly AskedQuestion[] | undefined }) {
  if (!asked?.length) return null;
  return (
    <ul className="space-y-2 border-l-2 border-rule-soft pl-3" aria-label="What you asked">
      {asked.map((a, i) => (
        <li key={i} className="text-ui leading-relaxed">
          <p className="text-ink-soft">
            <span className="text-ink-faint">You asked: </span>“{a.question}”
          </p>
          {a.about === "this-step" && a.answer && <p className="mt-0.5">{a.answer}</p>}
          {a.about === "later" && <p className="mt-0.5 text-ink-soft">Good question. {a.stop ? <>It comes up at <span className="text-ink">{a.stop}</span>, further along this route.</> : "It comes up further along this route."}</p>}
          {a.about === "elsewhere" && (
            <div className="mt-1 flex flex-wrap items-center gap-2 text-ink-soft">
              <span>That&apos;s a direction of its own. It&apos;s kept for the end of this session.</span>
              <UntangleNext question={a.question} compact />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** At the close: the directions the learner's own questions opened, each one tap from its own Untangle. */
export function Wonderings({ questions }: { questions: readonly string[] }) {
  if (!questions.length) return null;
  return (
    <section aria-label="What you wondered along the way" className="mt-6">
      <p className="eyebrow">You also wondered</p>
      <ul className="mt-2 space-y-2">
        {questions.map((q) => (
          <li key={q} className="flex flex-wrap items-center justify-between gap-2 border-b border-rule-soft pb-2">
            <span className="display text-lead">{q}</span>
            <UntangleNext question={q} />
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { followUpLine } from "@/lib/learning/follow-ups";
import type { RevisitGroup } from "@/lib/learning/learner-map-due";
import { SectionHead } from "@/components/ui/section-head";
import { Button, buttonClass } from "@/components/ui/button";
import { postForId } from "@/lib/post-for-id";
import { RemindMe } from "@/components/ui/remind-me";

const listed = (labels: string[]) => (labels.length <= 1 ? (labels[0] ?? "") : `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`);

/**
 * "Worth revisiting": a quiet band of due Facts, the way into practising
 * them. The ideas, the outcome they belong to, and one warm line — no
 * counts, nothing overdue. Choosing one starts a Practice Session on that
 * outcome's due Facts. With nothing due now but some coming (`nextDueAt`),
 * it is only Remind me; with nothing due at all it isn't there.
 */
export function WorthRevisiting({ groups, openHref = null, nextDueAt = null }: { groups: RevisitGroup[]; openHref?: string | null; nextDueAt?: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!groups.length && !openHref && !nextDueAt) return null;

  /** One outcome's due Facts, or (with no outcome) one Desk session mixed across them all. */
  const start = async (outcomeId: string | null) => {
    if (busy) return;
    setBusy(outcomeId ?? "desk");
    setError(null);
    const out = await postForId(outcomeId ? `/api/outcomes/${outcomeId}/practice` : "/api/practice", outcomeId ? { from: "due" } : {});
    if ("error" in out) {
      setBusy(null);
      setError(out.error);
      return;
    }
    router.push(outcomeId ? `/o/${outcomeId}/practice/${out.id}` : `/practice/${out.id}`);
  };

  if (!groups.length && !openHref)
    return (
      <section aria-labelledby="revisit-heading">
        <SectionHead label="Worth revisiting" className="mb-1" />
        <h2 id="revisit-heading" className="sr-only">
          Worth revisiting
        </h2>
        <RemindMe dueAt={nextDueAt!} />
      </section>
    );

  return (
    <section aria-labelledby="revisit-heading">
      <SectionHead label="Worth revisiting" className="mb-1" />
      <h2 id="revisit-heading" className="sr-only">
        Worth revisiting
      </h2>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {groups.map((g, i) => (
          <li key={g.outcomeId} className="border-b border-rule-soft" style={{ animation: "var(--animate-rise)", animationDelay: `${80 + i * 80}ms` }}>
            <button type="button" disabled={Boolean(busy)} onClick={() => start(g.outcomeId)} className="group/revisit flex w-full items-start gap-3 py-3 text-left">
              <span className="min-w-0 flex-1">
                <span className="block text-ui font-medium leading-snug text-ink">{listed(g.concepts)}</span>
                <span className="mt-0.5 block truncate text-caption text-ink-faint">{g.outcomeLabel}</span>
                <span className="mt-1 block text-small leading-relaxed text-ink-soft">
                  {busy === g.outcomeId ? "Setting the first problem…" : followUpLine(g.round, listed(g.concepts))}
                </span>
              </span>
              {busy === g.outcomeId ? (
                <Loader2 className="mt-1 size-3.5 shrink-0 animate-spin text-ink-faint" aria-hidden />
              ) : (
                <ArrowRight
                  className="mt-1 size-3.5 shrink-0 -translate-x-1 text-ink-faint opacity-0 transition-all duration-300 group-hover/revisit:translate-x-0 group-hover/revisit:opacity-100 group-focus-visible/revisit:translate-x-0 group-focus-visible/revisit:opacity-100"
                  aria-hidden
                />
              )}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {openHref ? (
          <Link href={openHref} className={buttonClass({ variant: "secondary" })}>
            Carry on practising <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        ) : (
          <>
            <Button disabled={Boolean(busy)} onClick={() => start(null)}>
              {busy === "desk" ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
              {busy === "desk" ? "Setting the first problem…" : "Practise what's due"}
            </Button>
            {groups.length > 1 && <span className="text-small text-ink-soft">A short session mixed across these. Tap a row to practise just that one.</span>}
          </>
        )}
      </div>
      {nextDueAt && (
        <div className="mt-3">
          <RemindMe dueAt={nextDueAt} />
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 text-small text-ink-soft">
          {error}
        </p>
      )}
    </section>
  );
}

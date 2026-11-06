import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getLearner } from "@/lib/learner";
import { loadFieldNotes } from "@/lib/learning/map-service";
import { groundingView } from "@/lib/learning/grounding";
import { LearningError } from "@/lib/learning/service";
import { PrintButton, TodaysDate } from "@/components/field-notes/notes-controls";
import { WhereThisComesFrom } from "@/components/untangle/grounding";
import { AppShell } from "@/components/shell/app-shell";
import { SignInScreen } from "@/components/shell/sign-in-screen";

type Params = { params: Promise<{ outcomeId: string }> };

/** One load per request, shared by the page and its metadata. */
const load = cache(async (outcomeId: string) => {
  const learner = await getLearner();
  if (!learner) return { learner: null, found: null };
  const found = await loadFieldNotes(learner.id, outcomeId).catch((err) => {
    if (err instanceof LearningError && err.status === 404) return null;
    throw err;
  });
  return { learner, found };
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { outcomeId } = await params;
  const { found } = await load(outcomeId);
  // Absolute, so a saved PDF takes the outcome's name without the site's.
  return { title: found ? { absolute: `Field Notes · ${found.outcome.label}` } : "Field Notes" };
}

/** An outcome's landed Facts by concept: a short page to scan, print and come back to. */
export default async function FieldNotesPage({ params }: Params) {
  const { outcomeId } = await params;
  const { learner, found } = await load(outcomeId);
  if (!learner) return <SignInScreen />;
  if (!found) notFound();
  const { outcome, notes } = found;
  const outcomeHref = `/o/${outcome.id}`;

  return (
    <AppShell
      learner={learner}
      active={{ kind: "outcome", id: outcome.id }}
      bar={
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-ui text-ink-faint">
          <Link href={outcomeHref} className="inline-flex min-w-0 items-center gap-1 rounded-md transition-colors hover:text-ink">
            <ChevronLeft className="size-3.5 shrink-0 lg:hidden" aria-hidden />
            <span className="truncate">{outcome.label}</span>
          </Link>
          <span aria-hidden>/</span>
          <span className="shrink-0 text-ink-soft" aria-current="page">
            Field Notes
          </span>
        </nav>
      }
    >
      <main className="mx-auto max-w-2xl px-4 pt-8 pb-16 sm:px-6 print:max-w-none print:p-0">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">Field Notes</p>
            <h1 className="display mt-2 text-display-lg font-medium">{outcome.label}</h1>
            <TodaysDate className="mt-1.5 text-small text-ink-faint" />
          </div>
          {notes.concepts.length > 0 && <PrintButton />}
        </header>

        {notes.concepts.length === 0 ? (
          <p className="mt-8 text-body text-ink-soft">Nothing&apos;s landed here yet. It fills in as you untangle and practise.</p>
        ) : (
          <div className="mt-6 divide-y divide-rule-soft border-t border-rule-soft">
            {notes.concepts.map((c) => (
              <section key={c.conceptId} id={c.key} aria-labelledby={`${c.key}-label`} className="scroll-mt-14 py-5 print:break-inside-avoid">
                <h2 id={`${c.key}-label`} className="display text-lead font-medium print:break-after-avoid">
                  <Link href={`${outcomeHref}?concept=${encodeURIComponent(c.key)}`} className="underline-offset-4 hover:underline">
                    {c.label}
                  </Link>
                </h2>
                {c.nutshell && (
                  <p className="mt-1.5">
                    <span className="eyebrow block">Your nutshell</span>
                    {c.nutshell}
                  </p>
                )}
                {c.definition && (
                  <p className="mt-1 text-ui text-ink-soft">
                    {c.nutshell && <span className="eyebrow block">Broadly&apos;s definition</span>}
                    {c.definition}
                  </p>
                )}
                <ul className="mt-2.5 list-disc space-y-1.5 pl-4 marker:text-ink-faint">
                  {c.facts.map((f) => (
                    <li key={f.factId}>
                      {f.statement}
                      <WhereThisComesFrom view={f.grounding ? groundingView({ grounding: f.grounding }) : null} className="print:hidden" />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
    </AppShell>
  );
}

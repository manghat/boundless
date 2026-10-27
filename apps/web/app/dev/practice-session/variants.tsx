"use client";
/**
 * PROTOTYPE (throwaway). Three answers to "what does a practice session look like?"
 *   A  One at a time  — a quiet focus page; the problem names nothing; the pause between problems is the learner's
 *   B  The stack      — #155's linear document: earlier problems stay above, dimmed, and the next arrives by itself;
 *                       a rail of modes on the left, a map thumbnail that lights as concepts are met
 *   C  Beside the map — the problem on a card next to the map; the region glows while you answer and the
 *                       exact concept only after the verdict
 */
import { useEffect } from "react";
import { X } from "lucide-react";
import { LivingMap } from "@/components/map/living-map";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { cn } from "@/lib/cn";
import { HELD, MODE_LABEL, OUTCOMES, concepts, edgesOf, scopeLabel, type OutcomeId, type Scope } from "./content";
import { CloseView, ProblemView, type Ctx } from "./parts";

type Props = { ctx: Ctx; scope: Scope };

const outcomesOf = (ctx: Ctx): OutcomeId[] => [...new Set(ctx.api.problems.map((p) => p.outcome))];

/** Where the learner came from, above the first problem. */
function Origin({ ctx }: { ctx: Ctx }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-b border-rule-soft pb-3">
      <p className="eyebrow">{ctx.origin.eyebrow}</p>
      <p className="text-small text-ink-soft">{ctx.origin.line}</p>
    </div>
  );
}

function Header({ ctx, scope }: Props) {
  return (
    <header className="mx-auto flex h-14 max-w-[88rem] items-center gap-4 px-5 sm:px-8">
      <Wordmark />
      <span className="eyebrow hidden sm:inline">Practice · {scopeLabel(scope)}</span>
      <div className="flex-1" />
      <button type="button" onClick={ctx.onExit} className="inline-flex items-center gap-1 text-small text-ink-soft hover:text-ink">
        <X className="size-3.5" /> {ctx.origin.back}
      </button>
      <ThemeToggle />
    </header>
  );
}

// ---------------------------------------------------------------------------
// A — One at a time
// ---------------------------------------------------------------------------

export function VariantA({ ctx, scope }: Props) {
  const { api } = ctx;
  const p = api.current;
  return (
    <div className="min-h-dvh pb-40">
      <Header ctx={ctx} scope={scope} />
      <main className="mx-auto max-w-2xl px-5 pt-6 sm:px-8">
        {/* anonymous dots: where you are, never how you're doing */}
        <Origin ctx={ctx} />
        <ol className="mb-8 flex items-center gap-2" aria-label={`Problem ${Math.min(api.pos + 1, api.problems.length)} of ${api.problems.length}`}>
          {api.problems.map((q, i) => (
            <li key={q.id} aria-hidden className={cn("h-1.5 rounded-full transition-all duration-500", i < api.pos ? "w-6 bg-ink-faint/50" : i === api.pos ? "w-10 bg-ink" : "w-6 bg-rule")} />
          ))}
        </ol>
        {p ? <ProblemView key={p.id} ctx={ctx} p={p} locked={false} /> : <CloseView ctx={ctx} />}
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// B — The stack
// ---------------------------------------------------------------------------

export function VariantB({ ctx, scope }: Props) {
  const { api } = ctx;
  const outs = outcomesOf(ctx);
  const met = api.problems.filter((q) => api.get(q.id).submitted).map((q) => q.concept);
  const shown = api.problems.slice(0, Math.min(api.pos + 1, api.problems.length));

  useEffect(() => {
    document.getElementById(`prob-${api.pos}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [api.pos]);

  return (
    <div className="min-h-dvh pb-48">
      <Header ctx={ctx} scope={scope} />
      <main className="mx-auto grid max-w-[88rem] gap-8 px-5 pt-4 sm:px-8 lg:grid-cols-[13rem_minmax(0,40rem)_14rem]">
        <nav aria-label="The shape of this session" className="hidden lg:sticky lg:top-20 lg:block lg:self-start">
          <p className="eyebrow">The shape</p>
          <ol className="mt-3 space-y-1">
            {api.problems.map((q, i) => (
              <li key={q.id} className={cn("flex items-center gap-2.5 rounded-md px-2 py-1.5 text-ui transition-colors", i === api.pos && !api.done ? "bg-paper-sunk font-medium text-ink" : "text-ink-faint")}>
                <span aria-hidden className={cn("size-2 rounded-full border", i < api.pos || api.done ? "border-ink-faint bg-ink-faint" : i === api.pos ? "border-ink bg-ink" : "border-ink-faint/60")} />
                {MODE_LABEL[q.mode]}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-caption leading-relaxed text-ink-faint">Easier or harder follows how it goes. You won't see which.</p>
        </nav>

        <div className="space-y-10">
          <Origin ctx={ctx} />
          {shown.map((q, i) => {
            const past = i < api.pos;
            return (
              <section key={q.id} id={`prob-${i}`} className={cn("scroll-mt-20 transition-opacity duration-500", past && "opacity-55 hover:opacity-100")}>
                <ProblemView
                  ctx={ctx}
                  p={q}
                  locked={past}
                  context={<span className="rounded-full border border-rule px-2.5 py-0.5 text-caption text-ink-soft">{OUTCOMES[q.outcome].short}</span>}
                />
              </section>
            );
          })}
          {api.done && (
            <section id={`prob-${api.pos}`} className="scroll-mt-20 border-t border-rule-soft pt-8">
              <CloseView ctx={ctx} />
            </section>
          )}
        </div>

        <aside aria-label="Your map" className="hidden lg:sticky lg:top-20 lg:block lg:self-start">
          <p className="eyebrow">Your map</p>
          <div className="mt-3 h-44">
            <LivingMap variant="mini" nodes={concepts(outs)} edges={edgesOf(outs)} states={Object.fromEntries(concepts(outs).map((n) => [n.id, HELD[n.id] ?? "not-yet"]))} highlight={met} className="h-full w-full" />
          </div>
          <p className="mt-2 text-caption leading-relaxed text-ink-faint">Ideas light up as you meet them. Nothing on your map changes by itself.</p>
        </aside>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// C — Beside the map
// ---------------------------------------------------------------------------

export function VariantC({ ctx, scope }: Props) {
  const { api } = ctx;
  const outs = outcomesOf(ctx);
  const p = api.current;
  const a = p ? api.get(p.id) : null;
  // before the verdict only the region glows; the exact concept reads afterwards
  const region = p ? concepts([p.outcome]).map((n) => n.id) : [];
  const lit = p && a?.submitted ? [p.concept] : region;
  return (
    <div className="min-h-dvh pb-40">
      <Header ctx={ctx} scope={scope} />
      <main className="mx-auto grid max-w-[88rem] gap-6 px-5 pt-2 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(24rem,1fr)]">
        <section aria-label="Your map" className="lg:sticky lg:top-4 lg:self-start">
          <div className="mb-2 flex items-center gap-3">
            <p className="eyebrow shrink-0">{p ? (a?.submitted ? "Where that landed" : `Somewhere in ${OUTCOMES[p.outcome].short}`) : "Your map"}</p>
            <span aria-hidden className="h-px flex-1 bg-rule-soft" />
          </div>
          <div className="h-[24rem] lg:h-[34rem]">
            <LivingMap
              fill
              details={false}
              legend={false}
              nodes={concepts(outs)}
              edges={edgesOf(outs)}
              states={Object.fromEntries(concepts(outs).map((n) => [n.id, HELD[n.id] ?? "not-yet"]))}
              highlight={lit}
              celebrate={p && a?.submitted ? [p.concept] : []}
              ariaLabel="Your learning map, with the region this problem draws on glowing"
              className="h-full w-full"
            />
          </div>
        </section>
        <section aria-label="Practice problem" className="pb-6">
          <Origin ctx={ctx} />
          {p ? <ProblemView key={p.id} ctx={ctx} p={p} locked={false} /> : <CloseView ctx={ctx} />}
        </section>
      </main>
    </div>
  );
}

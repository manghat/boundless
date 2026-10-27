"use client";
/**
 * PROTOTYPE (throwaway). The ways in to a practice session (#153.6–7, .10):
 *   desk      the Desk's "Worth revisiting" band becomes the entry to a learner-wide session
 *   video     a video outcome, right after watching
 *   goal      a goal-first outcome, right after a teaching turn, with the workspace's standing offer
 *   map       tapping concepts on the map to "practise these"
 *   fresh     straight to practice on a goal-first outcome with no facts yet (plans the region first)
 */
import { useEffect, useState } from "react";
import { ArrowRight, Check, Play } from "lucide-react";
import { LivingMap } from "@/components/map/living-map";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { SectionHead } from "@/components/ui/section-head";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { DUE, EDGES, HELD, NODES, OUTCOMES, concepts, edgesOf, labelOf, outcomeOf, type OutcomeId, type Scope } from "./content";
import { Kbd } from "./parts";

export type EntryKind = "desk" | "video" | "goal" | "map" | "fresh";
export const ENTRIES: { key: EntryKind; label: string }[] = [
  { key: "desk", label: "Desk band" },
  { key: "video", label: "Video outcome, after watching" },
  { key: "goal", label: "Goal-first, after teaching" },
  { key: "map", label: "Tap concepts on the map" },
  { key: "fresh", label: "Straight to practice (fresh)" },
];

type Start = (scope: Scope, opts?: { plan?: boolean }) => void;

function Header({ label }: { label: string }) {
  return (
    <header className="mx-auto flex h-14 max-w-[88rem] items-center gap-4 px-5 sm:px-8">
      <Wordmark />
      <span className="eyebrow hidden sm:inline">{label}</span>
      <div className="flex-1" />
      <ThemeToggle />
    </header>
  );
}

function MapBox({ outcome, highlight, onSelect, selectedId, nodesOnly, className }: { outcome: OutcomeId | OutcomeId[]; highlight?: string[]; onSelect?: (id: string | null) => void; selectedId?: string | null; nodesOnly?: boolean; className?: string }) {
  const ids = Array.isArray(outcome) ? outcome : [outcome];
  const nodes = nodesOnly ? concepts(ids).filter((n) => n.role === "goal") : concepts(ids);
  return (
    <LivingMap
      fill
      details={false}
      legend={false}
      nodes={nodes}
      edges={nodesOnly ? [] : edgesOf(ids)}
      states={Object.fromEntries(nodes.map((n) => [n.id, nodesOnly ? "not-yet" : (HELD[n.id] ?? "not-yet")]))}
      highlight={highlight ?? []}
      selectedId={selectedId}
      onSelect={onSelect}
      ariaLabel="Your learning map"
      className={className ?? "h-full w-full"}
    />
  );
}

// ---------------------------------------------------------------------------
// 1. The Desk
// ---------------------------------------------------------------------------

export function DeskEntry({ onStart }: { onStart: Start }) {
  const outs = Object.values(OUTCOMES);
  return (
    <div className="min-h-dvh pb-28">
      <Header label="Desk" />
      <main className="mx-auto max-w-4xl space-y-10 px-5 pt-4 sm:px-8">
        <div>
          <p className="eyebrow">Your desk</p>
          <h1 className="display mt-1 text-display-lg">Good to see you back.</h1>
        </div>

        <section aria-labelledby="revisit-heading">
          <SectionHead label="Worth revisiting" className="mb-1" />
          <h2 id="revisit-heading" className="sr-only">Worth revisiting</h2>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {DUE.map((d, i) => (
              <li key={d.conceptId} className="border-b border-rule-soft" style={{ animation: "var(--animate-rise)", animationDelay: `${80 + i * 80}ms` }}>
                <button type="button" onClick={() => onStart({ kind: "concepts", ids: [d.conceptId] })} className="group/rev flex w-full items-start gap-3 py-3 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block text-ui font-medium leading-snug text-ink">{labelOf(d.conceptId)}</span>
                    <span className="mt-0.5 block truncate text-caption text-ink-faint">{OUTCOMES[outcomeOf(d.conceptId)].title}</span>
                    <span className="mt-1 flex items-start gap-1.5 text-small leading-relaxed text-ink-soft">
                      {d.tone === "recent" && <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-dusk/60" />}
                      {d.line}
                    </span>
                  </span>
                  <ArrowRight className="mt-1 size-3.5 shrink-0 -translate-x-1 text-ink-faint opacity-0 transition-all duration-300 group-hover/rev:translate-x-0 group-hover/rev:opacity-100" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => onStart({ kind: "desk" })}>
              Practise what's due <Kbd>↵</Kbd>
            </Button>
            <span className="text-small text-ink-soft">A short mixed session across {outs.map((o) => o.short).join(", ")}. Tap a row to practise just that.</span>
          </div>
        </section>

        <section>
          <SectionHead label="Outcomes" className="mb-3" />
          <ul className="grid gap-3 sm:grid-cols-3">
            {outs.map((o) => (
              <li key={o.id} className="rounded-[var(--radius-card)] border border-rule bg-paper-raised p-3">
                <p className="eyebrow">{o.origin === "video" ? "From a video" : "Goal first"}</p>
                <p className="mt-1 text-ui font-medium leading-snug">{o.title}</p>
                <div className="mt-3 h-24">
                  <LivingMap variant="mini" nodes={NODES[o.id]} edges={EDGES[o.id]} states={Object.fromEntries(NODES[o.id].map((n) => [n.id, HELD[n.id] ?? "not-yet"]))} className="h-full w-full" />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. A video outcome, after watching
// ---------------------------------------------------------------------------

export function VideoEntry({ onStart }: { onStart: Start }) {
  const o = OUTCOMES.backprop;
  return (
    <div className="min-h-dvh pb-28">
      <Header label="Outcome workspace" />
      <div className="mx-auto max-w-[88rem] px-5 pb-4 pt-2 sm:px-8">
        <p className="eyebrow">Learning outcome · from a video</p>
        <h1 className="display mt-1 max-w-3xl text-display-lg">{o.title}</h1>
      </div>
      <main className="mx-auto grid max-w-[88rem] gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(22rem,1fr)]">
        <section aria-label="Living map" className="h-[26rem] lg:h-[34rem]">
          <MapBox outcome="backprop" />
        </section>
        <aside className="space-y-5">
          <div className="rounded-[var(--radius-card)] border border-rule bg-paper-raised p-4">
            <p className="eyebrow">You've just watched</p>
            <p className="mt-1 flex items-center gap-2 text-ui font-medium">
              <Play className="size-3.5 fill-current" /> {o.source}
            </p>
            <div aria-hidden className="mt-2 h-1 rounded-full bg-paper-sunk"><div className="h-full w-full rounded-full bg-living/70" /></div>
          </div>
          <div className="animate-rise rounded-[var(--radius-card)] border border-dusk/35 bg-dusk-wash p-4">
            <p className="eyebrow !text-dusk">Offered after the video</p>
            <p className="display mt-1 text-lead">Try a few problems on it while it's fresh?</p>
            <p className="mt-1 text-small leading-relaxed text-ink-soft">They won't copy the video's own example, and you can say how sure you are as you go.</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button onClick={() => onStart({ kind: "outcome", outcome: "backprop" })}>
                Try some problems <Kbd>↵</Kbd>
              </Button>
              <button type="button" className="text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline">Not now</button>
            </div>
            <p className="mt-3 text-caption text-ink-faint">What you just watched counts as met, so these will be marked recent: we'll come back to them after a gap.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. A goal-first outcome, after a teaching turn (+ the workspace's standing offer)
// ---------------------------------------------------------------------------

export function GoalEntry({ onStart }: { onStart: Start }) {
  const o = OUTCOMES.attention;
  return (
    <div className="min-h-dvh pb-28">
      <Header label="Outcome workspace" />
      <div className="mx-auto max-w-[88rem] px-5 pb-4 pt-2 sm:px-8">
        <p className="eyebrow">Learning outcome · goal-first</p>
        <h1 className="display mt-1 max-w-3xl text-display-lg">{o.title}</h1>
      </div>
      <main className="mx-auto grid max-w-[88rem] gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(22rem,1fr)]">
        <section aria-label="Living map">
          <div className="mb-2 flex items-center gap-3">
            <p className="eyebrow shrink-0">Living map</p>
            <span aria-hidden className="h-px flex-1 bg-rule-soft" />
            <Button size="sm" variant="secondary" onClick={() => onStart({ kind: "outcome", outcome: "attention" })}>
              Practise this region
            </Button>
          </div>
          <div className="h-[26rem] lg:h-[34rem]">
            <MapBox outcome="attention" highlight={["softmax"]} />
          </div>
        </section>
        <aside className="space-y-5">
          <div className="rounded-[var(--radius-card)] border border-rule bg-paper-raised p-4">
            <p className="eyebrow">Teaching · Softmax</p>
            <p className="display mt-1 text-lead">You leaned on picking the biggest score. Queries & keys starts right there.</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-small text-living"><Check className="size-3.5" /> That stop is done.</p>
          </div>
          <div className="animate-rise rounded-[var(--radius-card)] border border-dusk/35 bg-dusk-wash p-4">
            <p className="eyebrow !text-dusk">Offered after teaching</p>
            <p className="display mt-1 text-lead">Want to see if Softmax sticks? A few problems across this part of the map.</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button onClick={() => onStart({ kind: "outcome", outcome: "attention" })}>
                Practise <Kbd>↵</Kbd>
              </Button>
              <span className="text-small text-ink-soft">or go straight on to Queries & keys</span>
            </div>
            <p className="mt-3 text-caption text-ink-faint">You just met Softmax, so it'll be marked recent: we'll come back to it after a gap.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. Tapping concepts on the map
// ---------------------------------------------------------------------------

export function MapEntry({ onStart }: { onStart: Start }) {
  const [picked, setPicked] = useState<string[]>(["softmax"]);
  const toggle = (id: string | null) => {
    if (!id || id === "attention") return;
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };
  return (
    <div className="min-h-dvh pb-28">
      <Header label="Outcome workspace" />
      <div className="mx-auto max-w-[88rem] px-5 pb-4 pt-2 sm:px-8">
        <p className="eyebrow">Learning outcome · goal-first</p>
        <h1 className="display mt-1 max-w-3xl text-display-lg">{OUTCOMES.attention.title}</h1>
      </div>
      <main className="mx-auto max-w-[88rem] px-5 sm:px-8">
        <div className="mb-2 flex items-center gap-3">
          <p className="eyebrow shrink-0">Living map</p>
          <span aria-hidden className="h-px flex-1 bg-rule-soft" />
          <p className="text-caption text-ink-faint">Tap concepts to choose what to practise. The Desk's map works the same way.</p>
        </div>
        <div className="h-[28rem] lg:h-[36rem]">
          <MapBox outcome="attention" highlight={picked} onSelect={toggle} selectedId={picked[picked.length - 1] ?? null} />
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-20 z-40 flex justify-center px-3">
        <div className="flex w-full max-w-xl items-center gap-3 rounded-2xl border border-rule bg-paper-raised px-4 py-3 shadow-[var(--shadow-float)] animate-rise">
          <p className="min-w-0 flex-1 truncate text-ui">
            {picked.length ? (
              <>
                <span className="eyebrow mr-2">Practise these</span>
                {picked.map(labelOf).join(" · ")}
              </>
            ) : (
              <span className="text-ink-soft">Pick one or more concepts on the map.</span>
            )}
          </p>
          <Button disabled={!picked.length} onClick={() => onStart({ kind: "concepts", ids: picked })}>
            Practise <Kbd>↵</Kbd>
          </Button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. Straight to practice on a fresh goal-first outcome
// ---------------------------------------------------------------------------

export function FreshEntry({ onStart }: { onStart: Start }) {
  const o = OUTCOMES.attention;
  return (
    <div className="min-h-dvh pb-28">
      <Header label="Outcome workspace" />
      <div className="mx-auto max-w-[88rem] px-5 pb-4 pt-2 sm:px-8">
        <p className="eyebrow">Learning outcome · goal-first · nothing taught yet</p>
        <h1 className="display mt-1 max-w-3xl text-display-lg">{o.title}</h1>
      </div>
      <main className="mx-auto grid max-w-[88rem] gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(22rem,1fr)]">
        <section aria-label="Living map" className="h-[24rem] lg:h-[30rem]">
          <MapBox outcome="attention" nodesOnly />
        </section>
        <aside className="space-y-4">
          <div className="rounded-[var(--radius-card)] border border-rule bg-paper-raised p-4">
            <p className="eyebrow">How would you like to start?</p>
            <div className="mt-3 flex flex-col gap-2">
              <Button variant="secondary" className="justify-start">Teach me the route first</Button>
              <Button onClick={() => onStart({ kind: "outcome", outcome: "attention" }, { plan: true })} className="justify-start">
                Go straight to practice <Kbd>↵</Kbd>
              </Button>
            </div>
            <p className="mt-3 text-small leading-relaxed text-ink-soft">Practice will map the region first, so it has something to ask about. It takes a moment.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}

/** The one frame worth showing for the wait: Broadly planning the region before the first problem. */
export function PlanningFrame({ onDone }: { onDone: () => void }) {
  const steps = [
    "Reading the region around Attention",
    "Writing down the ideas and the claims underneath",
    "Choosing problems that don't hand you the answer",
  ];
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= steps.length) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setN((x) => x + 1), 1100);
    return () => clearTimeout(t);
  }, [n, onDone, steps.length]);
  const chips = NODES.attention.filter((x) => x.role !== "goal");
  return (
    <div className="min-h-dvh">
      <Header label="Practice" />
      <main className="mx-auto max-w-xl px-5 pt-16 sm:px-8">
        <p className="eyebrow">Getting ready</p>
        <h1 className="display mt-1 text-display-lg">Mapping this region before the first problem.</h1>
        <ol className="mt-6 space-y-3">
          {steps.map((s, i) => (
            <li key={s} className={cn("flex items-center gap-3 text-ui transition-opacity duration-500", i <= n ? "opacity-100" : "opacity-30")}>
              <span className={cn("grid size-5 place-items-center rounded-full border", i < n ? "border-living bg-living text-paper" : "border-ink-faint/60")}>
                {i < n ? <Check className="size-3" /> : i === n ? <span className="size-1.5 rounded-full bg-ink animate-breathe" /> : null}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-2" aria-label="Ideas found so far">
          {chips.slice(0, Math.max(0, n * 2)).map((c) => (
            <span key={c.id} className="animate-rise rounded-full border border-dusk/35 bg-dusk-wash px-3 py-1 text-small">{c.label}</span>
          ))}
        </div>
        <button type="button" onClick={onDone} className="mt-8 text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline">Skip the wait (prototype only)</button>
      </main>
    </div>
  );
}

export function EntryScreen({ kind, onStart }: { kind: EntryKind; onStart: Start }) {
  switch (kind) {
    case "desk":
      return <DeskEntry onStart={onStart} />;
    case "video":
      return <VideoEntry onStart={onStart} />;
    case "goal":
      return <GoalEntry onStart={onStart} />;
    case "map":
      return <MapEntry onStart={onStart} />;
    case "fresh":
      return <FreshEntry onStart={onStart} />;
  }
}

"use client";
/**
 * PROTOTYPE (throwaway). Three answers to "where does a teaching turn live?"
 *   A  Workspace panel — a tab beside the Living Map on the outcome page
 *   B  Its own route   — a focused lesson page; the Route is a rail, the map a thumbnail
 *   C  Coach panel     — a docked conversation beside the map; history reads as a transcript
 */
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { LivingMap } from "@/components/map/living-map";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { cn } from "@/lib/cn";
import { CHECK_CHOICE, GOAL_ID, HUNCH, OUTCOME, STOPS, TEACH } from "./content";
import { CheckView, ConfWord, ConfidenceChip, HunchView, NextView, RecapView, RouteView, TeachView, type Ctx, type RouteLink } from "./parts";
import { SCRIPT } from "./session";

// ---------------------------------------------------------------------------
// shared bits
// ---------------------------------------------------------------------------

function MapBlock({ ctx, className, mini, link, onSelect, selectedId }: { ctx: Ctx; className?: string; mini?: boolean; link?: RouteLink; onSelect?: (id: string | null) => void; selectedId?: string | null }) {
  const { api } = ctx;
  // On confirm the ghosts become solid: bloom them once.
  const [bloom, setBloom] = useState(false);
  const was = useRef(api.s.confirmed);
  useEffect(() => {
    if (api.s.confirmed && !was.current) {
      setBloom(true);
      const t = setTimeout(() => setBloom(false), 1800);
      was.current = true;
      return () => clearTimeout(t);
    }
    if (!api.s.confirmed) was.current = false;
  }, [api.s.confirmed]);
  return (
    <LivingMap
      variant={mini ? "mini" : "full"}
      fill={!mini}
      details={false}
      legend={false}
      nodes={api.map.nodes}
      edges={api.map.edges}
      states={api.map.states}
      highlight={api.currentStop ? [api.currentStop] : []}
      celebrate={api.s.accepted ? ["softmax"] : bloom ? api.map.ghostIdsAtConfirm : []}
      ghostIds={api.map.ghostIds}
      fadedIds={api.map.fadedIds}
      badges={api.map.badges}
      emphasis={link?.hover ?? null}
      onHoverNode={link ? (id) => link.onHover(id === GOAL_ID ? null : id) : undefined}
      selectedId={selectedId}
      onSelect={onSelect}
      ariaLabel="Your learning map, with the current stop highlighted"
      className={className}
    />
  );
}

function Header({ ctx, label }: { ctx: Ctx; label: string }) {
  return (
    <header className="mx-auto flex h-14 max-w-[88rem] items-center gap-4 px-5 sm:px-8">
      <Wordmark />
      <span className="eyebrow hidden sm:inline">{label}</span>
      <div className="flex-1" />
      <span className="font-mono text-caption text-ink-faint">{ctx.t.mode}</span>
      <ThemeToggle />
    </header>
  );
}

function Hero({ ctx }: { ctx: Ctx }) {
  return (
    <div className="mx-auto max-w-[88rem] px-5 pb-4 pt-2 sm:px-8">
      <p className="eyebrow">Learning outcome · goal-first, no video yet</p>
      <h1 className="display mt-1 max-w-3xl text-display-lg">{OUTCOME}</h1>
    </div>
  );
}

/** The current item of the script, interactive. */
function Current({ ctx, link }: { ctx: Ctx; link?: RouteLink }) {
  return <Item ctx={ctx} index={ctx.api.s.pos} locked={false} link={link} />;
}

function Item({ ctx, index, locked, link }: { ctx: Ctx; index: number; locked: boolean; link?: RouteLink }) {
  const k = SCRIPT[index];
  switch (k) {
    case "route":
      return <RouteView ctx={ctx} link={link} />;
    case "hunch":
      return <HunchView ctx={ctx} locked={locked} />;
    case "teach":
      return <TeachView ctx={ctx} locked={locked} />;
    case "c1":
      return <CheckView ctx={ctx} id="c1" locked={locked} />;
    case "c2":
      return <CheckView ctx={ctx} id="c2" locked={locked} />;
    case "recap":
      return <RecapView ctx={ctx} locked={locked} />;
    case "next":
      return <NextView ctx={ctx} />;
  }
}

const ITEM_TITLE: Record<string, string> = { route: "Route", hunch: "Hunch", teach: "Teaching", c1: "Check 1", c2: "Check 2", recap: "Recap", next: "Next stop" };

// ---------------------------------------------------------------------------
// A — Workspace panel
// ---------------------------------------------------------------------------

export function VariantA({ ctx }: { ctx: Ctx }) {
  const { api, t } = ctx;
  const [tab, setTab] = useState<"turn" | "next">("turn");
  const started = api.s.pos >= 0;
  return (
    <div className="min-h-dvh pb-28">
      <Header ctx={ctx} label="Outcome workspace" />
      <Hero ctx={ctx} />
      <main className="mx-auto grid max-w-[88rem] gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(24rem,1fr)]">
        <section aria-label="Living map">
          <div className="mb-2 flex items-center gap-3">
            <p className="eyebrow shrink-0">Living map</p>
            <span aria-hidden className="h-px flex-1 bg-rule-soft" />
            <p className="font-mono text-caption text-ink-faint">{api.map.nodes.length} ideas</p>
          </div>
          <div className="h-[26rem] lg:h-[36rem]">
            <MapBlock ctx={ctx} className="h-full w-full" />
          </div>
        </section>

        <aside aria-label={t.mode} className="flex flex-col">
          <div role="tablist" className="mb-4 flex gap-5 border-b border-rule-soft">
            {(
              [
                ["turn", t.mode],
                ["next", "Next up"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={cn("-mb-px border-b-2 pb-2 text-ui transition-colors", tab === id ? "border-ink font-medium" : "border-transparent text-ink-faint hover:text-ink-soft")}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "next" ? (
            <div className="animate-rise">
              <p className="eyebrow">Learning queue</p>
              <div className="mt-2 border-y border-rule-soft py-3">
                <p className="eyebrow !text-living">Continue</p>
                <p className="display text-lead">{api.s.pos >= 6 ? "Queries & keys" : api.s.confirmed ? "Softmax" : t.modeVerb} · about {api.s.pos >= 6 ? 8 : 12} min</p>
                <p className="text-ui text-ink-soft">One item pointing into your Route, not its steps. The tab is “Next up” now so “Plan” means one thing.</p>
                <button className="mt-2 text-small underline underline-offset-2" onClick={() => setTab("turn")}>
                  Open it
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised p-4 shadow-[var(--shadow-lift)]">
              {started && api.s.confirmed && (
                <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-rule-soft pb-3">
                  {api.route.map((s) => (
                    <span key={s.id} className={cn("inline-flex items-center gap-1.5 text-small", s.id === api.currentStop ? "font-medium text-ink" : "text-ink-faint")}>
                      <span aria-hidden className={cn("size-1.5 rounded-full", s.id === api.currentStop ? "bg-living" : api.map.states[s.id] !== "not-yet" ? "bg-living/50" : "bg-ink-faint/40")} />
                      {s.label}
                    </span>
                  ))}
                  <span className="flex-1" />
                  <ConfidenceChip ctx={ctx} inline />
                </div>
              )}
              <Current ctx={ctx} />
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// B — Its own route
// ---------------------------------------------------------------------------

export function VariantB({ ctx, fromIndex = 0 }: { ctx: Ctx; fromIndex?: number }) {
  const { api, t } = ctx;
  const items = SCRIPT.slice(0, api.s.pos + 1).map((k, i) => ({ k, i })).filter(({ i }) => i >= fromIndex);
  // The newest step comes into view by itself; no scrolling to find the next question.
  useEffect(() => {
    if (api.s.pos <= fromIndex) return;
    const el = document.getElementById(`flow-item-${api.s.pos}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [api.s.pos, fromIndex]);
  return (
    <div className="min-h-dvh pb-28">
      <header className="mx-auto flex h-14 max-w-[88rem] items-center gap-4 px-5 sm:px-8">
        <Wordmark />
        <span className="inline-flex items-center gap-1 text-small text-ink-soft">
          <ArrowLeft className="size-3.5" /> back to outcome
        </span>
        <div className="flex-1" />
        <span className="font-mono text-caption text-ink-faint">/o/…/{t.mode.toLowerCase()}</span>
        <ThemeToggle />
      </header>

      <div className="mx-auto grid max-w-[88rem] gap-8 px-5 pt-2 sm:px-8 lg:grid-cols-[17rem_minmax(0,44rem)_1fr]">
        {/* the Route as a rail */}
        <nav aria-label="Route" className="lg:sticky lg:top-6 lg:self-start">
          <p className="eyebrow">The route</p>
          <ol className="mt-3 space-y-0">
            {STOPS.map((st, i) => {
              const off = api.s.dropped.includes(st.id);
              const here = st.id === api.currentStop;
              const done = api.map.states[st.id] !== "not-yet" || (st.id === "softmax" && api.s.pos >= 6);
              return (
                <li key={st.id} className={cn("relative flex gap-3 pb-5 last:pb-0", off && "opacity-45")}>
                  {i < STOPS.length - 1 && <span aria-hidden className="absolute left-[9px] top-5 h-full w-px bg-rule" />}
                  <span aria-hidden className={cn("relative z-10 mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border bg-paper", here ? "border-living" : done ? "border-living/60" : "border-ink-faint/60")}>
                    <span className={cn("rounded-full transition-all duration-500", here ? "size-2.5 bg-living animate-breathe" : done ? "size-2 bg-living/60" : "size-1.5 bg-transparent")} />
                  </span>
                  <div>
                    <p className={cn("text-ui", here ? "font-medium" : "text-ink-soft", off && "line-through")}>{st.label}</p>
                    <ConfWord value={api.confidence[st.id] ?? 0} t={t} />
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="mt-5">
            <ConfidenceChip ctx={ctx} />
          </div>
          <div className="mt-6 h-44 overflow-hidden rounded-[var(--radius-card)] border border-rule-soft">
            <MapBlock ctx={ctx} className="h-full w-full" />
          </div>
          <p className="mt-1 text-caption text-ink-faint">Your map, quietly keeping pace.</p>
        </nav>

        {/* an editorial lesson column: history stays, the present is open */}
        <main>
          <p className="eyebrow">{t.mode}</p>
          <h1 className="display mt-1 text-display-lg">{OUTCOME}</h1>
          <div className="mt-6 space-y-8">
            {items.map(({ k, i }) => {
              const here = i === api.s.pos;
              return (
                <section key={k} id={`flow-item-${i}`} aria-label={ITEM_TITLE[k]} className={cn("scroll-mt-6 border-t border-rule-soft pt-5 animate-rise", !here && "opacity-75")}>
                  <Item ctx={ctx} index={i} locked={!here} />
                </section>
              );
            })}
          </div>
          {api.s.pos >= fromIndex && (
            <p className="mt-10 border-t border-rule-soft pt-3 font-mono text-caption text-ink-faint">
              ↵ Enter moves on · A–D pick an answer · 1 2 3 gut check · Shift+Enter for a new line
            </p>
          )}
        </main>
        <div className="hidden lg:block" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// C — Coach panel
// ---------------------------------------------------------------------------

function Said({ children }: { children: React.ReactNode }) {
  return <div className="max-w-[34rem] text-ui leading-relaxed">{children}</div>;
}
function YouSaid({ children }: { children: React.ReactNode }) {
  return <p className="ml-auto max-w-[80%] border-r-2 border-ink/30 pr-3 text-right text-ui italic text-ink-soft">{children}</p>;
}

/** What past items look like once they've scrolled into the transcript. */
function Transcript({ ctx }: { ctx: Ctx }) {
  const { api, t } = ctx;
  const { s } = api;
  const c1 = s.checks.c1;
  const c2 = s.checks.c2;
  const lines: React.ReactNode[] = [];
  const pos = s.pos;
  if (pos > 0)
    lines.push(
      <Said key="r">
        We'll go {api.route.map((r) => r.label).join(" → ")}. <span className="text-ink-faint">Confirmed.</span>
      </Said>,
    );
  if (pos > 1) {
    lines.push(<Said key="h">{HUNCH.prompt}</Said>);
    lines.push(<YouSaid key="hy">{s.hunch ? `“${s.hunch}”` : "(skipped the guess)"}</YouSaid>);
  }
  if (pos > 2)
    lines.push(
      <Said key="t">
        <span className="eyebrow mr-2">{t.fact}</span>
        {TEACH.fact}
      </Said>,
    );
  if (pos > 3 && c1.submitted) {
    lines.push(<Said key="q1">{CHECK_CHOICE.question}</Said>);
    lines.push(
      <YouSaid key="a1">
        {CHECK_CHOICE.options.find((o) => o.id === c1.choice)?.text}
        {c1.gut && <span className="not-italic text-ink-faint"> · {c1.gut.replace("-", " ")}</span>}
      </YouSaid>,
    );
    lines.push(
      <Said key="v1">
        <span className="display">{c1.verdict && t.verdict[c1.verdict]}</span> {c1.verdict === "it" ? "Positive, summing to 1, biggest still biggest." : c1.idea ? `You went with “${c1.idea}”.` : ""}
      </Said>,
    );
  }
  if (pos > 4 && c2.submitted) {
    lines.push(<YouSaid key="a2">{c2.text}</YouSaid>);
    lines.push(
      <Said key="v2">
        <span className="display">{c2.verdict && t.verdict[c2.verdict]}</span>
      </Said>,
    );
  }
  return <div className="space-y-3">{lines}</div>;
}

export function VariantC({ ctx }: { ctx: Ctx }) {
  const { api, t } = ctx;
  // Two-way link between the coach's stop list and the map's nodes.
  const [hover, setHover] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const link: RouteLink = { hover, flash, onHover: setHover };
  const tapNode = (id: string | null) => {
    if (!id || id === GOAL_ID) return;
    setFlash(id);
    document.getElementById(`stop-row-${id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 2200);
  };
  return (
    <div className="min-h-dvh pb-28">
      <Header ctx={ctx} label="Outcome workspace · coach open" />
      <Hero ctx={ctx} />
      <main className="mx-auto grid max-w-[88rem] gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_28rem]">
        <section aria-label="Living map" className="min-w-0">
          <div className="h-[24rem] lg:h-[38rem]">
            <MapBlock ctx={ctx} className="h-full w-full" link={link} onSelect={tapNode} selectedId={flash} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
            {api.s.confirmed && api.route.map((s) => (
              <span key={s.id} onPointerEnter={() => setHover(s.id)} onPointerLeave={() => setHover(null)} className={cn("inline-flex items-center gap-2 text-small", s.id === api.currentStop ? "text-ink" : "text-ink-faint")}>
                {s.label}
                <ConfWord value={api.confidence[s.id] ?? 0} t={t} />
              </span>
            ))}
          </div>
        </section>

        <aside aria-label="Coach" className="flex max-h-[44rem] min-h-[30rem] flex-col rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised shadow-[var(--shadow-lift)]">
          <div className="flex items-center gap-2 border-b border-rule-soft px-4 py-2.5">
            <span aria-hidden className="size-2 rounded-full bg-living animate-breathe" />
            <p className="text-ui font-medium">Coach</p>
            <span className="text-caption text-ink-faint">· {t.mode}</span>
            <span className="flex-1" />
            <ConfidenceChip ctx={ctx} inline />
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            <Transcript ctx={ctx} />
            <div className="animate-rise border-t border-rule-soft pt-4">
              <Current ctx={ctx} link={link} />
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// D — Context, then flow: C's screen to set the scene, B's linear flow once you start
// ---------------------------------------------------------------------------

export function VariantD({ ctx }: { ctx: Ctx }) {
  return ctx.api.s.confirmed ? (
    <div key="flow" className="animate-rise">
      <VariantB ctx={ctx} fromIndex={1} />
    </div>
  ) : (
    <div key="context">
      <VariantC ctx={ctx} />
    </div>
  );
}

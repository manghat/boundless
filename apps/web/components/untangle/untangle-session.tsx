"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpLeft, Check, Loader2 } from "lucide-react";
import { backLinks } from "@/lib/learning/gap-untangle";
import { LivingMap } from "@/components/map/living-map";
import { Button, buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { LEARNER_CONTROL_LABEL, learnerControl, PROBLEM_REASON_LABEL, problemReason, type Gut, type LearnerControl, type ProblemAbout, type ProblemReason, type RouteFact, type TeachingAngle, type Verdict } from "@/lib/learning/schemas";
import { groundingView } from "@/lib/learning/grounding";
import {
  anotherGo,
  currentRoute,
  goalInHand,
  offerAtClose,
  phaseOf,
  stopStatus,
  type DraftField,
  type UntangleDrafts,
  type UntangleEvent,
  type UntangleState,
  type UntangleStep,
} from "@/lib/learning/untangle";
import { EdgeConfidence, EdgeFindingView } from "./edge-finding";
import { GoDeeper, WhereThisComesFrom } from "./grounding";
import {
  advanceAfter,
  afterAMiss,
  againLine,
  edgeView,
  heldBack,
  instantCall,
  joinedRegion,
  lessonStack,
  routeRail,
  untangleMap,
  untangleWait,
  type Advance,
  type RegionView,
  type StackDetour,
  type StackStop,
  type StopEnded,
} from "./view-model";
import { choiceSet } from "@/lib/learning/options";
import { SignInLink } from "@/components/shell/sign-in-link";
import { AskedLines, Wonderings, wonderingsOf } from "./asked";
import { Waiting } from "@/components/ui/waiting";
import type { WaitContext } from "@/components/ui/waiting-lines";
import { ListeningControl, useThinkingOutLoud } from "./thinking-out-loud";
import { joinSpoken } from "@/lib/learning/speaking";
import { PractiseOffer } from "@/components/practice/practise-offer";
import { AdditionLine } from "@/components/you/addition-line";
import { InteractiveView } from "@/lib/interactives/components/interactive-view";
import type { SandboxFrameTarget } from "@/lib/interactives/html/flag";
import { HtmlInteractiveSlot, useHtmlBuilds } from "./html-interactive";
import { carryHtmlBuilds } from "@/lib/learning/untangle-html";

/** Plain calls about the answer, never the learner. No ticks, crosses or red. */
const VERDICT: Record<Verdict, string> = { it: "That's it.", partly: "Partly.", notquite: "Not quite.", edge: "That's the edge." };
/** The learner's controls on a live check: they own the pace. */
const CONTROLS: { id: LearnerControl; label: string }[] = learnerControl.options.map((id) => ({ id, label: LEARNER_CONTROL_LABEL[id] }));

/** Said where the question after a miss arrives with listening on: the thinking there is the learner's reflection. */
const LISTENING_NOTE = "Listening's on. Say what you make of it as you choose.";

/** The controls a hunch or a contrast question offers: the learner can always step away or say they're lost. Never Let me play with it: that waits for a live check. */
const AWAY = CONTROLS.filter((c) => c.id === "lost" || c.id === "move-on");

/** A row of the learner's controls, offered instead of answering. */
function ControlRow({ controls, disabled, onPress, className = "border-t border-rule-soft pt-3" }: { controls: typeof CONTROLS; disabled: boolean; onPress: (c: LearnerControl) => void; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1", className)} role="group" aria-label="Instead of answering">
      {controls.map((c) => (
        <button
          key={c.id}
          type="button"
          disabled={disabled}
          onClick={() => onPress(c.id)}
          className="text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline disabled:opacity-50"
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

/** A check the learner set aside, as it reads afterwards. */
const SET_ASIDE = (s: UntangleStep) =>
  s.reported
    ? "You reported a problem with this question. It won't count."
    : s.movedOn
      ? "You moved on. It'll come back in practice."
      : s.lost
        ? "You said you were lost here."
        : s.asked === "example"
          ? "You asked for an example."
          : s.asked === "play"
            ? "You asked for something to play with."
            : "You asked for another way in.";

const GUTS: { id: Gut; label: string }[] = [
  { id: "guessing", label: "Guessing" },
  { id: "think-so", label: "Think so" },
  { id: "sure", label: "Sure" },
];

const field =
  "block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2.5 text-ui leading-relaxed outline-none placeholder:text-ink-faint focus:border-ink-faint";
/** A field in the docked question box: tighter, so more of the stack stays in view. */
const dockField = cn(field, "bg-paper py-1.5");

/** The pause after That's it or Move on anyway, shown as a quiet progress line. */
const ADVANCE_MS = 1500;
/** How long the stop-done card stays before the next stop comes in. */
const MOMENT_MS = 2600;

const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Hold = { advance: Advance; stage: "line" | "card" };

/**
 * The pause after That's it or Move on anyway: the progress line fills, then,
 * when a stop ended, the stop-done card shows. Enter (or the line's button)
 * goes on now; the next stop is held back until the pause is over.
 */
function useHold() {
  const [hold, setHold] = useState<Hold | null>(null);
  const next = useCallback(() => setHold((h) => (h?.stage === "line" && h.advance.ended ? { ...h, stage: "card" } : null)), []);
  useEffect(() => {
    if (!hold) return;
    const t = setTimeout(next, hold.stage === "line" ? ADVANCE_MS : MOMENT_MS);
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== "Enter" || e.repeat || e.isComposing || (el && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(el.tagName))) return;
      e.preventDefault();
      next();
    };
    window.addEventListener("keydown", k);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", k);
    };
  }, [hold, next]);
  const start = useCallback((advance: Advance | null) => setHold(advance ? { advance, stage: "line" } : null), []);
  return { hold, start, next };
}

/**
 * Keeps the newest stack line just above the docked question box. Lines are
 * marked `data-line`; when new ones arrive taller than the room left, the
 * first new one shows from its top instead. Never scrolls up. The first run
 * (opening the page) jumps; later ones glide, unless motion is reduced.
 */
function useNewestInView(key: string, newest: RefObject<HTMLElement | null>, dock: RefObject<HTMLElement | null>) {
  const seen = useRef(new WeakSet<Element>());
  const first = useRef(true);
  useEffect(() => {
    const el = newest.current;
    if (!el) return;
    const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")];
    if (!lines.length) lines.push(el);
    const fresh = lines.find((l) => !seen.current.has(l));
    for (const l of lines) seen.current.add(l);
    const room = window.innerHeight - (dock.current?.offsetHeight ?? 0) - 12;
    const toBottom = el.getBoundingClientRect().bottom - room;
    const delta = fresh ? Math.min(toBottom, fresh.getBoundingClientRect().top - 24) : toBottom;
    if (delta > 2) window.scrollBy({ top: delta, behavior: first.current || prefersReducedMotion() ? "auto" : "smooth" });
    first.current = false;
  }, [key, newest, dock]);
}

/** Enter moves on; Shift+Enter is a new line. */
const onEnter = (go: () => void) => (e: React.KeyboardEvent) => {
  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
    e.preventDefault();
    go();
  }
};

/**
 * A typed draft for the live step, kept server-side as the learner types
 * (and once more as the tab closes), so a closed tab loses nothing.
 */
function useDraft(untangleId: string, step: number, field: DraftField, initial: string) {
  const [text, setText] = useState(initial);
  const pending = useRef<string | null>(null);
  useEffect(() => {
    const flush = (keepalive = false) => {
      if (pending.current === null) return;
      const body = JSON.stringify({ step, field, text: pending.current });
      pending.current = null;
      void fetch(`/api/untangles/${untangleId}/draft`, { method: "PUT", headers: { "content-type": "application/json" }, body, keepalive }).catch(() => null);
    };
    const t = setTimeout(flush, 700);
    const onHide = () => flush(true);
    window.addEventListener("pagehide", onHide);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pagehide", onHide);
    };
  }, [text, untangleId, step, field]);
  const change = (next: string) => {
    pending.current = next;
    setText(next);
  };
  return [text, change] as const;
}

export function UntangleSession({
  initial,
  region,
  outcomeHref,
  drafts = null,
  welcomeBack = null,
  htmlFrame = null,
}: {
  initial: UntangleState;
  region: RegionView;
  outcomeHref: string;
  /** Typed drafts for the step in hand, as stored. */
  drafts?: UntangleDrafts | null;
  /** The "where were we" line, when picked up on a later day. */
  welcomeBack?: string | null;
  /** Where a generated-HTML interactive runs (#247); null while the fallback is off, and then none shows. */
  htmlFrame?: SandboxFrameTarget | null;
}) {
  const [state, setState] = useState(initial);
  const now = useHtmlBuilds(state, setState, htmlFrame);
  const html = useMemo(() => ({ frame: htmlFrame, now }), [htmlFrame, now]);
  const [regionNow, setRegionNow] = useState(region);
  const [busy, setBusy] = useState(false);
  const [waitingOn, setWaitingOn] = useState<WaitContext | null>(null);
  const [error, setError] = useState<string | null>(null);
  // A guest at a limit: offer sign-in (their work comes along) rather than a dead end.
  const [signIn, setSignIn] = useState(false);
  const { hold, start: startHold, next: goNow } = useHold();
  const newest = useRef<HTMLDivElement | null>(null);
  const dock = useRef<HTMLDivElement | null>(null);

  const send: Send = async (event) => {
    if (busy) return false;
    setBusy(true);
    setWaitingOn(untangleWait(event, state));
    setError(null);
    const res = await fetch(`/api/untangles/${state.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ event }) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { state?: UntangleState; error?: string; reason?: string } | null;
    setBusy(false);
    setWaitingOn(null);
    if (!res?.ok || !body?.state) {
      setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
      setSignIn(body?.reason === "sign-in-to-continue");
      return false;
    }
    // Stops that joined the region (at confirm, or a detour's mid-session) now draw as part of the map.
    setRegionNow((r) => joinedRegion(r, body.state!));
    // That's it, or Move on anyway: the next step waits out a short pause, and a stop that ended gets its moment.
    startHold(advanceAfter(state, body.state));
    // A build the page already polled in stays, though the response (saved before it landed) still marks it pending.
    const next = body.state;
    setState((cur) => carryHtmlBuilds(cur, next));
    return true;
  };

  // A question asked on the Desk lands here before anything is planned: start it straight away, once.
  const kicked = useRef(false);
  useEffect(() => {
    if (kicked.current || initial.status !== "planning" || initial.routes.length > 0 || initial.stoppedFor || initial.edge) return;
    kicked.current = true;
    void send({ type: "resume" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const map = useMemo(() => untangleMap(state, regionNow), [state, regionNow]);
  // While the pause holds, the stack shows the Untangle as it was; the map keeps pace with what joined.
  const shown = useMemo(() => (hold ? heldBack(state, hold.advance) : state), [state, hold]);
  const here = shown.steps.at(-1);
  const current = here && phaseOf(here) !== "done" ? here.stopKey : null;
  const tail = hold ? hold.stage : shown.status === "closed" ? "close" : "stack";
  useNewestInView(
    [tail, shown.steps.length, here ? phaseOf(here) : "", shown.goal?.length ?? 0, goalInHand(shown)?.answer === null].join(":"),
    newest,
    dock,
  );

  return (
    <div className="mx-auto max-w-[88rem] px-5 pb-28 pt-4 sm:px-8">
      <Link href={outcomeHref} className="inline-flex items-center gap-1 text-small text-ink-soft hover:text-ink">
        <ArrowLeft className="size-3.5" aria-hidden /> Back to the outcome
      </Link>
      <p className="eyebrow mt-4">Untangle</p>
      <h1 className="display mt-1 max-w-3xl text-display-lg">{state.outcomeLabel}</h1>
      {welcomeBack && state.status === "lesson" && <p className="mt-2 max-w-3xl text-ui text-ink-soft">{welcomeBack}</p>}

      {state.status === "finding" &&
        (() => {
          const view = edgeView(state);
          return view ? (
            <EdgeFindingView view={view} busy={busy} onAnswer={(choice, thinking) => send({ type: "edge-answer", choice, thinking })} onSkip={() => send({ type: "edge-skip" })} />
          ) : (
            <Pending busy={busy} stopped={state.stoppedFor} onResume={() => send({ type: "resume" })} />
          );
        })()}
      {state.status === "planning" && (
        <Pending busy={busy} stopped={state.stoppedFor} onResume={() => send({ type: "resume" })} />
      )}
      {state.status === "context" && <ContextScreen state={state} map={map} busy={busy} onConfirm={(dropped) => send({ type: "confirm-route", dropped })} />}
      {state.groundless && <NoSolidGround outcomeHref={outcomeHref} />}
      {(state.status === "lesson" || state.status === "closed") && !state.groundless && (
        <div className="mt-6 grid gap-8 lg:grid-cols-[17rem_minmax(0,44rem)_1fr]">
          <Rail state={shown} map={map} current={current} />
          <main className="min-w-0">
            <LessonStack state={shown} drafts={drafts} held={!!hold} busy={busy} send={send} newest={tail === "stack" ? newest : null} html={html} outcomeHref={outcomeHref} />
            {hold?.stage === "line" && <AdvanceLine ref={newest} onGo={goNow} />}
            {hold?.stage === "card" && hold.advance.ended && <StopDoneCard ref={newest} ended={hold.advance.ended} onSkip={goNow} />}
            <div className="mt-8 space-y-8 empty:hidden">
              {waitingOn && <Waiting context={waitingOn} />}
              <BackToVideo state={shown} />
              {!hold && shown.status === "lesson" && here && phaseOf(here) === "done" && goalInHand(shown)?.answer !== null && (
                <Pending busy={busy} stopped={shown.stoppedFor} onResume={() => send({ type: "resume" })} />
              )}
              {shown.status === "closed" && (
                <div ref={newest}>
                  <Close state={shown} busy={busy} send={send} outcomeHref={outcomeHref} />
                </div>
              )}
            </div>
            {!hold && <Dock ref={dock} state={shown} drafts={drafts} busy={busy} send={send} />}
            <p className="mt-6 border-t border-rule-soft pt-3 font-mono text-caption text-ink-faint">↵ Enter moves on · Shift+Enter for a new line</p>
          </main>
        </div>
      )}
      {waitingOn && state.status !== "lesson" && state.status !== "closed" && <Waiting context={waitingOn} className="mt-6" />}
      {error && (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-small text-ink-soft">
          <span>{error}</span>
          {signIn && <SignInLink label="Sign in with Google" variant="secondary" />}
        </div>
      )}
    </div>
  );
}

/** The Route came out empty: said plainly, with something to watch on offer. */
function NoSolidGround({ outcomeHref }: { outcomeHref: string }) {
  return (
    <div className="mt-6 max-w-3xl space-y-3">
      <p className="text-ui text-ink-soft">Broadly couldn&apos;t find solid ground for this one, so it won&apos;t teach it from memory.</p>
      <Link href={`${outcomeHref}?find=watch`} className={buttonClass()}>
        Find something to watch <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  );
}

/** A step waiting on Broadly with nothing in flight: say so, and offer to carry on. While a call runs, the session's Waiting line speaks instead. */
function Pending({ busy, stopped, onResume }: { busy: boolean; stopped: UntangleState["stoppedFor"]; onResume: () => void }) {
  if (stopped === "ceiling")
    return (
      <div className="mt-6 space-y-2">
        <p className="text-ui text-ink-soft">This session has used its share of today&apos;s room. Everything so far is kept; pick it up when there&apos;s room again.</p>
        <Button variant="secondary" disabled={busy} onClick={onResume}>
          Try again
        </Button>
      </div>
    );
  if (busy) return null;
  return (
    <div className="mt-6 flex items-center gap-2 text-ui text-ink-soft">
      <span>Waiting on Broadly.</span>
      <Button variant="ghost" size="sm" onClick={onResume}>
        Carry on
      </Button>
    </div>
  );
}

function MapTile({ map, className, highlight }: { map: ReturnType<typeof untangleMap>; className?: string; highlight?: string[] }) {
  return (
    <LivingMap
      fill
      fit
      details={false}
      legend={false}
      nodes={map.nodes}
      edges={map.edges}
      states={map.states}
      ghostIds={map.ghostIds}
      fadedIds={map.fadedIds}
      highlight={highlight}
      ariaLabel="Your learning map, with the route"
      className={className}
    />
  );
}

/** The context screen: the map beside the coach, the Route previewed as ghosts. Nothing joins the map until confirmed. */
function ContextScreen({ state, map, busy, onConfirm }: { state: UntangleState; map: ReturnType<typeof untangleMap>; busy: boolean; onConfirm: (dropped: string[]) => void }) {
  const [dropped, setDropped] = useState<string[]>([]);
  const route = currentRoute(state);
  const kept = route.filter((s) => !dropped.includes(s.key));
  const preview = useMemo(() => ({ ...map, fadedIds: dropped }), [map, dropped]);
  const confirm = () => kept.length && onConfirm(dropped);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === "Enter" && !(t && /^(INPUT|TEXTAREA|BUTTON)$/.test(t.tagName))) confirm();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_28rem]">
      <div className="h-[28rem] overflow-hidden rounded-[var(--radius-card)] border border-rule-soft">
        <MapTile map={preview} className="h-full w-full" />
      </div>
      <section aria-labelledby="route-head">
        <p id="route-head" className="eyebrow">
          Here&apos;s the route I&apos;d take
        </p>
        {(() => {
          const view = edgeView(state);
          return view ? <EdgeConfidence view={view} className="mb-4" /> : null;
        })()}
        {state.edgeAsked?.length ? (
          <div className="mb-4">
            <p className="mb-1.5 text-small text-ink-faint">While finding your edge, you asked:</p>
            <AskedLines asked={state.edgeAsked} />
          </div>
        ) : null}
        <p className="mt-1 text-ui leading-relaxed text-ink-soft">
          The dashed nodes on the map are only a preview. Change anything before we start; nothing joins your map until you confirm.
        </p>
        <ol className="mt-3 divide-y divide-rule-soft border-y border-rule-soft">
          {route.map((s, i) => {
            const off = dropped.includes(s.key);
            const held = state.held[s.key] === "demonstrated";
            const found = !held && stopStatus(state, s.key) === "found";
            return (
              <li key={s.key} className={cn("flex items-start gap-3 py-2.5", off && "opacity-55")}>
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-ink-faint/60 font-mono text-label text-ink-faint">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-ui font-medium", off && "line-through decoration-ink-faint")}>
                    {s.label}
                    {held && <span className="ml-2 rounded-full bg-living-wash px-2 py-0.5 text-caption font-normal text-living">you hold this</span>}
                    {found && <span className="ml-2 rounded-full bg-living-wash px-2 py-0.5 text-caption font-normal text-living">you showed this</span>}
                    {off && <span className="ml-2 text-caption font-normal text-ink-faint">off the route</span>}
                  </p>
                  <p className="text-small text-ink-soft">{s.why}</p>
                </div>
                {!held && !found && (
                  <button
                    type="button"
                    onClick={() => setDropped((d) => (off ? d.filter((k) => k !== s.key) : [...d, s.key]))}
                    className="shrink-0 text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline"
                  >
                    {off ? "Put it back" : "I already know this"}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
        <div className="mt-4">
          <Button size="lg" disabled={busy || !kept.length} onClick={confirm}>
            {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
            Looks right, start
          </Button>
        </div>
      </section>
    </div>
  );
}

/** The Route as a rail, the current stop highlighted, Facts kept under each stop. */
function Rail({ state, map, current }: { state: UntangleState; map: ReturnType<typeof untangleMap>; current: string | null }) {
  const rail = routeRail(state);
  return (
    <nav aria-label="Route" className="lg:sticky lg:top-6 lg:self-start">
      <p className="eyebrow">The route</p>
      <ol className="mt-3">
        {rail.map((s, i) => {
          const here = s.status === "here";
          const done = s.status === "taught" || s.status === "held" || s.status === "found";
          return (
            <li key={s.key} className={cn("relative flex gap-3 pb-5 last:pb-0", s.detour && "pl-4", s.status === "off" && "opacity-45")}>
              {i < rail.length - 1 && <span aria-hidden className="absolute left-[9px] top-5 h-full w-px bg-rule" />}
              {/* A step down sits indented off the rail, joined to it: dashed lines stay reserved for gaps. */}
              {s.detour && <span aria-hidden className="absolute left-[9px] top-[11px] h-px w-[18px] bg-rule" />}
              <span
                aria-hidden
                className={cn(
                  "relative z-10 mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border bg-paper",
                  here ? "border-living" : done ? "border-living/60" : "border-ink-faint/60",
                )}
              >
                <span className={cn("rounded-full", here ? "size-2.5 bg-living" : done ? "size-2 bg-living/60" : "size-1.5")} />
              </span>
              <div className="min-w-0">
                <p className={cn("text-ui", here ? "font-medium" : "text-ink-soft")} aria-current={here ? "step" : undefined}>
                  {s.label}
                  {s.detour && <span className="ml-2 text-caption text-ink-faint">a step down</span>}
                  {s.status === "off" &&<span className="ml-2 text-caption text-ink-faint">off the route</span>}
                  {s.status === "held" && <span className="ml-2 text-caption text-living">you hold this</span>}
                  {s.status === "found" && <span className="ml-2 text-caption text-living">you showed this</span>}
                  {s.again && <span className="ml-2 text-caption text-ink-faint">another go</span>}
                </p>
                {s.factsKept.map((f) => (
                  <p key={f} className="mt-1 text-small text-ink-soft">
                    <span className="text-caption text-living">Fact kept · </span>
                    {f}
                  </p>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 h-56 overflow-hidden rounded-[var(--radius-card)] border border-rule-soft">
        <MapTile map={map} className="h-full w-full" highlight={current ? [current] : []} />
      </div>
      <p className="mt-1 text-caption text-ink-faint">Your map, keeping pace.</p>
    </nav>
  );
}

/** Send one event: true once the server has taken it, false when it failed or another was already on its way. */
type Send = (e: UntangleEvent) => Promise<boolean>;

type StepProps = {
  state: UntangleState;
  step: UntangleStep;
  index: number;
  drafts: UntangleDrafts["fields"];
  live: boolean;
  busy: boolean;
  send: Send;
  /** The generated-HTML fallback (#247): where its frame runs (null: off), and whether the page stopped waiting on a build. */
  html?: { frame: SandboxFrameTarget | null; now: Date };
};

function StepView({ state, step, index, drafts, live, busy, send, html }: StepProps) {
  const stop = currentRoute(state).find((s) => s.key === step.stopKey);
  const phase = phaseOf(step);
  const [hunch, setHunch] = useDraft(state.id, index, "hunch", drafts.hunch ?? "");
  const again = anotherGo(state, index);
  return (
    <section aria-label={`${stop?.label ?? step.stopKey}: step`} className={cn("space-y-6", !live && "opacity-80")}>
      {step.recheck ? (
        <div data-line>
          <p className="eyebrow">One more check · {stop?.label}</p>
          <p className="mt-1 text-ui text-ink-soft">
            {state.steps[index - 1]?.reported ? "Thanks for flagging that one. It won't count. Here's a fresh question on the same idea." : "Same idea, a fresh question, while it's fresh."}
          </p>
        </div>
      ) : again ? (
        <div data-line>
          <p className="eyebrow">Another go · {stop?.label}</p>
          <p className="mt-1 text-ui text-ink-soft">{againLine(state, index, step)}</p>
        </div>
      ) : (
      <div data-line>
        <p className="eyebrow">Hunch · {stop?.label}</p>
        <p className="display mt-1 text-lead">{step.hunch.prompt}</p>
        {phase === "hunch" && live && step.hunch.options ? (
          <HunchOptions options={step.hunch.options} busy={busy} send={send} />
        ) : phase === "hunch" && live ? (
          <>
            <textarea
              autoFocus
              value={hunch}
              onChange={(e) => setHunch(e.target.value)}
              onKeyDown={onEnter(() => send({ type: "hunch", text: hunch }))}
              rows={2}
              placeholder="A guess is fine. I'll show you where it lands."
              className={cn(field, "mt-3")}
            />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Button disabled={busy} onClick={() => send({ type: "hunch", text: hunch })}>
                {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
                Show me
              </Button>
              <span className="text-caption text-ink-faint">Hunches aren&apos;t judged and leave no mark.</span>
            </div>
            <div className="mt-3">
              <ControlRow controls={AWAY} disabled={busy} onPress={(c) => send({ type: "control", control: c })} />
            </div>
          </>
        ) : step.hunch.answer === null ? (
          phase === "done" && <p className="mt-2 text-small text-ink-faint">{SET_ASIDE(step)}</p>
        ) : (
          step.hunch.answer ? (
            <p className="mt-2 text-small text-ink-faint">You guessed: “{step.hunch.answer}”</p>
          ) : (
            step.hunch.pick === null && <p className="mt-2 text-small text-ink-faint">You said you didn&apos;t know. That&apos;s fine.</p>
          )
        )}
      </div>
      )}
      {phase === "teach" && live && <Pending busy={busy} stopped={state.stoppedFor} onResume={() => send({ type: "resume" })} />}
      {/* After a miss, I'm lost stays on offer while the next question is on its way. */}
      {phase === "teach" && live && again && <ControlRow controls={AWAY.filter((c) => c.id === "lost")} disabled={busy} onPress={(c) => send({ type: "control", control: c })} />}
      {step.teaching && !step.recheck && <TeachingView step={step} fact={stop?.facts.find((f) => f.slug === step.factSlug)} />}
      {step.teaching && !step.recheck && html?.frame && <HtmlInteractiveSlot key={`html-${index}`} step={step} frame={html.frame} now={html.now} />}
      {step.teaching && !step.recheck && <ReportProblem step={index} about="teaching" busy={busy} send={send} />}
      {step.teaching && <CheckView state={state} step={step} index={index} drafts={drafts} live={live} busy={busy} send={send} />}
    </section>
  );
}

/**
 * Report a problem: a quiet link that opens a small inline form, a reason and
 * an optional note. It never changes a verdict; on the live check, a fresh
 * check on the same idea follows.
 */
function ReportProblem({ step, about, busy, send, className = "mt-2" }: { step: number; about: ProblemAbout; busy: boolean; send: Send; className?: string }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [reason, setReason] = useState<ProblemReason>(about === "teaching" ? "teaching-wrong" : "unclear");
  const [note, setNote] = useState("");
  if (sent) return <p className={cn("text-caption text-ink-faint", className)}>Thanks, that&apos;s noted.</p>;
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={cn("text-caption text-ink-faint underline-offset-2 hover:text-ink-soft hover:underline", className)}>
        Report a problem
      </button>
    );
  // Thanks only once it is stored; if it didn't go through, the form stays open with what they wrote, to send again.
  const submit = async () => {
    if (await send({ type: "report", step, about, reason, note })) setSent(true);
  };
  return (
    <form
      className={cn("w-full space-y-3 rounded-[var(--radius-control)] border border-rule-soft p-3", className || "mt-3")}
      aria-label={`Report a problem with this ${about}`}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <fieldset className="space-y-1">
        <legend className="text-small text-ink-soft">What&apos;s wrong?</legend>
        {problemReason.options.map((r) => (
          <label key={r} className="flex items-center gap-2 text-small">
            <input type="radio" name={`report-${about}-${step}`} checked={reason === r} onChange={() => setReason(r)} />
            {PROBLEM_REASON_LABEL[r]}
          </label>
        ))}
      </fieldset>
      <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={2000} placeholder="Anything to add? (optional)" className={field} />
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={busy}>
          Send
        </Button>
        <button type="button" onClick={() => setOpen(false)} className="text-small text-ink-soft hover:text-ink">
          Cancel
        </button>
      </div>
    </form>
  );
}

function TeachingView({ step, fact }: { step: UntangleStep; fact: RouteFact | undefined }) {
  const t = step.teaching!;
  return (
    <div data-line>
      {step.interactiveDropped && <p className="mb-3 text-small text-ink-faint">The hands-on part didn&apos;t build, so here it is in words.</p>}
      <p className="text-small italic text-ink-soft">{t.resolution}</p>
      <p className="display mt-3 text-display">{t.fact}</p>
      <p className="mt-1 text-ui text-ink-soft">{t.because}</p>
      <WhereThisComesFrom view={groundingView(fact)} />
      {t.steps.length > 0 && (
        <ol className="mt-4 space-y-3">
          {t.steps.map((s, i) => (
            <li key={`${i}-${s.head}`} className="flex gap-3">
              <span className="mt-0.5 font-mono text-caption text-ink-faint">{i + 1}</span>
              <div>
                <p className="text-ui font-medium">{s.head}</p>
                <p className="text-ui leading-relaxed text-ink-soft">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
      {step.interactive && <InteractiveView interactive={step.interactive} className="mt-5" />}
    </div>
  );
}

/** What a check is called, in the stack and in the dock. */
const checkHow = (step: UntangleStep) => (choiceSet(step.teaching!.check) ? "pick one" : step.ownWords ? "in your own words" : "in your words");
const checkEyebrow = (step: UntangleStep) => `Check · ${checkHow(step)}`;

/** Where the live question sits in the stack while it's in the dock: a short placeholder, so nothing jumps. */
function DockedHere({ eyebrow }: { eyebrow: string }) {
  return (
    <div data-line>
      <p className="eyebrow">{eyebrow}</p>
      <p className="mt-1 text-small italic text-ink-faint">The question&apos;s below.</p>
    </div>
  );
}

function CheckView({ state, step, index, live, busy, send }: StepProps) {
  const phase = phaseOf(step);
  const j = step.judgement;
  const set = choiceSet(step.teaching!.check);
  // The live check is asked in the dock.
  if (phase === "check" && live) return <DockedHere eyebrow={checkEyebrow(step)} />;
  return (
    <div data-line>
      <p className="eyebrow">{checkEyebrow(step)}</p>
      <p className="display mt-1 text-lead">{step.teaching!.check.question}</p>
      {set && step.check?.pick !== undefined ? (
        <OptionList options={set.options.map((o) => o.text)} chosen={step.check.pick} right={j ? set.right : null} disabled />
      ) : (
        step.check &&
        !step.check.dontKnow && (
          <blockquote className="mt-2 border-l-0 text-ui text-ink-soft">
            <span className="text-ink-faint">You said: </span>“{step.check.answer}”
          </blockquote>
        )
      )}
      {!step.check && phase === "done" && <p className="mt-2 text-small text-ink-faint">{SET_ASIDE(step)}</p>}
      {(phase === "judging" || phase === "contrast-writing") && live && <Pending busy={busy} stopped={state.stoppedFor} onResume={() => send({ type: "resume" })} />}
      {j && (
        <div data-line className="mt-4 space-y-2" role="status">
          <p className="flex items-center gap-2">
            <VerdictGlyph v={j.verdict} />
            <span className="display text-display">{VERDICT[j.verdict]}</span>
          </p>
          {j.verdict === "edge" ? (
            <p className="text-ui text-ink-soft">That&apos;s new ground, and it&apos;s where we pick up next.</p>
          ) : (
            <p className="text-ui leading-relaxed">{j.reply}</p>
          )}
          {j.quote && (
            <blockquote className="text-ui text-ink-soft">
              <span className="text-ink-faint">You wrote: </span>“{j.quote}”
            </blockquote>
          )}
          <AskedLines asked={j.asked} />
          {j.verdict === "partly" && (
            <dl className="grid gap-1 text-ui text-ink-soft sm:grid-cols-[auto_1fr] sm:gap-x-3">
              <dt className="eyebrow pt-0.5">What held</dt>
              <dd>{j.held.join(" ")}</dd>
              <dt className="eyebrow pt-0.5">What didn&apos;t</dt>
              <dd>{j.missing.join(" ")}</dd>
            </dl>
          )}
          {j.creditedMove && <p className="text-small text-ink-soft">One move worth keeping: {j.creditedMove}.</p>}
          {/* A re-read from before Report a problem, shown as it was. */}
          {step.dispute?.reply && <p className="text-ui leading-relaxed">{step.dispute.reply}</p>}
          {j.contextAddition && j.additionStatus && (
            <AdditionLine from={{ kind: "untangle", id: state.id, index }} text={j.contextAddition} status={j.additionStatus} additionId={j.additionId ?? null} />
          )}
          {step.contrast && <ContrastView state={state} step={step} live={live} busy={busy} send={send} />}
          {step.check?.gut && <p className="font-mono text-caption text-ink-faint">gut check: {step.check.gut.replace("-", " ")}</p>}
        </div>
      )}
      <ReportProblem step={index} about="check" busy={busy} send={send} />
    </div>
  );
}

/**
 * The live check: the answer, the thinking box (spoken by default, always
 * editable) and the gut check. Listening starts with this section and is filed
 * when the learner moves on.
 */
function CheckForm({ state, step, index, drafts, busy, send }: Omit<StepProps, "live">) {
  const [answer, setAnswer] = useDraft(state.id, index, "answer", drafts.answer ?? "");
  const [thinking, setThinkingState] = useDraft(state.id, index, "thinking", drafts.thinking ?? "");
  const [gut, setGut] = useState<Gut | null>(null);
  // The box as it stands, so moving on files what the last spoken words added.
  const latest = useRef(thinking);
  const setThinking = (t: string) => {
    latest.current = t;
    setThinkingState(t);
  };
  const stop = currentRoute(state).find((s) => s.key === step.stopKey);
  const terms = [step.teaching!.check.question, step.teaching!.fact, stop?.label ?? "", state.outcomeLabel];
  const voice = useThinkingOutLoud({ terms, onPhrase: (text, pauseMs) => setThinking(joinSpoken(latest.current, text, pauseMs)) });
  const submit = async () => {
    if (answer.trim().length < 2) return;
    await voice.stop();
    send({ type: "answer", answer, thinking: latest.current, gut });
  };
  const dontKnow = async () => {
    await voice.stop();
    send({ type: "answer", answer: "", thinking: latest.current, gut: null, dontKnow: true });
  };
  const control = async (c: LearnerControl) => {
    await voice.stop();
    send({ type: "control", control: c });
  };
  const moving = busy || voice.status === "transcribing";
  return (
    <div className="mt-2 space-y-2">
      <textarea autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={onEnter(() => void submit())} rows={2} placeholder="A sentence or two." className={dockField} />
      <ThinkingBox id={`thinking-${step.factSlug}`} voice={voice} value={thinking} onChange={setThinking} onEnter={() => void submit()} />
      <AnswerRow gut={gut} onGut={setGut} moving={moving} ready={answer.trim().length >= 2} onSubmit={() => void submit()} onDontKnow={() => void dontKnow()} />
      <DockFoot>
        <ControlRow controls={CONTROLS} disabled={moving} onPress={(c) => void control(c)} className="" />
        <ReportProblem step={index} about="check" busy={busy} send={send} className="" />
      </DockFoot>
    </div>
  );
}

/** The learner's controls and Report a problem, quiet, at the foot of the dock. */
function DockFoot({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-small">{children}</div>;
}

/**
 * The Gut Check beside Submit and I don't know: optional, given before the
 * verdict, and set where the learner's eye already is when they answer.
 */
function AnswerRow({
  gut,
  onGut,
  moving,
  ready,
  onSubmit,
  onDontKnow,
  submitLabel = "Submit",
}: {
  gut?: Gut | null;
  onGut?: (g: Gut | null) => void;
  moving: boolean;
  ready: boolean;
  onSubmit: () => void;
  onDontKnow?: () => void;
  submitLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[var(--radius-control)] bg-paper-sunk px-2.5 py-2">
      {onGut && <GutCheck gut={gut ?? null} onChange={onGut} />}
      <div className="ml-auto flex items-center gap-1.5">
        {onDontKnow && (
          <Button variant="ghost" size="sm" disabled={moving} onClick={onDontKnow}>
            I don&apos;t know
          </Button>
        )}
        <Button size="sm" disabled={moving || !ready} onClick={onSubmit}>
          {moving ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}

/** The Gut Check: optional, given before the verdict. */
function GutCheck({ gut, onChange }: { gut: Gut | null; onChange: (g: Gut | null) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span id="gut-check" className="text-small font-medium">
        Gut check
      </span>
      <div className="flex gap-1.5" role="radiogroup" aria-labelledby="gut-check" aria-describedby="gut-check-optional">
        {GUTS.map((g) => (
          <button
            key={g.id}
            type="button"
            role="radio"
            aria-checked={gut === g.id}
            onClick={() => onChange(gut === g.id ? null : g.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-small transition-colors",
              gut === g.id ? "border-ink bg-ink text-paper" : "border-rule bg-paper-raised text-ink-soft hover:border-ink-faint hover:text-ink",
            )}
          >
            {g.label}
          </button>
        ))}
      </div>
      <span id="gut-check-optional" className="text-caption text-ink-faint">
        optional
      </span>
    </div>
  );
}

/**
 * Options to pick from. `chosen` is the one picked (null: "I don't know");
 * `right`, once the call is in, marks the right one.
 */
function OptionList({
  options,
  chosen,
  right = null,
  disabled,
  onChoose,
  compact = false,
}: {
  options: string[];
  chosen: number | null | undefined;
  right?: number | null;
  disabled: boolean;
  onChoose?: (i: number) => void;
  /** In the dock: tighter, so more of the stack stays in view. */
  compact?: boolean;
}) {
  return (
    <div role="radiogroup" className={cn("grid", compact ? "gap-1.5" : "mt-3 gap-2")}>
      {options.map((o, i) => (
        <button
          key={`${i}-${o}`}
          type="button"
          role="radio"
          aria-checked={chosen === i}
          disabled={disabled}
          onClick={() => onChoose?.(i)}
          className={cn(
            "rounded-[var(--radius-control)] border px-3 text-left text-ui transition-colors",
            compact ? "py-1.5 leading-snug" : "py-2",
            chosen === i ? "border-ink bg-paper-sunk" : compact ? "border-rule bg-paper" : "border-rule",
            !disabled && chosen !== i && "hover:border-ink-faint",
            right === i && "border-living",
            disabled && chosen !== i && right !== i && "text-ink-soft",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/** A hunch with guesses to pick from. Never judged. */
function HunchOptions({ options, busy, send }: { options: string[]; busy: boolean; send: Send }) {
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <>
      <OptionList options={options} chosen={chosen} disabled={busy} onChoose={(i) => setChosen(chosen === i ? null : i)} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button disabled={busy || chosen === null} onClick={() => chosen !== null && send({ type: "hunch", text: "", pick: chosen })}>
          {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
          Show me
        </Button>
        <Button variant="ghost" disabled={busy} onClick={() => send({ type: "hunch", text: "", pick: null })}>
          I don&apos;t know
        </Button>
        <span className="text-caption text-ink-faint">Hunches aren&apos;t judged and leave no mark.</span>
      </div>
      <div className="mt-3">
        <ControlRow controls={AWAY} disabled={busy} onPress={(c) => send({ type: "control", control: c })} />
      </div>
    </>
  );
}

/**
 * The live check with options: pick one (or "I don't know"), think out loud
 * beside it (spoken by default, always editable), and the Gut Check. The pick
 * makes the call; a wrong pick shows its option's reply at once.
 */
function OptionCheckForm({ state, step, index, drafts, busy, send }: Omit<StepProps, "live">) {
  const set = choiceSet(step.teaching!.check)!;
  const [chosen, setChosen] = useState<number | null>(null);
  const [thinking, setThinkingState] = useDraft(state.id, index, "thinking", drafts.thinking ?? "");
  const [gut, setGut] = useState<Gut | null>(null);
  const [shown, setShown] = useState<ReturnType<typeof instantCall>>(null);
  const latest = useRef(thinking);
  const setThinking = (t: string) => {
    latest.current = t;
    setThinkingState(t);
  };
  const stop = currentRoute(state).find((s) => s.key === step.stopKey);
  const terms = [step.teaching!.check.question, ...set.options.map((o) => o.text), step.teaching!.fact, stop?.label ?? "", state.outcomeLabel];
  const voice = useThinkingOutLoud({ terms, onPhrase: (text, pauseMs) => setThinking(joinSpoken(latest.current, text, pauseMs)) });
  const answer = async (pick: number | null) => {
    await voice.stop();
    setShown(instantCall(step, pick));
    // Not taken (it failed, or another request was on its way): the call shown goes, and the pick can be made again.
    if (!(await send({ type: "answer", answer: "", thinking: latest.current, gut, pick }))) setShown(null);
  };
  const control = async (c: LearnerControl) => {
    await voice.stop();
    send({ type: "control", control: c });
  };
  const moving = busy || voice.status === "transcribing";
  const afterMiss = afterAMiss(state, index);
  return (
    <div className="mt-2 space-y-2">
      {afterMiss && <p className="text-caption text-ink-soft">{LISTENING_NOTE}</p>}
      <OptionList compact options={set.options.map((o) => o.text)} chosen={chosen} disabled={moving || !!shown} onChoose={(i) => setChosen(chosen === i ? null : i)} />
      {/* A wrong pick's reply shows at once, before Broadly answers. */}
      {shown && (
        <div className="space-y-1" role="status">
          <p className="flex items-center gap-2">
            <VerdictGlyph v={shown.verdict} />
            <span className="display text-lead">{VERDICT[shown.verdict]}</span>
          </p>
          {shown.reply && <p className="text-ui leading-relaxed">{shown.reply}</p>}
        </div>
      )}
      <ThinkingBox id={`thinking-${step.factSlug}`} voice={voice} value={thinking} onChange={setThinking} onEnter={() => chosen !== null && void answer(chosen)} />
      <AnswerRow gut={gut} onGut={setGut} moving={moving || !!shown} ready={chosen !== null} onSubmit={() => chosen !== null && void answer(chosen)} onDontKnow={() => void answer(null)} />
      <DockFoot>
        <ControlRow controls={CONTROLS} disabled={moving} onPress={(c) => void control(c)} className="" />
        <ReportProblem step={index} about="check" busy={busy} send={send} className="" />
      </DockFoot>
    </div>
  );
}

/** The thinking box: spoken words land here as they're heard, and it stays editable throughout. */
function ThinkingBox({ id, voice, value, onChange, onEnter: go }: { id: string; voice: ReturnType<typeof useThinkingOutLoud>; value: string; onChange: (t: string) => void; onEnter: () => void }) {
  return (
    <div>
      <label className="sr-only" htmlFor={id}>
        Thinking out loud, optional
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onEnter(go)}
        rows={2}
        placeholder="Thinking out loud (optional): talk it through, however rough. Or type it."
        className={dockField}
      />
      {voice.interim && (
        <p className="mt-1 text-small italic text-ink-faint" aria-live="polite">
          {voice.interim}
        </p>
      )}
      <ListeningControl voice={voice} />
    </div>
  );
}

const contrastEyebrow = (step: UntangleStep) => (step.contrast?.options?.length ? "Try this one · pick one" : "Try this one");

/** One contrast question for a wrong idea, then the fix on the spot. With options, the pick reads it: right broke the idea, anything else held it. */
function ContrastView({ state, step, live, busy, send }: { state: UntangleState; step: UntangleStep; live: boolean; busy: boolean; send: Send }) {
  const c = step.contrast!;
  const options = c.options?.length ? c.options : null;
  return (
    <div data-line className="mt-3 border-l-2 border-rule pl-3">
      {/* The live contrast question is asked in the dock. */}
      {c.answer === null && live && phaseOf(step) === "contrast" ? (
        <DockedHere eyebrow={contrastEyebrow(step)} />
      ) : (
        <>
          <p className="eyebrow">{contrastEyebrow(step)}</p>
          <p className="text-ui">{c.question}</p>
        </>
      )}
      {c.answer === null && live && phaseOf(step) === "contrast" ? null : c.answer === null && (step.movedOn || step.lost) ? (
        <p className="mt-1 text-small text-ink-faint">{SET_ASIDE(step)}</p>
      ) : options ? (
        <>
          <OptionList options={options} chosen={c.pick} right={c.outcome ? (c.right ?? null) : null} disabled />
          {c.pick === null && <p className="mt-1 text-small text-ink-faint">You said you didn&apos;t know. That&apos;s fine.</p>}
        </>
      ) : (
        c.answer && (
          <p className="mt-1 text-ui text-ink-soft">
            <span className="text-ink-faint">You said: </span>“{c.answer}”
          </p>
        )
      )}
      {c.answer !== null && !c.outcome && live && (
        <Pending busy={busy} stopped={state.stoppedFor} onResume={() => send({ type: "resume" })} />
      )}
      {c.fix && <p className="mt-2 text-ui leading-relaxed">{c.fix}</p>}
    </div>
  );
}

/**
 * The live contrast question with options: listening is on as it arrives, so
 * what the learner says here is their reflection on the miss. The pick makes
 * the read; the thinking goes to whatever is planned next.
 */
function ContrastOptionsForm({ state, step, options, busy, send }: { state: UntangleState; step: UntangleStep; options: string[]; busy: boolean; send: Send }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [thinking, setThinkingState] = useState("");
  const latest = useRef(thinking);
  const setThinking = (t: string) => {
    latest.current = t;
    setThinkingState(t);
  };
  const stop = currentRoute(state).find((s) => s.key === step.stopKey);
  const terms = [step.contrast!.question, ...options, step.teaching?.fact ?? "", stop?.label ?? "", state.outcomeLabel];
  const voice = useThinkingOutLoud({ terms, onPhrase: (text, pauseMs) => setThinking(joinSpoken(latest.current, text, pauseMs)) });
  const answer = async (pick: number | null) => {
    await voice.stop();
    send({ type: "contrast-answer", text: "", pick, thinking: latest.current });
  };
  const control = async (c: LearnerControl) => {
    await voice.stop();
    send({ type: "control", control: c });
  };
  const moving = busy || voice.status === "transcribing";
  return (
    <div className="mt-2 space-y-2">
      <p className="text-caption text-ink-soft">{LISTENING_NOTE}</p>
      <OptionList compact options={options} chosen={chosen} disabled={moving} onChoose={(i) => setChosen(chosen === i ? null : i)} />
      <ThinkingBox id={`contrast-thinking-${step.factSlug}`} voice={voice} value={thinking} onChange={setThinking} onEnter={() => chosen !== null && void answer(chosen)} />
      <AnswerRow moving={moving} ready={chosen !== null} onSubmit={() => chosen !== null && void answer(chosen)} onDontKnow={() => void answer(null)} submitLabel="Answer" />
      <DockFoot>
        <ControlRow controls={AWAY} disabled={moving} onPress={(c) => void control(c)} className="" />
      </DockFoot>
    </div>
  );
}

/** The live contrast question with no options: a line in the learner's words. */
function ContrastTextForm({ busy, send }: { busy: boolean; send: Send }) {
  const [text, setText] = useState("");
  const submit = () => text.trim() && send({ type: "contrast-answer", text });
  return (
    <div className="mt-2 space-y-2">
      <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onEnter(submit)} rows={2} placeholder="Whatever comes to mind." className={dockField} />
      <AnswerRow moving={busy} ready={!!text.trim()} onSubmit={submit} submitLabel="Answer" />
      <DockFoot>
        <ControlRow controls={AWAY} disabled={busy} onPress={(control) => send({ type: "control", control })} className="" />
      </DockFoot>
    </div>
  );
}

/**
 * The docked question box: the live check, contrast question or Another go,
 * in a compact panel fixed to the bottom of the lesson column. It swaps in
 * place as the question changes; the stack keeps a placeholder where it sits.
 */
function Dock({ ref, state, drafts, busy, send }: { ref: RefObject<HTMLDivElement | null>; state: UntangleState; drafts: UntangleDrafts | null; busy: boolean; send: Send }) {
  const index = state.steps.length - 1;
  const step = state.steps[index];
  if (state.status !== "lesson" || !step?.teaching) return null;
  const phase = phaseOf(step);
  if (phase !== "check" && phase !== "contrast") return null;
  const fields = drafts?.step === index ? drafts.fields : {};
  const which = step.recheck ? "One more check" : anotherGo(state, index) ? "Another go" : "Check";
  const eyebrow = phase === "contrast" ? contrastEyebrow(step) : `${which} · ${checkHow(step)}`;
  const question = phase === "contrast" ? step.contrast!.question : step.teaching.check.question;
  const options = step.contrast?.options?.length ? step.contrast.options : null;
  return (
    <div ref={ref} className="sticky bottom-0 z-20 -mx-2 mt-6 bg-linear-to-t from-paper via-paper/95 to-transparent px-2 pb-3 pt-4">
      <section
        key={`${index}-${phase}`}
        aria-label="The question in hand"
        className="max-h-[56vh] overflow-y-auto rounded-[var(--radius-card)] border border-rule bg-paper-raised px-4 py-3 shadow-[0_10px_32px_-14px_rgb(0_0_0/0.35)] motion-safe:animate-rise"
      >
        <p className="eyebrow">{eyebrow}</p>
        <p className="mt-0.5 text-ui font-medium leading-snug">{question}</p>
        {phase === "contrast" ? (
          options ? (
            <ContrastOptionsForm state={state} step={step} options={options} busy={busy} send={send} />
          ) : (
            <ContrastTextForm busy={busy} send={send} />
          )
        ) : choiceSet(step.teaching.check) ? (
          <OptionCheckForm state={state} step={step} index={index} drafts={fields} busy={busy} send={send} />
        ) : (
          <CheckForm state={state} step={step} index={index} drafts={fields} busy={busy} send={send} />
        )}
      </section>
    </div>
  );
}

/**
 * The lesson as one stack: a clearly divided section per stop, holding its
 * teaching and answered questions in order, with a Detour as an indented,
 * tinted block inside the stop it stepped down from.
 */
function LessonStack({
  state,
  drafts,
  held,
  busy,
  send,
  newest,
  html,
  outcomeHref,
}: {
  outcomeHref: string;
  state: UntangleState;
  drafts: UntangleDrafts | null;
  /** The pause after That's it holds: nothing in the stack is live. */
  held: boolean;
  busy: boolean;
  send: Send;
  /** Set on the newest line, so it can be kept just above the dock. */
  newest: RefObject<HTMLDivElement | null> | null;
  html?: StepProps["html"];
}) {
  const stack = lessonStack(state);
  const last = state.steps.length - 1;
  const lastGoal = stack.at(-1)?.kind === "goal";
  const step = (i: number) => (
    <div key={i} ref={!lastGoal && i === last && newest ? newest : undefined} className="border-t border-rule-soft pt-5 first-of-type:border-t-0 first-of-type:pt-0">
      <StepView
        state={state}
        step={state.steps[i]!}
        index={i}
        drafts={drafts?.step === i ? drafts.fields : {}}
        live={!held && i === last && state.status === "lesson"}
        busy={busy}
        send={send}
        html={html}
      />
    </div>
  );
  return (
    <div className="space-y-14">
      {stack.map((section, k) =>
        section.kind === "goal" ? (
          <div key={`goal-${section.at}`} ref={k === stack.length - 1 && newest ? newest : undefined}>
            <GoalGoes state={state} at={section.at} busy={busy} send={send} />
          </div>
        ) : (
          <StopSection key={`${section.stopKey}-${k}`} section={section} step={step} untangleId={state.id} outcomeHref={outcomeHref} />
        ),
      )}
    </div>
  );
}

/** One stop in the stack: a heading band, its steps and Detours, and once it's over, its divider as the record. */
function StopSection({ section, step, untangleId, outcomeHref }: { section: StackStop; step: (i: number) => React.ReactNode; untangleId: string; outcomeHref: string }) {
  const first = section.entries[0];
  const id = `stop-${section.stopKey}-${first?.kind === "step" ? first.index : (first?.steps[0]?.index ?? 0)}`;
  return (
    <section aria-labelledby={id} className="space-y-6">
      <header className="rounded-[var(--radius-control)] border-l-4 border-living/70 bg-paper-sunk px-4 py-2.5">
        <p className="eyebrow">{section.n ? `Stop ${section.n} of ${section.of}` : "Step down"}</p>
        <h2 id={id} className="display mt-0.5 text-display">
          {section.label}
        </h2>
      </header>
      {section.entries.map((e) => (e.kind === "step" ? step(e.index) : <DetourBlock key={`detour-${e.steps[0]?.index}`} detour={e} step={step} untangleId={untangleId} outcomeHref={outcomeHref} />))}
      {section.ended && <StopRecord kept={section.kept} movedOn={section.movedOn} />}
      {section.goDeeper && <GoDeeper page={section.goDeeper} untangleId={untangleId} stopKey={section.stopKey} outcomeHref={outcomeHref} />}
    </section>
  );
}

/** A Detour: going deeper, indented and tinted inside the stop it stepped down from, closed by a "Back up to …" line. */
function DetourBlock({ detour, step, untangleId, outcomeHref }: { detour: StackDetour; step: (i: number) => React.ReactNode; untangleId: string; outcomeHref: string }) {
  return (
    <section aria-label={`Step down: ${detour.label}`} className="ml-3 space-y-6 rounded-r-[var(--radius-card)] border-l-2 border-dusk/60 bg-dusk-wash/50 py-4 pl-4 pr-4 sm:ml-6">
      <header className="flex items-start gap-2">
        <ArrowDownRight className="mt-1 size-4 shrink-0 text-dusk" aria-hidden />
        <div>
          <p className="eyebrow">Step down · {detour.label}</p>
          <p className="mt-0.5 text-ui text-ink-soft">
            Let&apos;s step down first: <span className="font-medium text-ink">{detour.label}</span>
            {detour.need ? ` (${detour.need})` : ""} sits underneath {detour.from}. Then we&apos;ll come back up.
          </p>
        </div>
      </header>
      {detour.steps.map((s) => step(s.index))}
      {detour.goDeeper && <GoDeeper page={detour.goDeeper} untangleId={untangleId} stopKey={detour.stopKey} outcomeHref={outcomeHref} />}
      {detour.backUpTo && (
        <p className="flex items-start gap-2 border-t border-dusk/30 pt-3 text-ui text-ink-soft">
          <ArrowUpLeft className="mt-1 size-4 shrink-0 text-living" aria-hidden />
          <span>
            <span className="font-medium text-ink">Step down done.</span> Back up to <span className="font-medium text-ink">{detour.backUpTo}</span>, with {detour.label} under you now.
          </span>
        </p>
      )}
    </section>
  );
}

function DoneGlyph({ kept }: { kept: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-5 shrink-0 place-items-center rounded-full", kept ? "bg-living text-paper" : "border border-rule text-ink-soft")}>
      <Check className="size-3" />
    </span>
  );
}

/** A stop's divider once it's over: the record of the stop-done moment. */
function StopRecord({ kept, movedOn }: { kept: string[]; movedOn: boolean }) {
  return (
    <div className="flex items-start gap-3 border-t-2 border-rule pt-3">
      <DoneGlyph kept={kept.length > 0} />
      <p className="text-small text-ink-soft">
        <span className="font-medium text-ink">Stop done.</span>
        {kept.map((f) => (
          <span key={f}>
            {" "}
            <span className="text-living">Fact kept ·</span> {f}
          </span>
        ))}
        {movedOn && " You moved on; it'll come back in practice."}
      </p>
    </div>
  );
}

/** The quiet progress line after That's it or Move on anyway. Reduced motion: the line stays still. */
function AdvanceLine({ ref, onGo }: { ref: RefObject<HTMLDivElement | null>; onGo: () => void }) {
  return (
    <div ref={ref} className="mt-5 flex items-center gap-3">
      <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-rule-soft" aria-hidden>
        <div className="h-full origin-left bg-living/70 motion-safe:animate-fill motion-reduce:hidden" style={{ animationDuration: `${ADVANCE_MS}ms` }} />
      </div>
      <button type="button" onClick={onGo} className="shrink-0 font-mono text-caption text-ink-faint hover:text-ink">
        Moving on · ↵ now
      </button>
    </div>
  );
}

const nextLine = (next: StopEnded["next"]) =>
  next.kind === "stop" ? `Next: ${next.label}` : next.kind === "back-up" ? `Back up to ${next.label}` : next.kind === "goal" ? "Next: the whole thing, in your own words" : "Next: where this leaves you";

/** The stop-done moment: a small card in the lesson column, for a moment, before the next stop comes in. Enter skips it. */
function StopDoneCard({ ref, ended, onSkip }: { ref: RefObject<HTMLDivElement | null>; ended: StopEnded; onSkip: () => void }) {
  return (
    <div ref={ref} role="status" className="mt-5 flex items-start gap-3 rounded-[var(--radius-card)] border border-living/40 bg-living-wash/60 px-4 py-3 motion-safe:animate-rise">
      <DoneGlyph kept={ended.kept.length > 0} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-ui">
          <span className="font-medium">{ended.stepDown ? "Step down done" : "Stop done"}</span>
          <span className="text-ink-soft"> · {ended.label}</span>
        </p>
        {ended.kept.map((f) => (
          <p key={f} className="text-small text-ink-soft">
            <span className="text-living">Fact kept ·</span> {f}
          </p>
        ))}
        {ended.movedOn && <p className="text-small text-ink-soft">You moved on. It&apos;ll come back in practice.</p>}
        <p className="text-small font-medium">{nextLine(ended.next)}</p>
      </div>
      <button type="button" onClick={onSkip} className="shrink-0 font-mono text-caption text-ink-faint hover:text-ink">
        ↵ skip
      </button>
    </div>
  );
}

/** The goes at explaining the goal asked after `at` steps: the learner's words, then what Broadly made of them. */
function GoalGoes({ state, at, busy, send }: { state: UntangleState; at: number; busy: boolean; send: Send }) {
  const goes = (state.goal ?? []).filter((g) => g.afterStep === at);
  if (!goes.length) return null;
  const inHand = goalInHand(state);
  return goes.map((g, i) => <GoalGo key={i} state={state} go={g} live={g === inHand && state.status === "lesson"} busy={busy} send={send} />);
}

function GoalGo({ state, go, live, busy, send }: { state: UntangleState; go: NonNullable<UntangleState["goal"]>[number]; live: boolean; busy: boolean; send: Send }) {
  const [text, setText] = useState("");
  const submit = () => text.trim() && send({ type: "explain-goal", text });
  return (
    <section data-line className="border-t border-rule-soft pt-6">
      <p className="eyebrow">In your own words</p>
      <p className="mt-1 text-ui">Explain it as if to a friend: {state.outcomeLabel}</p>
      {go.answer === null && live ? (
        <div className="mt-3 space-y-2">
          <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onEnter(submit)} rows={4} placeholder="How it all fits together, start to finish." className={field} />
          <div className="flex flex-wrap gap-2">
            <Button disabled={busy || !text.trim()} onClick={submit}>
              {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
              Explain
            </Button>
            <Button variant="ghost" disabled={busy} onClick={() => send({ type: "goal-stop" })}>
              Stop here
            </Button>
          </div>
        </div>
      ) : go.stopped ? (
        <p className="mt-2 text-small text-ink-faint">You stopped here.</p>
      ) : (
        go.answer && (
          <p className="mt-2 text-ui text-ink-soft">
            <span className="text-ink-faint">You said: </span>“{go.answer}”
          </p>
        )
      )}
      {go.read && <p className="mt-2 text-ui leading-relaxed">{go.read.reply}</p>}
    </section>
  );
}

function VerdictGlyph({ v }: { v: Verdict }) {
  return (
    <svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden>
      {v === "it" && <circle cx="10" cy="10" r="6" className="fill-living" />}
      {v === "partly" && (
        <>
          <circle cx="10" cy="10" r="6" className="fill-none stroke-living" strokeWidth="1.5" />
          <path d="M10 4 A6 6 0 0 1 10 16 Z" className="fill-living" />
        </>
      )}
      {v === "notquite" && (
        <>
          <circle cx="10" cy="10" r="6" className="fill-none stroke-ember-deep" strokeWidth="1.5" />
          <path d="M5.5 10 H14.5" className="stroke-ember-deep" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {v === "edge" && <circle cx="10" cy="10" r="6" className="fill-dusk-wash stroke-dusk" strokeWidth="1.5" strokeDasharray="3 2.4" />}
    </svg>
  );
}

/** Opened on a video outcome's gaps: once a gap is untangled, the way back to the moment in the video it unlocks. */
function BackToVideo({ state }: { state: UntangleState }) {
  const links = backLinks(state);
  if (!links.length) return null;
  return (
    <section aria-label="Back to your video" className="rounded-lg border border-rule-soft bg-paper-raised p-4">
      <p className="eyebrow">Untangled</p>
      <ul className="mt-2 space-y-1.5">
        {links.map((l) => (
          <li key={l.gapKey} className="text-ui">
            {l.title}:{" "}
            <Link href={l.href} className="inline-flex items-center gap-1 font-medium text-living underline-offset-4 hover:underline">
              {l.label} <ArrowRight className="size-3" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The close: one teachable moment that moves forward, and an offer of engaged at most, the learner's to take. */
function Close({ state, busy, send, outcomeHref }: { state: UntangleState; busy: boolean; send: Send; outcomeHref: string }) {
  const offer = offerAtClose(state);
  const labels = offer ? currentRoute(state).filter((s) => offer.stopKeys.includes(s.key)).map((s) => s.label) : [];
  return (
    <section aria-label="Where this leaves you" className="border-t border-rule-soft pt-5">
      {state.moment && (
        <>
          <p className="display text-lead">{state.moment.lean}</p>
          <p className="mt-1 text-ui text-ink-soft">{state.moment.start}</p>
        </>
      )}
      {offer && state.offerSettled === null && (
        <div className="mt-5 space-y-2">
          <p className="text-ui">You&apos;ve been taught {labels.join(" and ")}. Count {labels.length > 1 ? "them" : "it"} as engaged on your map?</p>
          <p className="text-small text-ink-faint">Being taught isn&apos;t holding it yet. Practice is what shows that.</p>
          <div className="flex gap-2">
            <Button disabled={busy} onClick={() => send({ type: "settle-offer", accepted: true })}>
              Yes, engaged
            </Button>
            <Button variant="ghost" disabled={busy} onClick={() => send({ type: "settle-offer", accepted: false })}>
              Not yet
            </Button>
          </div>
        </div>
      )}
      {state.offerSettled === "accepted" && <p className="mt-5 text-ui text-ink-soft">Counted as engaged on your map.</p>}
      <Wonderings questions={wonderingsOf([{ judgement: { asked: state.edgeAsked } }, ...state.steps])} />
      {state.steps.some((s) => s.judgement) && (
        <PractiseOffer
          className="mt-5"
          outcomeId={state.outcomeId}
          body={{ from: "taught" }}
          eyebrow="Offered after teaching"
          title="Want to see if it sticks? A few problems on what you were just taught."
          line="You just met these, so they'll be marked recent: we'll come back to them after a gap."
        />
      )}
      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-small text-ink-soft">
        <Link href={`${outcomeHref}/notes`} className="underline underline-offset-2 hover:text-ink">
          See your Field Notes
        </Link>
        <Link href={outcomeHref} className="underline underline-offset-2 hover:text-ink">
          Back to the outcome
        </Link>
      </div>
    </section>
  );
}

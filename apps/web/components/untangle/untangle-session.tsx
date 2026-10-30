"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { backLinks } from "@/lib/learning/gap-untangle";
import { LivingMap } from "@/components/map/living-map";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { LEARNER_CONTROL_LABEL, learnerControl, PROBLEM_REASON_LABEL, problemReason, type Gut, type LearnerControl, type ProblemAbout, type ProblemReason, type TeachingAngle, type Verdict } from "@/lib/learning/schemas";
import {
  anotherGo,
  currentRoute,
  detourAt,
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
import { afterAMiss, edgeView, instantCall, joinedRegion, routeRail, untangleMap, untangleWait, type RegionView } from "./view-model";
import { choiceSet } from "@/lib/learning/options";
import { Waiting } from "@/components/ui/waiting";
import type { WaitContext } from "@/components/ui/waiting-lines";
import { ListeningControl, useThinkingOutLoud } from "./thinking-out-loud";
import { joinSpoken } from "@/lib/learning/speaking";
import { PractiseOffer } from "@/components/practice/practise-offer";

/** Plain calls about the answer, never the learner. No ticks, crosses or red. */
const VERDICT: Record<Verdict, string> = { it: "That's it.", partly: "Partly.", notquite: "Not quite.", edge: "That's the edge." };
/** What a re-teach says it's doing, per angle. No counts. */
const ANGLE_LINE: Record<TeachingAngle, string> = {
  "worked-example": "This time with an example, numbers and all.",
  picture: "This time as a picture you can see.",
  analogy: "This time through something you already know.",
  derivation: "This time step by step, nothing skipped.",
  "contrasting-case": "This time side by side with a case where it breaks.",
};

/** The learner's controls on a live check: they own the pace. */
const CONTROLS: { id: LearnerControl; label: string }[] = learnerControl.options.map((id) => ({ id, label: LEARNER_CONTROL_LABEL[id] }));

/** Said where the question after a miss arrives with listening on: the thinking there is the learner's reflection. */
const LISTENING_NOTE = "Listening's on. Say what you make of it as you choose.";

/** The controls a hunch or a contrast question offers: the learner can always step away or say they're lost. */
const AWAY = CONTROLS.filter((c) => c.id === "lost" || c.id === "move-on");

/** A row of the learner's controls, offered instead of answering. */
function ControlRow({ controls, disabled, onPress }: { controls: typeof CONTROLS; disabled: boolean; onPress: (c: LearnerControl) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-rule-soft pt-3" role="group" aria-label="Instead of answering">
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
  s.reported ? "You reported a problem with this question. It won't count." : s.movedOn ? "You moved on. It'll come back in practice." : s.lost ? "You said you were lost here." : s.asked === "example" ? "You asked for an example." : "You asked for another way in.";

const GUTS: { id: Gut; label: string }[] = [
  { id: "guessing", label: "Guessing" },
  { id: "think-so", label: "Think so" },
  { id: "sure", label: "Sure" },
];

const field =
  "block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2.5 text-ui leading-relaxed outline-none placeholder:text-ink-faint focus:border-ink-faint";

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
}: {
  initial: UntangleState;
  region: RegionView;
  outcomeHref: string;
  /** Typed drafts for the step in hand, as stored. */
  drafts?: UntangleDrafts | null;
  /** The "where were we" line, when picked up on a later day. */
  welcomeBack?: string | null;
}) {
  const [state, setState] = useState(initial);
  const [regionNow, setRegionNow] = useState(region);
  const [busy, setBusy] = useState(false);
  const [waitingOn, setWaitingOn] = useState<WaitContext | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = async (event: UntangleEvent) => {
    if (busy) return;
    setBusy(true);
    setWaitingOn(untangleWait(event, state));
    setError(null);
    const res = await fetch(`/api/untangles/${state.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ event }) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { state?: UntangleState; error?: string } | null;
    setBusy(false);
    setWaitingOn(null);
    if (!res?.ok || !body?.state) return setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
    // Stops that joined the region (at confirm, or a detour's mid-session) now draw as part of the map.
    setRegionNow((r) => joinedRegion(r, body.state!));
    setState(body.state);
  };

  const map = useMemo(() => untangleMap(state, regionNow), [state, regionNow]);
  const here = state.steps.at(-1);
  const current = here && phaseOf(here) !== "done" ? here.stopKey : null;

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
      {(state.status === "lesson" || state.status === "closed") && (
        <div className="mt-6 grid gap-8 lg:grid-cols-[17rem_minmax(0,44rem)_1fr]">
          <Rail state={state} map={map} current={current} />
          <main className="space-y-8">
            {state.steps.map((s, i) => (
              <div key={i} className="space-y-8">
                <GoalGoes state={state} at={i} busy={busy} send={send} />
                <StepView
                  state={state}
                  step={s}
                  index={i}
                  drafts={drafts?.step === i ? drafts.fields : {}}
                  live={i === state.steps.length - 1 && state.status === "lesson"}
                  busy={busy}
                  send={send}
                />
              </div>
            ))}
            <GoalGoes state={state} at={state.steps.length} busy={busy} send={send} />
            {waitingOn && <Waiting context={waitingOn} />}
            <BackToVideo state={state} />
            {state.status === "lesson" && here && phaseOf(here) === "done" && goalInHand(state)?.answer !== null && (
              <Pending busy={busy} stopped={state.stoppedFor} onResume={() => send({ type: "resume" })} />
            )}
            {state.status === "closed" && <Close state={state} busy={busy} send={send} outcomeHref={outcomeHref} />}
            <p className="border-t border-rule-soft pt-3 font-mono text-caption text-ink-faint">↵ Enter moves on · Shift+Enter for a new line</p>
          </main>
        </div>
      )}
      {waitingOn && state.status !== "lesson" && state.status !== "closed" && <Waiting context={waitingOn} className="mt-6" />}
      {error && (
        <p role="alert" className="mt-4 text-small text-ink-soft">
          {error}
        </p>
      )}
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

type StepProps = {
  state: UntangleState;
  step: UntangleStep;
  index: number;
  drafts: UntangleDrafts["fields"];
  live: boolean;
  busy: boolean;
  send: (e: UntangleEvent) => void;
};

function StepView({ state, step, index, drafts, live, busy, send }: StepProps) {
  const stop = currentRoute(state).find((s) => s.key === step.stopKey);
  const phase = phaseOf(step);
  const [hunch, setHunch] = useDraft(state.id, index, "hunch", drafts.hunch ?? "");
  const again = anotherGo(state, index);
  const detour = detourAt(state, index);
  return (
    <section aria-label={`${stop?.label ?? step.stopKey}: step`} className={cn("space-y-6 border-t border-rule-soft pt-5", !live && "opacity-80")}>
      {detour && (
        <p className="text-ui text-ink-soft">
          {detour.kind === "into"
            ? `Let's step down first: ${stop?.label ?? "a foundation"}${detour.need ? ` (${detour.need})` : ""} sits underneath ${detour.from}. Then we'll come back up.`
            : `Back to ${stop?.label}, with ${detour.foundation} under you now.`}
        </p>
      )}
      {step.recheck ? (
        <div>
          <p className="eyebrow">One more check · {stop?.label}</p>
          <p className="mt-1 text-ui text-ink-soft">
            {state.steps[index - 1]?.reported ? "Thanks for flagging that one. It won't count. Here's a fresh question on the same idea." : "Same idea, a fresh question, while it's fresh."}
          </p>
        </div>
      ) : again ? (
        <div>
          <p className="eyebrow">Another go · {stop?.label}</p>
          <p className="mt-1 text-ui text-ink-soft">{step.angle ? ANGLE_LINE[step.angle] : "Let's come at it another way."}</p>
        </div>
      ) : (
      <div>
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
      {step.teaching && !step.recheck && <TeachingView step={step} />}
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
function ReportProblem({ step, about, busy, send }: { step: number; about: ProblemAbout; busy: boolean; send: (e: UntangleEvent) => void }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [reason, setReason] = useState<ProblemReason>(about === "teaching" ? "teaching-wrong" : "unclear");
  const [note, setNote] = useState("");
  if (sent) return <p className="mt-2 text-caption text-ink-faint">Thanks, that&apos;s noted.</p>;
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 text-caption text-ink-faint underline-offset-2 hover:text-ink-soft hover:underline">
        Report a problem
      </button>
    );
  const submit = () => {
    send({ type: "report", step, about, reason, note });
    setSent(true);
  };
  return (
    <form
      className="mt-3 space-y-3 rounded-[var(--radius-control)] border border-rule-soft p-3"
      aria-label={`Report a problem with this ${about}`}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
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

function TeachingView({ step }: { step: UntangleStep }) {
  const t = step.teaching!;
  return (
    <div>
      <p className="text-small italic text-ink-soft">{t.resolution}</p>
      <p className="display mt-3 text-display">{t.fact}</p>
      <p className="mt-1 text-ui text-ink-soft">{t.because}</p>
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
    </div>
  );
}

function CheckView({ state, step, index, drafts, live, busy, send }: StepProps) {
  const phase = phaseOf(step);
  const j = step.judgement;
  const set = choiceSet(step.teaching!.check);
  return (
    <div>
      <p className="eyebrow">{set ? "Check · pick one" : step.ownWords ? "Check · in your own words" : "Check · in your words"}</p>
      <p className="display mt-1 text-lead">{step.teaching!.check.question}</p>
      {phase === "check" && live ? (
        set ? (
          <OptionCheckForm state={state} step={step} index={index} drafts={drafts} busy={busy} send={send} />
        ) : (
          <CheckForm state={state} step={step} index={index} drafts={drafts} busy={busy} send={send} />
        )
      ) : set && step.check?.pick !== undefined ? (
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
        <div className="mt-4 space-y-2" role="status">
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
    <div className="mt-3 space-y-4">
      <textarea autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={onEnter(() => void submit())} rows={3} placeholder="A sentence or two." className={field} />
      <ThinkingBox id={`thinking-${step.factSlug}`} voice={voice} value={thinking} onChange={setThinking} onEnter={() => void submit()} />
      <GutCheck gut={gut} onChange={setGut} />
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" disabled={moving || answer.trim().length < 2} onClick={() => void submit()}>
          {moving ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
          Submit
        </Button>
        <Button variant="ghost" disabled={moving} onClick={() => void dontKnow()}>
          I don&apos;t know
        </Button>
      </div>
      <ControlRow controls={CONTROLS} disabled={moving} onPress={(c) => void control(c)} />
    </div>
  );
}

/** The Gut Check: optional, given before the verdict. */
function GutCheck({ gut, onChange }: { gut: Gut | null; onChange: (g: Gut | null) => void }) {
  return (
    <fieldset>
      <legend className="eyebrow">
        Gut check <span className="normal-case tracking-normal text-ink-faint">· optional</span>
      </legend>
      <div className="mt-1 flex gap-2" role="radiogroup">
        {GUTS.map((g) => (
          <button
            key={g.id}
            type="button"
            role="radio"
            aria-checked={gut === g.id}
            onClick={() => onChange(gut === g.id ? null : g.id)}
            className={cn("rounded-full border px-3 py-1 text-small transition-colors", gut === g.id ? "border-ink bg-paper-sunk text-ink" : "border-rule text-ink-soft hover:border-ink-faint")}
          >
            {g.label}
          </button>
        ))}
      </div>
    </fieldset>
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
}: {
  options: string[];
  chosen: number | null | undefined;
  right?: number | null;
  disabled: boolean;
  onChoose?: (i: number) => void;
}) {
  return (
    <div role="radiogroup" className="mt-3 grid gap-2">
      {options.map((o, i) => (
        <button
          key={`${i}-${o}`}
          type="button"
          role="radio"
          aria-checked={chosen === i}
          disabled={disabled}
          onClick={() => onChoose?.(i)}
          className={cn(
            "rounded-[var(--radius-control)] border px-3 py-2 text-left text-ui transition-colors",
            chosen === i ? "border-ink bg-paper-sunk" : "border-rule",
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
function HunchOptions({ options, busy, send }: { options: string[]; busy: boolean; send: (e: UntangleEvent) => void }) {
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
    send({ type: "answer", answer: "", thinking: latest.current, gut, pick });
  };
  const control = async (c: LearnerControl) => {
    await voice.stop();
    send({ type: "control", control: c });
  };
  const moving = busy || voice.status === "transcribing";
  const afterMiss = afterAMiss(state, index);
  return (
    <div className="mt-3 space-y-4">
      {afterMiss && <p className="text-small text-ink-soft">{LISTENING_NOTE}</p>}
      <OptionList options={set.options.map((o) => o.text)} chosen={chosen} disabled={moving || !!shown} onChoose={(i) => setChosen(chosen === i ? null : i)} />
      <GutCheck gut={gut} onChange={setGut} />
      <ThinkingBox id={`thinking-${step.factSlug}`} voice={voice} value={thinking} onChange={setThinking} onEnter={() => chosen !== null && void answer(chosen)} />
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" disabled={moving || chosen === null} onClick={() => chosen !== null && void answer(chosen)}>
          {moving ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
          Submit
        </Button>
        <Button variant="ghost" disabled={moving} onClick={() => void answer(null)}>
          I don&apos;t know
        </Button>
      </div>
      {shown && (
        <div className="space-y-2" role="status">
          <p className="flex items-center gap-2">
            <VerdictGlyph v={shown.verdict} />
            <span className="display text-display">{VERDICT[shown.verdict]}</span>
          </p>
          {shown.reply && <p className="text-ui leading-relaxed">{shown.reply}</p>}
        </div>
      )}
      <ControlRow controls={CONTROLS} disabled={moving} onPress={(c) => void control(c)} />
    </div>
  );
}

/** The thinking box: spoken words land here as they're heard, and it stays editable throughout. */
function ThinkingBox({ id, voice, value, onChange, onEnter: go }: { id: string; voice: ReturnType<typeof useThinkingOutLoud>; value: string; onChange: (t: string) => void; onEnter: () => void }) {
  return (
    <div>
      <label className="eyebrow" htmlFor={id}>
        Thinking out loud <span className="normal-case tracking-normal text-ink-faint">· optional</span>
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onEnter(go)}
        rows={3}
        placeholder="Talk it through, however rough. Or type it."
        className={cn(field, "mt-1")}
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

/** One contrast question for a wrong idea, then the fix on the spot. With options, the pick reads it: right broke the idea, anything else held it. */
function ContrastView({ state, step, live, busy, send }: { state: UntangleState; step: UntangleStep; live: boolean; busy: boolean; send: (e: UntangleEvent) => void }) {
  const [text, setText] = useState("");
  const c = step.contrast!;
  const submit = () => text.trim() && send({ type: "contrast-answer", text });
  const options = c.options?.length ? c.options : null;
  return (
    <div className="mt-3 border-l-2 border-rule pl-3">
      <p className="eyebrow">{options ? "Try this one · pick one" : "Try this one"}</p>
      <p className="text-ui">{c.question}</p>
      {c.answer === null && live && phaseOf(step) === "contrast" ? (
        options ? (
          <ContrastOptionsForm state={state} step={step} options={options} busy={busy} send={send} />
        ) : (
          <div className="mt-2 space-y-2">
            <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onEnter(submit)} rows={2} placeholder="Whatever comes to mind." className={field} />
            <Button disabled={busy || !text.trim()} onClick={submit}>
              {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
              Answer
            </Button>
            <ControlRow controls={AWAY} disabled={busy} onPress={(control) => send({ type: "control", control })} />
          </div>
        )
      ) : c.answer === null && (step.movedOn || step.lost) ? (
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
function ContrastOptionsForm({ state, step, options, busy, send }: { state: UntangleState; step: UntangleStep; options: string[]; busy: boolean; send: (e: UntangleEvent) => void }) {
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
    <div className="mt-2 space-y-3">
      <p className="text-small text-ink-soft">{LISTENING_NOTE}</p>
      <OptionList options={options} chosen={chosen} disabled={moving} onChoose={(i) => setChosen(chosen === i ? null : i)} />
      <ThinkingBox id={`contrast-thinking-${step.factSlug}`} voice={voice} value={thinking} onChange={setThinking} onEnter={() => chosen !== null && void answer(chosen)} />
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={moving || chosen === null} onClick={() => chosen !== null && void answer(chosen)}>
          {moving ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
          Answer
        </Button>
        <Button variant="ghost" disabled={moving} onClick={() => void answer(null)}>
          I don&apos;t know
        </Button>
      </div>
      <ControlRow controls={AWAY} disabled={moving} onPress={(c) => void control(c)} />
    </div>
  );
}

/** The goes at explaining the goal asked after `at` steps: the learner's words, then what Broadly made of them. */
function GoalGoes({ state, at, busy, send }: { state: UntangleState; at: number; busy: boolean; send: (e: UntangleEvent) => void }) {
  const goes = (state.goal ?? []).filter((g) => g.afterStep === at);
  if (!goes.length) return null;
  const inHand = goalInHand(state);
  return goes.map((g, i) => <GoalGo key={i} state={state} go={g} live={g === inHand && state.status === "lesson"} busy={busy} send={send} />);
}

function GoalGo({ state, go, live, busy, send }: { state: UntangleState; go: NonNullable<UntangleState["goal"]>[number]; live: boolean; busy: boolean; send: (e: UntangleEvent) => void }) {
  const [text, setText] = useState("");
  const submit = () => text.trim() && send({ type: "explain-goal", text });
  return (
    <section className="border-t border-rule-soft pt-6">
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
function Close({ state, busy, send, outcomeHref }: { state: UntangleState; busy: boolean; send: (e: UntangleEvent) => void; outcomeHref: string }) {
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
      <Link href={outcomeHref} className="mt-5 inline-flex text-small text-ink-soft underline underline-offset-2 hover:text-ink">
        Back to the outcome
      </Link>
    </section>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lightbulb, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Gut, Verdict } from "@/lib/learning/schemas";
import { NUTSHELL_MAX_CHARS } from "@/lib/learning/nutshell";
import type { PracticeEvent, PracticeItemView, PracticeMode, PracticeView } from "@/lib/learning/practice";
import { AdditionLine } from "@/components/you/addition-line";
import { Waiting } from "@/components/ui/waiting";
import type { WaitContext } from "@/components/ui/waiting-lines";

/** Plain calls about the answer, never the learner. No ticks, crosses or red. */
const VERDICT: Record<Verdict, string> = { it: "That's it.", partly: "Partly.", notquite: "Not quite.", edge: "That's the edge." };
const MODE_LABEL: Record<PracticeMode, string> = { recall: "Recall", mistake: "Spot the mistake", discrimination: "Tell apart", composition: "Chain", nutshell: "Nutshell" };
const HINT_LABEL: string[] = ["A nudge", "A narrower nudge", "Show a worked step"];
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

const phase = (item: PracticeItemView) => (!item.problem ? "setting" : !item.answer ? "answer" : !item.judgement ? "judging" : "done");

/** What the learner waits on after sending `event`: the line the waiting indicator says. A hint is instant. */
export function practiceWait(event: PracticeEvent, view: PracticeView): WaitContext | null {
  if (event.type === "answer") return "judging";
  if (event.type === "start") return "problem";
  if (event.type === "resume") {
    const last = view.items.at(-1);
    return last && phase(last) === "judging" ? "judging" : "problem";
  }
  return null;
}

/**
 * A Practice Session as a stack: earlier problems stay above, dimmed; the next
 * arrives after a verdict. A problem names no concept or Fact until its
 * verdict. The close is one teachable moment.
 */
export function PracticeSession({ initial, outcomeHref, backLabel = "Back to the outcome" }: { initial: PracticeView; outcomeHref: string; backLabel?: string }) {
  const [state, setState] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [waitingOn, setWaitingOn] = useState<WaitContext | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = async (event: PracticeEvent) => {
    if (busy) return;
    setBusy(true);
    setWaitingOn(practiceWait(event, state));
    setError(null);
    const res = await fetch(`/api/practice/${state.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ event }) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { state?: PracticeView; error?: string } | null;
    setBusy(false);
    setWaitingOn(null);
    if (!res?.ok || !body?.state) return setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
    setState(body.state);
  };

  const live = state.status === "open" ? state.items.length - 1 : -1;
  useEffect(() => {
    document.getElementById(`problem-${live}`)?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [live]);
  const last = state.items.at(-1);
  const waiting = state.status === "open" && (!last || phase(last) === "setting" || phase(last) === "judging" || phase(last) === "done");

  return (
    <div className="mx-auto max-w-2xl px-4 pb-40 pt-4 sm:px-8">
      <Link href={outcomeHref} className="inline-flex items-center gap-1 text-small text-ink-soft hover:text-ink">
        <ArrowLeft className="size-3.5" aria-hidden /> {backLabel}
      </Link>
      <div className="mb-6 mt-4 border-b border-rule-soft pb-3">
        <p className="eyebrow">Practice</p>
        <h1 className="display mt-1 text-display-lg">{state.outcomeLabel}</h1>
        {/* Where the learner came from. */}
        <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5" data-origin>
          <span className="eyebrow">{state.origin.eyebrow}</span>
          <span className="text-small text-ink-soft">{state.origin.line}</span>
        </p>
      </div>
      <div className="sticky top-0 z-10 -mx-4 mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-rule-soft bg-paper/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <ModeRail modes={state.modes} current={state.status === "open" ? state.items.at(-1)?.mode ?? state.modes[0] ?? null : null} />
        <LightingMap nodes={state.map} />
      </div>

      <div className="space-y-10">
        {state.items.map((item, i) => (
          <section
            key={i}
            id={`problem-${i}`}
            aria-label={`Problem ${i + 1}`}
            data-past={i !== live || undefined}
            className={cn("scroll-mt-20 transition-opacity duration-500", i !== live && "opacity-55 hover:opacity-100 focus-within:opacity-100")}
          >
            <ProblemView sessionId={state.id} index={i} item={item} live={i === live} busy={busy} send={send} onKept={setState} />
          </section>
        ))}
        {waiting && <Pending busy={busy} stopped={state.stoppedFor} onResume={() => send({ type: "resume" })} />}
        {waitingOn && <Waiting context={waitingOn} />}
        {state.status === "closed" && (
          <section aria-label="Where this leaves you" className="border-t border-rule-soft pt-8">
            {state.moment && (
              <>
                <p className="display text-lead">{state.moment.lean}</p>
                <p className="mt-1 text-ui text-ink-soft">{state.moment.start}</p>
              </>
            )}
            {state.closedIdle && <p className="text-ui text-ink-soft">This session closed itself after a while away. Everything you answered is kept.</p>}
            {state.from === "straight" && (
              <p className="mt-2 text-small text-ink-soft">When you start an Untangle here, it begins where your answers stopped landing.</p>
            )}
            {state.offer && <CloseOfferView view={state} onAnswered={setState} />}
            <Link href={outcomeHref} className="mt-5 inline-flex text-small text-ink-soft underline underline-offset-2 hover:text-ink">
              {backLabel}
            </Link>
          </section>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-4 text-small text-ink-soft">
          {error}
        </p>
      )}
    </div>
  );
}

const listed = (labels: string[]) => (labels.length <= 1 ? (labels[0] ?? "") : `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`);

/**
 * The close's offer. Demonstrated is offered, never given: only what the
 * learner ticks moves. A wrong idea holding a concept back is said, not
 * named. "Another pass?" is unticked until they choose it.
 */
function CloseOfferView({ view, onAnswered }: { view: PracticeView; onAnswered: (v: PracticeView) => void }) {
  const offer = view.offer!;
  const [chosen, setChosen] = useState<Record<string, boolean>>(() => Object.fromEntries(offer.demonstrated.map((o) => [o.key, true])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (view.offerAnswer) {
    const label = (k: string) => [...offer.demonstrated, ...offer.anotherPass].find((o) => o.key === k)?.label ?? k;
    const shown = view.offerAnswer.demonstrated.map(label);
    const passes = view.offerAnswer.anotherPass.map(label);
    return (
      <div className="mt-6 space-y-1 text-ui text-ink-soft">
        {shown.length > 0 && <p>{`${listed(shown)} now shows as demonstrated.`}</p>}
        {passes.length > 0 && <p>{`${listed(passes)} is back to engaged, ready for another pass.`}</p>}
        {!shown.length && !passes.length && <p>Left as it was. It&apos;ll come round again.</p>}
      </div>
    );
  }

  const answer = async (take: boolean) => {
    setBusy(true);
    setError(null);
    const pick = (list: { key: string }[]) => (take ? list.filter((o) => chosen[o.key]).map((o) => o.key) : []);
    const res = await fetch(`/api/practice/${view.id}/offer`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ demonstrated: pick(offer.demonstrated), anotherPass: pick(offer.anotherPass) }),
    }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { state?: PracticeView; error?: string } | null;
    setBusy(false);
    if (!res?.ok || !body?.state) return setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
    onAnswered(body.state);
  };
  const toggle = (key: string) => setChosen((c) => ({ ...c, [key]: !c[key] }));
  const choices = [
    ...offer.demonstrated.map((o) => ({ key: o.key, text: `Call ${o.label} demonstrated?` })),
    ...offer.anotherPass.map((o) => ({ key: o.key, text: `Give ${o.label} another pass?` })),
  ];

  return (
    <div className="mt-6 space-y-3 rounded-[var(--radius-control)] border border-rule-soft bg-paper-raised p-4">
      {choices.length > 0 && (
        <ul className="space-y-2">
          {choices.map((c) => (
            <li key={c.key}>
              <label className="flex items-start gap-2 text-ui">
                <input type="checkbox" className="mt-1" checked={!!chosen[c.key]} onChange={() => toggle(c.key)} disabled={busy} />
                <span>{c.text}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
      {offer.demonstrated.length > 0 && <p className="text-small text-ink-soft">Every idea you&apos;ve met there came back after a gap, and you put it to work. Your call.</p>}
      {offer.heldBack.map((o) => (
        <p key={o.key} className="text-small text-ink-soft">
          {o.label} is nearly there, but a wrong idea is still in the way. Clear it up and the offer comes round.
        </p>
      ))}
      {choices.length > 0 && (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => answer(true)} disabled={busy}>
            {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null} That&apos;s right
          </Button>
          <Button size="sm" variant="ghost" onClick={() => answer(false)} disabled={busy}>
            Not now
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-small text-ink-soft">
          {error}
        </p>
      )}
    </div>
  );
}

const MODES: PracticeMode[] = ["recall", "mistake", "discrimination", "composition"];

/** Recall → Spot the mistake → Tell apart → Chain: where the practice is going, the live problem's mode current. A Nutshell ends the rail when the session has one. */
function ModeRail({ modes, current }: { modes: PracticeMode[]; current: PracticeMode | null }) {
  const rail: PracticeMode[] = modes.includes("nutshell") ? [...MODES, "nutshell"] : MODES;
  return (
    <ol aria-label="Modes" className="flex items-center gap-1.5 text-small">
      {rail.map((m, i) => {
        const inSession = modes.includes(m);
        return (
          <li key={m} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden className="h-px w-4 bg-rule" />}
            <span
              aria-current={m === current ? "step" : undefined}
              className={cn(
                "rounded-full border px-2.5 py-0.5 transition-colors",
                m === current ? "border-ink bg-paper-sunk text-ink" : inSession ? "border-rule text-ink-soft" : "border-rule-soft text-ink-faint",
              )}
            >
              {MODE_LABEL[m]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** One node per concept in the session: dark and unnamed until a problem on it has its verdict, then lit. */
function LightingMap({ nodes }: { nodes: PracticeView["map"] }) {
  if (!nodes.length) return null;
  return (
    <ul aria-label="Concepts met" className="flex flex-wrap items-center gap-1.5">
      {nodes.map((n, i) => (
        <li
          key={n.label ?? `dark-${i}`}
          data-lit={n.lit}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-2 py-0.5 text-caption transition-colors duration-700",
            n.lit === "dark" ? "text-ink-faint" : n.lit === "held" ? "bg-living-wash text-ink" : "bg-paper-sunk text-ink-soft",
          )}
        >
          <span aria-hidden className={cn("size-2 rounded-full", n.lit === "dark" ? "border border-rule" : n.lit === "held" ? "bg-living" : "bg-ink-faint")} />
          {n.label ?? <span className="sr-only">Not met yet</span>}
        </li>
      ))}
    </ul>
  );
}

function Pending({ busy, stopped, onResume }: { busy: boolean; stopped: PracticeView["stoppedFor"]; onResume: () => void }) {
  if (stopped === "ceiling")
    return (
      <div className="space-y-2">
        <p className="text-ui text-ink-soft">This session has used its share of today&apos;s room. Every answer so far is kept; pick it up when there&apos;s room again.</p>
        <Button variant="secondary" disabled={busy} onClick={onResume}>
          Try again
        </Button>
      </div>
    );
  // While a call runs, the session's Waiting line speaks instead.
  if (busy) return null;
  return (
    <div className="flex items-center gap-2 text-ui text-ink-soft">
      <span>Waiting on Broadly.</span>
      <Button variant="ghost" size="sm" onClick={onResume}>
        Carry on
      </Button>
    </div>
  );
}

function ProblemView({
  sessionId,
  index,
  item,
  live,
  busy,
  send,
  onKept,
}: {
  sessionId: string;
  index: number;
  item: PracticeItemView;
  live: boolean;
  busy: boolean;
  send: (e: PracticeEvent) => void;
  onKept: (v: PracticeView) => void;
}) {
  const [answer, setAnswer] = useState("");
  const [thinking, setThinking] = useState("");
  const [gut, setGut] = useState<Gut | null>(null);
  if (!item.problem) return null;
  const p = phase(item);
  const submit = () => answer.trim().length > 1 && send({ type: "answer", answer, thinking, gut });
  const j = item.judgement;
  const nutshell = item.mode === "nutshell";
  return (
    <div>
      <p className="eyebrow">{MODE_LABEL[item.mode]}</p>
      {item.recent && p === "answer" && (
        <p className="mt-1 text-small text-ink-soft">You met this recently. We&apos;ll come back to this after a gap, so go on instinct.</p>
      )}
      {item.problem.worked && (
        <figure className="mt-2">
          <figcaption className="text-ui text-ink-soft">Someone worked it out like this:</figcaption>
          <blockquote className="mt-2 border-l-2 border-rule pl-3">
            <ol className="list-decimal space-y-1.5 pl-5 text-ui leading-relaxed">
              {item.problem.worked.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </blockquote>
        </figure>
      )}
      <p className={cn("display text-lead", item.problem.worked ? "mt-4" : "mt-1")}>{item.problem.question}</p>

      {/* The hint ladder: one rung per request, ending in a worked step. Never a penalty. */}
      {item.rung > 0 && (
        <ol className="mt-3 space-y-1.5 border-l-2 border-dusk/40 pl-3" aria-label="Hints so far">
          {item.problem.hints.slice(0, item.rung).map((h, i) => (
            <li key={i} className="text-small text-ink-soft">
              <span className="text-caption text-ink-faint">{i === 2 && !item.problem?.worked ? "Worked step · " : "Hint · "}</span>
              {h}
            </li>
          ))}
        </ol>
      )}

      {p === "answer" && live ? (
        <div className="mt-4 space-y-4">
          <textarea autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={onEnter(submit)} rows={3} placeholder={nutshell ? "One sentence, your words." : item.mode === "mistake" ? "What's wrong, and how you'd put it right." : "A sentence or two."} className={field} />
          <div>
            <label className="eyebrow" htmlFor="practice-thinking">
              Thinking out loud <span className="normal-case tracking-normal text-ink-faint">· optional</span>
            </label>
            <textarea
              id="practice-thinking"
              value={thinking}
              onChange={(e) => setThinking(e.target.value)}
              onKeyDown={onEnter(submit)}
              rows={2}
              placeholder="How you got there, however rough."
              className={cn(field, "mt-1")}
            />
          </div>
          <fieldset>
            <legend className="eyebrow">
              Gut check <span className="normal-case tracking-normal text-ink-faint">· optional</span>
            </legend>
            <div className="mt-1 flex flex-wrap gap-2" role="radiogroup">
              {GUTS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="radio"
                  aria-checked={gut === g.id}
                  onClick={() => setGut(gut === g.id ? null : g.id)}
                  className={cn("rounded-full border px-3 py-1 text-small transition-colors", gut === g.id ? "border-ink bg-paper-sunk text-ink" : "border-rule text-ink-soft hover:border-ink-faint")}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" disabled={busy || answer.trim().length < 2} onClick={submit}>
              {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
              Submit
            </Button>
            {nutshell ? null : item.rung < 3 ? (
              <Button variant="secondary" disabled={busy} onClick={() => send({ type: "hint" })}>
                <Lightbulb className="size-3.5" aria-hidden /> {item.problem.worked && item.rung === 2 ? "Point to the step" : HINT_LABEL[item.rung]}
              </Button>
            ) : (
              <span className="text-caption text-ink-faint">That&apos;s the last step of the ladder. Answer when you&apos;re ready.</span>
            )}
            <Button variant="ghost" disabled={busy} onClick={() => send({ type: "answer", answer: "", thinking, gut: null, dontKnow: true })}>
              I don&apos;t know
            </Button>
          </div>
        </div>
      ) : (
        item.answer &&
        !item.answer.dontKnow && (
          <p className="mt-3 text-ui text-ink-soft">
            <span className="text-ink-faint">You said: </span>“{item.answer.answer}”
          </p>
        )
      )}

      {j && (
        <div className="mt-4 space-y-2" role="status">
          <p className="display text-display">{VERDICT[j.verdict]}</p>
          {j.verdict === "edge" ? <p className="text-ui text-ink-soft">That&apos;s new ground, which is useful to know.</p> : <p className="text-ui leading-relaxed">{j.reply}</p>}
          {j.verdict === "partly" && (j.held.length > 0 || j.missing.length > 0) && (
            <p className="text-ui text-ink-soft">
              {j.held.join(" ")} {j.missing.join(" ")}
            </p>
          )}
          {j.creditedMove && <p className="text-small text-ink-soft">One move worth keeping: {j.creditedMove}.</p>}
          {item.rung > 0 && j.verdict === "it" && <p className="text-small text-ink-soft">You got there with a little help, and that holds all the same. It&apos;ll come back on a fresh example after a gap.</p>}
          {item.target && (
            <p className="text-small text-ink-soft">
              <span className="text-caption text-ink-faint">{`This was ${item.target.conceptLabel} · `}</span>
              {item.target.statement}
            </p>
          )}
          {j.contextAddition && j.additionStatus && (
            <AdditionLine from={{ kind: "practice", id: sessionId, index }} text={j.contextAddition} status={j.additionStatus} additionId={j.additionId ?? null} />
          )}
          {item.keep && item.answer && <KeepNutshell sessionId={sessionId} answer={item.answer.answer} kept={item.keep.kept} onKept={onKept} />}
          {item.wrote && <WhatThisWrote wrote={item.wrote} />}
        </div>
      )}
    </div>
  );
}

/** One tap keeps a Nutshell that landed. An answer too long to keep is cut down first, by the learner. */
function KeepNutshell({ sessionId, answer, kept, onKept }: { sessionId: string; answer: string; kept: boolean; onKept: (v: PracticeView) => void }) {
  const tooLong = answer.trim().length > NUTSHELL_MAX_CHARS;
  const [shortened, setShortened] = useState(answer.trim());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (kept) return <p className="text-small text-ink-soft">Kept. It&apos;s on your map now, yours to change.</p>;

  const keep = async () => {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/practice/${sessionId}/nutshell`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(tooLong ? { shortened } : {}) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { state?: PracticeView; error?: string } | null;
    setBusy(false);
    if (!res?.ok || !body?.state) return setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
    onKept(body.state);
  };
  return (
    <div className="space-y-2">
      {tooLong && (
        <label className="block text-small text-ink-soft">
          {`A kept nutshell holds up to ${NUTSHELL_MAX_CHARS} characters, so trim it to keep it.`}
          <textarea value={shortened} onChange={(e) => setShortened(e.target.value)} rows={3} className={cn(field, "mt-1")} />
        </label>
      )}
      <Button size="sm" variant="secondary" disabled={busy || (tooLong && (!shortened.trim() || shortened.trim().length > NUTSHELL_MAX_CHARS))} onClick={keep}>
        {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null} Keep as your nutshell
      </Button>
      {error && (
        <p role="alert" className="text-small text-ink-soft">
          {error}
        </p>
      )}
    </div>
  );
}

/** The evidence an answer wrote, one entry per target Fact, behind a quiet link. */
function WhatThisWrote({ wrote }: { wrote: NonNullable<PracticeItemView["wrote"]> }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="text-caption text-ink-faint underline-offset-2 hover:text-ink-soft hover:underline">
        {open ? "Hide what this wrote" : "What this wrote"}
      </button>
      {open && (
        <dl className="mt-2 space-y-2 font-mono text-caption text-ink-faint">
          {wrote.map((e) => (
            <div key={e.fact} className="grid grid-cols-[8rem_1fr] gap-x-3">
              {(
                [
                  ["fact", e.fact],
                  ["mode", e.mode],
                  ["verdict", e.verdict],
                  ["gut check", e.gut ?? "not given"],
                  ["hint rung", String(e.hintRung)],
                  ["recent", e.recent ? "yes, after a gap next time" : "no"],
                  ["came to mind unprompted", e.cameToMindUnprompted ? "yes" : "no"],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt>{k}</dt>
                  <dd className="text-ink-soft">{v}</dd>
                </div>
              ))}
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

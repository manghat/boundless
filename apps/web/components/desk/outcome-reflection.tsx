"use client";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  canSayNotQuite,
  confirmable,
  followUpPrompt,
  openTray,
  showsStartingPoint,
  slotOptions,
  type ArticulationEvent,
  type ArticulationState,
  type Familiarity,
  type SlotTray,
} from "@/lib/learning/articulation";
import { KIND_WORDS, PURPOSE_OPTIONS, slotSentence, type PurposeOption, type SentencePart } from "@/lib/learning/outcome-statement";

const STARTS: { id: Familiarity; label: string }[] = [
  { id: "new", label: "New to me" },
  { id: "heard-of-it", label: "I know some of this" },
  { id: "used-it", label: "I've used it" },
  { id: "teach-it", label: "I could teach it" },
];

const pill = (on: boolean) =>
  cn(
    "inline-flex min-h-7 items-center gap-1 rounded-md border px-2.5 py-1 text-left text-small leading-snug",
    "transition-[background,border-color,color,transform] duration-200 active:scale-[0.97]",
    on ? "border-living bg-living-wash text-ink" : "border-rule bg-paper-raised text-ink-soft hover:border-ink-faint hover:text-ink",
  );

/**
 * The Outcome Reflection (spec #254) as Learner Home shows it: one tentative
 * sentence whose parts are slots, the tray for the next open part under it,
 * the starting point and kind once Shown By is in, and That's it / Not quite.
 * Not quite asks which part is off, or the kind-tension guess takes the place
 * of "Close?" (#258); never both. Presentational: the articulation engine
 * holds the state, and `send` feeds it events.
 */
export function OutcomeReflection({
  state,
  send,
  onOpen,
  onEditWords,
  opening,
  error,
}: {
  state: ArticulationState;
  send: (e: ArticulationEvent) => void;
  onOpen: () => void;
  /** Tapping the capability slot goes back to the learner's words. */
  onEditWords?: () => void;
  opening: boolean;
  error: string | null;
}) {
  const auto = openTray(state);
  const [tray, setTray] = useState<SentencePart | null | "auto">("auto");
  const open = tray === "auto" ? auto : tray;
  const confirmed = state.status === "confirmed";
  const asking = followUpPrompt(state);
  const sentence = slotSentence({ capability: state.capability, purpose: state.purpose, purposeSkipped: state.purposeAnswer === "skipped", shownBy: state.shownBy }, "second");
  // The follow-up question takes the place of "Close?".
  const segments = confirmed || asking ? sentence.segments.map((s, i, all) => (i === all.length - 1 && s.type === "text" ? { ...s, text: "." } : s)) : sentence.segments;
  const ready = confirmable(state);

  const tap = (part: SentencePart) => {
    if (confirmed || asking?.type === "tension") return;
    if (asking?.type === "which-part") return sendAndFollow({ type: "reopen", part });
    // Before the follow-up, the capability is the learner's own words above; after it, they edit it freely here.
    if (part === "capability" && state.followUp === "unused") return onEditWords?.();
    if (part === "shownBy" && !state.drafts) return;
    setTray(open === part ? null : part);
  };
  const sendAndFollow = (e: ArticulationEvent) => {
    setTray("auto");
    send(e);
  };

  return (
    <div className="rounded-xl border border-rule-soft bg-paper-raised p-4 sm:p-5" aria-live="polite">
      <p className="display text-lead leading-relaxed text-ink">
        {segments.map((s, i) =>
          s.type === "text" ? (
            <span key={i}>
              {s.text.endsWith("Close?") ? (
                <>
                  {s.text.slice(0, -"Close?".length)}
                  <span className="text-ink-soft">Close?</span>
                </>
              ) : (
                s.text
              )}
            </span>
          ) : (
            <Slot key={i} value={s.value} placeholder={s.placeholder} active={open === s.part} locked={confirmed || asking?.type === "tension"} beckon={asking?.type === "which-part"} onTap={() => tap(s.part)} />
          ),
        )}
      </p>

      {!confirmed && (
        <div className="mt-3 empty:hidden">
          {open === "purpose" && (
            <PurposeTray
              state={state}
              onPick={(option) => sendAndFollow({ type: "purpose", purpose: { option } })}
              onWords={(words) => sendAndFollow({ type: "purpose", purpose: { words } })}
              onSkip={() => sendAndFollow({ type: "purpose-skipped" })}
            />
          )}
          {open === "shownBy" && (
            <SlotTrayView
              tray={slotOptions(state, "shownBy")}
              legend="How would you know you’ve got it?"
              placeholder="walking a friend through it…"
              onPick={sendAndFollow}
              onWords={(words) => sendAndFollow({ type: "shown-by-own", words })}
              ownWordsOn={state.shownBySource === "own-words"}
            />
          )}
          {open === "capability" && (
            <SlotTrayView
              tray={slotOptions(state, "capability")}
              legend="What would you like to be able to do?"
              placeholder="Explain to my team why…"
              onPick={sendAndFollow}
              onWords={(words) => sendAndFollow({ type: "capability-own", words })}
            />
          )}
        </div>
      )}

      {!confirmed && state.shownBy && state.kind && (
        <p className="mt-3">
          <span className="inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full border border-rule-soft px-2 text-caption text-ink-soft">
            <span className="sr-only">Kind: </span>
            <span className="text-ink">{KIND_WORDS[state.kind]}</span>
          </span>
        </p>
      )}

      {!confirmed && showsStartingPoint(state) && (
        <div role="radiogroup" aria-label="Where you're starting" className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-small text-ink-soft">Starting from</span>
          {STARTS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={state.startingPoint === s.id}
              onClick={() => send({ type: "starting-point", familiarity: s.id })}
              className={pill(state.startingPoint === s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {confirmed ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={onOpen} disabled={opening}>
            {opening ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
            Open this outcome
          </Button>
          <button type="button" onClick={() => send({ type: "change" })} disabled={opening} className="text-small text-ink-faint underline-offset-2 hover:text-ink hover:underline">
            Change something
          </button>
          {error && (
            <p role="alert" className="basis-full text-small text-ink-soft">
              {error}
            </p>
          )}
        </div>
      ) : asking?.type === "tension" ? (
        <div className="mt-4 rounded-md bg-paper-sunk/60 p-3">
          <p className="text-small text-ink-soft">{asking.question}</p>
          <div className="mt-2 grid max-w-md grid-cols-2 gap-2">
            <Button size="sm" variant="secondary" onClick={() => sendAndFollow({ type: "tension-keep" })}>
              {asking.keep}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => sendAndFollow({ type: "tension-switch" })}>
              {asking.switchTo}
            </Button>
          </div>
        </div>
      ) : asking?.type === "which-part" ? (
        <p className="mt-4 text-small text-ink-soft">{asking.question}</p>
      ) : (
        <div className="mt-4">
          <div className="grid max-w-sm grid-cols-2 gap-2">
            <Button size="sm" disabled={!ready} onClick={() => send({ type: "thats-it", at: Date.now() })}>
              That’s it
            </Button>
            <Button
              size="sm"
              variant="secondary"
              aria-disabled={!canSayNotQuite(state)}
              className={cn(!canSayNotQuite(state) && "opacity-45")}
              onClick={() => canSayNotQuite(state) && sendAndFollow({ type: "not-quite" })}
            >
              Not quite
            </Button>
          </div>
          {!ready && state.purposeAnswer !== "open" && !state.reinferring && (
            <p className="mt-2 text-caption text-ink-faint">{state.shownBy ? "Tap a reason, or pick how you’d show it, to make it yours." : "Pick how you’d show it first."}</p>
          )}
        </div>
      )}
    </div>
  );
}

function Slot({ value, placeholder, active, locked, beckon, onTap }: { value: string | null; placeholder: string; active: boolean; locked: boolean; beckon: boolean; onTap: () => void }) {
  const filled = value !== null;
  return (
    // A span, not a button: buttons won't wrap inline with the sentence.
    <span
      role={locked ? undefined : "button"}
      tabIndex={locked ? undefined : 0}
      data-slot-empty={filled ? undefined : "true"}
      onClick={locked ? undefined : onTap}
      onKeyDown={locked ? undefined : (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onTap())}
      className={cn(
        "rounded-sm px-0.5 decoration-2 underline-offset-[5px] transition-colors",
        !locked && "cursor-pointer",
        filled ? "font-semibold text-ink" : "italic text-ink-faint underline decoration-dashed decoration-ink-faint/60",
        filled && !locked && "underline decoration-living/40 hover:decoration-living",
        active && "bg-living-wash decoration-living",
        // "Which part's off?": every part invites a tap.
        beckon && "bg-living-wash/50 decoration-living",
      )}
    >
      {value ?? placeholder}
    </span>
  );
}

function OwnWords({ placeholder, onUse, label = "In my words…", on = false }: { placeholder: string; onUse: (words: string) => void; label?: string; on?: boolean }) {
  const [words, setWords] = useState<string | null>(null);
  if (words === null)
    return (
      <button type="button" aria-pressed={on} onClick={() => setWords("")} className={cn(pill(on), "italic")}>
        {on && <Check className="size-3 shrink-0 text-living" strokeWidth={3} aria-hidden />}
        {label}
      </button>
    );
  return (
    <form
      className="flex w-full gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (words.trim().length >= 3) onUse(words.trim());
        setWords(null);
      }}
    >
      <input
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
        value={words}
        maxLength={200}
        onChange={(e) => setWords(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 rounded-md border border-rule bg-paper-raised px-2.5 py-1.5 text-small outline-none focus:border-living"
      />
      <Button type="submit" size="sm" variant="secondary" disabled={words.trim().length < 3}>
        Use this
      </Button>
    </form>
  );
}

function PurposeTray({ state, onPick, onWords, onSkip }: { state: ArticulationState; onPick: (o: PurposeOption) => void; onWords: (w: string) => void; onSkip: () => void }) {
  const p = state.purpose;
  return (
    <fieldset>
      <legend className="mb-2 text-small text-ink-soft">What’s it for?</legend>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(PURPOSE_OPTIONS) as PurposeOption[]).map((o) => {
          const on = Boolean(p && "option" in p && p.option === o);
          return (
            <button key={o} type="button" aria-pressed={on} onClick={() => onPick(o)} className={pill(on)}>
              {on && <Check className="size-3 shrink-0 text-living" strokeWidth={3} aria-hidden />}
              {PURPOSE_OPTIONS[o]}
            </button>
          );
        })}
        <OwnWords placeholder="I’m switching teams next month…" onUse={onWords} on={Boolean(p && "words" in p)} />
      </div>
      <button
        type="button"
        aria-pressed={state.purposeAnswer === "skipped"}
        onClick={onSkip}
        className={cn("mt-2 text-caption underline-offset-2 hover:underline", state.purposeAnswer === "skipped" ? "text-ink" : "text-ink-faint")}
      >
        No particular reason
      </button>
    </fieldset>
  );
}

/** A slot's tray: its options (drafts, or the round's alternatives) plus In my words…. */
function SlotTrayView({
  tray,
  legend,
  placeholder,
  onPick,
  onWords,
  ownWordsOn = false,
}: {
  tray: SlotTray;
  legend: string;
  placeholder: string;
  onPick: (e: ArticulationEvent) => void;
  onWords: (w: string) => void;
  ownWordsOn?: boolean;
}) {
  const head = <legend className="mb-2 text-small text-ink-soft">{legend}</legend>;
  if (tray.failed)
    return (
      <div className="text-small text-ink-soft">
        <p>
          I couldn’t draft those just now.{" "}
          {tray.retry && (
            <button type="button" onClick={() => onPick(tray.retry!)} className="text-ink underline underline-offset-2">
              Try again
            </button>
          )}
        </p>
        {tray.ownWords && (
          <div className="mt-2 flex">
            <OwnWords placeholder={placeholder} onUse={onWords} on={ownWordsOn} />
          </div>
        )}
      </div>
    );
  if (tray.loading)
    return (
      <fieldset aria-busy="true">
        {head}
        <div className="flex flex-wrap gap-1.5" aria-hidden>
          {[11, 14, 9].map((w) => (
            <span key={w} className="h-7 animate-pulse rounded-md bg-paper-sunk" style={{ width: `${w}rem` }} />
          ))}
        </div>
      </fieldset>
    );
  return (
    <fieldset>
      {head}
      <div className="flex flex-wrap gap-1.5">
        {tray.options.map((o) => (
          <button key={o.text} type="button" aria-pressed={o.on} onClick={() => onPick(o.event)} className={pill(o.on)}>
            {o.on && <Check className="size-3 shrink-0 text-living" strokeWidth={3} aria-hidden />}
            {o.text}
          </button>
        ))}
        {tray.ownWords && <OwnWords placeholder={placeholder} onUse={onWords} on={ownWordsOn} />}
      </div>
    </fieldset>
  );
}

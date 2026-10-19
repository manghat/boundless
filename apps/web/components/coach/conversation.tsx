"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUp, Eye, RotateCcw, Square } from "lucide-react";
import type { ChatStatus, UIMessage } from "ai";
import type { Challenge, MapNode, ProgressState } from "@/lib/learning/schemas";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { ChallengeBrief } from "./challenge-brief";
import { CoachText } from "./coach-text";
import { OPENING, PLACEHOLDER, STARTERS, type Starter } from "./copy";
import { CoachMark } from "./glyphs";
import { messageText } from "./storage";

export type AssessControls = {
  /** Enough has been said for a read to be worth doing. */
  canAssess: boolean;
  /** The learner has given plenty — make the button the obvious next move. */
  emphasise: boolean;
  /** A read exists for this conversation. */
  hasAssessment: boolean;
  /** …but the learner has said more since. */
  stale: boolean;
  onAssess: () => void;
  onPeek: () => void;
};

type Props = {
  challenge: Challenge;
  nodes: MapNode[];
  nodeStates?: Record<string, ProgressState>;
  messages: UIMessage[];
  status: ChatStatus;
  error: string | null;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onStartOver: () => void;
  assess: AssessControls;
  /** Focus the composer when it appears (desktop, when the panel opens). */
  focusComposer: boolean;
};

export function Conversation(props: Props) {
  const { challenge, nodes, nodeStates, messages, status, error, draft, onDraftChange, onSend, onStop, onRetry, onStartOver, assess } = props;
  const reduce = useReducedMotion();
  const busy = status === "submitted" || status === "streaming";
  const last = messages[messages.length - 1];
  const lastText = last ? messageText(last) : "";
  const thinking = status === "submitted" || (status === "streaming" && last?.role === "assistant" && !lastText);

  // The brief opens on a fresh conversation and folds away once you're talking.
  const [briefOpen, setBriefOpen] = useState(messages.length === 0);
  const hadMessages = useRef(messages.length > 0);
  useEffect(() => {
    if (messages.length > 0 && !hadMessages.current) setBriefOpen(false);
    hadMessages.current = messages.length > 0;
  }, [messages.length]);

  // Follow the conversation, unless the learner has scrolled up to reread.
  const scroller = useRef<HTMLDivElement>(null);
  // A fresh conversation starts at the top, on the challenge; a resumed one at the latest turn.
  const stick = useRef(messages.length > 0);
  const tick = messages.length * 100000 + lastText.length;
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, []);
  useEffect(() => {
    const el = scroller.current;
    if (!el || !stick.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [tick, thinking, error, reduce]);

  function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    stick.current = true;
    onSend(clean);
  }

  return (
    <>
      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <ChallengeBrief challenge={challenge} nodes={nodes} nodeStates={nodeStates} collapsed={!briefOpen} onToggle={() => setBriefOpen((o) => !o)} />

        <div role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation with your coach" className="space-y-5 px-5 pb-6 pt-5">
          <CoachTurn text={OPENING[challenge.kind]} />

          {messages.length === 0 && <StarterChips starters={STARTERS[challenge.kind]} onFill={onDraftChange} onSend={send} />}

          {messages.map((m, i) =>
            m.role === "user" ? (
              <LearnerTurn key={m.id} text={messageText(m)} />
            ) : (
              <CoachTurn key={m.id} text={messageText(m)} streaming={status === "streaming" && i === messages.length - 1} />
            ),
          )}

          {thinking && <Thinking />}

          {error && (
            <div role="alert" className="flex items-start gap-3 rounded-2xl bg-ember-wash px-4 py-3 text-[0.9375rem] leading-snug text-ink">
              <div className="min-w-0 flex-1">
                <p>{error}</p>
                <p className="mt-0.5 text-[0.8125rem] text-ink-soft">What you wrote is safe.</p>
              </div>
              <Button size="sm" variant="secondary" onClick={onRetry} className="shrink-0">
                <RotateCcw className="size-3.5" aria-hidden />
                Try again
              </Button>
            </div>
          )}

          {messages.length > 0 && !busy && <StartOver onConfirm={onStartOver} />}
        </div>
      </div>

      <Footer
        kind={challenge.kind}
        draft={draft}
        onDraftChange={onDraftChange}
        onSubmit={() => {
          send(draft);
        }}
        busy={busy}
        onStop={onStop}
        assess={assess}
        hasMessages={messages.length > 0}
        focusOnMount={props.focusComposer}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Turns
// ---------------------------------------------------------------------------

function CoachTurn({ text, streaming = false }: { text: string; streaming?: boolean }) {
  return (
    <div className="flex animate-rise gap-3">
      <CoachMark active={streaming} className="mt-px" />
      <div className="min-w-0 flex-1 font-display text-[1.0625rem] leading-[1.55] text-ink [font-variation-settings:'SOFT'_60,'WONK'_0]">
        <span className="sr-only">Coach: </span>
        <CoachText text={text} />
        {streaming && <span aria-hidden className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.14em] animate-pulse bg-living" />}
      </div>
    </div>
  );
}

function LearnerTurn({ text }: { text: string }) {
  return (
    <div className="flex animate-rise justify-end">
      <p className="max-w-[88%] whitespace-pre-wrap break-words rounded-[1.25rem] rounded-br-md bg-paper-sunk px-4 py-2.5 text-[0.9375rem] leading-relaxed text-ink">
        <span className="sr-only">You: </span>
        {text}
      </p>
    </div>
  );
}

function Thinking() {
  return (
    <div className="flex animate-rise items-center gap-3" role="status">
      <CoachMark active />
      <span className="flex items-center gap-2 text-sm text-ink-faint">
        <span className="flex gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 animate-breathe rounded-full bg-living" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </span>
        Reading what you wrote…
      </span>
    </div>
  );
}

function StarterChips({
  starters,
  onFill,
  onSend,
}: {
  starters: Starter[];
  onFill: (text: string) => void;
  onSend: (text: string) => void;
}) {
  return (
    <div className="flex animate-rise flex-wrap gap-2 pl-10" style={{ animationDelay: "120ms" }}>
      {starters.map((s) => (
        <button
          key={s.label}
          type="button"
          onClick={() => (s.send ? onSend(s.send) : onFill(s.fill ?? ""))}
          className="rounded-full border border-rule bg-paper px-3.5 py-1.5 text-[0.875rem] text-ink-soft transition-[border-color,color,background] hover:border-living hover:bg-living-wash/50 hover:text-ink"
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

/** Wiping a conversation is the one destructive thing here, so it takes two taps. */
function StartOver({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <div className="pl-10">
      <button
        type="button"
        onClick={() => (armed ? onConfirm() : setArmed(true))}
        className={cn("text-[0.8125rem] underline-offset-4 transition-colors hover:underline", armed ? "text-ember-deep" : "text-ink-faint hover:text-ink")}
      >
        {armed ? "Tap again to clear this conversation" : "Start fresh"}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Footer: the "see what I showed" bar and the composer
// ---------------------------------------------------------------------------

function Footer({
  kind,
  draft,
  onDraftChange,
  onSubmit,
  busy,
  onStop,
  assess,
  hasMessages,
  focusOnMount,
}: {
  kind: Challenge["kind"];
  draft: string;
  onDraftChange: (v: string) => void;
  onSubmit: () => void;
  busy: boolean;
  onStop: () => void;
  assess: AssessControls;
  hasMessages: boolean;
  focusOnMount: boolean;
}) {
  const inputId = useId();
  const hintId = useId();
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (focusOnMount) ref.current?.focus({ preventScroll: true });
  }, [focusOnMount]);

  // Grow with the text, up to about seven lines.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 176)}px`;
  }, [draft]);

  // Dropping a starter into the composer should leave the cursor ready at the end.
  const prevDraft = useRef(draft);
  useEffect(() => {
    if (!prevDraft.current && draft && document.activeElement !== ref.current) {
      const el = ref.current;
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(draft.length, draft.length);
    }
    prevDraft.current = draft;
  }, [draft]);

  const hint = !hasMessages
    ? null
    : assess.hasAssessment && !assess.stale
      ? "You've already had a read of this conversation."
      : assess.hasAssessment
        ? "You've said more since I last read it."
        : assess.canAssess
          ? assess.emphasise
            ? "I think I've got plenty to go on."
            : "Whenever you like, I can read it back to you."
          : "Say a little more and I can read it back to you.";

  const assessLabel = assess.hasAssessment && !assess.stale ? "Back to what I showed" : assess.hasAssessment ? "Read it again" : "See what I showed";
  const assessAction = assess.hasAssessment && !assess.stale ? assess.onPeek : assess.onAssess;
  const assessEnabled = assess.hasAssessment ? !busy : assess.canAssess && !busy;

  return (
    <div className="border-t border-rule-soft bg-paper-raised px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
      {hint && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <p id={hintId} className="min-w-0 text-[0.8125rem] leading-snug text-ink-faint">
            {hint}
          </p>
          <span className="relative shrink-0">
            {assess.emphasise && assessEnabled && !assess.hasAssessment && (
              <span aria-hidden className="absolute -inset-1 animate-breathe rounded-[0.95rem] border border-living/50" />
            )}
            <Button
              size="sm"
              variant={assess.emphasise && !assess.hasAssessment ? "primary" : "secondary"}
              disabled={!assessEnabled}
              onClick={assessAction}
              aria-describedby={hintId}
              className="relative"
            >
              <Eye className="size-3.5" aria-hidden />
              {assessLabel}
            </Button>
          </span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="flex items-end gap-2 rounded-[1.25rem] border border-rule bg-paper py-1.5 pl-4 pr-1.5 transition-[border-color,box-shadow] duration-200 focus-within:border-living focus-within:shadow-[0_0_0_3px_var(--color-living-wash)]"
      >
        <label htmlFor={inputId} className="sr-only">
          Your reply
        </label>
        <textarea
          id={inputId}
          ref={ref}
          rows={1}
          value={draft}
          enterKeyHint="send"
          placeholder={PLACEHOLDER[kind]}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            // On touch keyboards Enter is a newline; the send button does the sending.
            if (window.matchMedia("(pointer: coarse)").matches) return;
            e.preventDefault();
            onSubmit();
          }}
          className="max-h-44 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-[0.9375rem] leading-relaxed text-ink outline-none placeholder:text-ink-faint"
        />
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop the coach"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-rule text-ink transition-colors hover:bg-paper-sunk"
          >
            <Square className="size-3 fill-current" aria-hidden />
          </button>
        ) : (
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim()}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-paper transition-[opacity,transform] duration-200 hover:opacity-90 active:scale-95 disabled:pointer-events-none disabled:opacity-30"
          >
            <ArrowUp className="size-4" aria-hidden />
          </button>
        )}
      </form>
    </div>
  );
}

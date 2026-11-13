"use client";

import { useEffect, useRef, useState } from "react";
import type { ContextView } from "@/lib/learning/learner-context-service";
import { CEILING, isPasteBack, lengthNote, PASTE_BACK_FROM, recentAdditions, removeLine, saveFault, TYPED_LIMIT } from "@/lib/learning/learner-context";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

/** How long after the last keystroke the text saves. */
const SAVE_AFTER_MS = 800;
/** The counter stays away until the text comes near the 6,000. */
const COUNTER_FROM = 5_500;

type SaveState = "idle" | "saving" | "saved" | "over" | "stale" | "failed";

const count = (n: number) => n.toLocaleString("en-US");

async function send(path: string, init: RequestInit): Promise<{ ok: boolean; status: number; body: Record<string, unknown> }> {
  const res = await fetch(path, { headers: { "content-type": "application/json" }, ...init }).catch(() => null);
  return { ok: !!res?.ok, status: res?.status ?? 0, body: ((await res?.json().catch(() => null)) ?? {}) as Record<string, unknown> };
}

/**
 * `/you`: "What I keep in mind about you". The text autosaves as the learner
 * writes; the server holds the limits too. `onboarding` is the copy-prompt
 * (#292), shown with the empty state. What it brings back is the exception to
 * autosave: a pasted brief is held in the box, stored by nothing but its Save
 * button, until the learner has read it.
 */
export function ContextPage({ initial, onboarding, focus = false, children }: { initial: ContextView; onboarding?: React.ReactNode; focus?: boolean; children?: React.ReactNode }) {
  const [view, setView] = useState(initial);
  const [text, setText] = useState(initial.text);
  const [state, setState] = useState<SaveState>("idle");
  const [note, setNote] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [held, setHeld] = useState(false);

  // What the save loop reads: always the latest, whichever render scheduled it.
  const latest = useRef({ text, view, stale: false, held: false });
  latest.current = { ...latest.current, text, view };
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saving = useRef<Promise<void> | null>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  /** What the box held before the paste, saved or not: Leave it goes back to this. */
  const beforeHold = useRef("");

  const adopt = (next: ContextView) => {
    latest.current.view = next;
    setView(next);
  };

  /** Holds the box for reading, or lets it go back to autosaving. A save still waiting waits for the hold's end. */
  const hold = (on: boolean) => {
    if (on && !latest.current.held) beforeHold.current = text;
    if (on && timer.current) clearTimeout(timer.current);
    if (on) timer.current = null;
    latest.current.held = on;
    setHeld(on);
  };

  // Held text is new text, so a paste-back meets the 6,000 however long the stored text is.
  const fault = saveFault(text, view.additions, held ? 0 : view.text.length);

  /** One write at a time: each starts from the version the last one left, so the page never trips over itself. */
  const inTurn = async (work: () => Promise<void>) => {
    while (saving.current) await saving.current;
    const run = work().finally(() => {
      saving.current = null;
    });
    saving.current = run;
    await run;
  };

  /** `confirmed` is the learner pressing Save: the only thing that stores held text. */
  const save = async ({ keepalive = false, confirmed = false } = {}): Promise<void> => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    let sent: string | null = null;
    await inTurn(async () => {
      const { text: body, view: base, stale, held: pasted } = latest.current;
      if (stale || (pasted && !confirmed)) return;
      if (body === base.text) return pasted ? hold(false) : undefined;
      if (saveFault(body, base.additions, pasted ? 0 : base.text.length)) return setState("over");
      sent = body;
      setState("saving");
      const res = await send("/api/you", { method: "PUT", body: JSON.stringify({ text: body, version: base.version, ...(pasted && { pasted }) }), keepalive });
      if (res.ok) {
        adopt(res.body.context as ContextView);
        setState("saved");
        // Anything changed while that was on its way hasn't been saved, so it stays held.
        if (pasted && latest.current.text === body) hold(false);
      } else if (res.status === 409) {
        latest.current.stale = true;
        setState("stale");
      } else setState(res.status === 422 ? "over" : "failed");
    });
    if (sent !== null && latest.current.text !== sent && !latest.current.stale) schedule();
  };

  const schedule = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void save(), SAVE_AFTER_MS);
  };

  // A closed tab loses nothing that was typed.
  useEffect(() => {
    const flush = () => timer.current && void save({ keepalive: true });
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (focus) editor.current?.focus();
  }, [focus]);

  // Held text is on this page and nowhere else, so closing the tab asks first.
  useEffect(() => {
    if (!held) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [held]);

  /** Leave it: the paste goes, and what was typed before it carries on saving as usual. */
  const leave = () => {
    const back = beforeHold.current;
    hold(false);
    setText(back);
    latest.current.text = back;
    if (latest.current.stale) return;
    setState("idle");
    // Blank waits for the learner to leave the box, as it does when typed.
    if (back.trim() && back !== view.text) schedule();
  };

  const undo = async (addition: { id: string; text: string }) => {
    await save();
    await inTurn(async () => {
      const base = latest.current.view.text;
      const res = await send(`/api/you/additions/${addition.id}/undo`, { method: "POST" });
      if (!res.ok) return setNote("That didn't go through. Try again in a moment.");
      const next = res.body.view as ContextView;
      // Text not saved yet, or typed since, stays: only the line comes out of it.
      const local = latest.current.text;
      const kept = local === base ? next.text : (removeLine(local, addition.text) ?? local);
      adopt(next);
      setText(kept);
      latest.current.text = kept;
      setNote(res.body.undone ? null : "You've reworded that line, so it's yours now and it stays.");
    });
    if (latest.current.text !== latest.current.view.text) schedule();
  };

  const toggle = async () => {
    await save();
    await inTurn(async () => {
      const res = await send("/api/you", { method: "PATCH", body: JSON.stringify({ autoAdd: !latest.current.view.autoAdd }) });
      if (res.ok) adopt(res.body.context as ContextView);
      else setNote("That didn't go through. Try again in a moment.");
    });
  };

  const clear = async () => {
    if (timer.current) clearTimeout(timer.current);
    await inTurn(async () => {
      const res = await send("/api/you", { method: "DELETE" });
      if (!res.ok) return setNote("That didn't go through. Try again in a moment.");
      const next = res.body.context as ContextView;
      latest.current.stale = false;
      adopt(next);
      setText("");
      latest.current.text = "";
      setClearing(false);
      setState("idle");
      setNote(null);
    });
  };

  const long = lengthNote(text);
  const recent = recentAdditions(view.additions);
  const empty = !text.trim();
  const settled = !empty && !held;

  return (
    <main className="mx-auto max-w-2xl px-4 pt-10 pb-20 sm:px-6">
      <h1 className="display text-display-lg font-medium">What I keep in mind about you</h1>
      <p className="mt-3 max-w-prose text-lead text-ink-soft">
        Everything Broadly teaches you is shaped by this: the examples it reaches for, how it pitches an idea, how much it says at once. It&apos;s in your words, and yours to change.
      </p>

      {empty && (
        <div className="mt-8">
          <p className="max-w-prose text-ui leading-relaxed">
            A few lines is plenty: your work, what you&apos;re into, what you already know. Or paste what your AI knows about you.
          </p>
          {onboarding}
        </div>
      )}

      <div className={empty ? "mt-4" : "mt-8"}>
        <label htmlFor="learner-context" className="sr-only">
          What Broadly keeps in mind about you
        </label>
        <textarea
          id="learner-context"
          ref={editor}
          value={text}
          onPaste={(e) => {
            // Measured against what the paste leaves: one over the whole box replaces all of it.
            const { selectionStart: from, selectionEnd: to } = e.currentTarget;
            if (isPasteBack(text.slice(0, from) + text.slice(to), e.clipboardData.getData("text"))) hold(true);
          }}
          onDrop={(e) => {
            if (isPasteBack(text, e.dataTransfer.getData("text"))) hold(true);
          }}
          onChange={(e) => {
            const value = e.target.value;
            // Not every phone keyboard's clipboard fires a paste; a jump this big is one anyway, unless it's an undo.
            const undoing = (e.nativeEvent as InputEvent).inputType?.startsWith("history");
            if (value.length - text.length >= PASTE_BACK_FROM && !undoing) hold(true);
            setText(value);
            setNote(null);
            if (latest.current.held) {
              if (!value.trim() && !view.text) hold(false);
              return;
            }
            // Emptied mid-rewrite isn't a clear: blank text waits for the learner to leave the box.
            if (value.trim()) schedule();
            else if (timer.current) clearTimeout(timer.current);
          }}
          onBlur={() => void save()}
          rows={16}
          spellCheck
          placeholder="I'm a nurse on night shifts. I remember things best through cases from the ward. I did some statistics years ago…"
          className="w-full resize-y rounded-[var(--radius-control)] border border-rule bg-paper-raised px-4 py-3 text-ui leading-relaxed text-ink placeholder:text-ink-faint focus:border-ink-faint focus:outline-none"
        />
        <div className="mt-1.5 flex min-h-5 flex-wrap items-baseline justify-between gap-x-4 text-small text-ink-faint" aria-live="polite">
          <span>{saveLine(state, !!fault, held)}</span>
          {(text.length >= COUNTER_FROM || !!fault) && (
            <span className={cn("font-mono text-caption", fault && "text-ember-deep")}>
              {count(text.length)} of {count(text.length > TYPED_LIMIT && !fault ? CEILING : TYPED_LIMIT)}
            </span>
          )}
        </div>
        {long === "long" && !fault && <p className="mt-2 text-ui text-ink-soft">It&apos;s getting long. Want to trim anything?</p>}
        {long === "full" && !fault && <p className="mt-2 text-ui text-ink-soft">That&apos;s as much as I can hold. Trim a little and I&apos;ll start offering new lines again.</p>}
        {fault && <p className="mt-2 text-ui text-ink-soft">That&apos;s more than I can keep, so this hasn&apos;t saved yet. Trim it a little and it will.</p>}
        {held && (
          <div className="mt-3">
            <p className="max-w-prose text-ui text-ink-soft">Read it over and change anything you like. Nothing&apos;s kept until you save.</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button type="button" disabled={empty || !!fault || state === "saving" || state === "stale"} onClick={() => void save({ confirmed: true })}>
                Save this
              </Button>
              <Button type="button" variant="ghost" onClick={leave}>
                Leave it
              </Button>
            </div>
          </div>
        )}
      </div>

      {(settled || view.autoAdd) && (
        <section aria-labelledby="recently-added" className="mt-10 border-t border-rule-soft pt-6">
          <h2 id="recently-added" className="eyebrow">
            Recently added
          </h2>
          {recent.length ? (
            <ul className="mt-3 space-y-2">
              {recent.map((a) => (
                <li key={a.id} className="flex items-baseline justify-between gap-4 text-ui">
                  <span className="min-w-0">{a.text}</span>
                  <button type="button" onClick={() => void undo(a)} className="shrink-0 text-small text-ink-soft underline underline-offset-2 hover:text-ink">
                    Undo
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-small text-ink-faint">When you tell Broadly something about yourself in a session, it can add a line here.</p>
          )}
          <div className="mt-4 flex items-center justify-between gap-4">
            <span id="auto-add" className="text-ui">
              Add these without asking
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={view.autoAdd}
              aria-labelledby="auto-add"
              onClick={() => void toggle()}
              className={cn("relative h-6 w-10 shrink-0 rounded-full border transition-colors", view.autoAdd ? "border-living bg-living" : "border-rule bg-paper-sunk")}
            >
              <span aria-hidden className={cn("absolute top-0.5 size-[1.125rem] rounded-full bg-paper-raised shadow-[var(--shadow-lift)] transition-[left]", view.autoAdd ? "left-[1.1rem]" : "left-0.5")} />
            </button>
          </div>
        </section>
      )}

      {note && (
        <p role="status" className="mt-4 text-small text-ink-soft">
          {note}
        </p>
      )}

      <footer className="mt-10 border-t border-rule-soft pt-6">
        <p className="max-w-prose text-small text-ink-soft">This goes with every lesson Broadly writes for you. Remove anything you&apos;d rather not share.</p>
        {settled &&
          (clearing ? (
            <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-small">
              <span className="text-ink-soft">This can&apos;t be brought back.</span>
              <button type="button" onClick={() => void clear()} className="text-ember-deep underline underline-offset-2">
                Clear it all
              </button>
              <button type="button" onClick={() => setClearing(false)} className="text-ink-soft underline underline-offset-2 hover:text-ink">
                Keep it
              </button>
            </p>
          ) : (
            <button type="button" onClick={() => setClearing(true)} className="mt-3 text-small text-ink-soft underline underline-offset-2 hover:text-ink">
              Clear everything
            </button>
          ))}
      </footer>
      {children}
    </main>
  );
}

function saveLine(state: SaveState, over: boolean, held: boolean) {
  if (over || state === "over") return "Not saved";
  if (state === "saving") return "Saving…";
  if (state === "stale") return held ? "This changed somewhere else. Copy what's here, then reload to pick it up." : "This changed somewhere else. Reload to pick it up.";
  if (state === "failed") return held ? "Couldn't save just now. Try again in a moment." : "Couldn't save just now. It'll try again as you write.";
  if (held) return "Not saved yet";
  if (state === "saved") return "Saved";
  return "";
}

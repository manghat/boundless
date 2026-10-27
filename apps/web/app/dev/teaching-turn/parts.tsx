"use client";
/**
 * PROTOTYPE (throwaway). The pieces of a teaching turn, shared by the
 * placement variants. Variants decide WHERE these live and how history reads;
 * the pieces themselves stay the same so the comparison is about placement.
 */
import { useEffect, useId, useRef, useState } from "react";
import { Mic, Square, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { CHECK_CHOICE, CHECK_OPEN, HUNCH, NEXT, STOPS, TEACH, type Terms } from "./content";
import { creditMove, type Check as CheckState, type Gut, type SessionApi, type Verdict } from "./session";
import { useVoice } from "./voice";

export type Ctx = {
  api: SessionApi;
  t: Terms;
  voice: "live" | "mock";
  /** the linear flow: no Continue buttons, Enter drives */
  auto: boolean;
  /** think out loud: listening starts with each section and is filed when you move on */
  thinkAloud: boolean;
  /** how Gut Check is coloured */
  gutStyle: GutStyle;
};

/** A tiny key hint on a button. */
export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="ml-1 rounded border border-current/30 px-1 font-mono text-label opacity-70">{children}</kbd>;
}

// ---------------------------------------------------------------------------
// Broadly's confidence (the system's Confidence Signal), in words
// ---------------------------------------------------------------------------

function level(x: number): 0 | 1 | 2 {
  return x >= 1.5 ? 2 : x >= 0.75 ? 1 : 0;
}

/** Three pips + the word. Shape, not just colour. */
export function ConfWord({ value, t, className }: { value: number; t: Terms; className?: string }) {
  const l = level(value);
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-mono text-caption text-ink-soft", className)}>
      <span aria-hidden className="inline-flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn("size-1.5 rounded-full border transition-colors duration-500", i <= l ? "border-dusk bg-dusk" : "border-ink-faint/60 bg-transparent")} />
        ))}
      </span>
      {t.words[l]}
    </span>
  );
}

/** The overall chip: "mostly sketched", tappable, opens the per-part view. */
export function ConfidenceChip({ ctx, defaultOpen = false, inline = false }: { ctx: Ctx; defaultOpen?: boolean; inline?: boolean }) {
  const { api, t } = ctx;
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const avg = api.route.length ? api.route.reduce((a, s) => a + (api.confidence[s.id] ?? 0), 0) / api.route.length : 0;
  const overall = t.words[level(avg)];
  return (
    <div className={cn(inline ? "inline-block" : "block")}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-7 items-center gap-2 rounded-full border border-dusk/35 bg-dusk-wash px-3 text-small text-ink transition-colors hover:border-dusk"
      >
        <span className="eyebrow !text-dusk">Broadly's read</span>
        <span className="font-medium">mostly {overall}</span>
        <ChevronDown className={cn("size-3 text-ink-faint transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul id={id} className="mt-2 w-full min-w-56 space-y-1.5 rounded-[var(--radius-control)] border border-rule-soft bg-paper-raised p-3 animate-rise">
          {api.route.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-4 text-ui">
              <span>{s.label}</span>
              <ConfWord value={api.confidence[s.id] ?? 0} t={t} />
            </li>
          ))}
          <li className="border-t border-rule-soft pt-1.5 text-caption text-ink-faint">How sure Broadly is about each part of the route — not a score, and not about you.</li>
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Gut Check: one optional tap before the verdict. Words, never a number.
// ---------------------------------------------------------------------------

const GUTS: { id: Gut; label: string }[] = [
  { id: "guessing", label: "Guessing" },
  { id: "think-so", label: "Think so" },
  { id: "sure", label: "Sure" },
];
// #152: one hue, pale → deep, never red → green (that would read as a verdict before the verdict).
// The styles are here to compare: plain ink, one violet hue, and a warmer multi-hue ramp.
export type GutStyle = "ink" | "hue" | "spectrum";
export const GUT_STYLES: Record<GutStyle, { label: string; fill: [string, string, string]; text: [string, string, string] }> = {
  ink: { label: "Ink, pale → deep", fill: ["bg-ink/25", "bg-ink/55", "bg-ink"], text: ["text-ink-soft", "text-ink-soft", "text-ink"] },
  hue: { label: "One hue (violet), pale → deep", fill: ["bg-dusk/25", "bg-dusk/60", "bg-dusk"], text: ["text-dusk", "text-dusk", "text-dusk"] },
  spectrum: { label: "Three hues (clay → amber → green)", fill: ["bg-clay", "bg-ember", "bg-living"], text: ["text-ink-soft", "text-ember-deep", "text-living"] },
};

export function GutCheck({ value, onChange, disabled, look = "ink" }: { value: Gut | null; onChange: (g: Gut | null) => void; disabled?: boolean; look?: GutStyle }) {
  const gs = GUT_STYLES[look];
  const idx = GUTS.findIndex((g) => g.id === value);
  const track = useRef<HTMLDivElement>(null);
  const label = useId();

  useEffect(() => {
    if (disabled) return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName)) return;
      if (e.key === "1" || e.key === "2" || e.key === "3") onChange(GUTS[Number(e.key) - 1]!.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled, onChange]);

  const pick = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    onChange(GUTS[Math.round(f * 2)]!.id);
  };

  return (
    <div className={cn("select-none", disabled && "pointer-events-none opacity-60")}>
      <div className="mb-1.5 flex items-baseline justify-between">
        <p id={label} className="eyebrow">
          Gut check <span className="normal-case tracking-normal text-ink-faint">· optional · keys 1 2 3</span>
        </p>
        {value && (
          <button type="button" className="text-caption text-ink-faint underline-offset-2 hover:underline" onClick={() => onChange(null)}>
            clear
          </button>
        )}
      </div>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-labelledby={label}
        aria-valuemin={0}
        aria-valuemax={2}
        aria-valuenow={idx < 0 ? undefined : idx}
        aria-valuetext={value ? GUTS[idx]?.label : "not set"}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") onChange(GUTS[Math.min(2, idx + 1)]!.id);
          if (e.key === "ArrowLeft") onChange(GUTS[Math.max(0, idx < 0 ? 0 : idx - 1)]!.id);
        }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          pick(e.clientX);
        }}
        onPointerMove={(e) => e.buttons === 1 && pick(e.clientX)}
        className="relative mx-3 h-8 cursor-pointer touch-none"
      >
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-rule" />
        {idx > 0 && <span aria-hidden className={cn("absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full transition-[width,background] duration-300", gs.fill[idx])} style={{ width: `${idx * 50}%` }} />}
        {GUTS.map((g, i) => (
          <span key={g.id} aria-hidden className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink-faint bg-paper-raised" style={{ left: `${i * 50}%` }} />
        ))}
        {idx >= 0 && (
          <span
            aria-hidden
            className={cn("absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/40 shadow-[var(--shadow-lift)] transition-[left,background] duration-300 ease-[var(--ease-spring)]", gs.fill[idx] ?? "")}
            style={{ left: `${idx * 50}%` }}
          />
        )}
      </div>
      <div className="-mx-1 flex justify-between text-small">
        {GUTS.map((g, i) => (
          <button
            key={g.id}
            type="button"
            onClick={() => onChange(g.id)}
            className={cn("rounded px-1 py-0.5 transition-colors", idx === i ? cn("font-medium", gs.text[i]) : "text-ink-faint hover:text-ink-soft")}
          >
            {g.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The thinking box (voice-capable)
// ---------------------------------------------------------------------------

export function ThinkingBox({ value, onChange, onAppend, vocab, voice, auto, disabled }: { value: string; onChange: (v: string) => void; onAppend: (txt: string) => void; vocab: string[]; voice: "live" | "mock"; auto?: boolean; disabled?: boolean }) {
  const v = useVoice({ vocab, mode: voice, onFinal: onAppend });
  // Think out loud: start listening as the section appears (live voice only; never the canned mock on its own).
  const startRef = useRef(v.start);
  useEffect(() => {
    startRef.current = v.start;
  });
  useEffect(() => {
    if (auto && !disabled && voice === "live") void startRef.current({ auto: true });
    // once per mount: a section is one listening session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const live = v.state === "listening" || v.state === "mock";
  return (
    <div>
      <label className="eyebrow mb-1.5 flex items-baseline justify-between">
        <span>
          Thinking <span className="normal-case tracking-normal text-ink-faint">· optional · just for you and Broadly</span>
        </span>
      </label>
      <div className={cn("rounded-[var(--radius-control)] border bg-paper-raised transition-colors", live ? "border-living" : "border-rule focus-within:border-ink-faint")}>
        <textarea
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          rows={2}
          placeholder={auto && voice === "live" ? "Just think out loud — it's written here as you talk." : "What are you weighing? Typing or talking, whatever's easier."}
          className="block w-full resize-none bg-transparent px-3 pt-2.5 text-ui leading-relaxed outline-none placeholder:text-ink-faint"
        />
        {live && v.interim && <p className="px-3 pb-1 text-ui italic text-ink-faint">{v.interim}…</p>}
        <div className="flex items-center gap-2 px-2 pb-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => (live ? v.stop() : v.start())}
            aria-label={live ? "Stop talking" : "Talk through it"}
            aria-pressed={live}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-small transition-colors",
              live ? "border-living bg-living-wash text-ink" : "border-rule text-ink-soft hover:border-ink-faint hover:text-ink",
            )}
          >
            {live ? <Square className="size-3 fill-current" /> : <Mic className="size-3.5" />}
            {v.state === "connecting" ? "Connecting…" : live ? (v.paused ? "Paused · keep going" : "Listening…") : "Talk it through"}
          </button>
          {live && <span aria-hidden className="size-1.5 rounded-full bg-living animate-breathe" />}
          {live && v.state === "listening" && <span className="font-mono text-caption text-ink-faint">{v.seconds}s</span>}
          <span className="flex-1" />
          <span className="text-caption text-ink-faint">{voice === "live" ? "live transcription" : "mock voice"}</span>
        </div>
      </div>
      {v.note && <p className="mt-1 text-caption text-ink-faint">{v.note}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Verdict: a short sentence and a small glyph. Never a badge, tick, cross or red.
// ---------------------------------------------------------------------------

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

export function VerdictLine({ ctx, c }: { ctx: Ctx; c: CheckState }) {
  const { t } = ctx;
  if (!c.verdict) return null;
  const word = t.verdict[c.verdict];
  return (
    <div className="animate-rise" role="status">
      <p className="flex items-center gap-2">
        <VerdictGlyph v={c.verdict} />
        <span className="display text-display">{word}</span>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Route presented + confirmed
// ---------------------------------------------------------------------------

const LETTER: Record<string, string> = { a: "a", b: "b", c: "c", idk: "d" };

export type RouteLink = { hover: string | null; flash: string | null; onHover: (id: string | null) => void };

export function RouteView({ ctx, compact, link }: { ctx: Ctx; compact?: boolean; link?: RouteLink }) {
  const { api, t } = ctx;
  const { s } = api;
  const confirmed = s.confirmed;
  return (
    <div>
      <p className="eyebrow">{confirmed ? "Your route" : "Here's the route I'd take"}</p>
      {!compact && (
        <p className="mt-1 text-ui leading-relaxed text-ink-soft">
          From where you said you are (“I've seen the formula”) and {t.edge}'s six questions. Change anything before we start: the dashed nodes on the map are only a preview, and nothing joins your map until you confirm.
        </p>
      )}
      <ol className="mt-3 divide-y divide-rule-soft border-y border-rule-soft">
        {api.ordered.map((st, i) => {
          const off = s.dropped.includes(st.id);
          const held = st.held === "demonstrated";
          const lit = link?.hover === st.id || link?.flash === st.id;
          return (
            <li
              key={st.id}
              id={`stop-row-${st.id}`}
              onPointerEnter={() => link?.onHover(st.id)}
              onPointerLeave={() => link?.onHover(null)}
              className={cn("-mx-2 flex items-start gap-3 rounded-md px-2 py-2.5 transition-[background,opacity] duration-300", off && "opacity-55", lit && "bg-living-wash", link?.flash === st.id && "ring-1 ring-living")}
            >
              <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border font-mono text-label", lit ? "border-living bg-living text-paper" : "border-ink-faint/60 text-ink-faint")}>{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className={cn("text-ui font-medium", off && "line-through decoration-ink-faint")}>
                  {st.label}
                  {held && <span className="ml-2 rounded-full bg-living-wash px-2 py-0.5 text-caption font-normal text-living">you hold this</span>}
                  {off && <span className="ml-2 text-caption font-normal text-ink-faint no-underline">off the route</span>}
                </p>
                {!compact && <p className="text-small text-ink-soft">{st.why}</p>}
                <div className="mt-1 flex items-center gap-3">
                  <ConfWord value={api.confidence[st.id] ?? 0} t={t} />
                  {st.minutes > 0 && <span className="font-mono text-caption text-ink-faint">~{st.minutes} min</span>}
                </div>
              </div>
              {!confirmed && (
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {!held && (
                    <button type="button" onClick={() => api.actions.toggleDropped(st.id)} className="text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline">
                      {off ? "Put it back" : "I already know this"}
                    </button>
                  )}
                  <span className="inline-flex gap-0.5">
                    <button type="button" aria-label={`Move ${st.label} earlier`} disabled={i === 0} onClick={() => api.actions.move(st.id, -1)} className="grid size-5 place-items-center rounded text-ink-faint hover:bg-paper-sunk hover:text-ink disabled:opacity-25">
                      <ChevronDown className="size-3.5 rotate-180" />
                    </button>
                    <button type="button" aria-label={`Move ${st.label} later`} disabled={i === api.ordered.length - 1} onClick={() => api.actions.move(st.id, 1)} className="grid size-5 place-items-center rounded text-ink-faint hover:bg-paper-sunk hover:text-ink disabled:opacity-25">
                      <ChevronDown className="size-3.5" />
                    </button>
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <ConfidenceChip ctx={ctx} inline />
        {!confirmed && (
          <Button onClick={api.actions.confirmRoute} size="lg">
            Looks right — start <Kbd>↵</Kbd>
          </Button>
        )}
        {confirmed && (
          <span className="inline-flex items-center gap-1 text-small text-living">
            <Check className="size-3.5" /> Confirmed · {api.route.length - 1} stops joined your map
          </span>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hunch (arrives open), teaching, Check (behind a reveal), recap
// ---------------------------------------------------------------------------

/** The Hunch is thinking too: it listens as the section opens and the words land in the box. */
function HunchVoice({ ctx }: { ctx: Ctx }) {
  const { api, voice, thinkAloud } = ctx;
  const v = useVoice({ vocab: ["softmax", "scores", "weights"], mode: voice, onFinal: api.actions.appendHunch });
  const startRef = useRef(v.start);
  useEffect(() => {
    startRef.current = v.start;
  });
  useEffect(() => {
    if (thinkAloud && voice === "live") void startRef.current({ auto: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const live = v.state === "listening" || v.state === "mock";
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => (live ? v.stop() : v.start())}
        aria-pressed={live}
        className={cn("inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-small transition-colors", live ? "border-living bg-living-wash text-ink" : "border-rule text-ink-soft hover:border-ink-faint hover:text-ink")}
      >
        {live ? <Square className="size-3 fill-current" /> : <Mic className="size-3.5" />}
        {v.state === "connecting" ? "Connecting…" : live ? (v.paused ? "Paused · keep going" : "Listening — think out loud") : "Talk it through"}
      </button>
      {live && <span aria-hidden className="size-1.5 rounded-full bg-living animate-breathe" />}
      {live && v.interim && <span className="text-small italic text-ink-faint">{v.interim}…</span>}
      {v.note && <span className="text-caption text-ink-faint">{v.note}</span>}
    </div>
  );
}

export function HunchView({ ctx, locked }: { ctx: Ctx; locked: boolean }) {
  const { api, t } = ctx;
  return (
    <div>
      <p className="eyebrow">Hunch · Softmax</p>
      <p className="display mt-1 text-lead">{HUNCH.prompt}</p>
      <textarea
        value={api.s.hunch}
        autoFocus
        onChange={(e) => api.actions.setHunch(e.target.value)}
        disabled={locked}
        rows={2}
        placeholder={HUNCH.placeholder}
        className="mt-3 block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2.5 text-ui leading-relaxed outline-none placeholder:text-ink-faint focus:border-ink-faint"
      />
      {!locked && <HunchVoice ctx={ctx} />}
      {!locked && (
        <div className="mt-2 flex items-center gap-3">
          <Button onClick={api.actions.next}>Show me <Kbd>↵</Kbd></Button>
          <span className="text-caption text-ink-faint">Hunches aren't judged and leave no mark. {t.mode} starts open on purpose.</span>
        </div>
      )}
      {locked && api.s.hunch && <p className="mt-2 text-small text-ink-faint">You guessed: “{api.s.hunch}”</p>}
    </div>
  );
}

export function TeachView({ ctx, locked }: { ctx: Ctx; locked: boolean }) {
  const { api, t } = ctx;
  return (
    <div>
      <p className="eyebrow">{t.fact} · Softmax</p>
      <p className="mt-1 text-small italic text-ink-soft">{HUNCH.resolution}</p>
      <p className="display mt-3 text-display-lg">{TEACH.fact}</p>
      <p className="mt-1 text-ui text-ink-soft">{TEACH.because}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_9rem]">
        <ol className="space-y-3">
          {TEACH.steps.map((st, i) => (
            <li key={st.head} className="flex gap-3">
              <span className="mt-0.5 font-mono text-caption text-ink-faint">{i + 1}</span>
              <div>
                <p className="text-ui font-medium">{st.head}</p>
                <p className="text-ui leading-relaxed text-ink-soft">{st.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div aria-label="Scores 2, 1, 0 become weights 0.67, 0.24, 0.09" className="flex items-end gap-2 self-end">
          {TEACH.bars.map((b, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <span className="font-mono text-caption text-ink-soft">{b.toFixed(2)}</span>
              <span className="w-full rounded-sm bg-living/70" style={{ height: `${b * 80 + 6}px` }} />
              <span className="text-caption text-ink-faint">{TEACH.barLabels[i]}</span>
            </div>
          ))}
        </div>
      </div>
      {!locked && (
        <div className="mt-4">
          <Button onClick={api.actions.next}>Got it — check me <Kbd>↵</Kbd></Button>
        </div>
      )}
    </div>
  );
}

export function CheckView({ ctx, id, locked }: { ctx: Ctx; id: "c1" | "c2"; locked: boolean }) {
  const { api, t, voice } = ctx;
  const c = api.s.checks[id];
  const def = id === "c1" ? CHECK_CHOICE : CHECK_OPEN;
  const [disputing, setDisputing] = useState(false);
  const [argument, setArgument] = useState("");
  const isChoice = id === "c1";
  const canSubmit = isChoice ? !!c.choice : c.text.trim().length > 2;

  // Collapsed until the learner opens it.
  if (!c.revealed) {
    return (
      <button
        type="button"
        onClick={() => api.actions.reveal(id)}
        className="group flex w-full items-center justify-between gap-3 rounded-[var(--radius-card)] border border-dashed border-rule px-4 py-3 text-left transition-colors hover:border-ink-faint hover:bg-paper-sunk"
      >
        <span>
          <span className="eyebrow block">Check · {isChoice ? "pick one" : "in your words"}</span>
          <span className="text-ui text-ink-soft">Ready when you are. It stays closed until you open it.</span>
        </span>
        <span className="rounded-full border border-rule px-3 py-1 text-small text-ink group-hover:border-ink-faint">Open the check</span>
      </button>
    );
  }

  return (
    <div className="animate-rise">
      <p className="eyebrow">Check · {isChoice ? "pick one" : "in your words"}</p>
      <p className="display mt-1 text-lead">{def.question}</p>

      {isChoice ? (
        <ul className="mt-3 space-y-2" role="radiogroup" aria-label="Answers">
          {CHECK_CHOICE.options.map((o) => {
            const on = c.choice === o.id;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={c.submitted || locked}
                  onClick={() => api.actions.patchCheck(id, { choice: o.id })}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-[var(--radius-control)] border px-3 py-2.5 text-left text-ui transition-colors",
                    on ? "border-ink bg-paper-sunk" : "border-rule bg-paper-raised hover:border-ink-faint",
                    o.id === "idk" && "text-ink-soft",
                  )}
                >
                  <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border", on ? "border-ink" : "border-ink-faint/60")}>
                    {on && <span className="size-2 rounded-full bg-ink" />}
                  </span>
                  <span className="flex-1">{o.text}</span>
                  <span aria-hidden className="mt-0.5 font-mono text-caption uppercase text-ink-faint">{LETTER[o.id]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <textarea
          value={c.text}
          autoFocus
          disabled={c.submitted || locked}
          onChange={(e) => api.actions.patchCheck(id, { text: e.target.value })}
          rows={3}
          placeholder={CHECK_OPEN.placeholder}
          className="mt-3 block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2.5 text-ui leading-relaxed outline-none placeholder:text-ink-faint focus:border-ink-faint"
        />
      )}

      {!c.submitted && !locked && (
        <div className="mt-4 space-y-4">
          <ThinkingBox value={c.thinking} onChange={(v) => api.actions.patchCheck(id, { thinking: v })} onAppend={(txt) => api.actions.appendThinking(id, txt)} vocab={def.vocab} voice={voice} auto={ctx.thinkAloud} />
          <GutCheck value={c.gut} look={ctx.gutStyle} onChange={(g) => api.actions.patchCheck(id, { gut: g })} />
          <div>
            <Button size="lg" disabled={!canSubmit} onClick={() => api.actions.submit(id)}>
              Submit <Kbd>↵</Kbd>
            </Button>
          </div>
        </div>
      )}

      {c.submitted && (
        <div className="mt-5 space-y-3">
          <VerdictLine ctx={ctx} c={c} />
          <VerdictBody ctx={ctx} id={id} c={c} />
          {!isChoice && c.verdict !== "edge" && c.dispute === "none" && c.verdict !== "it" && (
            <div>
              {!disputing ? (
                <button type="button" className="text-small text-ink-soft underline underline-offset-2 hover:text-ink" onClick={() => setDisputing(true)}>
                  I think I'm right
                </button>
              ) : (
                <div className="space-y-2 animate-rise">
                  <textarea
                    data-enter="skip"
                    value={argument}
                    onChange={(e) => setArgument(e.target.value)}
                    rows={2}
                    placeholder="Tell me what I'm missing."
                    className="block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2 text-ui outline-none focus:border-ink-faint"
                  />
                  <Button size="sm" variant="secondary" disabled={argument.trim().length < 3} onClick={() => api.actions.dispute(id, argument)}>
                    Re-read it with that
                  </Button>
                </div>
              )}
            </div>
          )}
          {c.disputeReply && <p className="text-ui text-ink-soft animate-rise">{c.disputeReply}</p>}
          {!locked && !ctx.auto && (isChoice ? api.c1Done : api.c2Done) && (
            <div className="pt-1">
              <Button onClick={api.actions.next}>{isChoice ? "Next question" : "Wrap up this stop"}</Button>
            </div>
          )}
        </div>
      )}
      {c.submitted && c.gut && (
        <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-caption text-ink-faint">
          <span aria-hidden className={cn("size-2 rounded-full", GUT_STYLES[ctx.gutStyle].fill[["guessing", "think-so", "sure"].indexOf(c.gut)])} />
          gut check: {c.gut.replace("-", " ")}
        </p>
      )}
    </div>
  );
}

function VerdictBody({ ctx, id, c }: { ctx: Ctx; id: "c1" | "c2"; c: CheckState }) {
  const { api } = ctx;
  const credit = creditMove(c.thinking);
  const quote = c.thinking.trim();
  return (
    <div className="space-y-3 text-ui leading-relaxed">
      {c.verdict === "it" && id === "c1" && <p>Three positive weights, summing to 1, biggest still biggest — that's the whole job of softmax.</p>}
      {c.verdict === "it" && id === "c2" && c.held.length > 0 && <p>{c.held.join(" ")}</p>}

      {/* Partly always splits the answer: what held, and where it stops holding. */}
      {c.verdict === "partly" && (
        <div className="space-y-1">
          <p className="font-medium">
            The {c.shorts.held.join(" and the ")} holds; the {c.shorts.missing.join(" and the ")} doesn't.
          </p>
          <p className="text-ink-soft">{c.held.join(" ")} {c.missing.join(" ")}</p>
        </div>
      )}
      {c.verdict === "notquite" && c.idea && (
        <p>
          You went with “{c.idea}”. {c.why}
        </p>
      )}
      {c.verdict === "notquite" && !c.idea && <p>{c.missing.join(" ")}</p>}
      {c.verdict === "edge" && <p>{c.why}</p>}

      {c.unsure && c.dispute === "none" && (
        <p className="inline-flex items-start gap-2 rounded-[var(--radius-control)] bg-dusk-wash px-3 py-2 text-small text-ink">
          <span className="eyebrow !text-dusk">Broadly's read</span>
          I'm reading this as {c.verdict === "partly" ? "partly" : "a miss"} and I'm not certain — tell me if I've missed what you meant.
        </p>
      )}

      {/* After any verdict, even a miss: credit one specific move from the thinking. */}
      {credit && (
        <p className="text-ink-soft">
          One thing I liked: {credit} — “{quote.length > 80 ? quote.slice(0, 80) + "…" : quote}”.
        </p>
      )}

      {c.confidentMiss && (
        <div className="space-y-2 rounded-[var(--radius-control)] border border-rule-soft bg-paper-sunk px-3 py-2.5">
          <p>Being sure and missing is one of the best moments to learn — it tends to stick. I'll bring this back in a new situation.</p>
          {!c.feelShared ? (
            <div className="flex gap-2">
              <input
                data-enter="skip"
                value={c.feel}
                onChange={(e) => api.actions.patchCheck(id, { feel: e.target.value })}
                placeholder="What made it feel right? (optional)"
                className="h-8 flex-1 rounded-[var(--radius-control)] border border-rule bg-paper-raised px-2.5 text-ui outline-none focus:border-ink-faint"
              />
              <Button size="sm" variant="secondary" onClick={() => api.actions.patchCheck(id, { feelShared: true })}>
                {c.feel ? "Share" : "Skip"}
              </Button>
            </div>
          ) : (
            c.feel && <p className="text-small text-ink-soft">Noted: “{c.feel}”.</p>
          )}
        </div>
      )}

      {/* A wrong idea in the thinking, even behind a right answer: one contrast question straight away. */}
      {c.contrast !== "none" && c.contrast !== "cleared" && (
        <>
          {c.verdict === "it" && <p className="text-ink-soft">Your answer holds, but something in your thinking is worth one more look.</p>}
          <ContrastBlock ctx={ctx} id={id} c={c} />
        </>
      )}
      {c.contrast === "asked" && (
        <button type="button" className="text-caption text-ink-faint underline underline-offset-2" onClick={() => api.actions.clearSuspicion(id)}>
          That's not what I meant
        </button>
      )}
    </div>
  );
}

function ContrastBlock({ ctx, id, c }: { ctx: Ctx; id: "c1" | "c2"; c: CheckState }) {
  const { api } = ctx;
  const ct = CHECK_CHOICE.contrast;
  return (
    <div className="space-y-2 border-l-2 border-rule pl-3">
      <p className="eyebrow">One quick question on the reasoning</p>
      <p>{ct.ask}</p>
      {c.contrast === "asked" && (
        <div className="flex flex-wrap gap-2">
          {ct.options.map((o, i) => (
            <Button key={o.id} variant="secondary" size="md" onClick={() => api.actions.answerContrast(id, o.breaks)}>
              {o.text} <Kbd>{i + 1}</Kbd>
            </Button>
          ))}
        </div>
      )}
      {c.contrast === "broke" && <p className="text-ink-soft animate-rise">{ct.repair} <span className="text-caption text-ink-faint">Kept as a note on this fact, not on your map.</span></p>}
      {c.contrast === "held" && <p className="text-ink-soft animate-rise">{ct.dropped}</p>}
    </div>
  );
}

export function RecapView({ ctx, locked }: { ctx: Ctx; locked: boolean }) {
  const { api } = ctx;
  const { moment } = api;
  // No recap lists, counts or patterns: the close looks forward.
  return (
    <div>
      <p className="eyebrow">What your answers showed</p>
      <p className="display mt-1 text-display-lg">{moment.lean}</p>
      <p className="mt-2 text-ui leading-relaxed text-ink-soft">{moment.start}</p>
      {!locked && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={api.actions.next}>
            On to {NEXT.label} <Kbd>↵</Kbd>
          </Button>
          <span className="font-mono text-caption text-ink-faint">about {NEXT.minutes} min</span>
        </div>
      )}
      {/* Teaching never moves a Progress State by itself; this is only an offer. */}
      <div className="mt-5 border-t border-rule-soft pt-3 text-small text-ink-soft">
        {api.s.accepted ? (
          <span className="inline-flex items-center gap-1.5 text-living">
            <Check className="size-3.5" /> Softmax is now engaged on your map.
          </span>
        ) : (
          <span className="inline-flex flex-wrap items-center gap-2">
            Mark Softmax as <strong>engaged</strong> on your map?
            <Button size="sm" variant="secondary" onClick={api.actions.accept} disabled={locked}>
              Yes
            </Button>
          </span>
        )}
      </div>
    </div>
  );
}

export function NextView({ ctx }: { ctx: Ctx }) {
  const { api, t } = ctx;
  return (
    <div>
      <p className="eyebrow">Next · {NEXT.label}</p>
      <p className="display mt-1 text-display-lg">{api.moment.start}</p>
      <p className="mt-2 text-ui text-ink-soft">
        The Route moved with you and the map's highlight has travelled on. The prototype ends here; in the real thing the queue holds one “Continue” item pointing at this stop.
      </p>
      <div className="mt-3">
        <Button variant="secondary" onClick={api.actions.reset}>
          Run the {t.mode} again
        </Button>
      </div>
    </div>
  );
}

/** Whether a given script item is complete enough to be "history". */
export function itemDone(api: SessionApi, kind: string): boolean {
  switch (kind) {
    case "c1":
      return api.c1Done;
    case "c2":
      return api.c2Done;
    default:
      return false;
  }
}

export { STOPS };

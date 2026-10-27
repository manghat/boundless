"use client";
/**
 * PROTOTYPE (throwaway). The pieces of a practice session, shared by the
 * variants. Gut Check, the thinking box with voice, the verdict line, the
 * one-hue palette and the forward close are copied from #155
 * (apps/web/app/dev/teaching-turn on prototype/teaching-turn). Variants decide
 * where these live and how history reads.
 */
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { MODE_HINT, MODE_LABEL, OUTCOMES, VERDICT_WORDS, labelOf, type Problem } from "./content";
import { creditMove, evidenceOf, teachableMoment, type Answer, type Gut, type SessionApi } from "./session";
import { useVoice } from "./voice";

export type Ctx = {
  api: SessionApi;
  voice: "live" | "mock";
  thinkAloud: boolean;
  /** Enter moves on by itself after a verdict (#155's flow) rather than waiting for the learner */
  auto: boolean;
  onExit: () => void;
  /** where the learner came from, so the session reads in context */
  origin: { eyebrow: string; line: string; back: string };
};

export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="ml-1 rounded border border-current/30 px-1 font-mono text-label opacity-70">{children}</kbd>;
}

// ---------------------------------------------------------------------------
// Gut Check: one optional tap before the verdict. One violet hue, pale → deep.
// ---------------------------------------------------------------------------

const GUTS: { id: Gut; label: string }[] = [
  { id: "guessing", label: "Guessing" },
  { id: "think-so", label: "Think so" },
  { id: "sure", label: "Sure" },
];
const GUT_FILL = ["bg-dusk/25", "bg-dusk/60", "bg-dusk"];

export function GutCheck({ value, onChange, disabled }: { value: Gut | null; onChange: (g: Gut | null) => void; disabled?: boolean }) {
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
        {idx > 0 && <span aria-hidden className={cn("absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full transition-[width,background] duration-300", GUT_FILL[idx])} style={{ width: `${idx * 50}%` }} />}
        {GUTS.map((g, i) => (
          <span key={g.id} aria-hidden className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink-faint bg-paper-raised" style={{ left: `${i * 50}%` }} />
        ))}
        {idx >= 0 && (
          <span
            aria-hidden
            className={cn("absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/40 shadow-[var(--shadow-lift)] transition-[left,background] duration-300 ease-[var(--ease-spring)]", GUT_FILL[idx])}
            style={{ left: `${idx * 50}%` }}
          />
        )}
      </div>
      <div className="-mx-1 flex justify-between text-small">
        {GUTS.map((g, i) => (
          <button key={g.id} type="button" onClick={() => onChange(g.id)} className={cn("rounded px-1 py-0.5 transition-colors", idx === i ? "font-medium text-dusk" : "text-ink-faint hover:text-ink-soft")}>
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
  const startRef = useRef(v.start);
  useEffect(() => {
    startRef.current = v.start;
  });
  useEffect(() => {
    if (auto && !disabled && voice === "live") void startRef.current({ auto: true });
    // once per mount: a problem is one listening session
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
            className={cn("inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-small transition-colors", live ? "border-living bg-living-wash text-ink" : "border-rule text-ink-soft hover:border-ink-faint hover:text-ink")}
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

function VerdictGlyph({ v }: { v: keyof typeof VERDICT_WORDS }) {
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

// ---------------------------------------------------------------------------
// One problem
// ---------------------------------------------------------------------------

const LETTERS = ["a", "b", "c", "d"];

function Chain({ items }: { items: string[] }) {
  return (
    <ol className="mt-3 flex flex-wrap items-center gap-y-2" aria-label="The chain, with the open links to fill in">
      {items.map((it, i) => (
        <li key={i} className="flex items-center">
          <span className={cn("rounded-[var(--radius-control)] border px-2.5 py-1.5 text-small", it === "…" ? "border-dashed border-ink-faint/70 px-5 text-ink-faint" : "border-rule bg-paper-raised text-ink-soft")}>{it}</span>
          {i < items.length - 1 && <ArrowRight className="mx-1.5 size-3.5 text-ink-faint" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

export function ProblemView({
  ctx,
  p,
  locked,
  context,
  showMode = true,
}: {
  ctx: Ctx;
  p: Problem;
  locked: boolean;
  /** how (or whether) the problem's outcome or concept reads before the verdict; variants differ */
  context?: React.ReactNode;
  showMode?: boolean;
}) {
  const { api, voice } = ctx;
  const a = api.get(p.id);
  const [disputing, setDisputing] = useState(false);
  const [argument, setArgument] = useState("");
  const isChoice = p.kind === "choice";
  const canSubmit = isChoice ? !!a.choice : a.text.trim().length > 2;
  const hinted = a.rung > 0;
  const hintLabel = a.rung === 0 ? "A nudge" : a.rung === 1 ? "A narrower nudge" : "Show a worked step";
  const credit = creditMove(a.thinking);
  const quote = a.thinking.trim();

  return (
    <div className="animate-rise">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {showMode && (
          <p className="eyebrow">
            {MODE_LABEL[p.mode]} <span className="normal-case tracking-normal text-ink-faint">· {MODE_HINT[p.mode]}</span>
          </p>
        )}
        {context}
      </div>
      <p className="display mt-2 text-lead">{p.prompt}</p>
      {p.recent && !a.submitted && (
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-small text-ink-soft">
          <span aria-hidden className="size-1.5 rounded-full bg-dusk/60" />
          You met this earlier today. We'll come back to it after a gap, so go on instinct.
        </p>
      )}
      {p.chain && <Chain items={p.chain} />}

      {/* choice: plain options, or the two confusable ideas side by side */}
      {isChoice && p.pair && (
        <div className="mt-3 space-y-2" role="radiogroup" aria-label="Which idea">
          <div className="grid gap-2 sm:grid-cols-2">
            {p.pair.map((side, i) => {
              const o = p.options![i]!;
              const on = a.choice === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={a.submitted || locked}
                  onClick={() => api.actions.patch(p.id, { choice: o.id })}
                  className={cn("flex flex-col items-start gap-1 rounded-[var(--radius-card)] border px-4 py-3 text-left transition-colors", on ? "border-ink bg-paper-sunk" : "border-rule bg-paper-raised hover:border-ink-faint")}
                >
                  <span className="flex w-full items-center justify-between">
                    <span className="display text-lead">{side.label}</span>
                    <span aria-hidden className="font-mono text-caption uppercase text-ink-faint">{LETTERS[i]}</span>
                  </span>
                  <span className="text-small text-ink-soft">{side.blurb}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            role="radio"
            aria-checked={a.choice === "idk"}
            disabled={a.submitted || locked}
            onClick={() => api.actions.patch(p.id, { choice: "idk" })}
            className={cn("flex w-full items-center justify-between rounded-[var(--radius-control)] border px-3 py-2 text-left text-ui text-ink-soft transition-colors", a.choice === "idk" ? "border-ink bg-paper-sunk" : "border-rule bg-paper-raised hover:border-ink-faint")}
          >
            <span>I can't tell them apart yet.</span>
            <span aria-hidden className="font-mono text-caption uppercase text-ink-faint">c</span>
          </button>
        </div>
      )}
      {isChoice && !p.pair && (
        <ul className="mt-3 space-y-2" role="radiogroup" aria-label="Answers">
          {p.options!.map((o, i) => {
            const on = a.choice === o.id;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={a.submitted || locked}
                  onClick={() => api.actions.patch(p.id, { choice: o.id })}
                  className={cn("flex w-full items-start gap-3 rounded-[var(--radius-control)] border px-3 py-2.5 text-left text-ui transition-colors", on ? "border-ink bg-paper-sunk" : "border-rule bg-paper-raised hover:border-ink-faint", o.id === "idk" && "text-ink-soft")}
                >
                  <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border", on ? "border-ink" : "border-ink-faint/60")}>{on && <span className="size-2 rounded-full bg-ink" />}</span>
                  <span className="flex-1">{o.text}</span>
                  <span aria-hidden className="mt-0.5 font-mono text-caption uppercase text-ink-faint">{LETTERS[i]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {!isChoice && (
        <textarea
          value={a.text}
          autoFocus={!locked}
          disabled={a.submitted || locked}
          onChange={(e) => api.actions.patch(p.id, { text: e.target.value })}
          rows={3}
          placeholder={p.placeholder}
          className="mt-3 block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2.5 text-ui leading-relaxed outline-none placeholder:text-ink-faint focus:border-ink-faint"
        />
      )}

      {/* the hint ladder: one rung per request, ending in a worked step. Never a penalty. */}
      {hinted && (
        <ol className="mt-3 space-y-1.5 border-l-2 border-dusk/40 pl-3" aria-label="Hints so far">
          {p.hints.slice(0, a.rung).map((h, i) => (
            <li key={i} className="animate-rise text-small leading-relaxed text-ink-soft">
              <span className="eyebrow mr-2 !text-dusk">{i === 2 ? "Worked step" : "Nudge"}</span>
              {h}
            </li>
          ))}
        </ol>
      )}

      {!a.submitted && !locked && (
        <div className="mt-4 space-y-4">
          <ThinkingBox value={a.thinking} onChange={(v) => api.actions.patch(p.id, { thinking: v })} onAppend={(txt) => api.actions.appendThinking(p.id, txt)} vocab={p.vocab} voice={voice} auto={ctx.thinkAloud} />
          <GutCheck value={a.gut} onChange={(g) => api.actions.patch(p.id, { gut: g })} />
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" disabled={!canSubmit} onClick={() => api.actions.submit(p.id)}>
              Submit <Kbd>↵</Kbd>
            </Button>
            {a.rung < 3 && (
              <Button variant="secondary" onClick={() => api.actions.hint(p.id)}>
                <Lightbulb className="size-3.5" /> {hintLabel} <Kbd>H</Kbd>
              </Button>
            )}
            {a.rung === 3 && <span className="text-caption text-ink-faint">That's the last step of the ladder. Answer when you're ready.</span>}
          </div>
        </div>
      )}

      {a.submitted && a.verdict && (
        <div className="mt-5 space-y-3">
          <div className="animate-rise" role="status">
            <p className="flex items-center gap-2">
              <VerdictGlyph v={a.verdict} />
              <span className="display text-display">{VERDICT_WORDS[a.verdict]}</span>
            </p>
          </div>
          <div className="space-y-3 text-ui leading-relaxed">
            {a.verdict === "it" && isChoice && <p>{p.target}</p>}
            {a.verdict === "it" && !isChoice && a.held.length > 0 && <p>{a.held.join(" ")}</p>}
            {a.verdict === "partly" && (
              <div className="space-y-1">
                <p className="font-medium">
                  The {a.shorts.held.join(" and the ")} holds; the {a.shorts.missing.join(" and the ")} doesn't.
                </p>
                <p className="text-ink-soft">{a.held.join(" ")} {a.missing.join(" ")}</p>
              </div>
            )}
            {a.verdict === "notquite" && a.idea && (
              <p>
                You went with “{a.idea}”. {a.why}
              </p>
            )}
            {a.verdict === "notquite" && !a.idea && <p>{a.missing.join(" ")}</p>}
            {a.verdict === "edge" && <p>{a.why}</p>}

            {a.unsure && a.dispute === "none" && (
              <p className="inline-flex items-start gap-2 rounded-[var(--radius-control)] bg-dusk-wash px-3 py-2 text-small text-ink">
                <span className="eyebrow !text-dusk">Broadly's read</span>
                I'm reading this as {a.verdict === "partly" ? "partly" : "a miss"} and I'm not certain — tell me if I've missed what you meant.
              </p>
            )}

            {credit && (
              <p className="text-ink-soft">
                One thing I liked: {credit} — “{quote.length > 80 ? quote.slice(0, 80) + "…" : quote}”.
              </p>
            )}

            {a.confidentMiss && <p className="rounded-[var(--radius-control)] border border-rule-soft bg-paper-sunk px-3 py-2.5">Being sure and missing is one of the best moments to learn — it tends to stick. I'll bring this back in a new situation.</p>}

            {p.contrast && a.contrast !== "none" && (
              <div className="space-y-2 border-l-2 border-rule pl-3">
                <p className="eyebrow">One quick question on the reasoning</p>
                <p>{p.contrast.ask}</p>
                {a.contrast === "asked" && (
                  <div className="flex flex-wrap gap-2">
                    {p.contrast.options.map((o, i) => (
                      <Button key={o.id} variant="secondary" onClick={() => api.actions.answerContrast(p.id, o.breaks)}>
                        {o.text} <Kbd>{i + 1}</Kbd>
                      </Button>
                    ))}
                  </div>
                )}
                {a.contrast === "broke" && <p className="animate-rise text-ink-soft">{p.contrast.repair} <span className="text-caption text-ink-faint">Kept as a note on this fact, not on your map.</span></p>}
                {a.contrast === "held" && <p className="animate-rise text-ink-soft">{p.contrast.dropped}</p>}
              </div>
            )}

            {hinted && a.verdict === "it" && <p className="text-small text-ink-soft">You got there with a little help, and that holds all the same. I'll bring it back on a fresh example after a gap.</p>}
            {a.rung === 3 && a.verdict !== "it" && <p className="text-small text-ink-soft">The worked step is worth seeing again on a fresh example. I'll bring it back after a gap.</p>}
          </div>

          {!isChoice && a.verdict !== "edge" && a.verdict !== "it" && a.dispute === "none" && (
            <div>
              {!disputing ? (
                <button type="button" className="text-small text-ink-soft underline underline-offset-2 hover:text-ink" onClick={() => setDisputing(true)}>
                  I think I'm right
                </button>
              ) : (
                <div className="space-y-2 animate-rise">
                  <textarea data-enter="skip" value={argument} onChange={(e) => setArgument(e.target.value)} rows={2} placeholder="Tell me what I'm missing." className="block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2 text-ui outline-none focus:border-ink-faint" />
                  <Button size="sm" variant="secondary" disabled={argument.trim().length < 3} onClick={() => api.actions.dispute(p.id)}>
                    Re-read it with that
                  </Button>
                </div>
              )}
            </div>
          )}
          {a.disputeReply && <p className="animate-rise text-ui text-ink-soft">{a.disputeReply}</p>}

          {/* only now does the target read: the problem never named it */}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-caption text-ink-faint">
            <span>Drew on {labelOf(p.concept)} · {OUTCOMES[p.outcome].short}</span>
            {a.gut && (
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden className={cn("size-2 rounded-full", GUT_FILL[["guessing", "think-so", "sure"].indexOf(a.gut)])} />
                gut check: {a.gut.replace("-", " ")}
              </span>
            )}
          </p>

          <EvidenceNote p={p} a={a} />

          {!locked && (!ctx.auto || api.pos === api.problems.length - 1) && !api.waiting && (
            <div className="pt-1">
              <Button size="lg" onClick={api.actions.next}>
                {api.pos === api.problems.length - 1 ? "Finish" : "Next problem"} <Kbd>↵</Kbd>
              </Button>
              <span className="ml-3 text-caption text-ink-faint">Take your time. The next one waits.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The close: forward, one teachable moment, no recap, no counts
// ---------------------------------------------------------------------------

export function CloseView({ ctx }: { ctx: Ctx }) {
  const { api } = ctx;
  const m = teachableMoment(api.problems, api.answers);
  const comesBack = api.problems.some((p) => {
    const a: Answer = api.get(p.id);
    return a.verdict !== "it" || a.rung > 0 || a.gut === "guessing";
  });
  return (
    <div className="animate-rise">
      <p className="eyebrow">What your answers showed</p>
      <p className="display mt-1 text-display-lg">{m.line}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button size="lg" onClick={ctx.onExit}>
          On to {m.next.label} <Kbd>↵</Kbd>
        </Button>
        <span className="font-mono text-caption text-ink-faint">about {m.next.minutes} min</span>
      </div>
      {comesBack && <p className="mt-4 text-small text-ink-soft">A few of these will come back on fresh examples, after a gap. You don't have to remember when.</p>}
      <div className="mt-5 flex items-center gap-4 border-t border-rule-soft pt-3 text-small">
        <button type="button" onClick={api.actions.reset} className="text-ink-soft underline-offset-2 hover:text-ink hover:underline">
          Run the session again
        </button>
        <span className="inline-flex items-center gap-1 text-ink-faint">
          <Check className="size-3" /> Practice never moves a concept's state by itself.
        </span>
      </div>
    </div>
  );
}

/** What this answer wrote on its fact (#153.13): tucked away, opened only if the learner wants to look. */
function EvidenceNote({ p, a }: { p: Problem; a: Answer }) {
  const [open, setOpen] = useState(false);
  const e = evidenceOf(p, a);
  if (!e) return null;
  const rows: [string, string][] = [
    ["fact", e.fact],
    ["mode", e.mode],
    ["verdict", e.verdict],
    ["gut check", e.gut ?? "—"],
    ["hint rung", String(e.hintRung)],
    ["recent", e.recent ? "yes" : "no"],
    ["came to mind unprompted", e.cameToMindUnprompted ? "yes" : "no"],
    ["wrong idea", e.misconception ?? "—"],
  ];
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="text-caption text-ink-faint underline-offset-2 hover:text-ink-soft hover:underline">
        {open ? "Hide what this wrote" : "What this wrote"}
      </button>
      {open && (
        <div className="mt-2 animate-rise rounded-[var(--radius-control)] bg-paper-sunk p-3">
          <p className="mb-2 text-caption text-ink-faint">One note on this fact, kept for scheduling. Only you can see it.</p>
          <dl className="grid grid-cols-[10rem_1fr] gap-x-3 gap-y-0.5 font-mono text-caption">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-ink-faint">{k}</dt>
                <dd className="text-ink-soft">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

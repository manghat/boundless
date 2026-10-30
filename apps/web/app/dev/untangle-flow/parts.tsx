"use client";
/**
 * PROTOTYPE (throwaway) — #221. The pieces every variant shares: a teaching, a
 * live question (options, Gut Check beside Submit, thinking with a pretend mic),
 * an answered question, the auto-advance bar, Report a problem, the map and rail.
 * The variants differ in how these move on the page, not in what they say.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, MicOff, Flag } from "lucide-react";
import { LivingMap } from "@/components/map/living-map";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { MapEdge, MapNode, ProgressState } from "@/lib/learning/schemas";
import { DETOUR, GOAL, SAMPLE_THINKING, type Teaching } from "./script";
import type { Answer, Gut, Item, Lesson, LessonApi, QItem, Verdict } from "./engine";

export const VERDICT: Record<Verdict, string> = { it: "That's it.", partly: "Partly.", notquite: "Not quite.", edge: "That's the edge." };
const ROLE_EYEBROW: Record<QItem["role"], string> = { check: "Check", fresh: "Check", own: "Check · in your own words", contrast: "Try this one" };

const GUTS: { id: Gut; label: string; tone: string }[] = [
  { id: "guessing", label: "Guessing", tone: "data-[on=true]:border-dusk data-[on=true]:bg-dusk-wash data-[on=true]:text-dusk" },
  { id: "think-so", label: "Think so", tone: "data-[on=true]:border-ember-deep data-[on=true]:bg-ember-wash data-[on=true]:text-ember-deep" },
  { id: "sure", label: "Sure", tone: "data-[on=true]:border-living data-[on=true]:bg-living-wash data-[on=true]:text-living" },
];

const field =
  "block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2.5 text-ui leading-relaxed outline-none placeholder:text-ink-faint focus:border-ink-faint";

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("eyebrow", className)}>{children}</p>;
}

export function VerdictGlyph({ v, className }: { v: Verdict; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={cn("size-5 shrink-0", className)} aria-hidden>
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

/** Report a problem: a quiet link that opens a small form in place. */
export function ReportLink({ onSend, done, what }: { onSend: () => void; done?: boolean; what: "check" | "teaching" }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState<string | null>(null);
  if (done) return <p className="text-caption text-ink-faint">Thanks. Noted{what === "check" ? ", and this one won't count. Here's a fresh question." : "."}</p>;
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 text-caption text-ink-faint underline-offset-2 hover:text-ink-soft hover:underline">
        <Flag className="size-3" aria-hidden /> Report a problem
      </button>
    );
  const reasons = what === "check" ? ["The question is unclear", "My answer was right", "The teaching is wrong", "Something else"] : ["The teaching is wrong", "It's unclear", "Something else"];
  return (
    <div className="space-y-2 rounded-[var(--radius-control)] border border-rule-soft bg-paper-sunk p-3">
      <p className="text-small text-ink-soft">What's wrong?</p>
      <div className="flex flex-wrap gap-1.5">
        {reasons.map((r) => (
          <button key={r} type="button" data-on={why === r} onClick={() => setWhy(r)} className="rounded-full border border-rule px-2.5 py-0.5 text-small text-ink-soft data-[on=true]:border-ink data-[on=true]:text-ink">
            {r}
          </button>
        ))}
      </div>
      <input placeholder="A note, if you like" className={cn(field, "py-1.5 text-small")} data-enter="skip" />
      <div className="flex gap-2">
        <Button size="sm" disabled={!why} onClick={onSend}>
          Send
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function TeachingBlock({ item, api, size = "full" }: { item: Extract<Item, { k: "teach" }>; api: LessonApi; size?: "full" | "compact" }) {
  const t: Teaching = item.t;
  return (
    <div>
      {item.again && <Eyebrow className="mb-1">Another go · {api.label(item.stop)}</Eyebrow>}
      {item.again && t.angle && <p className="mb-2 text-ui text-ink-soft">{t.angle}</p>}
      {!item.again && t.resolution && <p className="text-small italic text-ink-soft">{t.resolution}</p>}
      <p className={cn("display mt-2", size === "full" ? "text-display" : "text-lead")}>{t.fact}</p>
      <p className="mt-1 text-ui leading-relaxed text-ink-soft">{t.because}</p>
      {size === "full" && t.steps.length > 0 && (
        <ol className="mt-3 space-y-2">
          {t.steps.map((st, i) => (
            <li key={st.head} className="flex gap-3">
              <span className="mt-0.5 font-mono text-caption text-ink-faint">{i + 1}</span>
              <p className="text-ui">
                <span className="font-medium">{st.head}.</span> <span className="text-ink-soft">{st.body}</span>
              </p>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-3">
        <ReportLink what="teaching" done={item.reported} onSend={() => api.report(item.id)} />
      </div>
    </div>
  );
}

export function HunchBlock({ item, api, live }: { item: Extract<Item, { k: "hunch" }>; api: LessonApi; live: boolean }) {
  useEffect(() => {
    if (!live) return;
    const k = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= item.options.length && !isTyping()) api.pickHunch(item.id, n - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [live, item, api]);
  return (
    <div>
      <Eyebrow>Hunch · {api.label(item.stop)}</Eyebrow>
      <p className="display mt-1 text-lead">{item.q}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {item.options.map((o, i) => (
          <button
            key={o}
            type="button"
            disabled={!live || api.s.busy}
            onClick={() => api.pickHunch(item.id, i)}
            className={cn(
              "rounded-[var(--radius-control)] border px-3 py-1.5 text-ui transition-colors",
              item.pick === i ? "border-ink bg-paper-sunk" : "border-rule",
              live ? "hover:border-ink-faint" : item.pick !== i && "opacity-50",
            )}
          >
            {live && <span className="mr-2 font-mono text-caption text-ink-faint">{i + 1}</span>}
            {o}
          </button>
        ))}
      </div>
      {live ? (
        <div className="mt-2 flex flex-wrap items-center gap-4 text-small text-ink-soft">
          <span className="text-caption text-ink-faint">Hunches aren&apos;t judged and leave no mark.</span>
          <button type="button" onClick={() => api.control(item.id, "lost")} className="underline-offset-2 hover:text-ink hover:underline">
            I&apos;m lost
          </button>
        </div>
      ) : (
        item.pick === -1 && <p className="mt-2 text-small text-ink-faint">You set this one aside.</p>
      )}
    </div>
  );
}

const isTyping = () => {
  const t = document.activeElement as HTMLElement | null;
  return !!t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT");
};

/** Pretend speech: the sample sentence lands word by word, as the real mic's words would. */
function useFakeSpeech(onWords: (t: string) => void) {
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);
  return (sentence: string, from: string) => {
    if (timer.current) clearInterval(timer.current);
    const words = sentence.split(" ");
    let i = 0;
    const base = from.trim() ? `${from.trim()} ` : "";
    timer.current = setInterval(() => {
      i++;
      onWords(base + words.slice(0, i).join(" "));
      if (i >= words.length && timer.current) clearInterval(timer.current);
    }, 90);
  };
}

/** The live question. Options pick, the Gut Check sits beside Submit, the mic opens by itself after a miss. */
export function QuestionInput({ item, api }: { item: QItem; api: LessonApi }) {
  const [pick, setPick] = useState<number | null>(null);
  const [gut, setGut] = useState<Gut | null>(null);
  const [thinking, setThinking] = useState("");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(item.mic);
  const speak = useFakeSpeech(setThinking);
  const own = item.role === "own";
  const contrast = item.role === "contrast";
  const ready = own ? text.trim().length > 1 : pick !== null;
  const submit = (dontKnow = false) => {
    if (!dontKnow && !ready) return;
    const a: Answer = { pick: dontKnow ? null : pick, text, gut: dontKnow ? null : gut, thinking, dontKnow };
    api.answer(item.id, a);
  };
  const latest = useRef(submit);
  latest.current = submit;

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      const typing = isTyping();
      const n = Number(e.key);
      if (!typing && !own && n >= 1 && n <= item.options.length) setPick(n - 1);
      if (e.key === "Enter" && !e.shiftKey && (document.activeElement as HTMLElement | null)?.dataset.enter !== "skip") {
        const el = document.activeElement as HTMLElement | null;
        if (el?.tagName === "BUTTON" && el.getAttribute("role") !== "radio") return;
        e.preventDefault();
        latest.current();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [item, own]);

  return (
    <div className="space-y-4">
      {own ? (
        <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="A sentence or two, however rough." className={field} />
      ) : (
        <div role="radiogroup" className="space-y-2">
          {item.options.map((o, i) => (
            <button
              key={o.text}
              type="button"
              role="radio"
              aria-checked={pick === i}
              onClick={() => setPick(i)}
              className={cn(
                "flex w-full items-start gap-3 rounded-[var(--radius-control)] border px-3 py-2.5 text-left text-ui transition-[border,background] duration-200",
                pick === i ? "border-ink bg-paper-sunk" : "border-rule bg-paper-raised hover:border-ink-faint",
              )}
            >
              <span className={cn("mt-px grid size-5 shrink-0 place-items-center rounded-full border font-mono text-label", pick === i ? "border-ink bg-ink text-paper" : "border-ink-faint/60 text-ink-faint")}>{i + 1}</span>
              {o.text}
            </button>
          ))}
          {!contrast && (
            <button type="button" onClick={() => submit(true)} className="w-full rounded-[var(--radius-control)] border border-dashed border-rule px-3 py-2 text-left text-ui text-ink-soft hover:border-ink-faint hover:text-ink">
              I don&apos;t know
            </button>
          )}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between gap-3">
          <label className="eyebrow" htmlFor={`think-${item.id}`}>
            Thinking out loud <span className="normal-case tracking-normal text-ink-faint">· optional</span>
          </label>
          <button
            type="button"
            onClick={() => setListening((l) => !l)}
            className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-caption", listening ? "bg-living-wash font-medium text-living" : "text-ink-soft hover:text-ink")}
          >
            {listening ? (
              <>
                <span className="size-2 rounded-full bg-living motion-safe:animate-pulse" aria-hidden /> <Mic className="size-3.5" aria-hidden /> Listening
              </>
            ) : (
              <>
                <MicOff className="size-3.5" aria-hidden /> Speak
              </>
            )}
          </button>
        </div>
        <textarea id={`think-${item.id}`} value={thinking} onChange={(e) => setThinking(e.target.value)} rows={2} placeholder={listening ? "Say what you're thinking. Your words land here." : "Talk it through, or type it."} className={cn(field, "mt-1", listening && "border-living/50")} />
        <p className="mt-1 flex flex-wrap gap-2 font-mono text-label text-ink-faint">
          <span>prototype · say:</span>
          <button type="button" className="underline" onClick={() => (setListening(true), speak(SAMPLE_THINKING.right, thinking))}>
            a right reason
          </button>
          <button type="button" className="underline" onClick={() => (setListening(true), speak(SAMPLE_THINKING.wrong, ""))}>
            a wrong reason (→ Partly)
          </button>
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-x-5 gap-y-3 rounded-[var(--radius-control)] border border-rule-soft bg-paper-sunk/60 p-3">
        {!contrast && !own && (
          <fieldset>
            <legend className="text-small font-medium">How sure are you?</legend>
            <div className="mt-1.5 flex gap-1.5" role="radiogroup">
              {GUTS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="radio"
                  aria-checked={gut === g.id}
                  data-on={gut === g.id}
                  onClick={() => setGut(gut === g.id ? null : g.id)}
                  className={cn("rounded-full border border-rule bg-paper-raised px-3.5 py-1.5 text-ui text-ink-soft transition-colors hover:border-ink-faint", g.tone)}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <div className="flex-1" />
        <Button size="lg" disabled={!ready || api.s.busy} onClick={() => submit()}>
          {contrast ? "Answer" : "Submit"} <span className="font-mono text-caption opacity-60">↵</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-ink-soft">
        <button type="button" onClick={() => api.control(item.id, "lost")} className="underline-offset-2 hover:text-ink hover:underline">
          I&apos;m lost
        </button>
        <button type="button" onClick={() => api.control(item.id, "move-on")} className="underline-offset-2 hover:text-ink hover:underline">
          Move on anyway
        </button>
        <div className="flex-1" />
        {!contrast && <ReportLink what="check" onSend={() => api.report(item.id)} />}
      </div>
    </div>
  );
}

/** A question once answered: the pick, the verdict and its reply. */
export function AnsweredQuestion({ item, quiet = false }: { item: QItem; quiet?: boolean }) {
  const a = item.answer;
  const picked = a?.pick != null ? item.options[a.pick] : null;
  return (
    <div className={cn("space-y-2", quiet && "opacity-75")}>
      {a && !a.dontKnow && (picked || a.text) && (
        <p className="text-ui text-ink-soft">
          <span className="text-ink-faint">You picked: </span>
          {picked ? picked.text : `“${a.text}”`}
          {a.gut && <span className="ml-2 font-mono text-caption text-ink-faint">· {a.gut.replace("-", " ")}</span>}
        </p>
      )}
      {a?.thinking && <p className="text-small italic text-ink-faint">“{a.thinking}”</p>}
      {item.verdict && (
        <p className="flex items-center gap-2">
          <VerdictGlyph v={item.verdict} />
          <span className="display text-display">{VERDICT[item.verdict]}</span>
        </p>
      )}
      {item.reply && <p className="text-ui leading-relaxed">{item.reply}</p>}
      {item.missed && (
        <p className="text-ui text-ink-soft">
          <span className="eyebrow mr-2">What the reasoning missed</span>
          {item.missed}
        </p>
      )}
      {item.credited && <p className="text-small text-ink-soft">One move worth keeping: {item.credited}.</p>}
      {item.set && (
        <p className="text-small text-ink-faint">
          {item.set === "moved-on" ? "You moved on. It'll come back in practice." : item.set === "lost" ? "You said you were lost here." : "You reported this one. It doesn't count."}
        </p>
      )}
    </div>
  );
}

export function QuestionBlock({ item, api, live }: { item: QItem; api: LessonApi; live: boolean }) {
  return (
    <div>
      <Eyebrow>{ROLE_EYEBROW[item.role]}</Eyebrow>
      <p className="display mt-1 text-lead">{item.q}</p>
      <div className="mt-3">{live ? <QuestionInput key={item.id} item={item} api={api} /> : <AnsweredQuestion item={item} />}</div>
    </div>
  );
}

/** That's it, or Move on anyway: a quiet bar fills, then the next thing arrives. Enter skips the wait. */
export function AutoAdvance({ s, api, label }: { s: Lesson; api: LessonApi; label?: string }) {
  if (!s.advancing) return null;
  return (
    <div className="flex items-center gap-3">
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-rule-soft">
        <div key={s.advancing.since} className="h-full origin-left bg-living" style={{ animation: `pf-fill ${s.advancing.ms}ms linear both` }} />
      </div>
      <button type="button" onClick={api.proceed} className="shrink-0 font-mono text-caption text-ink-faint hover:text-ink">
        {label ?? "Moving on"} · ↵ now
      </button>
      <style>{`@keyframes pf-fill { from { transform: scaleX(0) } to { transform: scaleX(1) } }`}</style>
    </div>
  );
}

/** The map beside the lesson. A Detour's stop appears the moment it's inserted, under the stop it stepped down from; dropped stops fade. */
export function MapPanel({ s, className }: { s: Lesson; className?: string }) {
  const map = useMemo(() => {
    const goal: MapNode = { id: GOAL.key, label: GOAL.label, description: GOAL.label, role: "goal", bloom: "apply", coverage: "covered" };
    const nodes: MapNode[] = [goal, ...s.route.map((r) => ({ id: r.key, label: r.label, description: r.label, role: r.role, bloom: "understand" as const, coverage: "covered" as const }))];
    const edges: MapEdge[] = [
      { from: "rate", to: "compound", type: "prerequisite" },
      { from: "simple", to: GOAL.key, type: "part-of" },
      { from: "compound", to: GOAL.key, type: "part-of" },
    ];
    if (s.route.some((r) => r.key === DETOUR.key)) edges.push({ from: DETOUR.key, to: DETOUR.from, type: "prerequisite" });
    const states: Record<string, ProgressState> = { [GOAL.key]: "in-view" };
    for (const r of s.route) states[r.key] = s.outcome[r.key] === "landed" ? "engaged" : "in-view";
    return { nodes, edges, states };
  }, [s.route, s.outcome]);
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-card)] border border-rule-soft", className)}>
      <LivingMap
        fill
        fit
        details={false}
        legend={false}
        nodes={map.nodes}
        edges={map.edges}
        states={map.states}
        fadedIds={s.dropped}
        highlight={[s.current]}
        celebrate={s.joined ? [s.joined] : undefined}
        ariaLabel="Your learning map, with the route"
        className="h-full w-full"
      />
    </div>
  );
}

/** The route as a rail, the detour indented under the stop it stepped down from. */
export function RouteRail({ s, className }: { s: Lesson; className?: string }) {
  return (
    <ol className={className}>
      {s.route.map((r, i) => {
        const off = s.dropped.includes(r.key);
        const here = s.current === r.key && !off;
        const done = !!s.outcome[r.key];
        return (
          <li key={r.key} className={cn("relative flex gap-3 pb-4 last:pb-0", r.detour && "pl-5", off && "opacity-40")}>
            {i < s.route.length - 1 && <span aria-hidden className="absolute left-[9px] top-5 h-full w-px bg-rule" />}
            {r.detour && <span aria-hidden className="absolute left-[9px] top-[11px] h-px w-[20px] bg-rule" />}
            <span aria-hidden className={cn("relative z-10 mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border bg-paper", here ? "border-living" : done ? "border-living/60" : "border-ink-faint/60")}>
              <span className={cn("rounded-full", here ? "size-2.5 bg-living" : done ? "size-2 bg-living/60" : "size-1.5")} />
            </span>
            <p className={cn("text-ui", here ? "font-medium" : "text-ink-soft", off && "line-through decoration-ink-faint")}>
              {r.label}
              {r.detour && <span className="ml-2 text-caption text-ink-faint">a step down</span>}
              {off && <span className="ml-2 text-caption text-ink-faint">off the route</span>}
              {s.outcome[r.key] === "landed" && <span className="ml-2 text-caption text-living">landed</span>}
              {s.outcome[r.key] === "moved-on" && <span className="ml-2 text-caption text-ink-faint">moved on</span>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export const stopLabel = (s: Lesson, key: string) => s.route.find((r) => r.key === key)?.label ?? key;

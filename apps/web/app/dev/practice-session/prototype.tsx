"use client";
/**
 * PROTOTYPE (throwaway) — #156 "What does a practice session look like?"
 *
 * One route. ?variant=A|B|C picks the session's look (← → keys work) and
 * ?entry=desk|video|goal|map|fresh picks where practice is offered. The
 * floating bar is the prototype's, not the design's.
 */
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { planSession, type Scope } from "./content";
import { ENTRIES, EntryScreen, PlanningFrame, type EntryKind } from "./entries";
import type { Ctx } from "./parts";
import { useSession } from "./session";
import { VariantA, VariantB, VariantC } from "./variants";
import { voiceHub } from "./voice";

const VARIANTS = [
  { key: "A", name: "One at a time", C: VariantA, auto: false },
  { key: "B", name: "The stack", C: VariantB, auto: true },
  { key: "C", name: "Beside the map", C: VariantC, auto: false },
] as const;

type Pace = "variant" | "learner" | "auto";

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div>
      <p className="eyebrow mb-1">{label}</p>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn("h-7 rounded-md border px-2.5 text-small transition-colors", value === o.value ? "border-ink bg-ink text-paper" : "border-rule text-ink-soft hover:border-ink-faint hover:text-ink")}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

type Opts = { voice: "live" | "mock"; thinkAloud: boolean; pace: Pace };

/** A running session. Mounted per start, so switching variant keeps your place. */
function Session({ scope, variantIdx, opts, evOpen, onExit }: { scope: Scope; variantIdx: number; opts: Opts; evOpen: boolean; onExit: () => void }) {
  const problems = useMemo(() => planSession(scope), [scope]);
  const auto = opts.pace === "variant" ? VARIANTS[variantIdx]!.auto : opts.pace === "auto";
  const api = useSession(problems, auto);
  const ctx: Ctx = { api, voice: opts.voice, thinkAloud: opts.thinkAloud, auto, onExit };
  const last = api.pos === problems.length - 1;

  // Auto-follow (#155's flow): after a verdict the next problem arrives by itself, except at the end and while a contrast question waits.
  const submitted = !!api.a?.submitted;
  useEffect(() => {
    if (!auto || !submitted || api.waiting || api.done || last) return;
    const t = setTimeout(() => {
      voiceHub.commit();
      api.actions.next();
    }, 700);
    return () => clearTimeout(t);
  }, [auto, submitted, api.waiting, api.done, last, api.pos, api.actions]);

  // Keyboard-driven: Enter does the main thing, A–D pick, H hints, 1/2 answer the contrast question.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement as HTMLElement | null;
      const tag = el?.tagName;
      const typing = tag === "TEXTAREA" || tag === "INPUT";
      if (el?.dataset.enter === "skip") return;
      const p = api.current;
      const a = api.a;

      if (e.key === "Enter" && !e.shiftKey) {
        if (tag === "BUTTON" || tag === "A") return;
        if (api.done) {
          e.preventDefault();
          onExit();
          return;
        }
        if (!p || !a) return;
        const can = p.kind === "choice" ? !!a.choice : a.text.trim().length > 2;
        if (!a.submitted && can) {
          e.preventDefault();
          voiceHub.commit();
          api.actions.submit(p.id);
        } else if (a.submitted && (!auto || last) && !api.waiting) {
          e.preventDefault();
          api.actions.next();
        }
        return;
      }

      if (typing || !p || !a) return;
      const k = e.key.toLowerCase();
      if (!a.submitted && p.kind === "choice" && k.length === 1 && "abcd".includes(k)) {
        const o = p.options![k.charCodeAt(0) - 97];
        if (o) api.actions.patch(p.id, { choice: o.id });
      }
      if (!a.submitted && k === "h" && a.rung < 3) api.actions.hint(p.id);
      if (a.contrast === "asked" && p.contrast && (k === "1" || k === "2")) api.actions.answerContrast(p.id, p.contrast.options[Number(k) - 1]!.breaks);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [api, auto, last, onExit]);

  const Cur = VARIANTS[variantIdx]!.C;
  return (
    <>
      <Cur ctx={ctx} scope={scope} />
      {evOpen && (
        <aside aria-label="Evidence written" className="fixed right-3 top-16 z-40 max-h-[70vh] w-72 space-y-2 overflow-y-auto rounded-2xl border border-ink/20 bg-paper-raised p-3 shadow-[var(--shadow-float)]">
          <p className="text-ui font-medium">Behind the scenes · prototype only</p>
          <p className="text-caption text-ink-faint">One entry per fact per answer (#153.13). None of this is shown to the learner.</p>
          {api.evidence.length === 0 && <p className="text-small text-ink-soft">Nothing yet. Answer a problem.</p>}
          {api.evidence.map((e, i) => (
            <dl key={i} className="grid grid-cols-[5.5rem_1fr] gap-x-2 rounded-md bg-paper-sunk p-2 font-mono text-caption">
              {(
                [
                  ["fact", e.fact],
                  ["mode", e.mode],
                  ["verdict", e.verdict],
                  ["gut check", e.gut ?? "—"],
                  ["hint rung", String(e.hintRung)],
                  ["recent", e.recent ? "yes" : "no"],
                  ["unprompted", e.cameToMindUnprompted ? "yes" : "no"],
                  ["wrong idea", e.misconception ?? "—"],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-ink-faint">{k}</dt>
                  <dd className="break-words text-ink-soft">{v}</dd>
                </div>
              ))}
            </dl>
          ))}
        </aside>
      )}
    </>
  );
}

function Inner() {
  const router = useRouter();
  const sp = useSearchParams();
  const key = (sp.get("variant") ?? "A").toUpperCase();
  const idx = Math.max(0, VARIANTS.findIndex((v) => v.key === key));
  const entry = ((ENTRIES.find((e) => e.key === sp.get("entry"))?.key ?? "desk") as EntryKind);
  const [opts, setOpts] = useState<Opts>({ voice: "live", thinkAloud: true, pace: "variant" });
  const [open, setOpen] = useState(false);
  const [evOpen, setEvOpen] = useState(false);
  const [stage, setStage] = useState<"entry" | "planning" | "session">("entry");
  const [scope, setScope] = useState<Scope>({ kind: "desk" });
  const [run, setRun] = useState(0);

  const url = useCallback((v: string, e: string) => `?variant=${v}&entry=${e}`, []);
  const go = useCallback((to: number) => router.replace(url(VARIANTS[(to + VARIANTS.length) % VARIANTS.length]!.key, entry), { scroll: false }), [router, url, entry]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (el && (/^(INPUT|TEXTAREA)$/.test(el.tagName) || el.isContentEditable || el.getAttribute("role") === "slider")) return;
      if (stage === "entry") return;
      if (e.key === "ArrowLeft") go(idx - 1);
      if (e.key === "ArrowRight") go(idx + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, idx, stage]);

  // Enter on an entry screen takes its primary offer.
  const start = useCallback((s: Scope, o?: { plan?: boolean }) => {
    setScope(s);
    setRun((r) => r + 1);
    setStage(o?.plan ? "planning" : "session");
    window.scrollTo({ top: 0 });
  }, []);
  const primary: Record<EntryKind, Scope> = {
    desk: { kind: "desk" },
    video: { kind: "outcome", outcome: "backprop" },
    goal: { kind: "outcome", outcome: "attention" },
    map: { kind: "concepts", ids: ["softmax"] },
    fresh: { kind: "outcome", outcome: "attention" },
  };
  useEffect(() => {
    if (stage !== "entry" || entry === "map") return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (e.key !== "Enter" || (el && /^(BUTTON|A|INPUT|TEXTAREA)$/.test(el.tagName))) return;
      e.preventDefault();
      start(primary[entry], entry === "fresh" ? { plan: true } : undefined);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, entry, start]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof Opts>(k: K, v: Opts[K]) => setOpts((o) => ({ ...o, [k]: v }));
  const exit = useCallback(() => setStage("entry"), []);

  return (
    <>
      {stage === "entry" && <EntryScreen key={entry} kind={entry} onStart={start} />}
      {stage === "planning" && <PlanningFrame onDone={() => setStage("session")} />}
      {stage === "session" && <Session key={run} scope={scope} variantIdx={idx} opts={opts} evOpen={evOpen} onExit={exit} />}

      <div className="fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-3">
        {open && (
          <div role="dialog" aria-label="Prototype options" className="max-h-[70vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-ink/20 bg-paper-raised p-4 shadow-[var(--shadow-float)] animate-rise">
            <div className="flex items-center justify-between">
              <p className="text-ui font-medium">Prototype options</p>
              <button aria-label="Close" onClick={() => setOpen(false)} className="grid size-6 place-items-center rounded-full hover:bg-paper-sunk">
                <X className="size-3.5" />
              </button>
            </div>
            <Seg
              label="Where practice is offered"
              value={entry}
              onChange={(v) => {
                setStage("entry");
                router.replace(url(VARIANTS[idx]!.key, v), { scroll: false });
              }}
              options={ENTRIES.map((e) => ({ value: e.key, label: e.label }))}
            />
            <Seg label="The pause between problems" value={opts.pace} onChange={(v) => set("pace", v)} options={[{ value: "variant", label: "Per variant" }, { value: "learner", label: "The learner's (Enter)" }, { value: "auto", label: "Follows by itself (#155)" }]} />
            <Seg label="Think out loud (listening starts with each problem)" value={opts.thinkAloud ? "on" : "off"} onChange={(v) => set("thinkAloud", v === "on")} options={[{ value: "on", label: "On" }, { value: "off", label: "Off" }]} />
            <Seg label="Voice button" value={opts.voice} onChange={(v) => set("voice", v)} options={[{ value: "live", label: "Live (Gemini token)" }, { value: "mock", label: "Mock" }]} />
            <Seg label="Evidence written (prototype's view)" value={evOpen ? "on" : "off"} onChange={(v) => setEvOpen(v === "on")} options={[{ value: "off", label: "Hidden" }, { value: "on", label: "Show" }]} />
            <div className="flex items-center justify-between gap-3 border-t border-rule-soft pt-3">
              <p className="text-caption text-ink-faint">Tips: pick a wrong option, “I don't know”, or “Sure” on a miss. For the open ones, try saying only half the chain. Press H for a hint.</p>
              <button className="h-7 shrink-0 rounded-md border border-rule px-2.5 text-small hover:border-ink-faint" onClick={() => setStage("entry")}>
                Back to the entry
              </button>
            </div>
          </div>
        )}
        <div className="flex items-center gap-1 rounded-full border border-ink/25 bg-ink px-1.5 py-1.5 text-paper shadow-[var(--shadow-float)]">
          <button aria-label="Previous variant" onClick={() => go(idx - 1)} className="grid size-7 place-items-center rounded-full hover:bg-paper/15">
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-44 text-center text-small">
            <span className="font-mono">{VARIANTS[idx]!.key}</span> · {VARIANTS[idx]!.name}
          </span>
          <button aria-label="Next variant" onClick={() => go(idx + 1)} className="grid size-7 place-items-center rounded-full hover:bg-paper/15">
            <ChevronRight className="size-4" />
          </button>
          <span aria-hidden className="mx-1 h-4 w-px bg-paper/25" />
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-small hover:bg-paper/15">
            <SlidersHorizontal className="size-3.5" /> Options
          </button>
        </div>
      </div>
    </>
  );
}

export function Prototype() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}

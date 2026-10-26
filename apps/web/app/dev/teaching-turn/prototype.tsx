"use client";
/**
 * PROTOTYPE (throwaway) — #155 "What does a teaching turn look like?"
 *
 * One route, three placements switched with ?variant=A|B|C (← → keys work),
 * plus a panel for the working names. Session state is lifted here so
 * switching placement keeps your place in the lesson.
 */
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { DEFAULT_NAMES, VERDICT_SETS, WORD_SETS, terms, type Names } from "./content";
import type { Ctx } from "./parts";
import { useSession } from "./session";
import { VariantA, VariantB, VariantC } from "./variants";

const VARIANTS = [
  { key: "A", name: "Workspace panel", C: VariantA },
  { key: "B", name: "Its own route", C: VariantB },
  { key: "C", name: "Coach panel", C: VariantC },
] as const;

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

function Inner() {
  const router = useRouter();
  const sp = useSearchParams();
  const key = (sp.get("variant") ?? "A").toUpperCase();
  const idx = Math.max(0, VARIANTS.findIndex((v) => v.key === key));
  const [names, setNames] = useState<Names>(DEFAULT_NAMES);
  const [voice, setVoice] = useState<"live" | "mock">("live");
  const [open, setOpen] = useState(false);
  const api = useSession();
  const t = terms(names);
  const ctx: Ctx = { api, t, voice };

  const go = useCallback(
    (to: number) => {
      const n = (to + VARIANTS.length) % VARIANTS.length;
      router.replace(`?variant=${VARIANTS[n]!.key}`, { scroll: false });
    },
    [router],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (el && (/^(INPUT|TEXTAREA)$/.test(el.tagName) || el.isContentEditable || el.getAttribute("role") === "slider")) return;
      if (e.key === "ArrowLeft") go(idx - 1);
      if (e.key === "ArrowRight") go(idx + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, idx]);

  const Cur = VARIANTS[idx]!.C;
  const set = <K extends keyof Names>(k: K, v: Names[K]) => setNames((n) => ({ ...n, [k]: v }));

  return (
    <>
      <Cur ctx={ctx} />

      {/* Floating prototype bar: obviously not part of the design being judged */}
      <div className="fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-3">
        {open && (
          <div role="dialog" aria-label="Working names" className="max-h-[70vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-ink/20 bg-paper-raised p-4 shadow-[var(--shadow-float)] animate-rise">
            <div className="flex items-center justify-between">
              <p className="text-ui font-medium">Working names · prototype only</p>
              <button aria-label="Close" onClick={() => setOpen(false)} className="grid size-6 place-items-center rounded-full hover:bg-paper-sunk">
                <X className="size-3.5" />
              </button>
            </div>
            <Seg label="The moment" value={names.mode} onChange={(v) => set("mode", v)} options={[{ value: "untangle", label: "Untangle" }, { value: "scribble", label: "Scribble" }]} />
            <Seg label="Finding the edge" value={names.edge} onChange={(v) => set("edge", v)} options={[{ value: "finding", label: "Edge Finding" }, { value: "hunt", label: "Edge hunt" }]} />
            <Seg label="A true claim underneath a concept" value={names.fact} onChange={(v) => set("fact", v)} options={[{ value: "fact", label: "Fact" }, { value: "nugget", label: "Nugget" }, { value: "claim", label: "Claim" }]} />
            <Seg
              label="Broadly's confidence words"
              value={names.words}
              onChange={(v) => set("words", v)}
              options={(Object.keys(WORD_SETS) as Names["words"][]).map((k) => ({ value: k, label: WORD_SETS[k].label }))}
            />
            <Seg
              label="Verdict words (the two #152 resolution comments differ)"
              value={names.verdicts}
              onChange={(v) => set("verdicts", v)}
              options={(Object.keys(VERDICT_SETS) as Names["verdicts"][]).map((k) => ({ value: k, label: VERDICT_SETS[k].label }))}
            />
            <Seg label="Voice button" value={voice} onChange={setVoice} options={[{ value: "live", label: "Live (Gemini token)" }, { value: "mock", label: "Mock" }]} />
            <div className="flex items-center justify-between border-t border-rule-soft pt-3">
              <p className="text-caption text-ink-faint">Tip: in a check, submit “I don't know”, a wrong option, or “Sure” on a miss to see each verdict.</p>
              <button className="h-7 shrink-0 rounded-md border border-rule px-2.5 text-small hover:border-ink-faint" onClick={api.actions.reset}>
                Restart lesson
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
            <SlidersHorizontal className="size-3.5" /> Names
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

"use client";
/**
 * PROTOTYPE (throwaway) — #221 "How does the lesson page move between questions, stops and detours?"
 *
 * Four variants of the Untangle lesson page on one route, switched with ?variant=A|B|C|D
 * (← → keys work). The lesson is lifted here, so switching keeps your place.
 */
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useLesson } from "./engine";
import { VariantA, VariantB, VariantC, VariantD } from "./variants";

const VARIANTS = [
  { key: "A", name: "Pinned teaching", C: VariantA },
  { key: "B", name: "One stack, one spine", C: VariantB },
  { key: "C", name: "Thread and dock", C: VariantC },
  { key: "D", name: "Stack + dock + stop moment", C: VariantD },
] as const;

function Inner() {
  const router = useRouter();
  const sp = useSearchParams();
  const key = (sp.get("variant") ?? "A").toUpperCase();
  const idx = Math.max(0, VARIANTS.findIndex((v) => v.key === key));
  const v = VARIANTS[idx]!;
  const api = useLesson();
  const go = (d: number) => router.replace(`?variant=${VARIANTS[(idx + d + VARIANTS.length) % VARIANTS.length]!.key}`, { scroll: false });

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = document.activeElement as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "Enter" && api.s.advancing) api.proceed();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const r = api.s.runs[api.s.current];
  return (
    <>
      <v.C api={api} />
      <div className="fixed inset-x-0 bottom-3 z-50 flex justify-center px-3">
        <div className="flex items-center gap-1 rounded-full bg-ink px-2 py-1.5 text-paper shadow-lg">
          <button type="button" aria-label="Previous variant" onClick={() => go(-1)} className="grid size-7 place-items-center rounded-full hover:bg-paper/15">
            <ChevronLeft className="size-4" />
          </button>
          <span className="px-2 text-small font-medium">
            {v.key} · {v.name}
          </span>
          <button type="button" aria-label="Next variant" onClick={() => go(1)} className="grid size-7 place-items-center rounded-full hover:bg-paper/15">
            <ChevronRight className="size-4" />
          </button>
          <span className="mx-1 h-4 w-px bg-paper/25" />
          <span className="hidden px-1 font-mono text-label text-paper/70 sm:inline">
            stop {api.s.current} · misses {r?.misses ?? 0} · checks {r?.checks ?? 0}
            {api.s.advancing ? " · advancing" : ""}
            {api.s.busy ? " · thinking" : ""}
          </span>
          <button type="button" aria-label="Start again" onClick={api.restart} className="grid size-7 place-items-center rounded-full hover:bg-paper/15">
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}

export function UntangleFlowPrototype() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}

"use client";
import { ArrowDown, ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/cn";

export type BarState =
  | { kind: "reading"; message: string }
  | { kind: "stopped"; onRetry: () => void }
  | { kind: "pick"; message: string; onGo: () => void }
  | { kind: "ready" | "incomplete" | "opening"; message: string; preview?: string; onOpen: () => void; onGo?: () => void }
  | { kind: "error"; message: string; onOpen: () => void };

/**
 * The sticky foot of the Reading Room: a live status while Broadly reads,
 * then the single next step. It never blocks reading — it just tells you
 * what's left.
 */
export function ActionBar({ state }: { state: BarState }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-rule-soft bg-paper/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md supports-[backdrop-filter]:bg-paper/80">
      <div className="mx-auto flex min-h-[4.25rem] max-w-5xl items-center gap-4 px-5 py-3 sm:px-8">
        <div className="min-w-0 flex-1" aria-live="polite">
          <Left state={state} />
        </div>
        <Right state={state} />
      </div>
    </div>
  );
}

function Left({ state }: { state: BarState }) {
  switch (state.kind) {
    case "reading":
      return (
        <p className="flex items-center gap-2.5 text-sm text-ink-soft">
          <span className="size-2 shrink-0 animate-breathe rounded-full bg-living" aria-hidden />
          <span className="truncate">{state.message}</span>
        </p>
      );
    case "stopped":
      return <p className="text-sm text-ink-soft">Reading stopped before it finished.</p>;
    case "error":
      return <p role="alert" className="text-sm text-danger">{state.message}</p>;
    default:
      return (
        <>
          {"preview" in state && state.preview && <p className="display-italic truncate text-[1.0625rem] text-ink">“{state.preview}”</p>}
          <p className={cn("text-[0.8125rem] text-ink-soft", "preview" in state && state.preview && "mt-0.5")}>{state.message}</p>
        </>
      );
  }
}

function Right({ state }: { state: BarState }) {
  const base =
    "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] px-5 text-[0.9375rem] font-medium transition-[background,opacity,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.98]";
  if (state.kind === "reading") return null;
  if (state.kind === "stopped")
    return (
      <button type="button" onClick={state.onRetry} className={cn(base, "bg-ink text-paper hover:bg-ink/90")}>
        <RefreshCw className="size-4" aria-hidden /> Try again
      </button>
    );
  if (state.kind === "pick")
    return (
      <button type="button" onClick={state.onGo} className={cn(base, "bg-paper-raised text-ink ring-1 ring-rule hover:ring-ink-faint")}>
        See outcomes <ArrowDown className="size-4" aria-hidden />
      </button>
    );
  const incomplete = state.kind === "incomplete";
  const opening = state.kind === "opening";
  return (
    <button
      type="button"
      // aria-disabled (not disabled) so tapping an unfinished bar scrolls you to what's missing.
      aria-disabled={incomplete || opening}
      onClick={() => (incomplete ? ("onGo" in state ? state.onGo?.() : undefined) : opening ? undefined : state.onOpen())}
      className={cn(base, "bg-ink text-paper shadow-[0_1px_0_oklch(1_0_0/0.15)_inset,0_6px_16px_-8px_oklch(0.2_0.02_50/0.6)] hover:bg-ink/90", (incomplete || opening) && "opacity-50")}
    >
      {opening ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden /> Opening…
        </>
      ) : state.kind === "error" ? (
        "Try again"
      ) : (
        <>
          Open this outcome <ArrowRight className="size-4" aria-hidden />
        </>
      )}
    </button>
  );
}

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
    <div className="fixed inset-x-0 bottom-0 z-20 shrink-0 border-t border-rule-soft bg-paper/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md supports-[backdrop-filter]:bg-paper/80 lg:static lg:z-auto lg:bg-paper-sunk/50 lg:pb-0 lg:backdrop-blur-none">
      <div className="flex min-h-14 items-center gap-3 px-4 py-2.5 sm:px-5">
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
        <p className="flex items-center gap-2 text-[0.8125rem] text-ink-soft">
          <span className="size-1.5 shrink-0 animate-breathe rounded-full bg-living" aria-hidden />
          <span className="truncate">{state.message}</span>
        </p>
      );
    case "stopped":
      return <p className="text-[0.8125rem] text-ink-soft">Reading stopped before it finished.</p>;
    case "error":
      return <p role="alert" className="text-[0.8125rem] text-danger">{state.message}</p>;
    default:
      return (
        <>
          {"preview" in state && state.preview && <p className="display-italic truncate text-[0.875rem] text-ink">“{state.preview}”</p>}
          <p className={cn("text-[0.75rem] leading-snug text-ink-soft", "preview" in state && state.preview && "mt-0.5")}>{state.message}</p>
        </>
      );
  }
}

function Right({ state }: { state: BarState }) {
  const base =
    "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3 text-[0.8125rem] font-medium transition-[background,opacity,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.98]";
  if (state.kind === "reading") return null;
  if (state.kind === "stopped")
    return (
      <button type="button" onClick={state.onRetry} className={cn(base, "bg-ink text-paper hover:bg-ink/90")}>
        <RefreshCw className="size-3.5" aria-hidden /> Try again
      </button>
    );
  if (state.kind === "pick")
    return (
      <button type="button" onClick={state.onGo} className={cn(base, "bg-paper-raised text-ink ring-1 ring-rule hover:ring-ink-faint")}>
        See options <ArrowDown className="size-3.5" aria-hidden />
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
      className={cn(base, "bg-ink text-paper hover:bg-ink/85", (incomplete || opening) && "opacity-50")}
    >
      {opening ? (
        <>
          <Loader2 className="size-3.5 animate-spin" aria-hidden /> Opening…
        </>
      ) : state.kind === "error" ? (
        "Try again"
      ) : (
        <>
          Open this outcome <ArrowRight className="size-3.5" aria-hidden />
        </>
      )}
    </button>
  );
}

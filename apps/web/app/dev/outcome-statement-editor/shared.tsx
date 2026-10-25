"use client";
/** PROTOTYPE — throwaway. More shared pieces: candidate metadata, the kind-first row, and what a workspace edit turns into (#143). */
import { ArrowUpRight, Check, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Articulation } from "./articulation";
import { KIND_WORDS, KINDS, nearbyKinds, type Candidate, type Kind } from "./fixtures";
import { pill } from "./parts";

export function CandidateMeta({ c }: { c: Candidate }) {
  return (
    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption">
      {c.support === "supported" ? (
        <span className="inline-flex items-center gap-1 rounded bg-living-wash px-1.5 py-px font-medium text-living">
          <Check className="size-3" strokeWidth={3} /> This video gets you there
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded border border-dashed border-dusk/60 bg-dusk-wash px-1.5 py-px font-medium text-dusk">
          <ArrowUpRight className="size-3" strokeWidth={2.5} /> Needs more than this video
        </span>
      )}
      <span className="text-ink-soft">{KIND_WORDS[c.kind]}</span>
    </span>
  );
}

/** Kind-first: a way in, not a tap (#140 §8). One quiet row. */
export function KindFirstRow({ a, disabled, label = "Or start from what you want to do with it", className }: { a: Articulation; disabled?: boolean; label?: string; className?: string }) {
  const chosen = a.s.kindSource === "chosen" && a.s.source !== "candidate" ? a.s.kind : null;
  return (
    <div className={cn("text-small", className)}>
      <p className="text-ink-faint">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            disabled={disabled}
            onClick={() => a.dispatch({ type: "chooseKind", kind: k })}
            className={cn(
              "rounded-full border px-2 py-0.5 text-caption transition-colors disabled:opacity-40",
              chosen === k ? "border-living bg-living-wash text-ink" : "border-rule-soft text-ink-soft hover:border-rule hover:text-ink",
            )}
          >
            {KIND_WORDS[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Changing the kind in the workspace: 2–3 nearby kinds, each redrafts (#139 §3). */
export function NearbyKinds({ a, onPicked }: { a: Articulation; onPicked?: () => void }) {
  if (!a.s.kind) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-small">
      <span className="text-ink-faint">Closer to:</span>
      {nearbyKinds(a.s.kind).map((k: Kind) => (
        <button
          key={k}
          type="button"
          className={pill(k === a.s.kind)}
          onClick={() => {
            if (k !== a.s.kind) a.dispatch({ type: "stepKind", kind: k });
            onPicked?.();
          }}
        >
          {KIND_WORDS[k]}
        </button>
      ))}
    </div>
  );
}

/** What an edited headline turns into: rewording, refinement, or a redirect with a branch offer. */
export function EditOutcome({ a, className }: { a: Articulation; className?: string }) {
  const e = a.s.edit;
  if (!e || e.kind === "none") return null;
  if (e.kind === "rewording")
    return (
      <div className={cn("flex flex-wrap items-center gap-3 text-small text-ink-soft", className)}>
        <span>Same outcome, your new words. The plan stays as it is.</span>
        <Button size="sm" onClick={() => a.dispatch({ type: "editSave" })}>
          Save my wording
        </Button>
      </div>
    );
  if (e.kind === "refinement")
    return (
      <div className={cn("max-w-2xl rounded-lg border border-rule-soft bg-paper-raised p-3.5 text-small", className)}>
        <p className="eyebrow">Here’s what I’ll plan for</p>
        <p className="mt-1.5 text-ink-faint line-through">{a.s.capability}</p>
        <p className="display text-body font-medium text-ink">{e.capability}</p>
        <p className="mt-2 text-ink-soft">
          That changes what the plan aims at. Your progress stays; the plan will offer a refresh when you’re ready. Close?
        </p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => a.dispatch({ type: "editSave" })}>
            That’s it
          </Button>
          <Button size="sm" variant="secondary" onClick={() => a.dispatch({ type: "editCancel" })}>
            Not quite
          </Button>
        </div>
      </div>
    );
  return (
    <div className={cn("max-w-2xl rounded-lg border border-dashed border-dusk/60 bg-dusk-wash/40 p-3.5 text-small", className)}>
      <p className="font-medium text-ink">That sounds like a different outcome.</p>
      <p className="mt-1 text-ink-soft">
        “{e.text}” works on different things from this map. Start it separately and keep this one as it is, or change this one?
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => a.dispatch({ type: "branch" })}>
          <GitBranch className="size-3.5" /> Start it separately
        </Button>
        <Button size="sm" variant="secondary" onClick={() => a.dispatch({ type: "editSave" })}>
          Change this one
        </Button>
      </div>
    </div>
  );
}

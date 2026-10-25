"use client";
/**
 * PROTOTYPE — throwaway. Pieces the variants share: the decided taps (#140),
 * the reflection, the kind chip (#139), and the prototype chrome (state
 * readout, variant switcher).
 */
import { useEffect, useId, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Articulation, Part, Surface } from "./articulation";
import { FAMILIARITY, KIND_WORDS, PURPOSES, lowerFirst, whyThisKind, youVoice, type Kind } from "./fixtures";

export const pill = (on: boolean) =>
  cn(
    "relative inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-small leading-snug select-none text-left",
    "transition-[background,border-color,color,transform] duration-200 active:scale-[0.97]",
    on ? "border-living bg-living-wash text-ink" : "border-rule bg-paper-raised text-ink-soft hover:border-ink-faint hover:text-ink",
  );

export function KindChip({ a, className }: { a: Articulation; className?: string }) {
  const [why, setWhy] = useState(false);
  const { kind, kindSource, shownBy } = a.s;
  if (!kind) return null;
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-rule-soft px-2 text-caption text-ink">
        <span className="size-1.5 rounded-full bg-living" aria-hidden />
        {KIND_WORDS[kind]}
        <span className="text-ink-faint">· {kindSource === "chosen" ? "you chose" : "my guess"}</span>
      </span>
      <button type="button" onClick={() => setWhy((w) => !w)} className="text-caption text-ink-faint underline-offset-2 hover:text-ink hover:underline">
        Why this kind?
      </button>
      {why && <span className="basis-full text-caption leading-snug text-ink-soft">{whyThisKind(kind, shownBy, a.purposePhrase)}</span>}
    </span>
  );
}

/** Radio pills plus an optional "In my words…" that turns into a field. */
export function Pills({
  legend,
  note,
  options,
  value,
  onPick,
  onCustom,
  customPlaceholder,
  className,
}: {
  legend?: React.ReactNode;
  note?: React.ReactNode;
  options: { id: string; label: string }[];
  value: string | null;
  onPick: (id: string) => void;
  onCustom?: (text: string) => void;
  customPlaceholder?: string;
  className?: string;
}) {
  const [custom, setCustom] = useState<string | null>(null);
  const isCustom = value !== null && !options.some((o) => o.id === value);
  return (
    <fieldset className={cn("min-w-0", className)}>
      {legend && <legend className="mb-2 text-ui leading-snug font-medium">{legend}</legend>}
      {note && <p className="-mt-1 mb-2 text-small leading-snug text-ink-soft">{note}</p>}
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => (setCustom(null), onPick(o.id))} className={pill(value === o.id)}>
            {value === o.id && <Check className="size-3 shrink-0 text-living" strokeWidth={3} aria-hidden />}
            {o.label}
          </button>
        ))}
        {onCustom && (
          <button type="button" onClick={() => setCustom(custom ?? "")} className={cn(pill(isCustom || custom !== null), "italic")}>
            {isCustom && <Check className="size-3 shrink-0 text-living" strokeWidth={3} aria-hidden />}
            {isCustom ? value : "In my words…"}
          </button>
        )}
      </div>
      {custom !== null && onCustom && (
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim()) onCustom(custom.trim());
            setCustom(null);
          }}
        >
          <input
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder={customPlaceholder}
            className="min-w-0 flex-1 rounded-md border border-rule bg-paper-raised px-2.5 py-1.5 text-small focus:border-living focus:outline-none"
          />
          <Button type="submit" size="sm" variant="secondary">
            Use this
          </Button>
        </form>
      )}
    </fieldset>
  );
}

export function PurposeTap({ a, legend = "Why this one?", className }: { a: Articulation; legend?: React.ReactNode; className?: string }) {
  const value = a.s.purposeCustom ?? a.s.purpose;
  return (
    <div className={className}>
      <Pills
        legend={legend}
        options={PURPOSES.map((p) => ({ id: p.id, label: p.label }))}
        value={value}
        onPick={(id) => a.dispatch({ type: "purpose", id })}
        onCustom={(text) => a.dispatch({ type: "purpose", id: "custom", custom: text })}
        customPlaceholder="I’m switching teams next month…"
      />
      <button
        type="button"
        onClick={() => a.dispatch({ type: "skipPurpose" })}
        className={cn("mt-1.5 text-caption underline-offset-2 hover:underline", a.s.purposeSkipped ? "text-ink" : "text-ink-faint")}
      >
        {a.s.purposeSkipped ? "✓ No particular reason" : "No particular reason"}
      </button>
    </div>
  );
}

export function ShownByTap({ a, legend = "How would you know you’ve got it?", className }: { a: Articulation; legend?: React.ReactNode; className?: string }) {
  if (a.s.optionsState === "thinking")
    return (
      <div className={className} aria-busy>
        <p className="mb-2 text-ui font-medium">{legend}</p>
        <div className="flex flex-wrap gap-1.5" aria-hidden>
          {[11, 14, 9].map((w) => (
            <span key={w} className="h-7 rounded-md bg-paper-deep/70 shimmer" style={{ width: `${w}rem` }} />
          ))}
        </div>
      </div>
    );
  if (a.s.optionsState === "none") return null;
  const selected = a.s.shownByOptions.find((o) => o.line === a.s.shownBy)?.id ?? a.s.shownBy;
  return (
    <Pills
      className={className}
      legend={legend}
      options={a.s.shownByOptions.map((o) => ({ id: o.id, label: o.text }))}
      value={selected}
      onPick={(id) => {
        const o = a.s.shownByOptions.find((x) => x.id === id);
        if (o) a.dispatch({ type: "shownBy", option: o });
      }}
      onCustom={(text) => a.dispatch({ type: "shownByCustom", text })}
      customPlaceholder="I’d know because…"
    />
  );
}

export function StartingPoint({ a, compact, className }: { a: Articulation; compact?: boolean; className?: string }) {
  return (
    <Pills
      className={className}
      legend={compact ? <span className="text-small text-ink-soft">Starting from</span> : "Where are you starting from?"}
      note={compact ? undefined : "Pre-filled from what your other maps show. Change it if it’s off."}
      options={FAMILIARITY.map((f) => ({ id: f.id, label: f.label }))}
      value={a.s.startingPoint}
      onPick={(id) => a.dispatch({ type: "startingPoint", value: id as never })}
    />
  );
}

/** The Outcome Reflection (#140 §5, §10): a guess, two equal buttons, one follow-up. */
export function Reflection({ a, className, extra }: { a: Articulation; className?: string; extra?: React.ReactNode }) {
  const { s } = a;
  if (s.reflection === "confirmed")
    return (
      <div className={cn("rounded-lg bg-living-wash/60 px-3.5 py-3 text-small text-ink", className)}>
        <p className="flex items-center gap-1.5 font-medium text-living">
          <Check className="size-3.5" strokeWidth={3} aria-hidden /> That’s yours.
        </p>
        <p className="mt-1 text-ink-soft">Broadly will plan for this next.</p>
      </div>
    );
  const showTension = a.tension && !s.followUpUsed && s.kind && s.shownByKind;
  return (
    <div className={cn("rounded-lg border border-rule-soft bg-paper-raised px-3.5 py-3", className)} aria-live="polite">
      <p className="display text-body leading-snug text-ink">
        Sounds like you want to <strong className="font-semibold">{lowerFirst(s.capability || s.headline || "…")}</strong>
        {s.shownBy ? (
          <>
            , and you’d know because <strong className="font-semibold">{youVoice(s.shownByOptions.find((o) => o.line === s.shownBy)?.text ?? s.shownBy)}</strong>
          </>
        ) : null}
        {a.purposePhrase ? (
          <>
            , <strong className="font-semibold">{a.purposePhrase}</strong>
          </>
        ) : null}
        .{" "}
        {showTension ? (
          <span className="text-ink-soft">
            You picked <em>{KIND_WORDS[s.kind!]}</em>, but that sounds more like <em>{KIND_WORDS[s.shownByKind!]}</em>. Which is closer?
          </span>
        ) : (
          <span className="text-ink-soft">Close?</span>
        )}
      </p>
      {extra}
      {showTension ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="secondary" size="sm" onClick={() => a.dispatch({ type: "keepKind" })}>
            Keep {KIND_WORDS[s.kind!]}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => a.dispatch({ type: "switchKind" })}>
            Switch to {KIND_WORDS[s.shownByKind!]}
          </Button>
        </div>
      ) : s.reflection === "which-part" ? (
        <div className="mt-3">
          <p className="text-small font-medium">Which part’s off?</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {(
              [
                ["capability", "What you’ll be able to do"],
                ["shownBy", "How you’d show it"],
                ["purpose", "Why"],
              ] as [Part, string][]
            ).map(([part, label]) => (
              <button key={part} type="button" className={pill(false)} onClick={() => a.dispatch({ type: "reopen", part })}>
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button size="sm" aria-disabled={!a.canConfirm} className={cn(!a.canConfirm && "opacity-45")} onClick={() => a.canConfirm && a.dispatch({ type: "confirm" })}>
            That’s it
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-disabled={s.followUpUsed}
            className={cn(s.followUpUsed && "opacity-45")}
            onClick={() => !s.followUpUsed && a.dispatch({ type: "notQuite" })}
          >
            Not quite
          </Button>
        </div>
      )}
      {!a.canConfirm && !showTension && s.reflection === "open" && (
        <p className="mt-2 text-caption text-ink-faint">
          {!s.shownBy ? "Pick how you’d show it first." : "Tap a reason, or pick how you’d show it, to make it yours."}
        </p>
      )}
      {s.followUpUsed && s.reflection === "open" && !showTension && <p className="mt-2 text-caption text-ink-faint">Edit anything directly from here on.</p>}
    </div>
  );
}

/** "Here's what I'll plan for": the observable parts behind the learner's headline. */
export function PlanFor({ a, className, title = "Here’s what I’ll plan for" }: { a: Articulation; className?: string; title?: string }) {
  const { s } = a;
  return (
    <div className={cn("text-small", className)}>
      <p className="eyebrow">{title}</p>
      <dl className="mt-1.5 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1 leading-snug">
        <dt className="text-ink-faint">Capability</dt>
        <dd className={s.capability ? "text-ink" : "text-ink-faint italic"}>{s.capability || "waiting on how you’d show it"}</dd>
        <dt className="text-ink-faint">Shown by</dt>
        <dd className={s.shownBy ? "text-ink" : "text-ink-faint italic"}>{s.shownBy ?? "not yet"}</dd>
        <dt className="text-ink-faint">Kind</dt>
        <dd>{s.kind ? <KindChip a={a} /> : <span className="text-ink-faint italic">not yet</span>}</dd>
      </dl>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Prototype chrome
// ---------------------------------------------------------------------------

export function StateReadout({ a }: { a: Articulation }) {
  const [open, setOpen] = useState(false);
  const { s } = a;
  const rows: [string, string][] = [
    ["source", String(s.source)],
    ["headline", s.headline || "—"],
    ["capability", s.capability || "—"],
    ["shownBy", s.shownBy ?? "—"],
    ["purpose", s.purposeCustom ? `“${s.purposeCustom}”` : s.purposeSkipped ? "(skipped)" : s.purpose ?? "—"],
    ["kind", s.kind ? `${s.kind} (${s.kindSource})` : "—"],
    ["startingPoint", s.startingPoint],
    ["touched", `purpose ${s.touchedPurpose ? "✓" : "·"} · shownBy ${s.touchedShownBy ? "✓" : "·"}`],
    ["reflection", `${s.reflection}${s.followUpUsed ? " · follow-up used" : ""}${a.tension ? " · TENSION" : ""}`],
    ["canConfirm", String(a.canConfirm)],
  ];
  if (s.surface === "workspace") {
    rows.push(["edit", s.edit ? `${s.edit.kind}: “${s.edit.text}”` : "—"], ["plans", s.plans]);
    if (s.branchedOff) rows.push(["branched", s.branchedOff]);
  }
  return (
    <div className="fixed bottom-20 left-3 z-50 w-[19rem] rounded-lg border border-ink/20 bg-ink text-paper shadow-xl max-sm:hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between px-3 py-1.5 font-mono text-[10px] tracking-wider uppercase opacity-80">
        Outcome Statement state <span>{open ? "–" : "+"}</span>
      </button>
      {open && (
        <div className="max-h-[50vh] overflow-y-auto border-t border-paper/15 px-3 py-2 font-mono text-[10.5px] leading-snug">
          <dl className="grid grid-cols-[6.5rem_1fr] gap-x-2 gap-y-0.5">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="opacity-55">{k}</dt>
                <dd className="break-words">{v}</dd>
              </div>
            ))}
          </dl>
          {s.log.length > 0 && (
            <ol className="mt-2 border-t border-paper/15 pt-1.5 opacity-70">
              {s.log.map((l, i) => (
                <li key={i}>› {l}</li>
              ))}
            </ol>
          )}
          <button
            type="button"
            onClick={() => a.dispatch({ type: "reset", surface: s.surface })}
            className="mt-2 inline-flex items-center gap-1 opacity-70 hover:opacity-100"
          >
            <RotateCcw className="size-3" /> reset
          </button>
        </div>
      )}
    </div>
  );
}

export const SURFACES: { id: Surface; label: string }[] = [
  { id: "picker", label: "Candidate picker" },
  { id: "goal", label: "Goal-first (Learner Home)" },
  { id: "workspace", label: "Workspace headline" },
];

export function Switcher({ variants, current, surface }: { variants: { key: string; name: string }[]; current: string; surface: Surface }) {
  const router = useRouter();
  const params = useSearchParams();
  const id = useId();
  const go = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) next.set(k, v);
    router.replace(`?${next.toString()}`, { scroll: false });
  };
  const i = Math.max(0, variants.findIndex((v) => v.key === current));
  const step = (d: number) => go({ variant: variants[(i + d + variants.length) % variants.length]!.key });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full bg-ink px-2 py-1.5 text-paper shadow-2xl">
      <button type="button" aria-label="Previous variant" onClick={() => step(-1)} className="grid size-7 place-items-center rounded-full hover:bg-paper/15">
        <ChevronLeft className="size-4" />
      </button>
      <span className="min-w-[15rem] text-center font-mono text-xs">
        {variants[i]!.key} · {variants[i]!.name}
      </span>
      <button type="button" aria-label="Next variant" onClick={() => step(1)} className="grid size-7 place-items-center rounded-full hover:bg-paper/15">
        <ChevronRight className="size-4" />
      </button>
      <span className="h-5 w-px bg-paper/25" aria-hidden />
      <label htmlFor={id} className="sr-only">
        Surface
      </label>
      <select
        id={id}
        value={surface}
        onChange={(e) => go({ surface: e.target.value })}
        className="rounded-full bg-paper/10 px-2 py-1 font-mono text-xs text-paper outline-none"
      >
        {SURFACES.map((s) => (
          <option key={s.id} value={s.id} className="text-ink">
            {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function kindWord(k: Kind) {
  return KIND_WORDS[k];
}

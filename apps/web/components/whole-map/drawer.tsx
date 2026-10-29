"use client";
/**
 * The whole map's tuning drawer: filters, display, forces and depth. A view
 * preference only: it changes what is drawn, never the learner's map.
 */
import type { ReactNode } from "react";
import { X } from "lucide-react";
import type { WholeMap } from "@/lib/learning/learner-map-read";
import { DEFAULT_MAP_VIEW, isDefaultSettings, linkModeFor } from "@/lib/learning/map-view";
import { mapConfidence, type MapLens, type MapLinkMode, type MapViewSettings } from "@/lib/learning/schemas";
import { STATE_COPY, STATE_ORDER } from "@/components/map/visual-language";
import { CONFIDENCE_COPY } from "./hover-card";

export function DrawerButton({ open, changed, onClick }: { open: boolean; changed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Map settings"
      aria-expanded={open}
      title="Map settings"
      className={`relative grid size-9 shrink-0 place-items-center rounded-control border border-rule-soft ${open ? "bg-ink text-paper" : "bg-paper-raised text-ink-soft hover:bg-paper-sunk"}`}
    >
      <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
        <path d="M3 5.5h7M14 5.5h3M3 10h3M10 10h7M3 14.5h9M16 14.5h1" />
        <circle cx="12" cy="5.5" r="1.8" />
        <circle cx="8" cy="10" r="1.8" />
        <circle cx="14" cy="14.5" r="1.8" />
      </svg>
      {changed && <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-paper bg-ember" aria-label="Some settings changed" />}
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group border-t border-rule-soft py-3 first:border-t-0">
      <summary className="eyebrow flex cursor-pointer list-none items-center justify-between">
        {title}
        <span className="text-ink-faint transition-transform group-open:rotate-90" aria-hidden>
          ›
        </span>
      </summary>
      <div className="mt-3 space-y-3">{children}</div>
    </details>
  );
}

function Check({ checked, onChange, children, dot, hint }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; dot?: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-ui">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-[var(--color-living)]" />
      {dot && <span className="size-2.5 shrink-0 rounded-full" style={{ background: dot }} aria-hidden />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint && <span className="font-mono text-label text-ink-faint">{hint}</span>}
    </label>
  );
}

function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-control border border-rule-soft p-0.5" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          aria-pressed={value === o.v}
          onClick={() => onChange(o.v)}
          className={`flex-1 rounded-[0.4rem] px-2 py-1 text-small ${value === o.v ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-sunk"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, disabled, left, right }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; disabled: boolean; left: string; right: string }) {
  return (
    <div className={disabled ? "opacity-50" : ""}>
      <p className="text-ui">{label}</p>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Math.round(+e.target.value * 10) / 10)}
        className="mt-1 w-full accent-[var(--color-living)]"
      />
      <div className="flex justify-between text-caption text-ink-faint">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  );
}

const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const toggle = <T,>(list: T[], item: T, on: boolean) => (on ? list.filter((x) => x !== item) : [...list, item]);

export function Drawer({
  whole,
  settings,
  set,
  lens,
  shown,
  selected,
  hues,
  onClose,
}: {
  whole: WholeMap;
  settings: MapViewSettings;
  set: (s: MapViewSettings) => void;
  lens: MapLens;
  shown: number;
  selected: string | null;
  hues: Map<string, string>;
  onClose: () => void;
}) {
  const patch = (p: Partial<MapViewSettings>) => set({ ...settings, ...p });
  const forces = lens === "pillars";
  const n = (pred: (c: WholeMap["concepts"][number]) => boolean) => String(whole.concepts.filter(pred).length);
  return (
    <div role="dialog" aria-label="Map settings" className="animate-rise flex max-h-[38rem] flex-col rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised shadow-[var(--shadow-float)]">
      <div className="flex items-center gap-2 px-4 pt-3">
        <p className="min-w-0 flex-1 text-small text-ink-soft">
          Showing <b className="font-medium text-ink">{shown}</b>
          {` of ${whole.concepts.length} ideas`}
        </p>
        <button type="button" onClick={onClose} aria-label="Close settings" className="rounded-control p-1.5 text-ink-faint hover:bg-paper-sunk">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3">
        <Section title="Filters">
          <fieldset className="space-y-1.5">
            <legend className="mb-1.5 text-caption text-ink-faint">Outcomes</legend>
            {whole.outcomes.map((o) => (
              <Check
                key={o.id}
                dot={hues.get(o.id)}
                checked={!settings.hiddenOutcomes.includes(o.id)}
                hint={n((c) => c.outcomeIds.includes(o.id))}
                onChange={(on) => patch({ hiddenOutcomes: toggle(settings.hiddenOutcomes, o.id, on) })}
              >
                {o.label}
              </Check>
            ))}
          </fieldset>
          <fieldset className="space-y-1.5">
            <legend className="mb-1.5 text-caption text-ink-faint">How far you’ve got</legend>
            {STATE_ORDER.map((s) => (
              <Check key={s} checked={!settings.hiddenStates.includes(s)} hint={n((c) => c.state === s)} onChange={(on) => patch({ hiddenStates: toggle(settings.hiddenStates, s, on) })}>
                {STATE_COPY[s].label}
              </Check>
            ))}
          </fieldset>
          <fieldset className="space-y-1.5">
            <legend className="mb-1.5 text-caption text-ink-faint">How sure Broadly is</legend>
            {mapConfidence.options.map((k) => (
              <Check key={k} checked={!settings.hiddenConfidence.includes(k)} hint={n((c) => c.confidence === k)} onChange={(on) => patch({ hiddenConfidence: toggle(settings.hiddenConfidence, k, on) })}>
                {capital(CONFIDENCE_COPY[k].label)}
              </Check>
            ))}
          </fieldset>
        </Section>

        <Section title="Display">
          <Check checked={settings.labels} onChange={(labels) => patch({ labels })}>
            Idea labels
          </Check>
          <Check checked={settings.sizeByFacts} onChange={(sizeByFacts) => patch({ sizeByFacts })}>
            Size ideas by how many Facts they hold
          </Check>
          <div>
            <p className="mb-1 text-ui">Links across outcomes</p>
            <Segmented<MapLinkMode>
              label="Links across outcomes"
              value={linkModeFor(settings, lens)}
              onChange={(links) => patch({ links })}
              options={[
                { v: "always", label: "Always" },
                { v: "tap", label: "On tap" },
                { v: "never", label: "Never" },
              ]}
            />
          </div>
        </Section>

        <Section title="Forces">
          <Slider label="Spacing" value={settings.spacing} min={0.6} max={1.6} step={0.1} onChange={(spacing) => patch({ spacing })} disabled={!forces} left="Snug" right="Airy" />
          <Slider label="Link pull" value={settings.pull} min={0} max={1} step={0.1} onChange={(pull) => patch({ pull })} disabled={!forces} left="Loose" right="Tight" />
          {!forces && <p className="text-caption text-ink-faint">Only Pillars is laid out by forces. {lens === "petals" ? "Petals" : "Threads"} places ideas by rule, so there’s nothing to tune.</p>}
        </Section>

        <Section title="Depth around an idea">
          <Segmented<MapViewSettings["depth"]>
            label="Depth around an idea"
            value={settings.depth}
            onChange={(depth) => patch({ depth })}
            options={[
              { v: 0, label: "All" },
              { v: 1, label: "1" },
              { v: 2, label: "2" },
              { v: 3, label: "3" },
            ]}
          />
          <p className="text-caption text-ink-faint">
            {settings.depth === 0
              ? "Pick 1–3, then tap an idea: only what’s that many steps of reasoning away stays."
              : selected
                ? `Showing the idea you tapped and everything within ${settings.depth} ${settings.depth > 1 ? "steps" : "step"} of reasoning.`
                : "Tap an idea to see its neighbourhood."}
          </p>
        </Section>
      </div>
      <div className="flex items-center gap-3 border-t border-rule-soft px-4 py-3">
        <button
          type="button"
          disabled={isDefaultSettings(settings)}
          onClick={() => set(DEFAULT_MAP_VIEW.settings)}
          className="rounded-control border border-rule px-3 py-1.5 text-small hover:bg-paper-sunk disabled:opacity-40"
        >
          Reset
        </button>
        <p className="text-caption leading-snug text-ink-faint">Only changes how the map is drawn. Your ideas, reasoning and progress aren’t touched.</p>
      </div>
    </div>
  );
}

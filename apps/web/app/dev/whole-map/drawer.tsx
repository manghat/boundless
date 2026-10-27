"use client";
/** PROTOTYPE (throwaway) — the whole map's tuning drawer, Obsidian-graph-settings style. Whole map only. */
import type { ReactNode } from "react";
import { STATE_COPY, STATE_ORDER } from "@/components/map/visual-language";
import { CONCEPTS, CONFIDENCE_ORDER, OUTCOMES, membersOf } from "./data";
import type { Variant } from "./layouts";
import { DEFAULTS, isDefault, linkMode, type LinkMode, type Settings } from "./settings";

export function DrawerButton({ open, changed, onClick }: { open: boolean; changed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Map settings"
      aria-expanded={open}
      title="Map settings"
      className={`absolute top-2 left-2 z-20 grid size-9 place-items-center rounded-control border border-rule-soft shadow-[var(--shadow-lift)] ${open ? "bg-ink text-paper" : "bg-paper-raised text-ink-soft hover:bg-paper-sunk"}`}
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

function Section({ title, children, open = true }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-t border-rule-soft py-3 first:border-t-0">
      <summary className="eyebrow flex cursor-pointer list-none items-center justify-between">
        {title}
        <span className="text-ink-faint transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="mt-3 space-y-3">{children}</div>
    </details>
  );
}

function Check({ checked, onChange, children, dot, hint }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; dot?: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-ui">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-[var(--color-living)]" />
      {dot && <span className="size-2.5 rounded-full" style={{ background: dot }} />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint && <span className="font-mono text-label text-ink-faint">{hint}</span>}
    </label>
  );
}

function Segmented<T extends string | number>({ value, options, onChange, disabled }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className={`flex rounded-control border border-rule-soft p-0.5 ${disabled ? "opacity-50" : ""}`} role="group">
      {options.map((o) => (
        <button key={String(o.v)} type="button" disabled={disabled} aria-pressed={value === o.v} onClick={() => onChange(o.v)} className={`flex-1 rounded-[0.4rem] px-2 py-1 text-small ${value === o.v ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-sunk"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, disabled, left, right }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; disabled?: boolean; left: string; right: string }) {
  return (
    <div className={disabled ? "opacity-50" : ""}>
      <div className="flex justify-between text-ui">
        <span>{label}</span>
        <span className="font-mono text-label text-ink-faint">{value.toFixed(1)}</span>
      </div>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(+e.target.value)} className="mt-1 w-full accent-[var(--color-living)]" />
      <div className="flex justify-between text-caption text-ink-faint"><span>{left}</span><span>{right}</span></div>
    </div>
  );
}

export function Drawer({ settings, set, lens, shown, selected, onClose }: { settings: Settings; set: (s: Settings) => void; lens: Variant; shown: number; selected: string | null; onClose: () => void }) {
  const patch = (p: Partial<Settings>) => set({ ...settings, ...p });
  const hidden = new Set(settings.hiddenOutcomes);
  const mode = linkMode(settings, lens);
  const forces = lens === "A";
  return (
    <div role="dialog" aria-label="Map settings" className="animate-rise absolute top-0 bottom-0 left-0 z-30 flex w-[min(19rem,100%)] flex-col rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised shadow-[var(--shadow-float)]">
      <div className="flex items-center gap-2 px-4 pt-3 pl-14">
        <p className="min-w-0 flex-1 text-small text-ink-soft">
          Showing <b className="font-medium text-ink">{shown}</b> of {CONCEPTS.length} ideas
        </p>
        <button type="button" onClick={onClose} aria-label="Close settings" className="rounded-control px-2 py-1 text-small text-ink-faint hover:bg-paper-sunk">✕</button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3">
        <Section title="Filters">
          <div className="space-y-1.5">
            <p className="text-caption text-ink-faint">Outcomes</p>
            {OUTCOMES.map((o) => (
              <Check key={o.id} dot={o.color} checked={!hidden.has(o.id)} hint={String(membersOf(o.id).length)} onChange={(on) => patch({ hiddenOutcomes: on ? settings.hiddenOutcomes.filter((x) => x !== o.id) : [...settings.hiddenOutcomes, o.id] })}>
                {o.short}
              </Check>
            ))}
          </div>
          <div className="space-y-1.5">
            <p className="text-caption text-ink-faint">How far you’ve got</p>
            {STATE_ORDER.map((s) => (
              <Check key={s} checked={settings.states[s]} onChange={(on) => patch({ states: { ...settings.states, [s]: on } })} hint={String(CONCEPTS.filter((c) => c.state === s).length)}>
                {STATE_COPY[s].label}
              </Check>
            ))}
          </div>
          <div className="space-y-1.5">
            <p className="text-caption text-ink-faint">How sure Broadly is</p>
            {CONFIDENCE_ORDER.map((k) => (
              <Check key={k} checked={settings.confidence[k]} onChange={(on) => patch({ confidence: { ...settings.confidence, [k]: on } })} hint={String(CONCEPTS.filter((c) => c.confidence === k).length)}>
                {k[0]!.toUpperCase() + k.slice(1)}
              </Check>
            ))}
          </div>
        </Section>

        <Section title="Display">
          <Check checked={settings.labels} onChange={(labels) => patch({ labels })}>Idea labels</Check>
          <Check checked={settings.reasoning} onChange={(reasoning) => patch({ reasoning })}>Reasoning chains and facts</Check>
          <Check checked={settings.sizeByFacts} onChange={(sizeByFacts) => patch({ sizeByFacts })}>Size ideas by how many facts they hold</Check>
          <div>
            <p className="mb-1 text-ui">Links across outcomes</p>
            <Segmented<LinkMode> value={mode} onChange={(links) => patch({ links })} options={[{ v: "always", label: "Always" }, { v: "tap", label: "On tap" }, { v: "never", label: "Never" }]} />
          </div>
        </Section>

        <Section title="Forces">
          <Slider label="Spacing" value={settings.spacing} min={0.6} max={1.6} step={0.1} onChange={(spacing) => patch({ spacing })} disabled={!forces} left="Snug" right="Airy" />
          <Slider label="Link pull" value={settings.pull} min={0} max={1} step={0.1} onChange={(pull) => patch({ pull })} disabled={!forces} left="Loose" right="Tight" />
          {!forces && <p className="text-caption text-ink-faint">Only Pillars is force-directed. {lens === "B" ? "Petals" : "Threads"} places ideas by rule, so there’s nothing to tune.</p>}
        </Section>

        <Section title="Depth around an idea">
          <Segmented<number> value={settings.depth} onChange={(depth) => patch({ depth: depth as Settings["depth"] })} options={[{ v: 0, label: "All" }, { v: 1, label: "1" }, { v: 2, label: "2" }, { v: 3, label: "3" }]} />
          <p className="text-caption text-ink-faint">
            {settings.depth === 0 ? "Pick 1–3, then tap an idea: only what’s that many links away stays, like Obsidian’s local graph." : selected ? `Showing the idea you tapped and everything within ${settings.depth} link${settings.depth > 1 ? "s" : ""}.` : "Tap an idea to see its neighbourhood."}
          </p>
        </Section>
      </div>
      <div className="flex items-center gap-3 border-t border-rule-soft px-4 py-3">
        <button type="button" disabled={isDefault(settings)} onClick={() => set(DEFAULTS)} className="rounded-control border border-rule px-3 py-1.5 text-small hover:bg-paper-sunk disabled:opacity-40">Reset</button>
        <p className="text-caption leading-snug text-ink-faint">Only changes how the map is drawn. Your ideas, links and progress aren’t touched.</p>
      </div>
    </div>
  );
}

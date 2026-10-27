"use client";
/**
 * PROTOTYPE (throwaway) — "What does the whole Learning Map look like?" (#169).
 * Three layout variants, switchable with ?variant=A|B|C (or ← → keys), across three scenes:
 * the Desk (live glimpse), the whole map, and an Outcome Workspace region with its neighbours at the edge.
 * Sample data only; nothing here is wired to the app.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CONCEPTS, OUTCOMES, OUTCOME_BY_ID, SHARED_COUNT, STACK_PAIRS, membersOf } from "./data";
import { layoutWorkspace, VARIANTS, type Variant } from "./layouts";
import { Drawer, DrawerButton } from "./drawer";
import { Detail, OutcomeChip, useSize, type Verdicts } from "./parts";
import { DEFAULTS, isDefault, loadLens, loadSettings, saveLens, saveSettings, visibleSet, type Settings } from "./settings";
import { MiniWhole, WholeMap } from "./whole-map";
import { Workspace } from "./workspace";

type Scene = "desk" | "map" | "workspace";
const SCENES: { key: Scene; label: string }[] = [
  { key: "desk", label: "Desk" },
  { key: "map", label: "Whole map" },
  { key: "workspace", label: "Workspace" },
];
const LOOK_AT: Record<Scene, string> = {
  desk: "Does the glimpse feel like a live window onto your map, and does it invite a tap? Click it.",
  map: "Switch lenses, then open the settings icon (top left of the map). Hover an idea for its card; tap one for the full card. Try the phone width.",
  workspace: "Is “there’s more nearby” a pull or a distraction? Hover the faint ideas at the edge and the ideas in the region; find the dashed Stacks and the “also in” dots.",
};

function RegionMini({ outcome }: { outcome: string }) {
  const L = useMemo(() => layoutWorkspace(outcome, 160, 110), [outcome]);
  const o = OUTCOME_BY_ID.get(outcome)!;
  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} className="block h-auto w-full" aria-hidden>
      <ellipse cx={L.cx} cy={L.cy} rx={L.R * 1.2} ry={L.R} fill={o.color} opacity={0.14} />
      {membersOf(outcome).map((c) => {
        const p = L.pos.get(c.id)!;
        return <circle key={c.id} cx={p.x} cy={p.y} r={c.outcomes.length > 1 ? 2.6 : 2} className={c.state === "not-yet" ? "fill-paper-raised stroke-ink-faint/70" : "fill-living stroke-living"} opacity={c.state === "in-view" ? 0.45 : c.state === "engaged" ? 0.75 : 1} strokeWidth={0.7} />;
      })}
      <circle cx={L.cx} cy={L.cy} r={5} className="fill-living-wash stroke-living-bright" strokeWidth={1.2} />
    </svg>
  );
}

function Desk({ variant, compact, onOpenMap, onOpenOutcome }: { variant: Variant; compact: boolean; onOpenMap: () => void; onOpenOutcome: (o: string) => void }) {
  return (
    <div>
      <p className="eyebrow">Ashwin’s desk</p>
      <h2 className="display mt-2 text-display-lg font-medium">
        Paste something you’re <span className="display-italic text-living">learning from.</span>
      </h2>
      <div className="mt-3 rounded-control border border-dashed border-rule px-3 py-2.5 text-ui text-ink-faint">Paste a video link…</div>

      <button type="button" onClick={onOpenMap} className="group mt-8 block w-full overflow-hidden rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised text-left shadow-[var(--shadow-lift)] transition-shadow hover:shadow-[var(--shadow-float)]" aria-label="Open your whole map">
        <div className={compact ? "" : "grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-center"}>
          <div className="p-5">
            <p className="eyebrow">Your whole map</p>
            <p className="display mt-1.5 text-display font-medium">{CONCEPTS.length} ideas, {OUTCOMES.length} outcomes, one map</p>
            <p className="mt-1.5 text-ui text-ink-soft">
              {SHARED_COUNT} ideas belong to more than one outcome, and a few are quietly growing. Open it to see how it all connects.
            </p>
            <span className="mt-3 inline-block text-small text-living underline-offset-2 group-hover:underline">Open the map →</span>
          </div>
          <div className="px-3 pb-3 sm:p-3">
            <MiniWhole variant={variant} w={compact ? 340 : 440} h={compact ? 190 : 230} />
          </div>
        </div>
      </button>

      <h3 className="eyebrow mt-10">Your outcomes</h3>
      <ul className="mt-2 divide-y divide-rule-soft border-y border-rule-soft">
        {OUTCOMES.map((o) => {
          const mem = membersOf(o.id);
          const held = mem.filter((c) => c.outcomes.length > 1 && (c.state === "engaged" || c.state === "demonstrated")).length;
          return (
            <li key={o.id}>
              <button type="button" onClick={() => onOpenOutcome(o.id)} className="flex w-full items-center gap-4 py-3 text-left hover:bg-paper-sunk/60">
                <span className="w-28 shrink-0"><RegionMini outcome={o.id} /></span>
                <span className="min-w-0">
                  <span className="display block truncate text-lead font-medium">{o.title}</span>
                  <span className="mt-0.5 block text-small text-ink-soft">{mem.length} ideas{held ? ` · ${held} already yours from other outcomes` : ""}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Panel({ compact, children }: { compact: boolean; children: React.ReactNode }) {
  return <div className={compact ? "mt-4 border-t border-rule-soft pt-4" : "border-l border-rule-soft pl-6"}>{children}</div>;
}

export function WholeMapPrototype() {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  // The lens is the learner's choice, remembered. Washes is the default; ?variant= overrides for sharing a link.
  const [variant, setVariant] = useState<Variant>("A");
  const [settings, setSettingsState] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    const q = sp.get("variant");
    setVariant(q === "A" || q === "B" || q === "C" ? q : (loadLens() ?? "A"));
    setSettingsState(loadSettings());
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setLens = (v: Variant) => (setVariant(v), saveLens(v));
  const setSettings = (s: Settings) => (setSettingsState(s), saveSettings(s));
  const scene = (["desk", "map", "workspace"].includes(sp.get("scene") ?? "") ? sp.get("scene") : "map") as Scene;
  const phone = sp.get("phone") === "1";
  const outcome = OUTCOME_BY_ID.has(sp.get("outcome") ?? "") ? sp.get("outcome")! : "ab";

  const setParams = useCallback(
    (patch: Record<string, string | null>) => {
      const p = new URLSearchParams(sp.toString());
      for (const [k, v] of Object.entries(patch)) v == null ? p.delete(k) : p.set(k, v);
      router.replace(`${path}?${p}`, { scroll: false });
    },
    [sp, router, path],
  );

  const [focus, setFocus] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [verdicts, setVerdicts] = useState<Verdicts>({});
  const setVerdict = (pair: string, v: "same" | "not" | undefined) =>
    setVerdicts((s) => {
      const n = { ...s };
      v ? (n[pair] = v) : delete n[pair];
      return n;
    });
  const [frame, fsize] = useSize<HTMLDivElement>();
  const compact = fsize.w > 0 && fsize.w < 700;

  const go = (s: Scene, patch: Record<string, string | null> = {}) => {
    setSelected(null);
    setParams({ scene: s, ...patch });
  };
  const openMap = (o: string | null) => (setFocus(o), go("map"));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,[contenteditable]")) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const i = VARIANTS.findIndex((v) => v.key === variant);
      setLens(VARIANTS[(i + (e.key === "ArrowRight" ? 1 : VARIANTS.length - 1)) % VARIANTS.length]!.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  const v = VARIANTS.find((x) => x.key === variant)!;
  const detail = selected ? (
    <Panel compact={compact}>
      <Detail id={selected} here={scene === "workspace" ? outcome : (focus ?? undefined)} onSelect={setSelected} onOpenMap={(o) => openMap(o)} verdicts={verdicts} setVerdict={setVerdict} onClose={() => setSelected(null)} />
    </Panel>
  ) : null;
  const hint = (
    <Panel compact={compact}>
      <p className="eyebrow">Tap an idea</p>
      <p className="mt-1.5 text-ui text-ink-soft">Hover for a quick look. Tap and it shows where you stand with it, which outcomes hold it, what it connects to across them, and any Stack it’s part of.</p>
      <dl className="mt-4 space-y-1.5 text-small text-ink-soft">
        <div className="flex items-center gap-2"><dt className="size-3 rounded-full border border-ink-faint bg-paper-raised" /><dd>empty → full: how far you’ve got with it</dd></div>
        <div className="flex items-center gap-2"><dt className="size-3 rounded-full border-2 border-dashed border-ink-soft/70" /><dd>dashed loop: a Stack (maybe the same idea twice)</dd></div>
        <div className="flex items-center gap-2"><dt className="size-3 rounded-full border-[3px] border-l-living border-t-ember border-r-ember border-b-living bg-paper-raised" /><dd>coloured ring: held by several outcomes</dd></div>
      </dl>
    </Panel>
  );
  const stage = compact ? "block" : "grid grid-cols-[minmax(0,1fr)_19rem] gap-6";

  return (
    <div className="wm">
      <style>{`.wm{--wm-blue:oklch(0.55 0.1 245);--wm-rose:oklch(0.6 0.12 12)}.dark .wm{--wm-blue:oklch(0.74 0.1 245);--wm-rose:oklch(0.76 0.11 12)}`}</style>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="tablist" className="flex rounded-control border border-rule-soft p-0.5">
          {SCENES.map((s) => (
            <button key={s.key} role="tab" aria-selected={scene === s.key} onClick={() => go(s.key)} className={`rounded-[0.4rem] px-3 py-1.5 text-small ${scene === s.key ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-sunk"}`}>
              {s.label}
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-small text-ink-soft">
          <input type="checkbox" checked={phone} onChange={(e) => setParams({ phone: e.target.checked ? "1" : null })} />
          Phone width
        </label>
        <span className="text-small text-ink-faint">Lens <b className="font-medium text-ink">{v.name}</b> (remembered; switch it on the whole map). The Desk glimpse and workspace use it with default settings.</span>
      </div>
      <p className="mt-2 text-small text-ink-faint">Look at: {LOOK_AT[scene]}</p>

      <div className={`mt-6 ${phone ? "mx-auto w-[390px] max-w-full rounded-[2.2rem] border-[7px] border-ink/85 bg-paper px-4 py-6 shadow-[var(--shadow-float)]" : ""}`}>
        <div ref={frame}>
          {scene === "desk" && <Desk variant={variant} compact={compact} onOpenMap={() => openMap(null)} onOpenOutcome={(o) => go("workspace", { outcome: o })} />}

          {scene === "map" && (
            <div>
              <p className="eyebrow">Your whole map</p>
              <h2 className="display mt-1.5 text-display-lg font-medium">{CONCEPTS.length} ideas across {OUTCOMES.length} outcomes</h2>
              <p className="mt-1 text-ui text-ink-soft">{SHARED_COUNT} are in more than one outcome. {STACK_PAIRS.length} look like the same idea twice.</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <div role="group" aria-label="Lens" className="flex rounded-control border border-rule-soft p-0.5">
                  {VARIANTS.map((l) => (
                    <button key={l.key} type="button" aria-pressed={variant === l.key} title={l.idea} onClick={() => setLens(l.key)} className={`rounded-[0.4rem] px-3 py-1.5 text-small ${variant === l.key ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-sunk"}`}>
                      {l.name}
                    </button>
                  ))}
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-small text-ink-soft">
                  <input type="checkbox" checked={settings.reasoning} onChange={(e) => setSettings({ ...settings, reasoning: e.target.checked })} className="accent-[var(--color-living)]" />
                  Reasoning
                </label>
                <p className="min-w-0 flex-1 text-small text-ink-faint">{v.idea}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {OUTCOMES.map((o) => (
                  <OutcomeChip key={o.id} id={o.id} active={focus === o.id} count={membersOf(o.id).length} onClick={() => setFocus(focus === o.id ? null : o.id)} />
                ))}
              </div>
              <div className={`mt-4 ${stage}`}>
                <div className="relative min-w-0 rounded-[var(--radius-card)] bg-paper-sunk/50">
                  {ready && <WholeMap variant={variant} settings={settings} focus={focus} selected={selected} onSelect={setSelected} onFocus={setFocus} compact={compact} />}
                  <DrawerButton open={drawer} changed={!isDefault(settings)} onClick={() => setDrawer((d) => !d)} />
                  {drawer && <Drawer settings={settings} set={setSettings} lens={variant} shown={visibleSet(settings, selected).size} selected={selected} onClose={() => setDrawer(false)} />}
                </div>
                {selected ? detail : hint}
              </div>
            </div>
          )}

          {scene === "workspace" && (
            <div>
              <div className="flex flex-wrap gap-1.5">
                {OUTCOMES.map((o) => (
                  <OutcomeChip key={o.id} id={o.id} active={outcome === o.id} onClick={() => (setSelected(null), setParams({ outcome: o.id }))} />
                ))}
              </div>
              <p className="eyebrow mt-5">Outcome workspace</p>
              <h2 className="display mt-1.5 text-display-lg font-medium">{OUTCOME_BY_ID.get(outcome)!.title}</h2>
              <p className="mt-1 text-ui text-ink-soft">
                {membersOf(outcome).length} ideas · {membersOf(outcome).filter((c) => c.outcomes.length > 1 && (c.state === "engaged" || c.state === "demonstrated")).length} already yours from other outcomes
              </p>
              <div className={`mt-4 ${stage}`}>
                <div className="min-w-0 rounded-[var(--radius-card)] bg-paper-sunk/50 p-1">
                  <Workspace outcome={outcome} variant={variant} compact={compact} selected={selected} onSelect={setSelected} onOpenMap={(o) => openMap(o)} />
                </div>
                {selected ? detail : hint}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-ink px-2 py-1.5 text-paper shadow-[var(--shadow-float)]" role="group" aria-label="Layout variant">
        <button className="size-8 rounded-full hover:bg-paper/15" aria-label="Previous variant" onClick={() => setLens(VARIANTS[(VARIANTS.findIndex((x) => x.key === variant) + 2) % 3]!.key)}>←</button>
        <span className="min-w-36 px-2 text-center font-mono text-caption">{variant} ({v.name})</span>
        <button className="size-8 rounded-full hover:bg-paper/15" aria-label="Next variant" onClick={() => setLens(VARIANTS[(VARIANTS.findIndex((x) => x.key === variant) + 1) % 3]!.key)}>→</button>
      </div>
    </div>
  );
}

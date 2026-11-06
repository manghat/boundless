"use client";
/**
 * The whole map: every region at once, through one of three lenses (Pillars,
 * Petals, Threads), switched inside the map and remembered for the learner.
 * Tapping an idea opens it into its Facts, with the chains through them drawn
 * as premises meeting in a junction before one arrow to the conclusion;
 * hovering one peeks at it. The tuning drawer changes only what is drawn.
 * Reading never changes the learner's data.
 */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { conceptReasoning, type WholeMap, type WholeMapConcept } from "@/lib/learning/learner-map-read";
import { DEFAULT_MAP_VIEW, isDefaultSettings, linkModeFor, visibleConcepts } from "@/lib/learning/map-view";
import type { MapLens, MapView, MapViewSettings } from "@/lib/learning/schemas";
import { bodyClass, innerClass, STATE_COPY } from "@/components/map/visual-language";
import { LensBackdrop } from "./backdrops";
import { ConceptCard } from "./concept-card";
import { Drawer, DrawerButton } from "./drawer";
import { ConceptHoverCard } from "./hover-card";
import { depthCopy, outcomeHues } from "./hues";
import { LENSES, LENS_COPY } from "./lens-copy";
import { layoutLens } from "./lens-layouts";
import type { Pt } from "./pillars-layout";
import { ChainGlyph } from "./reasoning";

const W = 960;
const H = 620;
const FILL: Record<WholeMapConcept["state"], number> = { "not-yet": 0, "in-view": 0.3, engaged: 0.62, demonstrated: 1 };
/** Below this many ideas, every label fits. */
const LABEL_ALL = 24;

/** Facts as a small ring around their concept's dot, in a fixed order. */
function factRing(whole: WholeMap, pos: Record<string, Pt>, conceptIds: Set<string>, rho: number): Map<string, Pt> {
  const out = new Map<string, Pt>();
  for (const c of whole.concepts) {
    if (!conceptIds.has(c.id)) continue;
    const at = pos[c.id]!;
    c.factIds.forEach((f, i) => {
      const a = (i / c.factIds.length) * Math.PI * 2 - Math.PI / 2;
      out.set(f, { x: at.x + rho * Math.cos(a), y: at.y + rho * Math.sin(a) });
    });
  }
  return out;
}

function Dot({
  c,
  at,
  r,
  hues,
  dim,
  selected,
  stacked,
  onSelect,
  onHover,
}: {
  c: WholeMapConcept;
  at: Pt;
  r: number;
  hues: Map<string, string>;
  dim: number;
  selected: boolean;
  stacked: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null, at?: Pt) => void;
}) {
  const f = FILL[c.state];
  const ring = r + 2.4;
  const circ = 2 * Math.PI * ring;
  const n = c.outcomeIds.length;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${c.label}. ${STATE_COPY[c.state].label}. ${depthCopy(c.depth)}${stacked ? ". Might be the same idea as another" : ""}`}
      aria-pressed={selected}
      opacity={dim}
      className="cursor-pointer outline-none focus-visible:[&>circle:first-child]:stroke-living-bright"
      style={{ transition: "opacity .4s" }}
      onClick={(e) => (e.stopPropagation(), onSelect(c.id))}
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover(c.id, at)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(c.id, at)}
      onBlur={() => onHover(null)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onSelect(c.id);
      }}
    >
      <circle cx={at.x} cy={at.y} r={Math.max(r + 5, 10)} fill="transparent" />
      {stacked && <circle cx={at.x} cy={at.y} r={r + 4.5} fill="none" className="stroke-ink-soft/70" strokeWidth={1} strokeDasharray="2.5 2" aria-hidden />}
      {selected && <circle cx={at.x} cy={at.y} r={r + 6} className="fill-living-bright/25 stroke-living-bright" strokeWidth={1.2} />}
      {n > 1 && (
        <g transform={`rotate(-90 ${at.x} ${at.y})`} aria-hidden>
          {c.outcomeIds.map((o, i) => (
            <circle
              key={o}
              cx={at.x}
              cy={at.y}
              r={ring}
              fill="none"
              stroke={hues.get(o)}
              strokeWidth={Math.max(1.4, r * 0.34)}
              strokeDasharray={`${circ / n - 1.2} ${circ}`}
              strokeDashoffset={-(circ / n) * i}
            />
          ))}
        </g>
      )}
      <circle cx={at.x} cy={at.y} r={r} className={bodyClass(c.state, false)} strokeWidth={Math.max(1, r * 0.22)} />
      {f > 0 && <circle cx={at.x} cy={at.y} r={Math.max(0.8, r * 0.62 * Math.sqrt(f))} className={innerClass(c.state)} />}
    </g>
  );
}

/** Remember the learner's view, quietly and a moment after they stop changing it. */
function useRememberedView(view: MapView, persist: boolean) {
  const first = useRef(true);
  const key = JSON.stringify(view);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!persist) return;
    const t = setTimeout(() => {
      void fetch("/api/map/view", { method: "PUT", headers: { "content-type": "application/json" }, body: key }).catch(() => {});
    }, 500);
    return () => clearTimeout(t);
  }, [key, persist]);
}

const labelStyle = { paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3, strokeLinejoin: "round" } as const;

export function WholeMapView({
  whole,
  initialSelected = null,
  initialFocus = null,
  initialView = DEFAULT_MAP_VIEW,
  initialDrawerOpen = false,
  persist = true,
}: {
  whole: WholeMap;
  initialSelected?: string | null;
  initialFocus?: string | null;
  initialView?: MapView;
  initialDrawerOpen?: boolean;
  /** Save lens and drawer changes for the learner. */
  persist?: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(initialSelected);
  const [focus, setFocus] = useState<string | null>(whole.outcomes.some((o) => o.id === initialFocus) ? initialFocus : null);
  const [lens, setLens] = useState<MapLens>(initialView.lens);
  const [settings, setSettings] = useState<MapViewSettings>(initialView.settings);
  const [drawer, setDrawer] = useState(initialDrawerOpen);
  const [hover, setHover] = useState<{ id: string; at: Pt } | null>(null);
  useRememberedView({ lens, settings }, persist);

  // Only the forces move ideas; filters and display never re-lay-out, so the picture stays put.
  const { spacing, pull } = settings;
  const L = useMemo(() => layoutLens(lens, whole, W, H, { spacing, pull }), [lens, whole, spacing, pull]);
  const hues = useMemo(() => outcomeHues(whole.outcomes), [whole.outcomes]);
  const byId = useMemo(() => new Map(whole.concepts.map((c) => [c.id, c])), [whole.concepts]);
  const chainById = useMemo(() => new Map(whole.chains.map((ch) => [ch.id, ch])), [whole.chains]);
  const vis = useMemo(() => visibleConcepts(whole, settings, selected), [whole, settings, selected]);
  const hidden = useMemo(() => new Set(settings.hiddenOutcomes), [settings.hiddenOutcomes]);
  const mode = linkModeFor(settings, lens);
  const local = settings.depth > 0 && !!selected;

  const reasoning = selected && vis.has(selected) ? conceptReasoning(whole, selected) : null;
  // The chains drawn for a tapped idea: through ideas still shown, and across outcomes only if links aren't off.
  const drawnReasoning = useMemo(() => {
    if (!reasoning) return [];
    return [...reasoning.restsOn, ...reasoning.helpsExplain].filter((ch) => {
      const v = chainById.get(ch.id)!;
      return [v.conclusionConceptId, ...v.premiseConceptIds].every((id) => vis.has(id)) && !(mode === "never" && v.crossOutcome);
    });
  }, [reasoning, chainById, vis, mode]);
  const open = useMemo(() => {
    const s = new Set<string>(selected && reasoning ? [selected] : []);
    for (const ch of drawnReasoning) [chainById.get(ch.id)!.conclusionConceptId, ...chainById.get(ch.id)!.premiseConceptIds].forEach((id) => s.add(id));
    return s;
  }, [selected, reasoning, drawnReasoning, chainById]);
  const rho = L.dot * 2.7;
  const facts = useMemo(() => factRing(whole, L.pos, open, rho), [whole, L.pos, open, rho]);

  if (!whole.concepts.length) {
    return (
      <div className="rounded-[var(--radius-card)] border border-dashed border-rule px-5 py-8 text-center">
        <p className="display text-lead font-medium">Your whole map grows as your outcomes do.</p>
        <p className="mt-1.5 text-ui text-ink-soft">Open a video and say what you want to be able to do; its ideas land here, standing on the reasoning beneath them.</p>
        <Link href="/" className="mt-3 inline-block text-small text-living underline underline-offset-2">
          Back to your desk
        </Link>
      </div>
    );
  }

  const dimOf = (c: WholeMapConcept, lane: string | null) => {
    if (focus) return c.outcomeIds.includes(focus) && (!lane || lane === focus || c.outcomeIds.length > 1) ? 1 : 0.14;
    if (reasoning && !local) return open.has(c.id) ? 1 : 0.22;
    return 1;
  };
  // Sized by Facts: from 0.7× with none to about 1.5× at seven or more.
  const radiusOf = (c: WholeMapConcept) => L.dot * (settings.sizeByFacts ? 0.7 + 0.12 * Math.min(c.factIds.length, 7) : 1);
  const selectedConcept = selected ? byId.get(selected) : undefined;
  const select = (id: string | null) => {
    setSelected((s) => (s === id ? null : id));
    setHover(null);
    if (id) setFocus(null);
  };
  const touches = (ids: string[]) => !!focus && ids.some((id) => byId.get(id)!.outcomeIds.includes(focus));
  const labelled = settings.labels
    ? new Set(
        [...vis].filter((id) => id === selected || (selected ? open.has(id) : focus ? byId.get(id)!.outcomeIds.includes(focus) : vis.size <= LABEL_ALL)),
      )
    : new Set<string>();
  const hovered = hover && hover.id !== selected ? byId.get(hover.id) : undefined;
  const lensCopy = LENS_COPY[lens];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <DrawerButton open={drawer} changed={!isDefaultSettings(settings)} onClick={() => setDrawer((d) => !d)} />
          <div className="flex rounded-control border border-rule-soft p-0.5" role="group" aria-label="Lens">
            {LENSES.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={lens === k}
                title={LENS_COPY[k].idea}
                onClick={() => (setLens(k), setHover(null))}
                className={`rounded-[0.4rem] px-3 py-1 text-small ${lens === k ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-sunk"}`}
              >
                {LENS_COPY[k].name}
              </button>
            ))}
          </div>
        </div>
        <ul className="mb-3 flex flex-wrap gap-1.5" aria-label="Your outcomes">
          {whole.outcomes
            .filter((o) => !hidden.has(o.id))
            .map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  aria-pressed={focus === o.id}
                  onClick={() => (setFocus(focus === o.id ? null : o.id), setSelected(null))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption transition-colors hover:bg-paper-sunk ${focus === o.id ? "border-ink-faint bg-paper-sunk text-ink" : "border-rule-soft text-ink-soft"}`}
                >
                  <span className="size-2 rounded-full" style={{ background: hues.get(o.id) }} aria-hidden />
                  {o.label}
                </button>
              </li>
            ))}
        </ul>
        <div className="relative">
          <svg
            viewBox={`0 0 ${L.w} ${L.h}`}
            className="block h-auto w-full select-none"
            role="group"
            aria-label={`Your whole map through ${lensCopy.name}: ${vis.size} of ${whole.concepts.length} ideas shown across ${whole.outcomes.length - hidden.size} outcomes.`}
            onClick={() => (setSelected(null), setFocus(null))}
          >
            <LensBackdrop L={L} hues={hues} focus={focus} hidden={hidden} />
            {L.titles
              .filter((t) => !hidden.has(t.outcomeId))
              .map((t) => {
                const label = whole.outcomes.find((o) => o.id === t.outcomeId)!.label;
                const max = lens === "threads" ? 26 : 34;
                return (
                  <text
                    key={t.outcomeId}
                    x={t.x}
                    y={t.y}
                    textAnchor={t.anchor}
                    fontSize={lens === "threads" ? 13 : 12.5}
                    className="display fill-ink"
                    style={{ ...labelStyle, strokeWidth: 3.5, opacity: focus && focus !== t.outcomeId ? 0.3 : 1 }}
                  >
                    {label.length > max ? `${label.slice(0, max - 2)}…` : label}
                  </text>
                );
              })}
            {lens === "threads" && (
              <g fill="none" aria-hidden>
                {whole.concepts
                  .filter((c) => c.outcomeIds.length > 1 && vis.has(c.id))
                  .map((c) => {
                    const marks = L.marks.filter((m) => m.conceptId === c.id && !hidden.has(m.outcomeId!));
                    const hot = selected === c.id;
                    return marks.slice(1).map((m, i) => {
                      const a = marks[i]!.at;
                      const b = m.at;
                      const dy = b.y - a.y;
                      return (
                        <path
                          key={`${c.id}${m.outcomeId}`}
                          d={`M${a.x} ${a.y}C${a.x} ${a.y + dy * 0.5} ${b.x} ${b.y - dy * 0.5} ${b.x} ${b.y}`}
                          className="stroke-ink-soft"
                          strokeWidth={hot ? 2 : 1}
                          opacity={hot ? 0.9 : selected ? 0.05 : focus ? (c.outcomeIds.includes(focus) ? 0.5 : 0.04) : 0.26}
                        />
                      );
                    });
                  })}
              </g>
            )}
            {!reasoning &&
              whole.chains.map((ch) => {
                const ids = [ch.conclusionConceptId, ...ch.premiseConceptIds];
                if (!ch.premiseConceptIds.length || !ids.every((id) => vis.has(id))) return null;
                // Threads is quiet: its chains wait for a tap. Elsewhere, reasoning across outcomes follows the links setting.
                if (lens === "threads" && !touches(ids)) return null;
                if (ch.crossOutcome && mode !== "always") return null;
                return (
                  <ChainGlyph
                    key={ch.id}
                    from={ch.premiseConceptIds.map((p) => L.pos[p]!)}
                    to={L.pos[ch.conclusionConceptId]!}
                    rFrom={L.dot}
                    rTo={L.dot}
                    opacity={focus ? (touches(ids) ? 0.55 : 0.05) : 0.22}
                    width={ch.crossOutcome ? 1.2 : 0.9}
                  />
                );
              })}
            {reasoning && (
              <g aria-hidden>
                {[...open].map((id) => (
                  <circle key={id} cx={L.pos[id]!.x} cy={L.pos[id]!.y} r={rho} fill="none" className="stroke-ink-faint/50" strokeWidth={0.8} strokeDasharray="2 3" />
                ))}
                {drawnReasoning.map((ch) => (
                  <ChainGlyph key={ch.id} from={ch.premises.map((p) => facts.get(p.id)!)} to={facts.get(ch.conclusion.id)!} rFrom={L.dot * 0.55} rTo={L.dot * 0.55} width={1.3} />
                ))}
              </g>
            )}
            <g aria-hidden>
              {Object.entries(whole.sameIdea).flatMap(([id, offers]) =>
                offers
                  .filter((o) => o.kind === "stack" && id < o.with.conceptId && vis.has(id) && vis.has(o.with.conceptId) && L.pos[id] && L.pos[o.with.conceptId])
                  .map((o) => {
                    const a = L.pos[id]!;
                    const b = L.pos[o.with.conceptId]!;
                    return <line key={`${id} ${o.with.conceptId}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-ink-soft/60" strokeWidth={1} strokeDasharray="3 3" />;
                  }),
              )}
            </g>
            {L.marks
              .filter((m) => vis.has(m.conceptId) && !(m.outcomeId && hidden.has(m.outcomeId)))
              .map((m) => {
                const c = byId.get(m.conceptId)!;
                return (
                  <Dot
                    key={`${m.outcomeId ?? ""}${c.id}`}
                    c={c}
                    at={m.at}
                    r={radiusOf(c)}
                    hues={hues}
                    dim={dimOf(c, m.outcomeId)}
                    selected={c.id === selected}
                    stacked={!!whole.sameIdea[c.id]?.some((o) => o.kind === "stack")}
                    onSelect={select}
                    onHover={(id, at) => setHover(id && at ? { id, at } : null)}
                  />
                );
              })}
            {reasoning &&
              [...facts].map(([fid, p]) => {
                const inChain = drawnReasoning.some((ch) => ch.conclusion.id === fid || ch.premises.some((x) => x.id === fid));
                const owner = whole.facts.find((f) => f.id === fid)!.conceptId;
                return (
                  <circle
                    key={fid}
                    cx={p.x}
                    cy={p.y}
                    r={L.dot * 0.55}
                    fill={inChain ? hues.get(byId.get(owner)!.outcomeIds[0]!) : undefined}
                    className={inChain ? "stroke-paper" : "fill-paper-raised stroke-ink-faint"}
                    strokeWidth={0.8}
                    aria-hidden
                  />
                );
              })}
            <g aria-hidden pointerEvents="none">
              {[...labelled].map((id) => {
                const p = L.pos[id]!;
                const strong = id === selected;
                return (
                  <text
                    key={id}
                    x={p.x + (strong && reasoning ? rho : L.dot) + 4}
                    y={p.y + 3}
                    fontSize={strong ? 11 : 10}
                    className={strong ? "fill-ink font-medium" : "fill-ink-soft"}
                    style={labelStyle}
                  >
                    {byId.get(id)!.label}
                  </text>
                );
              })}
            </g>
          </svg>
          {hovered && <ConceptHoverCard concept={hovered} whole={whole} hues={hues} at={hover!.at} box={{ w: L.w, h: L.h }} />}
        </div>
        <p className="mt-2 text-small text-ink-faint">{lensCopy.hint}</p>
      </div>
      <div className="min-w-0 space-y-4 border-t border-rule-soft pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        {drawer && (
          <Drawer whole={whole} settings={settings} set={setSettings} lens={lens} shown={vis.size} selected={selected} hues={hues} onClose={() => setDrawer(false)} />
        )}
        {selectedConcept && reasoning ? (
          <ConceptCard key={selectedConcept.id} concept={selectedConcept} reasoning={reasoning} whole={whole} hues={hues} onSelect={(id) => setSelected(id)} onClose={() => setSelected(null)} />
        ) : (
          !drawer && (
            <div>
              <p className="eyebrow">{lensCopy.name}</p>
              <p className="mt-1.5 text-ui text-ink-soft">{lensCopy.idea}</p>
              <p className="mt-2 text-small text-ink-faint">Tap an idea to see its Facts and what it rests on; hover one to peek.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}

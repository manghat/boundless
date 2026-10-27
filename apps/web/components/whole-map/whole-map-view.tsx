"use client";
/**
 * The whole map through the Pillars lens: every region at once. Each outcome
 * is a faint pillar; an idea stands as high as the steps of reasoning beneath
 * it. Tapping an idea opens it into its Facts, with the chains through them
 * drawn as premises meeting in a junction before one arrow to the conclusion.
 * Reading never changes the learner's data.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { conceptReasoning, type WholeMap, type WholeMapConcept } from "@/lib/learning/learner-map-read";
import { bodyClass, innerClass, STATE_COPY } from "@/components/map/visual-language";
import { ConceptCard } from "./concept-card";
import { depthCopy, outcomeHues } from "./hues";
import { Pillars } from "./pillars";
import { layoutPillars, type Pt } from "./pillars-layout";
import { ChainGlyph } from "./reasoning";

const W = 960;
const H = 620;
const FILL: Record<WholeMapConcept["state"], number> = { "not-yet": 0, "in-view": 0.3, engaged: 0.62, demonstrated: 1 };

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

function Dot({ c, at, r, hues, dim, selected, onSelect }: { c: WholeMapConcept; at: Pt; r: number; hues: Map<string, string>; dim: number; selected: boolean; onSelect: (id: string) => void }) {
  const f = FILL[c.state];
  const ring = r + 2.4;
  const circ = 2 * Math.PI * ring;
  const n = c.outcomeIds.length;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${c.label}. ${STATE_COPY[c.state].label}. ${depthCopy(c.depth)}`}
      aria-pressed={selected}
      opacity={dim}
      className="cursor-pointer outline-none focus-visible:[&>circle:first-child]:stroke-living-bright"
      style={{ transition: "opacity .4s" }}
      onClick={(e) => (e.stopPropagation(), onSelect(c.id))}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onSelect(c.id);
      }}
    >
      <circle cx={at.x} cy={at.y} r={Math.max(r + 5, 10)} fill="transparent" />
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

export function WholeMapView({ whole, initialSelected = null, initialFocus = null }: { whole: WholeMap; initialSelected?: string | null; initialFocus?: string | null }) {
  const [selected, setSelected] = useState<string | null>(initialSelected);
  const [focus, setFocus] = useState<string | null>(whole.outcomes.some((o) => o.id === initialFocus) ? initialFocus : null);
  const L = useMemo(() => layoutPillars(whole, W, H), [whole]);
  const hues = useMemo(() => outcomeHues(whole.outcomes), [whole.outcomes]);
  const byId = useMemo(() => new Map(whole.concepts.map((c) => [c.id, c])), [whole.concepts]);
  const reasoning = selected ? conceptReasoning(whole, selected) : null;
  const open = useMemo(() => new Set(reasoning?.concepts ?? []), [reasoning]);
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

  const dimOf = (c: WholeMapConcept) => {
    if (focus) return c.outcomeIds.includes(focus) ? 1 : 0.14;
    if (reasoning) return open.has(c.id) ? 1 : 0.22;
    return 1;
  };
  const selectedConcept = selected ? byId.get(selected) : undefined;
  const select = (id: string | null) => {
    setSelected((s) => (s === id ? null : id));
    if (id) setFocus(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        <ul className="mb-3 flex flex-wrap gap-1.5" aria-label="Your outcomes">
          {whole.outcomes.map((o) => (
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
        <svg
          viewBox={`0 0 ${L.w} ${L.h}`}
          className="block h-auto w-full select-none"
          role="group"
          aria-label={`Your whole map: ${whole.concepts.length} ideas across ${whole.outcomes.length} outcomes, each idea as high as the reasoning beneath it.`}
          onClick={() => (setSelected(null), setFocus(null))}
        >
          <Pillars L={L} hues={hues} focus={focus} />
          {L.pillars.map((pl) => {
            const label = whole.outcomes.find((o) => o.id === pl.outcomeId)!.label;
            return (
              <text
                key={pl.outcomeId}
                x={pl.x}
                y={pl.top - 6}
                textAnchor="middle"
                fontSize={12.5}
                className="display fill-ink"
                style={{ paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3.5, strokeLinejoin: "round", opacity: focus && focus !== pl.outcomeId ? 0.3 : 1 }}
              >
                {label.length > 34 ? `${label.slice(0, 32)}…` : label}
              </text>
            );
          })}
          {!reasoning &&
            whole.chains.map((ch) => {
              if (!ch.premiseConceptIds.length) return null;
              const touchesFocus = focus && [ch.conclusionConceptId, ...ch.premiseConceptIds].some((id) => byId.get(id)!.outcomeIds.includes(focus));
              return (
                <ChainGlyph
                  key={ch.id}
                  from={ch.premiseConceptIds.map((p) => L.pos[p]!)}
                  to={L.pos[ch.conclusionConceptId]!}
                  rFrom={L.dot}
                  rTo={L.dot}
                  opacity={focus ? (touchesFocus ? 0.55 : 0.05) : 0.22}
                  width={0.9}
                />
              );
            })}
          {reasoning && (
            <g aria-hidden>
              {[...open].map((id) => (
                <circle key={id} cx={L.pos[id]!.x} cy={L.pos[id]!.y} r={rho} fill="none" className="stroke-ink-faint/50" strokeWidth={0.8} strokeDasharray="2 3" />
              ))}
              {[...reasoning.restsOn, ...reasoning.helpsExplain].map((ch) => (
                <ChainGlyph key={ch.id} from={ch.premises.map((p) => facts.get(p.id)!)} to={facts.get(ch.conclusion.id)!} rFrom={L.dot * 0.55} rTo={L.dot * 0.55} width={1.3} />
              ))}
            </g>
          )}
          {whole.concepts.map((c) => (
            <Dot key={c.id} c={c} at={L.pos[c.id]!} r={L.dot} hues={hues} dim={dimOf(c)} selected={c.id === selected} onSelect={select} />
          ))}
          {reasoning &&
            [...facts].map(([fid, p]) => {
              const inChain = [...reasoning.restsOn, ...reasoning.helpsExplain].some((ch) => ch.conclusion.id === fid || ch.premises.some((x) => x.id === fid));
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
          {selectedConcept && (
            <text
              x={L.pos[selectedConcept.id]!.x + rho + 4}
              y={L.pos[selectedConcept.id]!.y + 3}
              fontSize={11}
              className="fill-ink font-medium"
              style={{ paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3, strokeLinejoin: "round" }}
              aria-hidden
            >
              {selectedConcept.label}
            </text>
          )}
        </svg>
        <p className="mt-2 text-small text-ink-faint">Height is the steps of reasoning beneath an idea; roots sit at the foot. Tap an idea to open it into its Facts.</p>
      </div>
      <div className="min-w-0 border-t border-rule-soft pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        {selectedConcept && reasoning ? (
          <ConceptCard concept={selectedConcept} reasoning={reasoning} whole={whole} hues={hues} onSelect={(id) => setSelected(id)} onClose={() => setSelected(null)} />
        ) : (
          <div>
            <p className="eyebrow">Pillars</p>
            <p className="mt-1.5 text-ui text-ink-soft">
              Each outcome is a pillar. An idea sits as high as the reasoning beneath it, and an idea in more than one outcome stands between their pillars.
            </p>
            <p className="mt-2 text-small text-ink-faint">Tap an idea to see its Facts and what it rests on.</p>
          </div>
        )}
      </div>
    </div>
  );
}

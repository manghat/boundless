"use client";
/** PROTOTYPE (throwaway) — an Outcome Workspace region, with three treatments for "there's more nearby" at its edge. */
import { useId, useMemo, useState } from "react";
import { EDGE_STYLE } from "@/components/map/visual-language";
import { CONCEPT_BY_ID, EDGES, OUTCOME_BY_ID, membersOf } from "./data";
import { layoutWorkspace, type Variant } from "./layouts";
import { Dot, HoverCard, OutcomeChip, pickLabels, StackLoop, useHoverCard, useSize } from "./parts";

export function Workspace({
  outcome, variant, compact, selected, onSelect, onOpenMap,
}: {
  outcome: string; variant: Variant; compact: boolean; selected: string | null;
  onSelect: (id: string | null) => void; onOpenMap: (outcome: string) => void;
}) {
  const [ref, size] = useSize<HTMLDivElement>();
  const [hover, setHover] = useState<string | null>(null);
  const hc = useHoverCard();
  const gid = useId().replace(/:/g, "");
  const w = size.w;
  const h = compact ? Math.min(560, Math.max(420, w * 1.3)) : 560;
  const L = useMemo(() => (w > 0 ? layoutWorkspace(outcome, w, h) : null), [outcome, w, h]);
  const o = OUTCOME_BY_ID.get(outcome)!;
  const mem = membersOf(outcome);
  const memIds = new Set(mem.map((m) => m.id));

  const byOutcome = useMemo(() => {
    const m = new Map<string, NonNullable<typeof L>["ghosts"]>();
    for (const g of L?.ghosts ?? []) m.set(g.outcome, [...(m.get(g.outcome) ?? []), g]);
    return m;
  }, [L]);

  return (
    <div>
      <div ref={ref} className="w-full">
       <div className="relative" ref={hc.ref}>
        {L && (
          <svg viewBox={`0 0 ${L.w} ${L.h}`} width={L.w} height={L.h} className="block max-w-full" role="img" aria-label={`${o.title}: ${mem.length} ideas in this outcome, with neighbouring ideas from your other outcomes at the edge.`} onClick={() => onSelect(null)}>
            <defs>
              <radialGradient id={`${gid}h`}>
                <stop offset="0%" style={{ stopColor: "var(--color-living-wash)", stopOpacity: 0.95 }} />
                <stop offset="100%" style={{ stopColor: "var(--color-living-wash)", stopOpacity: 0 }} />
              </radialGradient>
              <filter id={`${gid}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={L.dot * 2.2} /></filter>
            </defs>
            <ellipse cx={L.cx} cy={L.cy} rx={L.R * 1.15} ry={L.R * 1.05} fill={`url(#${gid}h)`} opacity={0.7} />

            {/* ---- edge treatment: A glow + whiskers ---- */}
            {variant === "A" &&
              L.ghosts.map((g) => (
                <g key={g.id} aria-hidden>
                  <circle cx={g.at.x} cy={g.at.y} r={L.dot * 3.2} fill={OUTCOME_BY_ID.get(g.outcome)!.color} opacity={0.2} filter={`url(#${gid}b)`} />
                </g>
              ))}
            {variant !== "C" &&
              L.ghosts.map((g) => {
                const p = L.pos.get(g.linkedTo)!;
                return <line key={g.id} x1={p.x} y1={p.y} x2={g.at.x} y2={g.at.y} stroke={OUTCOME_BY_ID.get(g.outcome)!.color} strokeWidth={1} strokeDasharray="1.5 4" strokeLinecap="round" opacity={variant === "A" ? 0.35 : 0.2} />;
              })}

            {/* ---- the region ---- */}
            <g aria-hidden>
              {EDGES.filter((e) => memIds.has(e.from) && memIds.has(e.to)).map((e) => {
                const a = L.pos.get(e.from)!, b = L.pos.get(e.to)!, s = EDGE_STYLE[e.type];
                const hot = selected === e.from || selected === e.to;
                return <line key={e.key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={s.stroke} strokeWidth={s.width * (hot ? 1.4 : 0.8)} strokeDasharray={s.dash} strokeLinecap={s.cap} opacity={selected && !hot ? 0.3 : 1} />;
              })}
            </g>
            <g>
              <circle cx={L.cx} cy={L.cy} r={L.dot * 3.6} className="fill-living-wash stroke-living-bright" strokeWidth={2} />
              <circle cx={L.cx} cy={L.cy} r={L.dot * 3.6 + 7} fill="none" className="animate-breathe stroke-living/40" style={{ transformOrigin: `${L.cx}px ${L.cy}px` }} />
              <text x={L.cx} y={L.cy + 4} textAnchor="middle" className="display fill-ink" fontSize={compact ? 9.5 : 11} fontWeight={500}>
                the goal
              </text>
            </g>
            {mem.map((c) => {
              const p = L.pos.get(c.id)!;
              const pips = c.outcomes.filter((x) => x !== outcome);
              return (
                <g key={c.id}>
                  {L.twins.has(c.stackWith ?? "") && <StackLoop a={p} b={L.twins.get(c.stackWith!)!} r={L.dot} />}
                  <Dot c={c} x={p.x} y={p.y} r={L.dot} ring={false} pips={pips} showGap={c.gapIn === outcome} selected={selected === c.id} lit={hc.h?.id === c.id} onHover={hc.onHover} onSelect={onSelect} dim={selected && selected !== c.id ? 0.7 : 1} />
                </g>
              );
            })}
            {[...L.twins].map(([id, p]) => {
              const c = CONCEPT_BY_ID.get(id)!;
              return <Dot key={id} c={c} x={p.x} y={p.y} r={L.dot} ring={false} pips={c.outcomes} selected={selected === id} lit={hc.h?.id === id} onHover={hc.onHover} onSelect={onSelect} />;
            })}

            {/* ---- the ghosts ---- */}
            {L.ghosts.map((g) => {
              const c = CONCEPT_BY_ID.get(g.id)!;
              const col = OUTCOME_BY_ID.get(g.outcome)!.color;
              const on = hover === g.id || selected === g.id;
              return (
                <g key={g.id} onClick={(e) => (e.stopPropagation(), onSelect(g.id))} onPointerEnter={(e) => { setHover(g.id); if (e.pointerType === "mouse") hc.onHover(g.id, e.currentTarget); }} onPointerLeave={() => (setHover(null), hc.onHover(null))} style={{ cursor: "pointer" }}>
                  <circle cx={g.at.x} cy={g.at.y} r={Math.max(L.dot + 6, 11)} fill="transparent" />
                  <circle cx={g.at.x} cy={g.at.y} r={L.dot * (variant === "B" ? 0.75 : 0.9)} className="fill-paper-raised" stroke={variant === "C" ? "var(--color-ink-faint)" : col} strokeWidth={1.2} strokeDasharray="2 2" opacity={on ? 1 : variant === "C" ? 0.5 : 0.7} />
                </g>
              );
            })}

            {/* A: quiet captions at the rim */}
            {variant === "A" &&
              [...byOutcome].map(([oid, gs]) => {
                const x = gs.reduce((s, g) => s + g.at.x, 0) / gs.length;
                const y = gs.reduce((s, g) => s + g.at.y, 0) / gs.length;
                return (
                  <text key={oid} x={x} y={y + L.dot * 3.2 + 10} textAnchor="middle" fontSize={compact ? 9.5 : 11} className="display-italic" fill={OUTCOME_BY_ID.get(oid)!.color} style={{ paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3 }} pointerEvents="none">
                    more in {OUTCOME_BY_ID.get(oid)!.short}
                  </text>
                );
              })}

            {/* B: doorways */}
            {variant === "B" &&
              [...byOutcome].map(([oid, gs]) => {
                const mx = gs.reduce((s, g) => s + g.at.x, 0) / gs.length;
                const my = gs.reduce((s, g) => s + g.at.y, 0) / gs.length;
                const ang = Math.atan2(my - L.cy, mx - L.cx);
                const label = `${OUTCOME_BY_ID.get(oid)!.short} · ${gs.length} →`;
                const pw = label.length * 5.6 + 18;
                const px = Math.min(L.w - pw / 2 - 4, Math.max(pw / 2 + 4, L.cx + Math.cos(ang) * L.R * 1.38));
                const py = Math.min(L.h - 16, Math.max(16, L.cy + Math.sin(ang) * L.R * 1.38 * 0.9));
                return (
                  <g key={oid} style={{ cursor: "pointer" }} onClick={(e) => (e.stopPropagation(), onOpenMap(oid))}>
                    <rect x={px - pw / 2} y={py - 11} width={pw} height={22} rx={11} className="fill-paper-raised" stroke={OUTCOME_BY_ID.get(oid)!.color} strokeWidth={1.3} />
                    <text x={px} y={py + 3.5} textAnchor="middle" fontSize={10.5} className="fill-ink">{label}</text>
                  </g>
                );
              })}

            {/* labels for the ideas worth naming */}
            <g aria-hidden pointerEvents="none" fontSize={10.5} className="fill-ink-soft" style={{ paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3, strokeLinejoin: "round" }}>
              {pickLabels(
                mem.map((c) => {
                  const p = L.pos.get(c.id)!;
                  return { id: c.id, x: p.x, y: p.y, text: c.label, priority: (c.id === selected ? 100 : 0) + (c.outcomes.length > 1 ? 9 : 0) + (c.role[outcome] === "core" ? 5 : 0) + (c.state === "demonstrated" ? 2 : 0) };
                }),
                { w: L.w, h: L.h }, compact ? 11 : 20,
              ).map((l) => (
                <text key={l.id} x={l.x + 7} y={l.y + 3}>{l.text}</text>
              ))}
            </g>
          </svg>
        )}
        {L && hc.h && hc.h.id !== selected && <HoverCard at={hc.h} here={outcome} box={{ w: L.w, h: L.h }} />}
       </div>
      </div>

      {/* C: a tray under the map */}
      {variant === "C" && L && (
        <div className="mt-3 border-t border-rule-soft pt-3">
          <p className="eyebrow">Nearby, from your other outcomes</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {L.ghosts.map((g) => {
              const c = CONCEPT_BY_ID.get(g.id)!;
              return (
                <li key={g.id}>
                  <button type="button" onPointerEnter={() => setHover(g.id)} onPointerLeave={() => setHover(null)} onClick={() => onSelect(g.id)} className="inline-flex items-center gap-1.5 rounded-full border border-rule-soft px-2.5 py-1 text-caption text-ink-soft hover:bg-paper-sunk">
                    <span className="size-2 rounded-full" style={{ background: OUTCOME_BY_ID.get(g.outcome)!.color }} />
                    {c.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <button className="mt-2 text-small text-living underline underline-offset-2" onClick={() => onOpenMap(L.ghosts[0]?.outcome ?? outcome)}>See how it all connects</button>
        </div>
      )}
      {variant === "A" && L && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-small text-ink-soft">
          <span>{L.ghosts.length} ideas nearby in</span>
          {[...byOutcome.keys()].map((id) => (
            <OutcomeChip key={id} id={id} onClick={() => onOpenMap(id)} count={byOutcome.get(id)!.length} />
          ))}
        </div>
      )}
    </div>
  );
}

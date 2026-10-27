"use client";
/** PROTOTYPE (throwaway) — the whole map: three lenses (washes / petals / threads) plus the mini used on the Desk. */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { EDGE_STYLE } from "@/components/map/visual-language";
import { CHAINS, CONCEPTS, CONCEPT_BY_ID, EDGES, FACT_BY_ID, OUTCOMES, OUTCOME_BY_ID, STACK_PAIRS, chainConcepts, chainsOfConcept, membersOf, neighbours, type Concept } from "./data";
import { ChainGlyph, CROSS_CHAIN, satellite } from "./reasoning";
import { layoutWhole, type Pt, type Variant, type WholeLayout } from "./layouts";
import { Dot, HoverCard, pickLabels, StackLoop, useHoverCard, useSize } from "./parts";
import { linkMode, visibleSet, type Settings } from "./settings";

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const twinIds = new Set(STACK_PAIRS.map(([, b]) => b));

/** The soft wash behind each outcome. A: grown from where its (visible) concepts really are. B: a petal. */
function Washes({ L, focus, vis, hidden, strength = 1 }: { L: WholeLayout; focus?: string | null; vis?: Set<string>; hidden?: Set<string>; strength?: number }) {
  const gid = useId().replace(/:/g, "");
  const blur = L.variant === "B" ? L.R! * 0.035 : L.minD * 0.9;
  return (
    <g aria-hidden>
      <defs>
        <filter id={`${gid}b`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
      </defs>
      {OUTCOMES.map((o) => {
        if (hidden?.has(o.id)) return null;
        const mem = membersOf(o.id).filter((c) => !vis || vis.has(c.id));
        if (!mem.length) return null;
        const op = (focus ? (focus === o.id ? 0.34 : 0.07) : 0.2) * strength;
        return (
          <g key={o.id} filter={`url(#${gid}b)`} opacity={op} fill={o.color} style={{ transition: "opacity .5s" }}>
            {L.variant === "B" ? (
              (() => {
                const a = L.anchors.get(o.id)!;
                const deg = (Math.atan2(a.y - L.cy!, a.x - L.cx!) * 180) / Math.PI;
                return <ellipse cx={a.x} cy={a.y} rx={L.R! * 0.52} ry={L.R! * 0.34} transform={`rotate(${deg} ${a.x} ${a.y})`} />;
              })()
            ) : (
              mem.map((c) => {
                const p = L.pos.get(c.id)!;
                return <circle key={c.id} cx={p.x} cy={p.y} r={L.minD * 1.25} />;
              })
            )}
          </g>
        );
      })}
    </g>
  );
}

/** A: pillars in the same faint wash as the petals, each standing on its own roots. Height = steps of reasoning beneath. */
function Pillars({ L, focus, vis, hidden, unit = 1, labels = true, strength = 1 }: { L: WholeLayout; focus?: string | null; vis?: Set<string>; hidden?: Set<string>; unit?: number; labels?: boolean; strength?: number }) {
  const gid = useId().replace(/:/g, "");
  const colW = L.pillars![0]!.w;
  const levels = L.levels!;
  const stepY = (L.pillars![0]!.ground - 6 - 28) / levels;
  return (
    <g aria-hidden>
      <defs>
        <filter id={`${gid}b`} x="-40%" y="-20%" width="180%" height="140%">
          <feGaussianBlur stdDeviation={Math.max(3, colW * 0.07)} />
        </filter>
      </defs>
      {labels && (
        <g className="fill-ink-faint" fontSize={8.5 * unit} fontFamily="var(--font-mono)" textAnchor="start">
          {Array.from({ length: levels }, (_, i) => {
            const y = L.pillars![0]!.ground - 6 - (i + 0.5) * stepY;
            return (
              <g key={i}>
                <line x1={18} x2={L.w - 8} y1={y} y2={y} className="stroke-ink-faint/25" strokeWidth={0.7 * unit} strokeDasharray={`${1.5 * unit} ${5 * unit}`} />
                <text x={3} y={y + 3 * unit}>{i === 0 ? "root" : i}</text>
              </g>
            );
          })}
        </g>
      )}
      {L.pillars!.map((pl) => {
        if (hidden?.has(pl.outcome)) return null;
        if (vis && !membersOf(pl.outcome).some((c) => vis.has(c.id))) return null;
        const o = OUTCOME_BY_ID.get(pl.outcome)!;
        const op = (focus ? (focus === pl.outcome ? 0.34 : 0.07) : 0.2) * strength;
        return (
          <g key={pl.outcome} style={{ transition: "opacity .5s" }}>
            <rect x={pl.x - pl.w / 2} y={pl.top} width={pl.w} height={pl.ground - pl.top} rx={pl.w * 0.3} fill={o.color} opacity={op} filter={`url(#${gid}b)`} />
            {/* its own roots */}
            <g fill="none" stroke={o.color} strokeLinecap="round" opacity={focus && focus !== pl.outcome ? 0.2 : 0.6}>
              <line x1={pl.x - pl.w * 0.4} x2={pl.x + pl.w * 0.4} y1={pl.ground} y2={pl.ground} className="stroke-ink-faint/60" strokeWidth={1 * unit} style={{ stroke: undefined }} />
              {[-2, -1, 0, 1, 2].map((i) => (
                <path key={i} d={`M${pl.x + i * pl.w * 0.07} ${pl.ground}Q${pl.x + i * pl.w * 0.12} ${pl.ground + 9 * unit} ${pl.x + i * pl.w * 0.22} ${pl.ground + (22 - Math.abs(i) * 3) * unit}`} strokeWidth={1.2 * unit} />
              ))}
            </g>
          </g>
        );
      })}
    </g>
  );
}

function crossPath(L: WholeLayout, a: Pt, b: Pt, bundle = 0.4) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const cx = L.w / 2;
  const cy = L.variant === "B" ? L.cy! : L.h / 2;
  return `M${a.x} ${a.y}Q${mx + (cx - mx) * bundle} ${my + (cy - my) * bundle} ${b.x} ${b.y}`;
}

type View = { k: number; x: number; y: number };
type MapProps = {
  L: WholeLayout; settings: Settings; vis: Set<string>; focus: string | null; selected: string | null;
  onSelect: (id: string | null) => void; onFocus: (o: string | null) => void; compact: boolean;
};

const radiusOf = (L: WholeLayout, s: Settings, c: Concept) => L.dot * (s.sizeByFacts ? 0.7 + (0.5 * (c.facts.length - 1)) / 6 : 1);

function Spatial({ L, settings, vis, focus, selected, onSelect, onFocus, compact }: MapProps) {
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const [panning, setPanning] = useState(false);
  const justDragged = useRef(false);
  const hc = useHoverCard();
  const hidden = useMemo(() => new Set(settings.hiddenOutcomes), [settings.hiddenOutcomes]);
  const mode = linkMode(settings, L.variant);
  const local = settings.depth > 0 && selected;
  const rs = settings.reasoning;
  // Tapping an idea opens it into its facts, and the ideas its chains run through open too.
  const involved = useMemo(() => {
    if (!rs || !selected) return null;
    const chains = chainsOfConcept(selected).filter((ch) => {
      const cc = chainConcepts(ch);
      return [cc.conclusion, ...cc.premises].every((id) => vis.has(id)) && !(mode === "never" && CROSS_CHAIN.has(ch.id));
    });
    if (!chains.length) return null;
    const concepts = new Set<string>([selected]);
    for (const ch of chains) {
      const cc = chainConcepts(ch);
      concepts.add(cc.conclusion);
      cc.premises.forEach((p) => concepts.add(p));
    }
    return { chains, concepts, facts: new Set(chains.flatMap((ch) => [ch.conclusion, ...ch.premises])) };
  }, [rs, selected, vis, mode]);

  // Focusing an outcome (or a local-graph depth, or a tapped idea's reasoning) zooms to it; clearing returns to the whole.
  const fitKey = `${focus}|${local ? selected : ""}|${settings.depth}|${involved ? selected : ""}`;
  const visRef = useRef(vis);
  visRef.current = vis;
  useEffect(() => {
    const ids = local ? [...visRef.current] : involved ? [...involved.concepts] : focus ? membersOf(focus).map((c) => c.id) : [];
    if (!ids.length) return setView({ k: 1, x: 0, y: 0 });
    const pts = ids.map((id) => L.pos.get(id)!);
    const x0 = Math.min(...pts.map((p) => p.x)) - L.minD;
    const x1 = Math.max(...pts.map((p) => p.x)) + L.minD;
    const y0 = Math.min(...pts.map((p) => p.y)) - L.minD;
    const y1 = Math.max(...pts.map((p) => p.y)) + L.minD;
    const k = clamp(Math.min(L.w / (x1 - x0), L.h / (y1 - y0)) * 0.86, 1, 4.2);
    setView({ k, x: L.w / 2 - k * ((x0 + x1) / 2), y: L.h / 2 - k * ((y0 + y1) / 2) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, L]);

  const nbr = useMemo(() => {
    if (!selected) return null;
    const s = new Set([selected]);
    for (const n of neighbours(selected)) s.add(n.other.id);
    const t = CONCEPT_BY_ID.get(selected)?.stackWith;
    if (t) s.add(t);
    return s;
  }, [selected]);

  const startPan = (e: React.PointerEvent) => {
    justDragged.current = false;
    const sx = e.clientX, sy = e.clientY, vx = view.x, vy = view.y;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!justDragged.current && Math.abs(dx) + Math.abs(dy) < 5) return;
      justDragged.current = true;
      setPanning(true);
      setView((v) => ({ ...v, x: vx + dx, y: vy + dy }));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setPanning(false);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const zoom = (f: number) =>
    setView((v) => {
      const k = clamp(v.k * f, 1, 5);
      return { k, x: L.w / 2 - (L.w / 2 - v.x) * (k / v.k), y: L.h / 2 - (L.h / 2 - v.y) * (k / v.k) };
    });

  const dimOf = (id: string) => {
    const c = CONCEPT_BY_ID.get(id)!;
    if (focus) return c.outcomes.includes(focus) ? 1 : 0.14;
    if (involved && !local) return involved.concepts.has(id) ? 1 : 0.22;
    if (nbr && !local) return nbr.has(id) ? 1 : 0.4;
    return 1;
  };
  const crossOpacity = (a: string, b: string) => {
    if (selected) return a === selected || b === selected ? 0.9 : local ? 0.5 : 0.04;
    if (focus) {
      const ins = CONCEPT_BY_ID.get(a)!.outcomes.includes(focus) || CONCEPT_BY_ID.get(b)!.outcomes.includes(focus);
      return ins ? 0.6 : 0.03;
    }
    return 0.24;
  };

  // concept labels in screen space
  const labels = useMemo(() => {
    if (!settings.labels) return [];
    const ids = (selected ? [...(nbr ?? [])] : focus ? membersOf(focus).map((c) => c.id) : view.k >= 1.8 ? CONCEPTS.map((c) => c.id) : []).filter((id) => vis.has(id));
    return pickLabels(
      ids.map((id) => {
        const c = CONCEPT_BY_ID.get(id)!;
        const p = L.pos.get(id)!;
        return { id, x: p.x * view.k + view.x, y: p.y * view.k + view.y, text: c.label, priority: (id === selected ? 100 : 0) + c.outcomes.length * 4 + (c.state === "demonstrated" ? 2 : 0) };
      }),
      { w: L.w, h: L.h }, compact ? 16 : 26,
    );
  }, [selected, nbr, focus, view, L, compact, vis, settings.labels]);

  const labelPos = OUTCOMES.filter((o) => !hidden.has(o.id)).map((o) => {
    if (L.variant === "B") {
      const a = L.anchors.get(o.id)!;
      const ang = Math.atan2(a.y - L.cy!, a.x - L.cx!);
      return { o, x: L.cx! + (L.R! + 12) * Math.cos(ang), y: L.cy! + (L.R! + 12) * Math.sin(ang), anchor: Math.cos(ang) > 0.3 ? "start" : Math.cos(ang) < -0.3 ? "end" : "middle" } as const;
    }
    const pl = L.pillars!.find((x) => x.outcome === o.id)!;
    return { o, x: pl.x, y: pl.top - 4, anchor: "middle" } as const;
  });
  const showTitles = !(L.variant === "B" && compact);
  const both = (a: string, b: string) => vis.has(a) && vis.has(b);

  return (
    <div className="relative" ref={hc.ref}>
      <svg
        viewBox={`0 0 ${L.w} ${L.h}`}
        width={L.w}
        height={L.h}
        className="block max-w-full select-none"
        style={{ touchAction: view.k > 1.05 ? "none" : "pan-y" }}
        role="img"
        aria-label={`Your whole map: ${vis.size} of ${CONCEPTS.length} ideas shown, across ${OUTCOMES.length - hidden.size} outcomes.`}
        onPointerDown={startPan}
        onClick={() => !justDragged.current && (onSelect(null), focus && onFocus(null))}
      >
        <g style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`, transformOrigin: "0 0", transition: panning ? "none" : "transform .7s var(--ease-out-soft)" }}>
          {L.variant === "A" ? <Pillars L={L} focus={focus} vis={vis} hidden={hidden} unit={1 / Math.sqrt(view.k)} labels={!compact} /> : <Washes L={L} focus={focus} vis={vis} hidden={hidden} />}
          {L.variant === "B" && (
            <g aria-hidden className="fill-ink-faint" fontSize={9 / view.k} fontFamily="var(--font-mono)">
              {[{ r: 0.5, t: "in two outcomes ↓" }, { r: 0.17, t: "three" }].map((g) => (
                <g key={g.t}>
                  <circle cx={L.cx} cy={L.cy} r={L.R! * g.r} fill="none" className="stroke-ink-faint/40" strokeWidth={0.8 / view.k} strokeDasharray={`${2 / view.k} ${4 / view.k}`} />
                  <text x={L.cx} y={L.cy! - L.R! * g.r - 3 / view.k} textAnchor="middle" opacity={0.7}>{g.t}</text>
                </g>
              ))}
            </g>
          )}
          <g fill="none" aria-hidden>
            {mode !== "never" &&
              EDGES.filter((e) => e.cross && both(e.from, e.to) && !(rs && e.type === "prerequisite") && (mode === "always" || e.from === selected || e.to === selected)).map((e) => {
                const a = L.pos.get(e.from)!, b = L.pos.get(e.to)!;
                const s = EDGE_STYLE[e.type];
                const hot = selected && (e.from === selected || e.to === selected);
                return <path key={e.key} d={crossPath(L, a, b)} className="stroke-ink-soft" strokeWidth={(hot ? 1.8 : 1) / Math.sqrt(view.k)} strokeDasharray={s.dash} strokeLinecap="round" opacity={crossOpacity(e.from, e.to)} style={{ transition: "opacity .4s" }} />;
              })}
            {selected &&
              neighbours(selected).filter((n) => !n.edge.cross && both(n.edge.from, n.edge.to) && !(rs && n.edge.type === "prerequisite")).map(({ edge }) => {
                const s = EDGE_STYLE[edge.type];
                return <line key={edge.key} x1={L.pos.get(edge.from)!.x} y1={L.pos.get(edge.from)!.y} x2={L.pos.get(edge.to)!.x} y2={L.pos.get(edge.to)!.y} className={s.stroke} strokeWidth={s.width / Math.sqrt(view.k)} strokeDasharray={s.dash} />;
              })}
          </g>
          {rs && !involved && (
            <g>
              {CHAINS.map((ch) => {
                const cc = chainConcepts(ch);
                if (!cc.premises.length) return null;
                if (![cc.conclusion, ...cc.premises].every((id) => vis.has(id))) return null;
                const inFocus = focus && [cc.conclusion, ...cc.premises].some((id) => CONCEPT_BY_ID.get(id)!.outcomes.includes(focus));
                const cross = CROSS_CHAIN.has(ch.id);
                const show = inFocus ? !(cross && mode === "never") : cross && mode === "always" && !focus && !selected;
                if (!show) return null;
                return <ChainGlyph key={ch.id} from={cc.premises.map((p) => L.pos.get(p)!)} to={L.pos.get(cc.conclusion)!} rFrom={L.dot} rTo={L.dot} unit={1 / Math.sqrt(view.k)} opacity={inFocus ? 0.55 : 0.34} width={cross ? 1.3 : 1} />;
              })}
            </g>
          )}
          {involved && (
            <g>
              {[...involved.concepts].map((id) => {
                const p = L.pos.get(id)!;
                return <circle key={id} cx={p.x} cy={p.y} r={L.dot * 2.7} fill="none" className="stroke-ink-faint/50" strokeWidth={0.8 / Math.sqrt(view.k)} strokeDasharray={`${2 / Math.sqrt(view.k)} ${3 / Math.sqrt(view.k)}`} aria-hidden />;
              })}
              {involved.chains.map((ch) => (
                <ChainGlyph key={ch.id} from={ch.premises.map((f) => satellite(f, (c) => L.pos.get(c)!, L.dot * 2.7))} to={satellite(ch.conclusion, (c) => L.pos.get(c)!, L.dot * 2.7)} rFrom={L.dot * 0.55} rTo={L.dot * 0.55} unit={1 / Math.sqrt(view.k)} className="stroke-ink-soft" width={1.4} />
              ))}
            </g>
          )}
          {STACK_PAIRS.filter(([a, b]) => both(a, b)).map(([a, b]) => (
            <StackLoop key={a} a={L.pos.get(a)!} b={L.pos.get(b)!} r={L.dot} dim={dimOf(a)} />
          ))}
          {CONCEPTS.filter((c) => vis.has(c.id) && !twinIds.has(c.id)).concat(CONCEPTS.filter((c) => vis.has(c.id) && twinIds.has(c.id))).map((c) => {
            const p = L.pos.get(c.id)!;
            return <Dot key={c.id} c={c} x={p.x} y={p.y} r={radiusOf(L, settings, c)} dim={dimOf(c.id)} selected={c.id === selected} lit={hc.h?.id === c.id} onHover={(id, el) => (panning ? hc.onHover(null) : hc.onHover(id, el))} onSelect={(id) => !justDragged.current && onSelect(id)} />;
          })}
          {involved &&
            [...involved.concepts].flatMap((cid) => {
              const c = CONCEPT_BY_ID.get(cid)!;
              return c.facts.map((_, i) => {
                const fid = `f${cid.slice(1)}_${i}`;
                const p = satellite(fid, (x) => L.pos.get(x)!, L.dot * 2.7);
                const inChain = involved.facts.has(fid);
                return (
                  <g key={fid} style={{ cursor: "pointer" }} onClick={(e) => (e.stopPropagation(), !justDragged.current && onSelect(cid))} onPointerEnter={(e) => e.pointerType === "mouse" && hc.onHover(fid, e.currentTarget)} onPointerLeave={() => hc.onHover(null)}>
                    <circle cx={p.x} cy={p.y} r={Math.max(L.dot * 0.55 + 3, 6) / Math.sqrt(view.k)} fill="transparent" />
                    <circle cx={p.x} cy={p.y} r={L.dot * (hc.h?.id === fid ? 0.75 : 0.55)} fill={inChain ? OUTCOME_BY_ID.get(c.outcomes[0]!)!.color : undefined} className={inChain ? "stroke-paper" : "fill-paper-raised stroke-ink-faint"} strokeWidth={Math.max(0.6, 0.9 / Math.sqrt(view.k))} />
                  </g>
                );
              });
            })}
          {showTitles &&
            labelPos.map(({ o, x, y, anchor }) => (
              <text
                key={o.id}
                x={x}
                y={y}
                textAnchor={anchor}
                fontSize={(compact ? 11.5 : 14) / view.k}
                className="display fill-ink"
                style={{ paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3.5 / view.k, strokeLinejoin: "round", cursor: "pointer", opacity: focus && focus !== o.id ? 0.3 : 1, transition: "opacity .4s" }}
                onClick={(e) => (e.stopPropagation(), onFocus(focus === o.id ? null : o.id))}
              >
                {o.short}
              </text>
            ))}
        </g>
        {/* labels live in screen space so they stay one size */}
        <g aria-hidden pointerEvents="none" fontSize={10.5} style={{ paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3, strokeLinejoin: "round" }} className="fill-ink-soft">
          {labels.map((l) => (
            <text key={l.id} x={l.x + 7} y={l.y + 3} className={l.id === selected ? "fill-ink font-medium" : ""}>{l.text}</text>
          ))}
        </g>
      </svg>
      {hc.h && hc.h.id !== selected && <HoverCard at={hc.h} here={focus ?? undefined} box={{ w: L.w, h: L.h }} />}
      <div className="absolute top-2 right-2 flex flex-col overflow-hidden rounded-control border border-rule-soft bg-paper-raised text-ink-soft shadow-[var(--shadow-lift)]">
        <button type="button" aria-label="Zoom in" className="size-8 hover:bg-paper-sunk" onClick={() => zoom(1.6)}>+</button>
        <button type="button" aria-label="Zoom out" className="size-8 border-t border-rule-soft hover:bg-paper-sunk" onClick={() => zoom(1 / 1.6)}>−</button>
        <button type="button" aria-label="Show everything" className="size-8 border-t border-rule-soft text-small hover:bg-paper-sunk" onClick={() => (onFocus(null), setView({ k: 1, x: 0, y: 0 }))}>⤢</button>
      </div>
    </div>
  );
}

function Lanes({ L, settings, vis, focus, selected, onSelect, onFocus, compact }: MapProps) {
  const laneIdx = new Map(OUTCOMES.map((o, i) => [o.id, i]));
  const hidden = useMemo(() => new Set(settings.hiddenOutcomes), [settings.hiddenOutcomes]);
  const mode = linkMode(settings, "C");
  const nbr = useMemo(() => {
    if (!selected) return null;
    const s = new Set([selected]);
    for (const n of neighbours(selected)) s.add(n.other.id);
    return s;
  }, [selected]);
  const local = settings.depth > 0 && selected;
  const dimOf = (id: string) => {
    const c = CONCEPT_BY_ID.get(id)!;
    if (focus) return c.outcomes.includes(focus) ? 1 : 0.2;
    if (nbr && !local) return nbr.has(id) ? 1 : 0.45;
    return 1;
  };
  const sel = selected ? CONCEPT_BY_ID.get(selected)! : null;
  const both = (a: string, b: string) => vis.has(a) && vis.has(b);
  const laneOn = (o: string) => !hidden.has(o);
  const hc = useHoverCard();
  return (
    <div className="relative" ref={hc.ref}>
    <svg viewBox={`0 0 ${L.w} ${L.h}`} width={L.w} height={L.h} className="block max-w-full" role="img" aria-label={`Your whole map as ${OUTCOMES.length} lanes; ${vis.size} of ${CONCEPTS.length} ideas shown.`} onClick={() => (onSelect(null), onFocus(null))}>
      {L.lanes!.map((lane) => {
        const o = OUTCOME_BY_ID.get(lane.outcome)!;
        const on = !focus || focus === o.id;
        const shown = laneOn(o.id);
        return (
          <g key={o.id} style={{ opacity: on ? 1 : 0.35, transition: "opacity .4s" }}>
            {shown && <rect x={4} y={lane.y} width={L.w - 8} height={lane.h} rx={14} fill={o.color} opacity={focus === o.id ? 0.2 : 0.11} />}
            <text
              x={lane.labelAbove ? 14 : 16}
              y={lane.labelAbove ? lane.y + 19 : lane.y + 26}
              className="display fill-ink"
              fontSize={compact ? 12.5 : 15}
              opacity={shown ? 1 : 0.4}
              style={{ cursor: "pointer" }}
              onClick={(e) => (e.stopPropagation(), onFocus(focus === o.id ? null : o.id))}
            >
              {o.short}
              {!shown ? " (hidden)" : ""}
            </text>
            {!lane.labelAbove && shown && (
              <text x={16} y={lane.y + 44} className="fill-ink-faint" fontSize={10.5} fontFamily="var(--font-mono)">
                {membersOf(o.id).filter((c) => vis.has(c.id)).length} of {membersOf(o.id).length} shown
              </text>
            )}
          </g>
        );
      })}
      <g fill="none" aria-hidden>
        {CONCEPTS.filter((c) => c.outcomes.length > 1 && vis.has(c.id)).map((c) => {
          const sorted = c.outcomes.filter(laneOn).sort((a, b) => laneIdx.get(a)! - laneIdx.get(b)!);
          return sorted.slice(1).map((o, i) => {
            const a = L.place!.get(`${sorted[i]}:${c.id}`)!, b = L.place!.get(`${o}:${c.id}`)!;
            const dy = b.y - a.y;
            const hot = selected === c.id;
            return <path key={c.id + o} d={`M${a.x} ${a.y}C${a.x} ${a.y + dy * 0.5} ${b.x} ${b.y - dy * 0.5} ${b.x} ${b.y}`} className="stroke-ink-soft" strokeWidth={hot ? 2 : 1} opacity={hot ? 0.9 : selected ? 0.05 : focus ? (c.outcomes.includes(focus) ? 0.5 : 0.04) : 0.26} />;
          });
        })}
        {mode !== "never" &&
          EDGES.filter((e) => e.cross && both(e.from, e.to) && !(settings.reasoning && e.type === "prerequisite") && (mode === "always" || (sel && (e.from === sel.id || e.to === sel.id)))).map((e) => {
            const a = L.pos.get(e.from)!, b = L.pos.get(e.to)!;
            const hot = sel && (e.from === sel.id || e.to === sel.id);
            return <path key={e.key} d={`M${a.x} ${a.y}Q${L.w - 2} ${(a.y + b.y) / 2} ${b.x} ${b.y}`} className={hot ? "stroke-ember-deep" : "stroke-ink-soft"} strokeWidth={hot ? 1.6 : 0.8} strokeDasharray={hot ? "4 4" : undefined} opacity={hot ? 0.85 : sel ? 0.04 : 0.2} />;
          })}
      </g>
      {settings.reasoning && sel &&
        chainsOfConcept(sel.id).map((ch) => {
          const cc = chainConcepts(ch);
          if (![cc.conclusion, ...cc.premises].every((id) => vis.has(id)) || !cc.premises.length) return null;
          return <ChainGlyph key={ch.id} from={cc.premises.map((p) => L.pos.get(p)!)} to={L.pos.get(cc.conclusion)!} rFrom={L.dot} rTo={L.dot} unit={1} width={1.4} />;
        })}
      {CONCEPTS.filter((c) => vis.has(c.id)).flatMap((c) =>
        c.outcomes.filter(laneOn).map((o) => {
          const p = L.place!.get(`${o}:${c.id}`)!;
          return <Dot key={o + c.id} c={c} x={p.x} y={p.y} r={radiusOf(L, settings, c)} dim={focus && focus !== o && c.outcomes.length === 1 ? 0.2 : dimOf(c.id)} selected={c.id === selected} lit={hc.h?.id === c.id} onHover={hc.onHover} onSelect={onSelect} />;
        }),
      )}
      {STACK_PAIRS.filter(([a, b]) => both(a, b)).map(([a, b]) => {
        const pa = L.pos.get(a)!, pb = L.pos.get(b)!;
        return <path key={a} d={`M${pa.x} ${pa.y}C${pa.x + 40} ${pa.y} ${pb.x - 40} ${pb.y} ${pb.x} ${pb.y}`} fill="none" className="stroke-ink-soft/50" strokeDasharray="2.5 2.5" strokeWidth={1} />;
      })}
    </svg>
    {hc.h && hc.h.id !== selected && <HoverCard at={hc.h} here={focus ?? undefined} box={{ w: L.w, h: L.h }} />}
    </div>
  );
}

export function WholeMap({ variant, settings, selected, focus, onSelect, onFocus, compact }: { variant: Variant; settings: Settings; focus: string | null; selected: string | null; onSelect: (id: string | null) => void; onFocus: (o: string | null) => void; compact: boolean }) {
  const [ref, size] = useSize<HTMLDivElement>();
  const w = size.w;
  const h = compact ? clamp(w * 1.5, 460, 660) : 640;
  // Only the forces change positions; filters and display never re-lay-out, so the picture stays stable.
  const spacing = Math.round(settings.spacing * 10) / 10;
  const pull = Math.round(settings.pull * 10) / 10;
  const L = useMemo(() => (w > 0 ? layoutWhole(variant, w, h, { spacing, pull }) : null), [variant, w, h, spacing, pull]);
  const vis = useMemo(() => visibleSet(settings, selected), [settings, selected]);
  return (
    <div ref={ref} className="w-full">
      {L &&
        (variant === "C" ? (
          <Lanes L={L} settings={settings} vis={vis} focus={focus} selected={selected} onSelect={onSelect} onFocus={onFocus} compact={compact} />
        ) : (
          <Spatial key={variant} L={L} settings={settings} vis={vis} focus={focus} selected={selected} onSelect={onSelect} onFocus={onFocus} compact={compact} />
        ))}
    </div>
  );
}

/** The Desk's live glimpse: the current lens at thumbnail size, default settings, a few ideas quietly growing. */
const GROWING = ["c3", "c9", "c20", "c47", "c88", "c120"];
export function MiniWhole({ variant, w = 300, h = 180 }: { variant: Variant; w?: number; h?: number }) {
  const L = useMemo(() => layoutWhole(variant, w, variant === "C" ? 180 : h), [variant, w, h]);
  const lanes = variant === "C";
  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} className="block h-auto w-full" role="img" aria-label={`A glimpse of your whole map: ${CONCEPTS.length} ideas across ${OUTCOMES.length} outcomes.`}>
      {lanes ? (
        L.lanes!.map((lane) => (
          <rect key={lane.outcome} x={4} y={lane.y} width={L.w - 8} height={lane.h} rx={6} fill={OUTCOME_BY_ID.get(lane.outcome)!.color} opacity={0.14} />
        ))
      ) : variant === "A" ? (
        <Pillars L={L} labels={false} strength={1} />
      ) : (
        <Washes L={L} />
      )}
      {!lanes && (
        <g fill="none" aria-hidden opacity={0.35}>
          {EDGES.filter((e) => e.cross).map((e) => (
            <path key={e.key} d={crossPath(L, L.pos.get(e.from)!, L.pos.get(e.to)!)} className="stroke-ink-soft" strokeWidth={0.6} />
          ))}
        </g>
      )}
      {CONCEPTS.flatMap((c) =>
        (lanes ? c.outcomes.map((o) => L.place!.get(`${o}:${c.id}`)!) : [L.pos.get(c.id)!]).map((p, i) => (
          <circle key={c.id + i} cx={p.x} cy={p.y} r={Math.max(1.5, L.dot * (lanes ? 0.6 : 0.8))} className={c.state === "not-yet" ? "fill-paper-raised stroke-ink-faint/60" : "fill-living stroke-living"} opacity={c.state === "in-view" ? 0.45 : c.state === "engaged" ? 0.75 : 1} strokeWidth={0.6} />
        )),
      )}
      {GROWING.map((id, i) => {
        const p = L.pos.get(id);
        return p ? <circle key={id} cx={p.x} cy={p.y} r={L.dot * 1.6} fill="none" className="animate-breathe stroke-living-bright" strokeWidth={1} style={{ transformOrigin: `${p.x}px ${p.y}px`, animationDelay: `${i * 0.7}s` }} /> : null;
      })}
    </svg>
  );
}

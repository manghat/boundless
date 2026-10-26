"use client";
/** PROTOTYPE (throwaway) — the whole map: three layouts (washes / petals / threads) plus the mini used on the Desk. */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { EDGE_STYLE } from "@/components/map/visual-language";
import { CONCEPTS, CONCEPT_BY_ID, EDGES, OUTCOMES, OUTCOME_BY_ID, STACK_PAIRS, membersOf, neighbours } from "./data";
import { layoutWhole, type Pt, type Variant, type WholeLayout } from "./layouts";
import { Dot, pickLabels, StackLoop, useSize } from "./parts";

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const twinIds = new Set(STACK_PAIRS.map(([, b]) => b));

/** The soft wash behind each outcome. A: grown from where its concepts really are. B: a petal. */
function Washes({ L, focus, strength = 1 }: { L: WholeLayout; focus?: string | null; strength?: number }) {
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
              membersOf(o.id).map((c) => {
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

function crossPath(L: WholeLayout, a: Pt, b: Pt, bundle = 0.4) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const cx = L.w / 2;
  const cy = (L.variant === "B" ? L.cy! : L.h / 2);
  return `M${a.x} ${a.y}Q${mx + (cx - mx) * bundle} ${my + (cy - my) * bundle} ${b.x} ${b.y}`;
}

type View = { k: number; x: number; y: number };

function Spatial({
  L, focus, selected, onSelect, onFocus, compact,
}: {
  L: WholeLayout; focus: string | null; selected: string | null; onSelect: (id: string | null) => void; onFocus: (o: string | null) => void; compact: boolean;
}) {
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const [panning, setPanning] = useState(false);
  const justDragged = useRef(false);

  // Focusing an outcome zooms to its wash; clearing returns to the whole.
  useEffect(() => {
    if (!focus) return setView({ k: 1, x: 0, y: 0 });
    const pts = membersOf(focus).map((c) => L.pos.get(c.id)!);
    const x0 = Math.min(...pts.map((p) => p.x)) - L.minD;
    const x1 = Math.max(...pts.map((p) => p.x)) + L.minD;
    const y0 = Math.min(...pts.map((p) => p.y)) - L.minD;
    const y1 = Math.max(...pts.map((p) => p.y)) + L.minD;
    const k = clamp(Math.min(L.w / (x1 - x0), L.h / (y1 - y0)) * 0.86, 1, 4.2);
    setView({ k, x: L.w / 2 - k * ((x0 + x1) / 2), y: L.h / 2 - k * ((y0 + y1) / 2) });
  }, [focus, L]);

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
    if (nbr) return nbr.has(id) ? 1 : 0.4;
    return 1;
  };
  const crossOpacity = (a: string, b: string) => {
    if (selected) return a === selected || b === selected ? 0.9 : 0.04;
    if (focus) {
      const ins = CONCEPT_BY_ID.get(a)!.outcomes.includes(focus) || CONCEPT_BY_ID.get(b)!.outcomes.includes(focus);
      return ins ? 0.6 : 0.03;
    }
    return 0.24;
  };

  // concept labels in screen space
  const labels = useMemo(() => {
    const ids = selected ? [...(nbr ?? [])] : focus ? membersOf(focus).map((c) => c.id) : view.k >= 1.8 ? CONCEPTS.map((c) => c.id) : [];
    return pickLabels(
      ids.map((id) => {
        const c = CONCEPT_BY_ID.get(id)!;
        const p = L.pos.get(id)!;
        return { id, x: p.x * view.k + view.x, y: p.y * view.k + view.y, text: c.label, priority: (id === selected ? 100 : 0) + c.outcomes.length * 4 + (c.state === "demonstrated" ? 2 : 0) };
      }),
      { w: L.w, h: L.h }, compact ? 16 : 26,
    );
  }, [selected, nbr, focus, view, L, compact]);

  const labelPos = OUTCOMES.map((o) => {
    if (L.variant === "B") {
      const a = L.anchors.get(o.id)!;
      const ang = Math.atan2(a.y - L.cy!, a.x - L.cx!);
      return { o, x: L.cx! + (L.R! + 12) * Math.cos(ang), y: L.cy! + (L.R! + 12) * Math.sin(ang), anchor: Math.cos(ang) > 0.3 ? "start" : Math.cos(ang) < -0.3 ? "end" : "middle" } as const;
    }
    const ex = membersOf(o.id).filter((c) => c.outcomes.length === 1).map((c) => L.pos.get(c.id)!);
    return { o, x: ex.reduce((s, p) => s + p.x, 0) / ex.length, y: Math.min(...ex.map((p) => p.y)) - L.minD * 1.1, anchor: "middle" } as const;
  });
  const showTitles = !(L.variant === "B" && compact);

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${L.w} ${L.h}`}
        width={L.w}
        height={L.h}
        className="block max-w-full select-none"
        style={{ touchAction: view.k > 1.05 ? "none" : "pan-y" }}
        role="img"
        aria-label={`Your whole map: ${CONCEPTS.length} ideas across ${OUTCOMES.length} outcomes.`}
        onPointerDown={startPan}
        onClick={() => !justDragged.current && (onSelect(null), focus && onFocus(null))}
      >
        <g style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`, transformOrigin: "0 0", transition: panning ? "none" : "transform .7s var(--ease-out-soft)" }}>
          <Washes L={L} focus={focus} />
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
            {EDGES.filter((e) => e.cross).map((e) => {
              const a = L.pos.get(e.from)!, b = L.pos.get(e.to)!;
              const s = EDGE_STYLE[e.type];
              return <path key={e.key} d={crossPath(L, a, b)} className="stroke-ink-soft" strokeWidth={(selected && (e.from === selected || e.to === selected) ? 1.8 : 1) / Math.sqrt(view.k)} strokeDasharray={s.dash} strokeLinecap="round" opacity={crossOpacity(e.from, e.to)} style={{ transition: "opacity .4s" }} />;
            })}
            {selected &&
              neighbours(selected).filter((n) => !n.edge.cross).map(({ edge }) => {
                const s = EDGE_STYLE[edge.type];
                return <line key={edge.key} x1={L.pos.get(edge.from)!.x} y1={L.pos.get(edge.from)!.y} x2={L.pos.get(edge.to)!.x} y2={L.pos.get(edge.to)!.y} className={s.stroke} strokeWidth={s.width / Math.sqrt(view.k)} strokeDasharray={s.dash} />;
              })}
          </g>
          {STACK_PAIRS.map(([a, b]) => (
            <StackLoop key={a} a={L.pos.get(a)!} b={L.pos.get(b)!} r={L.dot} dim={dimOf(a)} />
          ))}
          {CONCEPTS.filter((c) => !twinIds.has(c.id)).concat(CONCEPTS.filter((c) => twinIds.has(c.id))).map((c) => {
            const p = L.pos.get(c.id)!;
            return <Dot key={c.id} c={c} x={p.x} y={p.y} r={L.dot} dim={dimOf(c.id)} selected={c.id === selected} onSelect={(id) => !justDragged.current && onSelect(id)} />;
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
      <div className="absolute top-2 right-2 flex flex-col overflow-hidden rounded-control border border-rule-soft bg-paper-raised text-ink-soft shadow-[var(--shadow-lift)]">
        <button type="button" aria-label="Zoom in" className="size-8 hover:bg-paper-sunk" onClick={() => zoom(1.6)}>+</button>
        <button type="button" aria-label="Zoom out" className="size-8 border-t border-rule-soft hover:bg-paper-sunk" onClick={() => zoom(1 / 1.6)}>−</button>
        <button type="button" aria-label="Show everything" className="size-8 border-t border-rule-soft text-small hover:bg-paper-sunk" onClick={() => (onFocus(null), setView({ k: 1, x: 0, y: 0 }))}>⤢</button>
      </div>
    </div>
  );
}

function Lanes({ L, focus, selected, onSelect, onFocus, compact }: { L: WholeLayout; focus: string | null; selected: string | null; onSelect: (id: string | null) => void; onFocus: (o: string | null) => void; compact: boolean }) {
  const laneIdx = new Map(OUTCOMES.map((o, i) => [o.id, i]));
  const nbr = useMemo(() => {
    if (!selected) return null;
    const s = new Set([selected]);
    for (const n of neighbours(selected)) s.add(n.other.id);
    return s;
  }, [selected]);
  const dimOf = (id: string) => {
    const c = CONCEPT_BY_ID.get(id)!;
    if (focus) return c.outcomes.includes(focus) ? 1 : 0.2;
    if (nbr) return nbr.has(id) ? 1 : 0.45;
    return 1;
  };
  const sel = selected ? CONCEPT_BY_ID.get(selected)! : null;
  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} width={L.w} height={L.h} className="block max-w-full" role="img" aria-label={`Your whole map as ${OUTCOMES.length} lanes.`} onClick={() => (onSelect(null), onFocus(null))}>
      {L.lanes!.map((lane) => {
        const o = OUTCOME_BY_ID.get(lane.outcome)!;
        const on = !focus || focus === o.id;
        return (
          <g key={o.id} style={{ opacity: on ? 1 : 0.35, transition: "opacity .4s" }}>
            <rect x={4} y={lane.y} width={L.w - 8} height={lane.h} rx={14} fill={o.color} opacity={focus === o.id ? 0.2 : 0.11} />
            <text
              x={lane.labelAbove ? 14 : 16}
              y={lane.labelAbove ? lane.y + 19 : lane.y + 26}
              className="display fill-ink"
              fontSize={compact ? 12.5 : 15}
              style={{ cursor: "pointer" }}
              onClick={(e) => (e.stopPropagation(), onFocus(focus === o.id ? null : o.id))}
            >
              {o.short}
            </text>
            {!lane.labelAbove && (
              <text x={16} y={lane.y + 44} className="fill-ink-faint" fontSize={10.5} fontFamily="var(--font-mono)">
                {membersOf(o.id).length} ideas · {membersOf(o.id).filter((c) => c.outcomes.length > 1).length} shared
              </text>
            )}
          </g>
        );
      })}
      <g fill="none" aria-hidden>
        {CONCEPTS.filter((c) => c.outcomes.length > 1).map((c) => {
          const sorted = [...c.outcomes].sort((a, b) => laneIdx.get(a)! - laneIdx.get(b)!);
          return sorted.slice(1).map((o, i) => {
            const a = L.place!.get(`${sorted[i]}:${c.id}`)!, b = L.place!.get(`${o}:${c.id}`)!;
            const dy = b.y - a.y;
            const hot = selected === c.id;
            return <path key={c.id + o} d={`M${a.x} ${a.y}C${a.x} ${a.y + dy * 0.5} ${b.x} ${b.y - dy * 0.5} ${b.x} ${b.y}`} className="stroke-ink-soft" strokeWidth={hot ? 2 : 1} opacity={hot ? 0.9 : selected ? 0.05 : focus ? (c.outcomes.includes(focus) ? 0.5 : 0.04) : 0.26} />;
          });
        })}
        {sel &&
          neighbours(sel.id).filter((n) => n.edge.cross).map(({ edge, other }) => {
            const a = L.pos.get(sel.id)!, b = L.pos.get(other.id)!;
            const bow = Math.abs(b.y - a.y) * 0.25 + 30;
            return <path key={edge.key} d={`M${a.x} ${a.y}Q${L.w - 4 + bow * 0} ${(a.y + b.y) / 2} ${b.x} ${b.y}`} className="stroke-ember-deep" strokeWidth={1.6} strokeDasharray="4 4" opacity={0.85} />;
          })}
      </g>
      {CONCEPTS.flatMap((c) =>
        c.outcomes.map((o) => {
          const p = L.place!.get(`${o}:${c.id}`)!;
          return <Dot key={o + c.id} c={c} x={p.x} y={p.y} r={L.dot} dim={focus && focus !== o && c.outcomes.length === 1 ? 0.2 : dimOf(c.id)} selected={c.id === selected} onSelect={onSelect} />;
        }),
      )}
      {STACK_PAIRS.map(([a, b]) => {
        const pa = L.pos.get(a)!, pb = L.pos.get(b)!;
        return <path key={a} d={`M${pa.x} ${pa.y}C${pa.x + 40} ${pa.y} ${pb.x - 40} ${pb.y} ${pb.x} ${pb.y}`} fill="none" className="stroke-ink-soft/50" strokeDasharray="2.5 2.5" strokeWidth={1} />;
      })}
    </svg>
  );
}

export function WholeMap({ variant, focus, selected, onSelect, onFocus, compact }: { variant: Variant; focus: string | null; selected: string | null; onSelect: (id: string | null) => void; onFocus: (o: string | null) => void; compact: boolean }) {
  const [ref, size] = useSize<HTMLDivElement>();
  const w = size.w;
  const h = compact ? clamp(w * 1.5, 460, 660) : 640;
  const L = useMemo(() => (w > 0 ? layoutWhole(variant, w, h) : null), [variant, w, h]);
  return (
    <div ref={ref} className="w-full">
      {L &&
        (variant === "C" ? (
          <Lanes L={L} focus={focus} selected={selected} onSelect={onSelect} onFocus={onFocus} compact={compact} />
        ) : (
          <Spatial key={variant} L={L} focus={focus} selected={selected} onSelect={onSelect} onFocus={onFocus} compact={compact} />
        ))}
    </div>
  );
}

/** The Desk's live glimpse: the same layout at thumbnail size, no labels, a few ideas quietly growing. */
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

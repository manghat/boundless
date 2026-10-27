"use client";
/**
 * PROTOTYPE (throwaway) — drawing reasoning chains: premises that jointly entail a conclusion.
 * Several premises meet at a junction with one arrow out (A ∧ B ⇒ C); one premise is a plain arrow.
 */
import { CHAINS, CONCEPT_BY_ID, FACTS, FACT_BY_ID, OUTCOME_BY_ID, chainConcepts, type Chain } from "./data";
import { hash01, type Pt } from "./layouts";

const toward = (a: Pt, b: Pt, d: number): Pt => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: a.x + (dx / len) * d, y: a.y + (dy / len) * d };
};

export function junctionOf(from: Pt[], to: Pt): Pt | null {
  if (from.length < 2) return null;
  const c = { x: from.reduce((s, p) => s + p.x, 0) / from.length, y: from.reduce((s, p) => s + p.y, 0) / from.length };
  return { x: c.x + (to.x - c.x) * 0.58, y: c.y + (to.y - c.y) * 0.58 };
}

export function ChainGlyph({ from, to, rFrom, rTo, unit, className = "stroke-ink-soft", opacity = 1, width = 1.2, dashed }: {
  from: Pt[]; to: Pt; rFrom: number; rTo: number; unit: number; className?: string; opacity?: number; width?: number; dashed?: boolean;
}) {
  const J = junctionOf(from, to);
  const hub = J ?? from[0]!;
  const tip = toward(to, hub, rTo + 1.5 * unit);
  const back = toward(tip, hub, 5.5 * unit);
  const nx = (tip.y - back.y) / 2.6, ny = -(tip.x - back.x) / 2.6;
  return (
    <g opacity={opacity} aria-hidden style={{ transition: "opacity .4s" }}>
      {from.map((p, i) => {
        const a = toward(p, hub, rFrom + 1 * unit);
        return <line key={i} x1={a.x} y1={a.y} x2={hub.x} y2={hub.y} className={className} strokeWidth={width * unit} strokeLinecap="round" strokeDasharray={dashed ? `${3 * unit} ${3 * unit}` : undefined} />;
      })}
      {J && <line x1={J.x} y1={J.y} x2={back.x} y2={back.y} className={className} strokeWidth={width * unit} strokeLinecap="round" />}
      {!J && <line x1={toward(from[0]!, to, rFrom + unit).x} y1={toward(from[0]!, to, rFrom + unit).y} x2={back.x} y2={back.y} className={className} strokeWidth={width * unit} strokeLinecap="round" />}
      {J && <circle cx={J.x} cy={J.y} r={1.9 * unit} className="fill-ink-soft" />}
      <path d={`M${tip.x} ${tip.y}L${back.x + nx} ${back.y + ny}L${back.x - nx} ${back.y - ny}Z`} className="fill-ink-soft" />
    </g>
  );
}

/** Facts of a concept as a small ring around its dot; deterministic. */
export function factPos(factId: string, center: Pt, n: number, index: number, rho: number): Pt {
  const a = (index / n) * Math.PI * 2 + hash01(factId.split("_")[0]!) * Math.PI * 2;
  return { x: center.x + rho * Math.cos(a), y: center.y + rho * Math.sin(a) };
}

/** A tiny picture of one chain, in the card: premise dots → junction → conclusion dot. */
export function ChainThumb({ chain }: { chain: Chain }) {
  const n = chain.premises.length;
  const from = chain.premises.map((_, i) => ({ x: 8, y: n === 1 ? 14 : 5 + (i * 18) / (n - 1) }));
  const to = { x: 50, y: 14 };
  const col = (f: string) => OUTCOME_BY_ID.get(CONCEPT_BY_ID.get(FACT_BY_ID.get(f)!.concept)!.outcomes[0]!)!.color;
  return (
    <svg viewBox="0 0 58 28" className="h-7 w-14 shrink-0" aria-hidden>
      <ChainGlyph from={from} to={to} rFrom={3} rTo={3.4} unit={1} width={1.1} />
      {chain.premises.map((f, i) => <circle key={f} cx={from[i]!.x} cy={from[i]!.y} r={3} fill={col(f)} />)}
      <circle cx={to.x} cy={to.y} r={3.4} fill={col(chain.conclusion)} />
    </svg>
  );
}

/** Chains as plain words: "A ∧ B ⇒ C". */
export function ChainLine({ chain, onSelect }: { chain: Chain; onSelect: (conceptId: string) => void }) {
  const f = (id: string) => FACT_BY_ID.get(id)!;
  return (
    <li className="flex items-start gap-2.5">
      <ChainThumb chain={chain} />
      <p className="min-w-0 text-small leading-snug text-ink-soft">
        {chain.premises.map((id, i) => (
          <span key={id}>
            {i > 0 && <span className="px-1 text-ink-faint">∧</span>}
            <button type="button" className="text-left underline-offset-2 hover:underline" onClick={() => onSelect(f(id).concept)}>{f(id).text}</button>
          </span>
        ))}
        <span className="px-1 text-ink-faint">⇒</span>
        <button type="button" className="text-left font-medium text-ink underline-offset-2 hover:underline" onClick={() => onSelect(f(chain.conclusion).concept)}>{f(chain.conclusion).text}</button>
      </p>
    </li>
  );
}

const RING = new Map<string, { n: number; i: number }>();
for (const f of FACTS) {
  const idx = f.id.split("_");
  RING.set(f.id, { n: 0, i: +idx[1]! });
}
for (const c of CONCEPT_BY_ID.values()) for (const [i, f] of FACTS.filter((x) => x.concept === c.id).entries()) RING.set(f.id, { n: c.facts.length, i });
export const satellite = (factId: string, centerOf: (conceptId: string) => Pt, rho: number) => {
  const f = FACT_BY_ID.get(factId)!;
  const r = RING.get(factId)!;
  return factPos(factId, centerOf(f.concept), r.n, r.i, rho);
};

export const CROSS_CHAIN = new Set(
  CHAINS.filter((ch) => {
    const { premises, conclusion } = chainConcepts(ch);
    const C = CONCEPT_BY_ID.get(conclusion)!;
    return premises.some((p) => !CONCEPT_BY_ID.get(p)!.outcomes.some((o) => C.outcomes.includes(o)));
  }).map((ch) => ch.id),
);

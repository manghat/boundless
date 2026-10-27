/**
 * Drawing reasoning chains: premises that jointly entail a conclusion. Several
 * premises meet at a junction with one arrow out (A ∧ B ⇒ C); one premise is a
 * plain arrow. Reasoning idea borrowed from LearnHarness; drawing is our own.
 */
import type { ChainInWords } from "@/lib/learning/learner-map-read";
import type { Pt } from "./pillars-layout";

const toward = (a: Pt, b: Pt, d: number): Pt => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: a.x + (dx / len) * d, y: a.y + (dy / len) * d };
};

/** Where several premises meet before the arrow to the conclusion; none for a single premise. */
export function junctionOf(from: Pt[], to: Pt): Pt | null {
  if (from.length < 2) return null;
  const c = { x: from.reduce((s, p) => s + p.x, 0) / from.length, y: from.reduce((s, p) => s + p.y, 0) / from.length };
  return { x: c.x + (to.x - c.x) * 0.58, y: c.y + (to.y - c.y) * 0.58 };
}

export function ChainGlyph({
  from,
  to,
  rFrom,
  rTo,
  className = "stroke-ink-soft",
  opacity = 1,
  width = 1.2,
}: {
  from: Pt[];
  to: Pt;
  rFrom: number;
  rTo: number;
  className?: string;
  opacity?: number;
  width?: number;
}) {
  const J = junctionOf(from, to);
  const hub = J ?? from[0]!;
  const tip = toward(to, hub, rTo + 1.5);
  const back = toward(tip, hub, 5.5);
  const nx = (tip.y - back.y) / 2.6;
  const ny = -(tip.x - back.x) / 2.6;
  const start = J ? null : toward(from[0]!, to, rFrom + 1);
  return (
    <g opacity={opacity} aria-hidden>
      {J &&
        from.map((p, i) => {
          const a = toward(p, hub, rFrom + 1);
          return <line key={i} x1={a.x} y1={a.y} x2={hub.x} y2={hub.y} className={className} strokeWidth={width} strokeLinecap="round" />;
        })}
      {J ? (
        <>
          <line x1={J.x} y1={J.y} x2={back.x} y2={back.y} className={className} strokeWidth={width} strokeLinecap="round" />
          <circle cx={J.x} cy={J.y} r={1.9} className="fill-ink-soft" />
        </>
      ) : (
        <line x1={start!.x} y1={start!.y} x2={back.x} y2={back.y} className={className} strokeWidth={width} strokeLinecap="round" />
      )}
      <path d={`M${tip.x} ${tip.y}L${back.x + nx} ${back.y + ny}L${back.x - nx} ${back.y - ny}Z`} className="fill-ink-soft" />
    </g>
  );
}

/** A chain as plain words: "A ∧ B ⇒ C". Each Fact opens its concept. */
export function ChainLine({ chain, onSelect }: { chain: ChainInWords; onSelect?: (conceptId: string) => void }) {
  const fact = (f: ChainInWords["conclusion"], strong = false) =>
    onSelect ? (
      <button type="button" className={`text-left underline-offset-2 hover:underline ${strong ? "font-medium text-ink" : ""}`} onClick={() => onSelect(f.conceptId)}>
        {f.statement}
      </button>
    ) : (
      <span className={strong ? "font-medium text-ink" : ""}>{f.statement}</span>
    );
  return (
    <li className="text-small leading-snug text-ink-soft">
      {chain.premises.map((p, i) => (
        <span key={p.id}>
          {i > 0 && <span className="px-1 text-ink-faint" aria-label="and">∧</span>}
          {fact(p)}
        </span>
      ))}
      <span className="px-1 text-ink-faint" aria-label="so">⇒</span>
      {fact(chain.conclusion, true)}
    </li>
  );
}

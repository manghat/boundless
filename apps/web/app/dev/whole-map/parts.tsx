"use client";
/** PROTOTYPE (throwaway) — shared bits: dots, label picking, size hook, detail card. */
import { useEffect, useRef, useState } from "react";
import { bodyClass, innerClass, STATE_COPY, ROLE_COPY } from "@/components/map/visual-language";
import { CHAINS, CONCEPT_BY_ID, FACT_BY_ID, OUTCOME_BY_ID, chainsOfConcept, neighbours, type Concept } from "./data";
import { STATE_ORDER } from "@/components/map/visual-language";
import type { Pt } from "./layouts";
import { DEPTH } from "./layouts";
import { ChainLine } from "./reasoning";

export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

const FILL: Record<string, number> = { "not-yet": 0, "in-view": 0.3, engaged: 0.62, demonstrated: 1 };

/** A concept as a dot, in the Living Map's own language: fill = Progress State; ring segments = which outcomes hold it. */
export function Dot({
  c, x, y, r, dim = 1, selected, lit, onSelect, onHover, ghostTint, ring = true, showGap, pips,
}: {
  c: Concept; x: number; y: number; r: number; dim?: number; selected?: boolean; lit?: boolean;
  onSelect?: (id: string) => void; onHover?: (id: string | null, el?: Element) => void; ghostTint?: string; ring?: boolean; showGap?: boolean; pips?: string[];
}) {
  const shared = c.outcomes.length > 1;
  const f = FILL[c.state]!;
  const circ = 2 * Math.PI * (r + 2.4);
  return (
    <g
      opacity={dim}
      style={{ cursor: onSelect ? "pointer" : undefined, transition: "opacity .4s" }}
      onClick={onSelect ? (e) => (e.stopPropagation(), onSelect(c.id)) : undefined}
      onPointerEnter={onHover ? (e) => e.pointerType === "mouse" && onHover(c.id, e.currentTarget) : undefined}
      onPointerLeave={onHover ? () => onHover(null) : undefined}
    >
      {onSelect && <circle cx={x} cy={y} r={Math.max(r + 5, 10)} fill="transparent" />}
      {(selected || lit) && <circle cx={x} cy={y} r={r + 6} className="fill-living-bright/25 stroke-living-bright" strokeWidth={1.2} />}
      {shared && ring && (
        <g transform={`rotate(-90 ${x} ${y})`} aria-hidden>
          {c.outcomes.map((o, i) => (
            <circle
              key={o}
              cx={x}
              cy={y}
              r={r + 2.4}
              fill="none"
              stroke={OUTCOME_BY_ID.get(o)!.color}
              strokeWidth={Math.max(1.4, r * 0.34)}
              strokeDasharray={`${circ / c.outcomes.length - 1.2} ${circ}`}
              strokeDashoffset={-(circ / c.outcomes.length) * i}
              strokeLinecap="butt"
            />
          ))}
        </g>
      )}
      <circle cx={x} cy={y} r={r} className={bodyClass(c.state, !!showGap)} strokeWidth={Math.max(1, r * 0.22)} style={ghostTint ? { stroke: ghostTint } : undefined} strokeDasharray={showGap && c.state !== "demonstrated" ? "2 2" : undefined} />
      {f > 0 && <circle cx={x} cy={y} r={Math.max(0.8, r * 0.62 * Math.sqrt(f))} className={innerClass(c.state)} />}
      {pips?.map((o, i) => (
        <circle key={o} cx={x + r * 0.95 + i * 3.6} cy={y - r * 0.95} r={Math.max(2, r * 0.38)} fill={OUTCOME_BY_ID.get(o)!.color} className="stroke-paper" strokeWidth={1} />
      ))}
    </g>
  );
}

/** A Stack: two near-twins, drawn on top of each other, dashed loop around the pair. */
export function StackLoop({ a, b, r, dim = 1 }: { a: Pt; b: Pt; r: number; dim?: number }) {
  const cx = (a.x + b.x) / 2;
  const cy = (a.y + b.y) / 2;
  return (
    <ellipse cx={cx} cy={cy} rx={r + Math.abs(b.x - a.x) / 2 + 3.5} ry={r + 3.5} fill="none" className="stroke-ink-soft/70" strokeWidth={1} strokeDasharray="2.5 2.5" opacity={dim} aria-hidden />
  );
}

/** Greedy label placement in screen space: highest priority first, skipping anything that would collide. */
export function pickLabels(items: { id: string; x: number; y: number; text: string; priority: number }[], box: { w: number; h: number }, max: number, fontPx = 10.5) {
  const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
  const out: typeof items = [];
  for (const it of [...items].sort((a, b) => b.priority - a.priority)) {
    if (out.length >= max) break;
    if (it.x < 4 || it.y < 8 || it.x > box.w - 20 || it.y > box.h - 4) continue;
    const r = { x0: it.x + 7, y0: it.y - fontPx, x1: it.x + 12 + it.text.length * fontPx * 0.52, y1: it.y + 4 };
    if (r.x1 > box.w) continue;
    if (placed.some((p) => r.x0 < p.x1 && r.x1 > p.x0 && r.y0 < p.y1 && r.y1 > p.y0)) continue;
    placed.push(r);
    out.push(it);
  }
  return out;
}

export function OutcomeChip({ id, active, onClick, count }: { id: string; active?: boolean; onClick?: () => void; count?: number }) {
  const o = OUTCOME_BY_ID.get(id)!;
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      aria-pressed={onClick ? !!active : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption transition-colors ${active ? "border-ink-faint bg-paper-sunk text-ink" : "border-rule-soft text-ink-soft"} ${onClick ? "cursor-pointer hover:bg-paper-sunk" : ""}`}
    >
      <span className="size-2 rounded-full" style={{ background: o.color }} />
      {o.short}
      {count != null && <span className="font-mono text-label text-ink-faint">{count}</span>}
    </Tag>
  );
}

export type Verdicts = Record<string, "same" | "not">;

/** The concept card: state, "also in", links across outcomes, facts, and the Stack question. */
export function Detail({
  id, here, onSelect, onOpenMap, verdicts, setVerdict, onClose,
}: {
  id: string; here?: string; onSelect: (id: string) => void; onOpenMap?: (outcome: string) => void;
  verdicts: Verdicts; setVerdict: (pair: string, v: "same" | "not" | undefined) => void; onClose: () => void;
}) {
  const c = CONCEPT_BY_ID.get(id)!;
  const others = c.outcomes.filter((o) => o !== here);
  const nb = neighbours(id);
  const across = nb.filter((n) => !n.other.outcomes.some((o) => c.outcomes.includes(o)));
  const twin = c.stackWith ? CONCEPT_BY_ID.get(c.stackWith) : undefined;
  const pair = twin ? [c.id, twin.id].sort().join("|") : "";
  const verdict = verdicts[pair];
  return (
    <aside className="animate-rise" aria-label={`About ${c.label}`}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{here ? (c.outcomes.includes(here) ? ROLE_COPY[c.role[here]!] : `From ${OUTCOME_BY_ID.get(c.outcomes[0]!)!.short}`) : "Concept"}</p>
          <h3 className="display mt-1 text-lead font-medium">{c.label}</h3>
        </div>
        <button type="button" onClick={onClose} className="rounded-control px-2 py-1 text-small text-ink-faint hover:bg-paper-sunk" aria-label="Close">
          ✕
        </button>
      </div>
      <p className="mt-2 text-ui text-ink-soft">
        <span className="font-medium text-ink">{STATE_COPY[c.state].label}.</span> {STATE_COPY[c.state].gloss} Broadly’s read of this: <b className="font-medium text-ink">{c.confidence}</b>.
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {c.outcomes.map((o) => (
          <OutcomeChip key={o} id={o} />
        ))}
      </div>
      <p className="mt-2 text-small text-ink-soft">{DEPTH.get(c.id)! > 0 ? `Stands on ${DEPTH.get(c.id)} ${DEPTH.get(c.id) === 1 ? "step" : "steps"} of reasoning, so it sits ${DEPTH.get(c.id)} ${DEPTH.get(c.id) === 1 ? "level" : "levels"} up a pillar.` : "A root: nothing else here derives it, so it sits at the foot of its pillar."}</p>
      {others.length > 0 && here && c.outcomes.includes(here) && (
        <p className="mt-2 text-small text-ink-soft">
          Also in {others.map((o) => OUTCOME_BY_ID.get(o)!.short).join(" and ")}. You reached this at one level, and it counts in each.
        </p>
      )}

      {twin && (
        <div className="mt-4 border-t border-rule-soft pt-3">
          <p className="eyebrow">A Stack</p>
          {verdict === "same" ? (
            <p className="mt-1 text-ui text-ink-soft">One idea now, held in both outcomes. <button className="underline underline-offset-2" onClick={() => setVerdict(pair, undefined)}>Undo</button></p>
          ) : verdict === "not" ? (
            <p className="mt-1 text-ui text-ink-soft">Kept apart; Broadly won’t suggest this pair again. <button className="underline underline-offset-2" onClick={() => setVerdict(pair, undefined)}>Undo</button></p>
          ) : (
            <>
              <p className="mt-1 text-ui text-ink-soft">
                <b className="font-medium text-ink">{c.label}</b> and <button className="underline underline-offset-2" onClick={() => onSelect(twin.id)}>{twin.label}</button> look like the same idea{c.state !== twin.state ? ", though you’re at different points with each" : ""}. Merge?
              </p>
              <div className="mt-2 flex gap-2">
                <button className="rounded-control border border-rule bg-paper-raised px-3 py-1.5 text-small hover:bg-paper-sunk" onClick={() => setVerdict(pair, "same")}>Same idea</button>
                <button className="rounded-control border border-rule bg-paper-raised px-3 py-1.5 text-small hover:bg-paper-sunk" onClick={() => setVerdict(pair, "not")}>Not the same</button>
              </div>
            </>
          )}
        </div>
      )}

      {across.length > 0 && (
        <div className="mt-4 border-t border-rule-soft pt-3">
          <p className="eyebrow">Connects across your outcomes</p>
          <ul className="mt-1.5 space-y-1">
            {across.slice(0, 4).map(({ other, edge }) => (
              <li key={other.id} className="flex items-center gap-2 text-ui">
                <span className="size-2 shrink-0 rounded-full" style={{ background: OUTCOME_BY_ID.get(other.outcomes[0]!)!.color }} />
                <button className="truncate text-left underline-offset-2 hover:underline" onClick={() => onSelect(other.id)}>{other.label}</button>
                <span className="shrink-0 text-caption text-ink-faint">{edge.type === "prerequisite" ? "comes before" : edge.type === "part-of" ? "part of" : "related"}</span>
              </li>
            ))}
          </ul>
          {onOpenMap && here && (
            <button className="mt-2 text-small text-living underline underline-offset-2" onClick={() => onOpenMap(across[0]!.other.outcomes[0]!)}>
              See them on the whole map
            </button>
          )}
        </div>
      )}

      <div className="mt-4 border-t border-rule-soft pt-3">
        <p className="eyebrow">Facts under it</p>
        <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-ui text-ink-soft">
          {c.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
      {(() => {
        const mine = (f: string) => FACT_BY_ID.get(f)!.concept === id;
        const restsOn = chainsOfConcept(id).filter((ch) => mine(ch.conclusion));
        const leadsTo = chainsOfConcept(id).filter((ch) => !mine(ch.conclusion));
        return (
          <>
            {restsOn.length > 0 && (
              <div className="mt-4 border-t border-rule-soft pt-3">
                <p className="eyebrow">Rests on</p>
                <ul className="mt-2 space-y-2.5">{restsOn.slice(0, 4).map((ch) => <ChainLine key={ch.id} chain={ch} onSelect={onSelect} />)}</ul>
                {restsOn.length > 4 && <p className="mt-1.5 text-caption text-ink-faint">and {restsOn.length - 4} more arguments</p>}
              </div>
            )}
            {leadsTo.length > 0 && (
              <div className="mt-4 border-t border-rule-soft pt-3">
                <p className="eyebrow">Helps explain</p>
                <ul className="mt-2 space-y-2.5">{leadsTo.slice(0, 4).map((ch) => <ChainLine key={ch.id} chain={ch} onSelect={onSelect} />)}</ul>
                {leadsTo.length > 4 && <p className="mt-1.5 text-caption text-ink-faint">and {leadsTo.length - 4} more</p>}
              </div>
            )}
          </>
        );
      })()}
    </aside>
  );
}

/** Hover plumbing: the container to measure against, and where the hovered dot sits inside it. */
export function useHoverCard() {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<{ id: string; x: number; y: number; r: number } | null>(null);
  const onHover = (id: string | null, el?: Element) => {
    if (!id || !el || !ref.current) return setH(null);
    const b = el.getBoundingClientRect();
    const c = ref.current.getBoundingClientRect();
    setH({ id, x: b.left + b.width / 2 - c.left, y: b.top + b.height / 2 - c.top, r: Math.min(b.width, b.height) / 2 });
  };
  return { ref, h, onHover };
}

const CONF_WORD: Record<string, string> = { foggy: "Broadly’s still guessing", sketched: "Broadly has a rough picture", charted: "Broadly is fairly sure" };

/** A quiet, read-only card for the idea under the pointer. Tapping still opens the full card. */
export function HoverCard({ at, here, box }: { at: { id: string; x: number; y: number; r: number }; here?: string; box: { w: number; h: number } }) {
  if (at.id.startsWith("f")) return <FactHover at={at} box={box} />;
  const c = CONCEPT_BY_ID.get(at.id)!;
  const nb = neighbours(c.id);
  const across = nb.filter((n) => !n.other.outcomes.some((o) => c.outcomes.includes(o))).length;
  const twin = c.stackWith ? CONCEPT_BY_ID.get(c.stackWith) : undefined;
  const idx = STATE_ORDER.indexOf(c.state);
  const W = 248;
  const right = at.x + at.r + 14 + W <= box.w - 4;
  const left = right ? at.x + at.r + 14 : Math.max(4, at.x - at.r - 14 - W);
  const top = Math.min(Math.max(at.y, 110), Math.max(110, box.h - 110));
  const role = here && c.outcomes.includes(here) ? ROLE_COPY[c.role[here]!] : c.outcomes.length > 1 ? `In ${c.outcomes.length} outcomes` : OUTCOME_BY_ID.get(c.outcomes[0]!)!.short;
  return (
    <div role="tooltip" className="animate-rise pointer-events-none absolute z-30 rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised p-3 shadow-[var(--shadow-float)]" style={{ left, top, width: W, transform: "translateY(-50%)" }}>
      <p className="eyebrow">{role}</p>
      <p className="display mt-0.5 text-lead leading-tight font-medium">{c.label}</p>
      <div className="mt-2.5 flex items-center gap-2">
        <span className="flex gap-0.5" aria-hidden>
          {STATE_ORDER.map((s, i) => (
            <span key={s} className={`h-1.5 w-6 rounded-full ${i <= idx && idx > 0 ? (i === idx ? "bg-living-bright" : "bg-living/60") : i === 0 && idx === 0 ? "bg-ink-faint/30" : "bg-rule"}`} />
          ))}
        </span>
        <span className="text-small font-medium text-ink">{STATE_COPY[c.state].label}</span>
      </div>
      <p className="mt-1 text-small leading-snug text-ink-soft">{STATE_COPY[c.state].gloss} {CONF_WORD[c.confidence]} ({c.confidence}).</p>
      <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
        {c.outcomes.map((o) => (
          <span key={o} className="inline-flex items-center gap-1.5 text-caption text-ink-soft">
            <span className="size-2 rounded-full" style={{ background: OUTCOME_BY_ID.get(o)!.color }} />
            {OUTCOME_BY_ID.get(o)!.short}
          </span>
        ))}
      </div>
      <p className="mt-2 text-small leading-snug text-ink-soft">{DEPTH.get(c.id)! > 0 ? `Stands on ${DEPTH.get(c.id)} ${DEPTH.get(c.id) === 1 ? "step" : "steps"} of reasoning.` : "A root: nothing else here derives it."}</p>
      <p className="mt-2.5 border-t border-rule-soft pt-2 font-mono text-label tracking-wide text-ink-faint uppercase">
        {c.facts.length} {c.facts.length === 1 ? "fact" : "facts"} · {nb.length} links{across ? ` · ${across} across outcomes` : ""}
      </p>
      {twin && <p className="mt-1.5 text-small text-ink-soft">Looks like the same idea as <b className="font-medium text-ink">{twin.label}</b> ({OUTCOME_BY_ID.get(twin.outcomes[0]!)!.short}). Tap to decide.</p>}
      {here && c.gapIn === here && <p className="mt-1.5 text-small text-ink-soft">A gap: nothing attached to this outcome covers it yet.</p>}
    </div>
  );
}

function FactHover({ at, box }: { at: { id: string; x: number; y: number; r: number }; box: { w: number; h: number } }) {
  const f = FACT_BY_ID.get(at.id)!;
  const c = CONCEPT_BY_ID.get(f.concept)!;
  const restsOn = CHAINS.filter((ch) => ch.conclusion === f.id);
  const usedIn = CHAINS.filter((ch) => ch.premises.includes(f.id));
  const W = 236;
  const right = at.x + at.r + 12 + W <= box.w - 4;
  const left = right ? at.x + at.r + 12 : Math.max(4, at.x - at.r - 12 - W);
  const top = Math.min(Math.max(at.y, 90), Math.max(90, box.h - 90));
  const first = usedIn[0];
  return (
    <div role="tooltip" className="animate-rise pointer-events-none absolute z-30 rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised p-3 shadow-[var(--shadow-float)]" style={{ left, top, width: W, transform: "translateY(-50%)" }}>
      <p className="eyebrow">A fact in {c.label}</p>
      <p className="display mt-1 text-ui leading-snug font-medium">{f.text}</p>
      <p className="mt-2 text-small leading-snug text-ink-soft">
        {restsOn.length ? `Rests on ${restsOn.length} ${restsOn.length === 1 ? "argument" : "independent arguments"} (${restsOn.map((ch) => ch.premises.length).join(" + ")} premises).` : "Nothing else here argues for it, so it stands on its own."}
      </p>
      {first && (
        <p className="mt-1 text-small leading-snug text-ink-soft">
          Helps explain <b className="font-medium text-ink">{FACT_BY_ID.get(first.conclusion)!.text}</b>
          {first.premises.length > 1 ? `, together with ${first.premises.length - 1} other fact${first.premises.length > 2 ? "s" : ""}` : ""}
          {usedIn.length > 1 ? `, and ${usedIn.length - 1} more.` : "."}
        </p>
      )}
    </div>
  );
}

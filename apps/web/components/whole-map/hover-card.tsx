/**
 * A quiet, read-only card for the idea under the pointer: a peek without
 * leaving the view. Tapping still opens the full card beside the map.
 */
import type { WholeMap, WholeMapConcept } from "@/lib/learning/learner-map-read";
import type { MapConfidence } from "@/lib/learning/schemas";
import { STATE_COPY, STATE_ORDER } from "@/components/map/visual-language";
import type { Pt } from "./pillars-layout";

export const CONFIDENCE_COPY: Record<MapConfidence, { label: string; gloss: string }> = {
  foggy: { label: "Foggy", gloss: "Broadly hasn’t a read on you here yet" },
  sketched: { label: "Sketched", gloss: "Broadly has a rough picture, with no evidence behind it yet" },
  charted: { label: "Charted", gloss: "Broadly is fairly sure: your evidence stands behind it" },
};

const W = 248;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function ConceptHoverCard({ concept: c, whole, hues, at, box }: { concept: WholeMapConcept; whole: WholeMap; hues: Map<string, string>; at: Pt; box: { w: number; h: number } }) {
  const label = new Map(whole.outcomes.map((o) => [o.id, o.label]));
  const idx = STATE_ORDER.indexOf(c.state);
  const across = whole.chains.filter((ch) => ch.crossOutcome && (ch.conclusionConceptId === c.id || ch.premiseConceptIds.includes(c.id))).length;
  // Beside the dot, on whichever side has room; the map scales to its box, so place it by fractions of the box.
  const right = at.x < box.w * 0.6;
  const style = right
    ? { left: `${((at.x + 14) / box.w) * 100}%`, top: `${(at.y / box.h) * 100}%` }
    : { right: `${((box.w - at.x + 14) / box.w) * 100}%`, top: `${(at.y / box.h) * 100}%` };
  return (
    <div
      role="tooltip"
      className="animate-rise pointer-events-none absolute z-30 rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised p-3 shadow-[var(--shadow-float)]"
      style={{ ...style, width: W, transform: "translateY(-50%)" }}
    >
      <p className="eyebrow">{c.outcomeIds.length > 1 ? `In ${c.outcomeIds.length} outcomes` : "Concept"}</p>
      <p className="display mt-0.5 text-lead leading-tight font-medium">{c.label}</p>
      <div className="mt-2.5 flex items-center gap-2">
        <span className="flex gap-0.5" aria-hidden>
          {STATE_ORDER.slice(1).map((s, i) => (
            <span key={s} className={`h-1.5 w-6 rounded-full ${i + 1 <= idx ? (i + 1 === idx ? "bg-living-bright" : "bg-living/60") : "bg-rule"}`} />
          ))}
        </span>
        <span className="text-small font-medium text-ink">{STATE_COPY[c.state].label}</span>
      </div>
      <p className="mt-1 text-small leading-snug text-ink-soft">
        {STATE_COPY[c.state].gloss} {CONFIDENCE_COPY[c.confidence].gloss} ({c.confidence}).
      </p>
      <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
        {c.outcomeIds.map((o) => (
          <li key={o} className="inline-flex items-center gap-1.5 text-caption text-ink-soft">
            <span className="size-2 rounded-full" style={{ background: hues.get(o) }} aria-hidden />
            {label.get(o)}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-small leading-snug text-ink-soft">
        {c.depth > 0 ? `Stands on ${plural(c.depth, "step", "steps")} of reasoning.` : "A root: nothing else on your map derives it."}
      </p>
      <p className="mt-2.5 border-t border-rule-soft pt-2 font-mono text-label tracking-wide text-ink-faint">
        {plural(c.factIds.length, "Fact", "Facts")}
        {across ? ` · reasoning across outcomes in ${plural(across, "chain", "chains")}` : ""}
      </p>
    </div>
  );
}

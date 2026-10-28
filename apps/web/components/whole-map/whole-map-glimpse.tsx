/**
 * The Desk's glimpse of the whole map: the learner's current lens in
 * miniature, opening the full view. Absent until something is on the map.
 */
import Link from "next/link";
import type { WholeMap } from "@/lib/learning/learner-map-read";
import type { MapLens } from "@/lib/learning/schemas";
import { LensBackdrop } from "./backdrops";
import { outcomeHues } from "./hues";
import { LENS_COPY } from "./lens-copy";
import { layoutLens } from "./lens-layouts";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function WholeMapGlimpse({ whole, lens = "pillars" }: { whole: WholeMap; lens?: MapLens }) {
  if (!whole.concepts.length) return null;
  const L = layoutLens(lens, whole, 320, 180);
  const hues = outcomeHues(whole.outcomes);
  const shared = whole.concepts.filter((c) => c.outcomeIds.length > 1).length;
  const state = new Map(whole.concepts.map((c) => [c.id, c.state]));
  return (
    <Link
      href="/map"
      className="group block overflow-hidden rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised shadow-[var(--shadow-lift)] transition-shadow hover:shadow-[var(--shadow-float)]"
      aria-label="Open your whole map"
    >
      <div className="px-4 pt-4">
        <p className="eyebrow">{`Your whole map · Through ${LENS_COPY[lens].name}`}</p>
        <p className="mt-1 text-ui text-ink">{`${plural(whole.concepts.length, "idea", "ideas")}, ${plural(whole.outcomes.length, "outcome", "outcomes")}, one map`}</p>
        {shared > 0 && <p className="mt-0.5 text-small text-ink-soft">{`${shared === 1 ? "1 idea belongs" : `${shared} ideas belong`} to more than one outcome.`}</p>}
      </div>
      <svg viewBox={`0 0 ${L.w} ${L.h}`} className="block h-auto max-h-56 w-full px-2" aria-hidden>
        <LensBackdrop L={L} hues={hues} labels={false} />
        {L.marks.map((m) => {
          const s = state.get(m.conceptId)!;
          return (
            <circle
              key={`${m.outcomeId ?? ""}${m.conceptId}`}
              cx={m.at.x}
              cy={m.at.y}
              r={Math.max(1.5, L.dot * (lens === "threads" ? 0.6 : 0.8))}
              className={s === "not-yet" ? "fill-paper-raised stroke-ink-faint/60" : "fill-living stroke-living"}
              opacity={s === "in-view" ? 0.45 : s === "engaged" ? 0.75 : 1}
              strokeWidth={0.6}
            />
          );
        })}
      </svg>
      <p className="px-4 pb-3 text-small text-living underline-offset-2 group-hover:underline">Open the map →</p>
    </Link>
  );
}

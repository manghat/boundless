/**
 * The Desk's glimpse of the whole map: the Pillars lens in miniature, opening
 * the full view. Absent until something is on the map.
 */
import Link from "next/link";
import type { WholeMap } from "@/lib/learning/learner-map-read";
import { outcomeHues } from "./hues";
import { Pillars } from "./pillars";
import { layoutPillars } from "./pillars-layout";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function WholeMapGlimpse({ whole }: { whole: WholeMap }) {
  if (!whole.concepts.length) return null;
  const L = layoutPillars(whole, 320, 180);
  const hues = outcomeHues(whole.outcomes);
  const shared = whole.concepts.filter((c) => c.outcomeIds.length > 1).length;
  return (
    <Link
      href="/map"
      className="group block overflow-hidden rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised shadow-[var(--shadow-lift)] transition-shadow hover:shadow-[var(--shadow-float)]"
      aria-label="Open your whole map"
    >
      <div className="px-4 pt-4">
        <p className="eyebrow">Your whole map</p>
        <p className="mt-1 text-ui text-ink">
          {`${plural(whole.concepts.length, "idea", "ideas")}, ${plural(whole.outcomes.length, "outcome", "outcomes")}, one map`}
        </p>
        {shared > 0 && <p className="mt-0.5 text-small text-ink-soft">{`${shared === 1 ? "1 idea belongs" : `${shared} ideas belong`} to more than one outcome.`}</p>}
      </div>
      <svg viewBox={`0 0 ${L.w} ${L.h}`} className="block h-auto w-full px-2" aria-hidden>
        <Pillars L={L} hues={hues} labels={false} />
        {whole.concepts.map((c) => {
          const p = L.pos[c.id]!;
          return (
            <circle
              key={c.id}
              cx={p.x}
              cy={p.y}
              r={Math.max(1.5, L.dot * 0.8)}
              className={c.state === "not-yet" ? "fill-paper-raised stroke-ink-faint/60" : "fill-living stroke-living"}
              opacity={c.state === "in-view" ? 0.45 : c.state === "engaged" ? 0.75 : 1}
              strokeWidth={0.6}
            />
          );
        })}
      </svg>
      <p className="px-4 pb-3 text-small text-living underline-offset-2 group-hover:underline">Open the map →</p>
    </Link>
  );
}

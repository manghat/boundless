/**
 * The Pillars backdrop: a faint, blurred pillar per outcome, standing on its
 * own roots and as tall as the deepest reasoning in it, with quiet height
 * lines. Shared by the whole map and the Desk glimpse.
 */
import { useId } from "react";
import type { PillarsLayout } from "./pillars-layout";

export function Pillars({ L, hues, focus, labels = true, hidden }: { L: PillarsLayout; hues: Map<string, string>; focus?: string | null; labels?: boolean; hidden?: Set<string> }) {
  const gid = useId().replace(/:/g, "");
  const colW = L.pillars[0]?.w ?? 40;
  return (
    <g aria-hidden>
      <defs>
        <filter id={`${gid}b`} x="-40%" y="-20%" width="180%" height="140%">
          <feGaussianBlur stdDeviation={Math.max(3, colW * 0.07)} />
        </filter>
      </defs>
      {labels && (
        <g className="fill-ink-faint" fontSize={8.5} fontFamily="var(--font-mono)">
          {L.levelY.map((y, i) => (
            <g key={i}>
              <line x1={22} x2={L.w - 8} y1={y} y2={y} className="stroke-ink-faint/25" strokeWidth={0.7} strokeDasharray="1.5 5" />
              <text x={2} y={y + 3}>
                {i === 0 ? "root" : i}
              </text>
            </g>
          ))}
        </g>
      )}
      {L.pillars.filter((pl) => !hidden?.has(pl.outcomeId)).map((pl) => (
        <rect
          key={pl.outcomeId}
          x={pl.x - pl.w / 2}
          y={pl.top}
          width={pl.w}
          height={pl.ground - pl.top}
          rx={pl.w * 0.3}
          fill={hues.get(pl.outcomeId)}
          opacity={focus ? (focus === pl.outcomeId ? 0.34 : 0.07) : 0.2}
          filter={`url(#${gid}b)`}
          style={{ transition: "opacity .5s" }}
        />
      ))}
    </g>
  );
}

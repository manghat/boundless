/**
 * What each lens draws behind the ideas: Pillars' pillars, Petals' petals and
 * the rings that say how many outcomes share an idea, Threads' lanes. Shared
 * by the whole map and the Desk glimpse.
 */
import { useId } from "react";
import type { LensLayout } from "./lens-layouts";
import { Pillars } from "./pillars";

const washOpacity = (focus: string | null | undefined, id: string) => (focus ? (focus === id ? 0.34 : 0.07) : 0.2);

function Petals({ L, hues, focus, hidden, labels }: { L: LensLayout; hues: Map<string, string>; focus?: string | null; hidden: Set<string>; labels: boolean }) {
  const gid = useId().replace(/:/g, "");
  const { cx, cy, R, anchors } = L.petals!;
  return (
    <g aria-hidden>
      <defs>
        <filter id={`${gid}b`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={Math.max(3, R * 0.035)} />
        </filter>
      </defs>
      {Object.entries(anchors).map(([id, a]) => {
        if (hidden.has(id)) return null;
        const deg = (Math.atan2(a.y - cy, a.x - cx) * 180) / Math.PI;
        return (
          <ellipse
            key={id}
            cx={a.x}
            cy={a.y}
            rx={R * 0.5}
            ry={R * 0.32}
            transform={`rotate(${deg} ${a.x} ${a.y})`}
            fill={hues.get(id)}
            opacity={washOpacity(focus, id)}
            filter={`url(#${gid}b)`}
            style={{ transition: "opacity .5s" }}
          />
        );
      })}
      {labels && (
        <g className="fill-ink-faint" fontSize={8.5} fontFamily="var(--font-mono)">
          {[
            { r: 0.5, t: "in two outcomes" },
            { r: 0.16, t: "three or more" },
          ].map((g) => (
            <g key={g.t}>
              <circle cx={cx} cy={cy} r={R * g.r} fill="none" className="stroke-ink-faint/40" strokeWidth={0.8} strokeDasharray="2 4" />
              <text x={cx} y={cy - R * g.r - 3} textAnchor="middle" opacity={0.75}>
                {g.t}
              </text>
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

function Lanes({ L, hues, focus, hidden }: { L: LensLayout; hues: Map<string, string>; focus?: string | null; hidden: Set<string> }) {
  return (
    <g aria-hidden>
      {L.lanes!.map((lane) => (
        <rect
          key={lane.outcomeId}
          x={4}
          y={lane.y}
          width={L.w - 8}
          height={lane.h}
          rx={14}
          fill={hues.get(lane.outcomeId)}
          opacity={hidden.has(lane.outcomeId) ? 0.03 : focus ? (focus === lane.outcomeId ? 0.2 : 0.05) : 0.11}
          style={{ transition: "opacity .4s" }}
        />
      ))}
    </g>
  );
}

export function LensBackdrop({ L, hues, focus = null, hidden = new Set(), labels = true }: { L: LensLayout; hues: Map<string, string>; focus?: string | null; hidden?: Set<string>; labels?: boolean }) {
  if (L.lens === "petals") return <Petals L={L} hues={hues} focus={focus} hidden={hidden} labels={labels} />;
  if (L.lens === "threads") return <Lanes L={L} hues={hues} focus={focus} hidden={hidden} />;
  return <Pillars L={L.pillars!} hues={hues} focus={focus} labels={labels} hidden={hidden} />;
}

import { EDGE_ORDER, EDGE_STYLE } from "./visual-language";

export const glowId = (gid: string) => `${gid}-glow`;
export const arrowId = (gid: string, type: string) => `${gid}-arrow-${type}`;
export const zoneId = (gid: string, zone: "heart" | "before" | "beyond") => `${gid}-zone-${zone}`;

/** Gradients and arrowheads shared by the full and mini maps. */
export function MapDefs({ gid }: { gid: string }) {
  return (
    <defs>
      <radialGradient id={glowId(gid)}>
        <stop offset="0%" style={{ stopColor: "var(--color-living-bright)", stopOpacity: 0.55 }} />
        <stop offset="45%" style={{ stopColor: "var(--color-living-bright)", stopOpacity: 0.2 }} />
        <stop offset="100%" style={{ stopColor: "var(--color-living-bright)", stopOpacity: 0 }} />
      </radialGradient>
      {(
        [
          ["heart", "--color-living-wash", 0.95],
          ["before", "--color-clay-wash", 0.9],
          ["beyond", "--color-dusk-wash", 0.85],
        ] as const
      ).map(([zone, color, o]) => (
        <radialGradient key={zone} id={zoneId(gid, zone)}>
          <stop offset="0%" style={{ stopColor: `var(${color})`, stopOpacity: o }} />
          <stop offset="100%" style={{ stopColor: `var(${color})`, stopOpacity: 0 }} />
        </radialGradient>
      ))}
      {EDGE_ORDER.filter((t) => EDGE_STYLE[t].arrow).map((t) => (
        <marker
          key={t}
          id={arrowId(gid, t)}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="9"
          markerHeight="9"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path d="M1.5 1.8L8.5 5L1.5 8.2" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={EDGE_STYLE[t].stroke} />
        </marker>
      ))}
    </defs>
  );
}

/**
 * A decorative, slowly breathing constellation behind the hero. Pure CSS/SVG
 * (no JS), hidden from assistive tech, and still under reduced motion.
 */
const NODES = [
  { x: 262, y: 44, r: 9, tone: "living", d: 0 },
  { x: 168, y: 96, r: 5, tone: "ink", d: 0.8 },
  { x: 330, y: 118, r: 6, tone: "ink", d: 1.6 },
  { x: 214, y: 176, r: 7, tone: "dusk", d: 0.4 },
  { x: 92, y: 168, r: 4, tone: "ink", d: 2.2 },
  { x: 318, y: 214, r: 4, tone: "dusk", d: 1.2 },
  { x: 150, y: 250, r: 5, tone: "ink", d: 2.8 },
  { x: 62, y: 66, r: 3.5, tone: "ink", d: 1.9 },
] as const;

const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 6], [1, 7], [4, 6]];

const tone = {
  living: { fill: "var(--color-living)", ring: "var(--color-living)" },
  dusk: { fill: "var(--color-dusk-wash)", ring: "var(--color-dusk)" },
  ink: { fill: "var(--color-paper-raised)", ring: "var(--color-ink-faint)" },
} as const;

export function DeskConstellation({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={className} aria-hidden fill="none">
      {EDGES.map(([a, b], i) => {
        const dashed = i % 3 === 2;
        const from = NODES[a]!;
        const to = NODES[b]!;
        return (
          <line
            key={i}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="var(--color-ink-faint)"
            strokeOpacity="0.35"
            strokeWidth="1"
            {...(dashed
              ? { strokeDasharray: "3 4", style: { opacity: 0, animation: `desk-fade 1.2s ${0.5 + i * 0.12}s ease-out forwards` } }
              : { pathLength: 1, style: { strokeDasharray: 1, strokeDashoffset: 1, animation: `desk-draw 1.6s ${0.3 + i * 0.12}s var(--ease-out-soft) forwards` } })}
          />
        );
      })}
      {NODES.map((n, i) => (
        <g key={i} style={{ transformOrigin: `${n.x}px ${n.y}px`, animation: `desk-pop 0.7s ${0.15 + i * 0.1}s var(--ease-spring) both` }}>
          {n.tone === "living" && (
            <circle cx={n.x} cy={n.y} r={n.r + 9} stroke="var(--color-living)" strokeOpacity="0.35" className="animate-breathe" style={{ transformOrigin: `${n.x}px ${n.y}px`, animationDelay: `${n.d}s` }} />
          )}
          <circle cx={n.x} cy={n.y} r={n.r} fill={tone[n.tone].fill} stroke={tone[n.tone].ring} strokeWidth="1.5" strokeDasharray={n.tone === "dusk" ? "2.5 2.5" : undefined} />
        </g>
      ))}
      <style>{`
        @keyframes desk-draw { to { stroke-dashoffset: 0; } }
        @keyframes desk-fade { to { opacity: 1; } }
        @keyframes desk-pop { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: none; } }
      `}</style>
    </svg>
  );
}

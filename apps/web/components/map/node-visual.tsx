"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { MapNode, MapNodeRole, ProgressState } from "@/lib/learning/schemas";
import { HeldUpBadge } from "./state-glyph";
import { bodyClass, innerClass, STATE_COPY } from "./visual-language";

/**
 * Everything concentric about a node: its glow, rings and body. Kept separate
 * from position and caption so scaling happens exactly about the node centre.
 */

const ORIGIN = { transformBox: "fill-box", transformOrigin: "center" } as const;
const SOFT = [0.22, 1, 0.36, 1] as const;

export type NodeVisualProps = {
  r: number;
  role: MapNodeRole;
  state: ProgressState;
  coverage: MapNode["coverage"];
  gap: boolean;
  highlighted: boolean;
  celebrating: boolean;
  selected: boolean;
  active: boolean;
  focusRing: boolean;
  /** Demonstrated and held up in a Follow-up Challenge: a small seal on its shoulder. */
  heldUp?: boolean;
  /** false when the learner prefers reduced motion. */
  animated: boolean;
  /** Mini thumbnail rendering: thinner strokes, no ornaments. */
  compact?: boolean;
  /** Pulse the highlight ring. Defaults to `animated`. */
  pulse?: boolean;
  glowId: string;
  /** Seconds before the entrance pop (staggered outward from the goal). */
  delay?: number;
};

export function NodeVisual({
  r,
  role,
  state,
  coverage,
  gap,
  highlighted,
  celebrating,
  selected,
  active,
  focusRing,
  heldUp = false,
  animated,
  compact = false,
  pulse = animated,
  glowId,
  delay = 0,
}: NodeVisualProps) {
  const isGoal = role === "goal";
  const fill = STATE_COPY[state].fill;
  const showGap = gap && state !== "demonstrated";
  const showPartial = coverage === "partial" && !showGap;
  const innerR = Math.max(1, r - (compact ? 1.4 : 4.2));
  const stroke = compact ? 1 : isGoal ? 2 : 1.6;
  const ringR = r + (compact ? 2.6 : 5.5);

  // The entrance delay only applies to the first appearance, never to later hovers.
  const [entered, setEntered] = useState(!animated);
  useEffect(() => {
    if (!animated) return;
    const t = setTimeout(() => setEntered(true), (delay + 0.9) * 1000);
    return () => clearTimeout(t);
  }, [animated, delay]);
  const wait = entered ? 0 : delay;

  const bodyScale = celebrating && animated ? [1, 1.26, 0.97, 1] : active ? 1.08 : 1;
  const bodyTransition =
    celebrating && animated
      ? { duration: 1.15, ease: SOFT, times: [0, 0.32, 0.68, 1] as number[] }
      : { type: "spring" as const, stiffness: 190, damping: 15, delay: wait };

  return (
    <>
      {/* a demonstrated node glows, and softly breathes */}
      {state === "demonstrated" && (
        <motion.circle
          r={r * (compact ? 2.2 : 2.4)}
          fill={`url(#${glowId})`}
          className={animated && !celebrating ? "animate-breathe" : undefined}
          style={ORIGIN}
          initial={animated ? { opacity: 0, scale: 0.4 } : false}
          animate={
            celebrating && animated
              ? { opacity: [0, 1, 0.85], scale: [0.5, 1.5, 1] }
              : { opacity: compact ? 0.8 : 0.9, scale: 1 }
          }
          transition={celebrating && animated ? { duration: 1.4, ease: SOFT } : { duration: 0.9, delay: wait }}
        />
      )}

      {/* highlight: a calm ring that is always there, with a slow pulse on top */}
      {highlighted && (
        <>
          <circle r={r + (compact ? 3.4 : 8)} className="fill-living-bright/12 stroke-living-bright" strokeWidth={compact ? 1.2 : 2} />
          {pulse &&
            [0, 1.2].map((d) => (
              <motion.circle
                key={d}
                r={r + (compact ? 3.4 : 8)}
                fill="none"
                className="stroke-living-bright"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
                style={ORIGIN}
                initial={{ scale: 1, opacity: 0.6 }}
                animate={{ scale: compact ? 1.9 : 1.6, opacity: 0 }}
                transition={{ duration: 2.4, delay: d, repeat: Infinity, ease: "easeOut" }}
              />
            ))}
        </>
      )}

      {/* celebrate: two rings bloom outward once */}
      {celebrating && animated &&
        [0, 0.22].map((d) => (
          <motion.circle
            key={d}
            r={r + 2}
            fill="none"
            className="stroke-living-bright"
            strokeWidth={2.4}
            vectorEffect="non-scaling-stroke"
            style={ORIGIN}
            initial={{ scale: 1, opacity: 0.9 }}
            animate={{ scale: compact ? 3 : 2.8, opacity: 0 }}
            transition={{ duration: 1.5, delay: d, ease: SOFT }}
          />
        ))}

      <motion.g
        style={ORIGIN}
        initial={animated ? { scale: 0, opacity: 0 } : false}
        animate={{ scale: bodyScale, opacity: 1 }}
        transition={bodyTransition}
      >
        {/* the goal carries a slow orbit */}
        {isGoal && !compact && (
          <>
            <circle r={r + 8} fill="none" className="stroke-ink/10" strokeWidth={1} />
            {animated ? (
              <motion.circle
                r={r + 14}
                fill="none"
                className="stroke-living/55"
                strokeWidth={1.6}
                strokeDasharray="0.1 7.5"
                strokeLinecap="round"
                style={ORIGIN}
                animate={{ rotate: 360 }}
                transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
              />
            ) : (
              <circle r={r + 14} fill="none" className="stroke-living/55" strokeWidth={1.6} strokeDasharray="0.1 7.5" strokeLinecap="round" />
            )}
          </>
        )}

        {/* coverage: dashed dusk ring = a gap; open ember arc = partly covered */}
        {showGap && (
          <circle
            r={ringR}
            fill="none"
            className="stroke-dusk"
            strokeWidth={compact ? 0.9 : 1.5}
            strokeDasharray={compact ? "1.6 2.4" : "2.6 4.2"}
            strokeLinecap="round"
          />
        )}
        {showPartial && (
          <circle
            r={ringR}
            fill="none"
            className="stroke-ember"
            strokeWidth={compact ? 1 : 1.8}
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * ringR * 0.58} ${2 * Math.PI * ringR}`}
            transform="rotate(-200)"
          />
        )}

        <circle r={r} strokeWidth={stroke} className={`${bodyClass(state, showGap)} transition-colors duration-700`} />

        {/* progress: the inner disc grows from a seed to full */}
        <motion.circle
          r={innerR}
          className={`${innerClass(state)} transition-colors duration-700`}
          style={ORIGIN}
          initial={animated ? { scale: 0 } : { scale: fill }}
          animate={{ scale: fill }}
          transition={
            celebrating && animated
              ? { type: "spring", stiffness: 140, damping: 8, delay: 0.15 }
              : { type: "spring", stiffness: 120, damping: 14, delay: wait + 0.1 }
          }
        />
        {state === "demonstrated" && !compact && (
          <path
            d={arc(innerR * 0.7, 205, 262)}
            fill="none"
            className="stroke-paper-raised/60"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        )}
        {isGoal && fill === 0 && !compact && <circle r={r * 0.28} className="fill-ink-faint/40" />}
        {heldUp && state === "demonstrated" && !compact && <HeldUpBadge x={r * 0.74} y={-r * 0.74} r={Math.max(4.4, r * 0.34)} />}
      </motion.g>

      {selected && (
        <motion.circle
          r={r + (compact ? 4 : 11)}
          fill="none"
          className="stroke-ink"
          strokeWidth={1.25}
          initial={animated ? { opacity: 0, scale: 0.9 } : false}
          animate={{ opacity: 0.85, scale: 1 }}
          style={ORIGIN}
        />
      )}
      {focusRing && <circle r={r + 14} fill="none" className="stroke-living" strokeWidth={2.25} />}
    </>
  );
}

/** SVG arc path about the origin between two angles in degrees. */
function arc(radius: number, from: number, to: number): string {
  const p = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(Math.cos(a) * radius).toFixed(2)} ${(Math.sin(a) * radius).toFixed(2)}`;
  };
  return `M${p(from)}A${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 1 ${p(to)}`;
}

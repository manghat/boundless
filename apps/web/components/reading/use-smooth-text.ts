"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Reveals `target` at a calm pace, so text that arrives in one lump (a cached
 * result) still *types in*, and streamed text never lurches. Reduced motion:
 * shows everything at once.
 */
export function useSmoothText(target: string, { charsPerSecond = 90 }: { charsPerSecond?: number } = {}) {
  const reduce = useReducedMotion();
  const pos = useRef(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (reduce) {
      pos.current = target.length;
      setShown(target.length);
      return;
    }
    if (pos.current > target.length) pos.current = target.length; // text was cleared (retry)
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const remaining = target.length - pos.current;
      if (remaining > 0) {
        // Catch up faster when far behind so we never trail the stream by much.
        pos.current = Math.min(target.length, pos.current + Math.max(charsPerSecond * dt, remaining * dt * 1.5));
        setShown(Math.floor(pos.current));
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce, charsPerSecond]);

  const count = Math.min(shown, target.length);
  return { text: target.slice(0, count), typing: count < target.length };
}

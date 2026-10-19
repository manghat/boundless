/**
 * Video models read timestamps as clock text ("18:27") and sometimes write
 * the digits as if they were seconds (1827). Given the true duration we can
 * detect and undo that, and clamp everything into the real video.
 */
import type { ResourceUnderstanding } from "./schemas";

type Timed = { start?: number; end?: number };

const clock = (v: number) => Math.floor(v / 100) * 60 + (v % 100);

/**
 * Choose the reading whose furthest timestamp lands closest to the real
 * duration: a 19:41 video ending at "1941" is clock digits; a 19:13 video
 * ending at 1241 is merely a small overshoot in seconds.
 */
function looksLikeClockDigits(values: number[], duration: number) {
  if (!values.length) return false;
  const max = Math.max(...values);
  if (max <= duration * 1.05) return false;
  if (!values.every((v) => Number.isInteger(v) && v % 100 < 60)) return false;
  const clockMax = Math.max(...values.map(clock));
  if (clockMax > duration * 1.05) return false;
  return Math.abs(1 - clockMax / duration) < Math.abs(1 - max / duration);
}

/** Works on partial (streaming) and complete segment lists. */
export function repairSegmentTimes<T extends Timed>(segments: T[], duration: number | null | undefined): T[] {
  if (!duration || duration <= 0) return segments;
  const values = segments.flatMap((s) => [s.start, s.end]).filter((v): v is number => typeof v === "number");
  const fix = looksLikeClockDigits(values, duration) ? clock : (v: number) => v;
  const clamp = (v: number) => Math.max(0, Math.min(duration, fix(v)));
  return segments.map((s) => ({
    ...s,
    ...(typeof s.start === "number" ? { start: clamp(s.start) } : {}),
    ...(typeof s.end === "number" ? { end: clamp(s.end) } : {}),
  }));
}

export function repairUnderstanding(u: ResourceUnderstanding, duration: number | null | undefined): ResourceUnderstanding {
  const segments = repairSegmentTimes(u.segments, duration).filter((s) => s.end > s.start);
  return { ...u, segments };
}

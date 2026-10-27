/** Each outcome's hue on the whole map, by its place in the learner's outcome order. */
const HUES = ["var(--color-living)", "var(--color-dusk)", "var(--color-ember)", "var(--color-tide)", "var(--color-rose)", "var(--color-clay)"];

export function outcomeHues(outcomes: { id: string }[]): Map<string, string> {
  return new Map(outcomes.map((o, i) => [o.id, HUES[i % HUES.length]!]));
}

/** How high an idea stands, in words. */
export function depthCopy(depth: number): string {
  if (depth === 0) return "A root: nothing else on your map derives it, so it sits at the foot of its pillar.";
  const steps = depth === 1 ? "step" : "steps";
  return `Stands on ${depth} ${steps} of reasoning, so it sits ${depth} ${depth === 1 ? "level" : "levels"} up its pillar.`;
}

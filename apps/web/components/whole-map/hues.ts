import { outcomeColor } from "@/components/map/outcome-color";

/** Each outcome's colour on the whole map: the same one it wears everywhere else. */
export function outcomeHues(outcomes: { id: string }[]): Map<string, string> {
  return new Map(outcomes.map((o) => [o.id, outcomeColor(o.id)]));
}

/** How high an idea stands, in words. */
export function depthCopy(depth: number): string {
  if (depth === 0) return "A root: nothing else on your map derives it, so it sits at the foot of its pillar.";
  const steps = depth === 1 ? "step" : "steps";
  return `Stands on ${depth} ${steps} of reasoning, so it sits ${depth} ${depth === 1 ? "level" : "levels"} up its pillar.`;
}

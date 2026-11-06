/**
 * Spot the mistake: the code check on a worked answer, and its pointing hint.
 * The prompt rules exactly one mistake; this holds what code can see of it.
 * Pure — no IO.
 */
import type { MistakeProblem } from "./schemas";
import { sameWrongIdea } from "./wrong-idea";

/** A worked answer's size, in steps, and the words a step may run to. */
export const WORKED_STEPS = { min: 2, max: 4 } as const;
export const WORKED_STEP_MAX_WORDS = 30;
/** A worked answer that fails the check gets this many tries in all. */
export const WORKED_TRIES = 2;

/** The third hint points at the step and says nothing of what's wrong with it. Written here, so it can't name the wrong step or give the mistake away. */
export const pointingHint = (step: number) => `Look closely at step ${step}: something in it doesn't hold.`;

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** What is wrong with a worked answer as written, or null when it may be shown. `open` are wrong ideas it must not plant. */
export function workedFault(problem: MistakeProblem, open: readonly string[]): string | null {
  const { worked, plantedWrongIdea, plantedStep } = problem;
  if (worked.length < WORKED_STEPS.min || worked.length > WORKED_STEPS.max) return "steps";
  if (worked.some((s) => !words(s) || words(s) > WORKED_STEP_MAX_WORDS)) return "length";
  if (plantedStep < 1 || plantedStep > worked.length) return "step";
  if (!plantedWrongIdea.trim()) return "no-idea";
  return open.some((o) => sameWrongIdea(o, plantedWrongIdea)) ? "still-open" : null;
}

/**
 * The teaching policy: what Broadly does next in an Untangle, decided from
 * the learner model and the Route. Pure — no IO, no model calls. The Untangle
 * reducer records what happened and asks `nextMove`; the model writes the
 * content of a move, never the flow.
 *
 * The rule: never move on until a Fact lands. A check that doesn't land it
 * (Partly, Not quite, I don't know) re-teaches the same Fact from an angle not
 * yet tried, with a fresh check, until it lands, the angles run out, or the
 * learner chooses Move on anyway. A Fact left behind stays shaky on the
 * learner model, for Practice and Repairs to pick up.
 */
import { factModel, type FactModels } from "./learner-model";
import { teachingAngle, type TeachingAngle } from "./schemas";

// ---------------------------------------------------------------------------
// The policy's constants, in one place.
// ---------------------------------------------------------------------------

/** The order a re-teach reaches for angles. A Fact's first teaching takes none: the tutor teaches it its own way. */
export const ANGLE_ORDER: readonly TeachingAngle[] = teachingAngle.options;

/**
 * The order for a learner who is lost (they said so, or the judge read an
 * answer that way): the most concrete angles first, the derivation last.
 */
export const LOST_ANGLE_ORDER: readonly TeachingAngle[] = ["worked-example", "picture", "analogy", "contrasting-case", "derivation"];

/** The angle Show me an example asks for, even when it's been tried. */
export const EXAMPLE_ANGLE: TeachingAngle = "worked-example";

/**
 * What the learner asked for instead of answering a check: Explain it
 * differently, Show me an example, or I'm lost.
 */
export type LearnerAsk = "differently" | "example" | "lost";

export type PolicyFact = { stopKey: string; factSlug: string };

export type PolicyInput = {
  /** The Route's Facts this Untangle teaches, in order: stops dropped, already held or found by Edge Finding left out. */
  route: readonly PolicyFact[];
  /** The learner model, by Route slug. */
  models: FactModels;
  /** Facts with a step in this Untangle already. */
  taught: ReadonlySet<string>;
  /** The latest step, once its check is settled or the learner set it aside. Null before the first. */
  last:
    | (PolicyFact & {
        /** What the learner asked for instead of answering, if they did. */
        asked: LearnerAsk | null;
        /** The learner chose Move on anyway. */
        movedOn: boolean;
        /** A contrast question for a wrong idea new to this Untangle, not yet asked. */
        contrast: string | null;
      })
    | null;
};

/**
 * The next move. Detours to a foundation (#209) and explaining the goal
 * before the close (#211) join this vocabulary as their own kinds.
 */
export type Move =
  /** Teach a Fact: its first teaching (`again` false, the tutor's own angle) or a re-teach from `angle`. Every teaching ends with its own check. */
  | { kind: "teach"; stopKey: string; factSlug: string; angle: TeachingAngle | null; again: boolean }
  /** Ask the contrast question before the check is settled. */
  | { kind: "contrast"; question: string }
  /** Every Fact on the Route has been taught and settled: the teachable moment. */
  | { kind: "close" };

/** The first angle this Fact hasn't been taught from, or null when they've all been tried. */
export function nextAngle(tried: readonly TeachingAngle[], lost = false): TeachingAngle | null {
  return (lost ? LOST_ANGLE_ORDER : ANGLE_ORDER).find((a) => !tried.includes(a)) ?? null;
}

function again(input: PolicyInput): Move | null {
  const last = input.last;
  if (!last || last.movedOn || !input.route.some((f) => f.factSlug === last.factSlug)) return null;
  const m = factModel(input.models, last.factSlug);
  if (m.grasp === "landed" && !last.asked) return null;
  // Lost (the learner said so, or the judge read their answer that way): the
  // most concrete angle left. A detour to a missing foundation (#209) comes in here.
  const angle = last.asked === "example" ? EXAMPLE_ANGLE : nextAngle(m.anglesTried, m.lost);
  if (!angle) return null;
  return { kind: "teach", stopKey: last.stopKey, factSlug: last.factSlug, angle, again: true };
}

export function nextMove(input: PolicyInput): Move {
  if (input.last?.contrast) return { kind: "contrast", question: input.last.contrast };
  const retry = again(input);
  if (retry) return retry;
  const next = input.route.find((f) => !input.taught.has(f.factSlug));
  if (next) return { kind: "teach", stopKey: next.stopKey, factSlug: next.factSlug, angle: null, again: false };
  return { kind: "close" };
}

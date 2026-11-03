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
 *
 * A Fact that rests on something missing steps down first: when the judge
 * names a missing foundation, the learner is lost (they pressed I'm lost, or
 * the judge read an answer that way), or the Fact keeps not landing, a detour plans a foundation stop beneath it (automatically;
 * the learner is told in a line). Its Facts are taught first, then the Fact
 * it stepped down from is taken up again. A Fact steps down once, and
 * detours nest only so deep.
 */
import { anglesTaught, factModel, type FactModel, type FactModels } from "./learner-model";
import { teachingAngle, type Interactive, type LearnerAsk, type TeachingAngle } from "./schemas";

// ---------------------------------------------------------------------------
// The policy's constants, in one place.
// ---------------------------------------------------------------------------

/** The order a re-teach reaches for angles. A Fact's first teaching takes none: the tutor teaches it its own way. */
export const ANGLE_ORDER: readonly TeachingAngle[] = teachingAngle.options;

/**
 * The order for a learner who is lost (they said so, or the judge read an
 * answer that way): the most concrete angles first, the derivation last.
 */
export const LOST_ANGLE_ORDER: readonly TeachingAngle[] = ["worked-example", "interactive", "picture", "analogy", "contrasting-case", "derivation"];

/** The angle Show me an example asks for, even when it's been tried. */
export const EXAMPLE_ANGLE: TeachingAngle = "worked-example";

/** The angle Let me play with it asks for, even when it's been tried. */
export const PLAY_ANGLE: TeachingAngle = "interactive";

/** The angle a deep wrong idea's next teaching takes when the planning call proposes none it can use: another case set against the idea. */
export const DEEP_ANGLE: TeachingAngle = "contrasting-case";

/**
 * Asked for the interactive angle, with no widget that fits the Fact: the
 * angle the teaching takes instead, the next not yet tried past the
 * interactive. Null when none is left: it is taught its own way.
 */
export function fallbackAngle(tried: readonly TeachingAngle[], lost = false): TeachingAngle | null {
  return nextAngle([...tried, PLAY_ANGLE], lost);
}

/** The angles a step's teaching counts as tried (a dropped interactive doesn't): the learner model's rule, here with the rest of the policy. */
export { anglesTaught };

/**
 * Whether a teaching from `angle` may carry this interactive: a first
 * teaching (angle null, and only when operating it is the reasoning step) and
 * the interactive angle take any widget; the picture angle only a static
 * figure (a figure with params belongs to the interactive angle); the rest none.
 */
export function interactiveAllowed(angle: TeachingAngle | null, w: Interactive): boolean {
  if (angle === null || angle === PLAY_ANGLE) return true;
  return angle === "picture" && w.kind === "figure" && !w.params.length;
}

/** A Fact whose checks have missed this many times steps down to a foundation, even when the judge named none. */
export const DETOUR_AFTER_CHECKS = 3;

/** How many detours may be open at once: a detour from a foundation's own Fact nests, up to here. */
export const MAX_DETOUR_DEPTH = 2;

/**
 * How many times the learner is asked to explain the goal before the close.
 * Each read that misses a piece reopens it first; past this, the Untangle closes.
 */
export const GOAL_EXPLAINS = 3;

export type PolicyFact = { stopKey: string; factSlug: string };

/** A detour this Untangle took: the Fact it stepped down from, and the foundation beneath. */
export type PolicyDetour = PolicyFact & {
  /** The foundation stop's Facts (Route slugs), in order. Null while it is being planned; empty when it was skipped. */
  foundation: readonly string[] | null;
  /** The Fact it stepped down from has been taken up again. */
  resumed: boolean;
  /**
   * Facts with a step since the detour began. Given, a foundation Fact met
   * before (the detour routed back to a stop already on the Route) is taught
   * again unless it landed, once; absent, only Facts never taught are taught.
   */
  since?: ReadonlySet<string>;
};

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
        /** The judge named a missing piece underneath the Fact. */
        needsFoundation?: string | null;
        /** The judge read the check's answer as lost. */
        judgedLost?: boolean;
        /**
         * What the miss asks for next, on an options check: `check` after Partly or a
         * contrast that broke the wrong idea (a fresh check on the same Fact, no new
         * teaching). Absent: a re-teach, Another go.
         */
        followUp?: "check" | null;
        /** The step was itself a fresh check: one that misses gets Another go, never a second fresh check. */
        recheck?: boolean;
        /** The angle the planning call after the miss proposed from the learner's thinking. Taken only if valid and untried. */
        proposed?: string | null;
        /**
         * The planning call read the wrong idea behind the miss as deep: a whole
         * picture, not one slip. One counterexample is easily waved away, so it
         * gets another contrast (a re-teach, never only a fresh check) before the Fact can land.
         */
        deep?: boolean;
      })
    | null;
  /** The detours taken so far, oldest first. */
  detours?: readonly PolicyDetour[];
  /**
   * Explaining the goal before the close. Absent: the Untangle closes once
   * every Fact is settled, as before.
   */
  goal?: {
    /** Times the learner has been asked to explain it, the one in hand included. */
    asked: number;
    /** The one in hand waits on the learner or its read. */
    waiting: boolean;
    /** The latest read carried the goal. */
    landed: boolean;
    /** The learner chose to stop instead of explaining. */
    stopped: boolean;
    /** Facts the latest read found missed or wrong and not taught again since, in Route order. */
    reopen: readonly PolicyFact[];
  };
};

/** The next move. */
export type Move =
  /**
   * Teach a Fact: its first teaching (`again` false, the tutor's own angle) or a re-teach from `angle`. Every teaching ends with its own check.
   * `checkOnly`: no new teaching, only a fresh check on the same Fact (after Partly, or a contrast that broke the wrong idea).
   */
  | { kind: "teach"; stopKey: string; factSlug: string; angle: TeachingAngle | null; again: boolean; checkOnly?: true }
  /** Step down from a Fact that isn't landing: plan a foundation stop beneath it, for `need` (null: the plainest piece it rests on). */
  | { kind: "detour"; stopKey: string; factSlug: string; need: string | null }
  /** Before the close: the learner explains the goal in their own words. */
  | { kind: "explain-goal" }
  /** Every Fact on the Route has been taught and settled: the teachable moment. */
  | { kind: "close" };

/**
 * The angles the automatic order counts as used for a Fact: those tried, and
 * the interactive once one was dropped for it, so a re-teach moves on instead
 * of reaching for a widget that won't build again and again. Only the order:
 * the interactive still isn't tried, and Let me play with it still asks for it.
 */
export function anglesForOrder(m: Pick<FactModel, "anglesTried" | "interactiveDropped">): TeachingAngle[] {
  return m.interactiveDropped && !m.anglesTried.includes(PLAY_ANGLE) ? [...m.anglesTried, PLAY_ANGLE] : m.anglesTried;
}

/** The first angle this Fact hasn't been taught from, or null when they've all been tried. */
export function nextAngle(tried: readonly TeachingAngle[], lost = false): TeachingAngle | null {
  return (lost ? LOST_ANGLE_ORDER : ANGLE_ORDER).find((a) => !tried.includes(a)) ?? null;
}

/** A proposed angle the policy takes: one from the closed set not yet tried on this Fact. */
function validProposal(proposed: string | null | undefined, tried: readonly TeachingAngle[]): TeachingAngle | null {
  const angle = ANGLE_ORDER.find((a) => a === proposed);
  return angle && !tried.includes(angle) ? angle : null;
}

const onRoute = (input: PolicyInput, fact: string) => input.route.some((f) => f.factSlug === fact);

/** Detours begun and not over: being planned, or their foundation being taught. */
const openDetours = (input: PolicyInput) => (input.detours ?? []).filter((d) => !d.resumed && (d.foundation === null || d.foundation.length > 0));

function detour(input: PolicyInput): Move | null {
  const last = input.last;
  // I'm lost, pressed by the learner, steps down like a judge-read lost; Explain it differently and Show me an example re-teach.
  const pressedLost = last?.asked === "lost";
  if (!last || last.movedOn || (last.asked && !pressedLost) || !onRoute(input, last.factSlug)) return null;
  const m = factModel(input.models, last.factSlug);
  if (m.grasp === "landed" || (!m.checks && !pressedLost)) return null;
  if ((input.detours ?? []).some((d) => d.factSlug === last.factSlug) || openDetours(input).length >= MAX_DETOUR_DEPTH) return null;
  const need = (!pressedLost && last.needsFoundation?.trim()) || null;
  if (!need && !last.judgedLost && !pressedLost && m.checks < DETOUR_AFTER_CHECKS) return null;
  return { kind: "detour", stopKey: last.stopKey, factSlug: last.factSlug, need };
}

/** The innermost open detour: the next of its foundation's Facts, or once they're all taught, back to the Fact it stepped down from. */
function detourNext(input: PolicyInput): Move | null {
  const open = openDetours(input).at(-1);
  if (!open?.foundation) return null;
  const since = open.since;
  const toTeach = (slug: string) => (since ? !since.has(slug) && factModel(input.models, slug).grasp !== "landed" : !input.taught.has(slug));
  const next = open.foundation.find((slug) => toTeach(slug) && onRoute(input, slug));
  if (next) {
    const stopKey = input.route.find((f) => f.factSlug === next)!.stopKey;
    if (!input.taught.has(next)) return { kind: "teach", stopKey, factSlug: next, angle: null, again: false };
    const f = factModel(input.models, next);
    return { kind: "teach", stopKey, factSlug: next, angle: nextAngle(anglesForOrder(f), f.lost), again: true };
  }
  const m = factModel(input.models, open.factSlug);
  return { kind: "teach", stopKey: open.stopKey, factSlug: open.factSlug, angle: nextAngle(anglesForOrder(m), m.lost), again: true };
}

function again(input: PolicyInput): Move | null {
  const last = input.last;
  if (!last || last.movedOn || !onRoute(input, last.factSlug)) return null;
  // Stepped down from: the foundation comes first, and the Fact is taken up again after it.
  if (openDetours(input).some((d) => d.factSlug === last.factSlug)) return null;
  const m = factModel(input.models, last.factSlug);
  if (m.grasp === "landed" && !last.asked) return null;
  // Partly, or a wrong idea the contrast broke: the teaching stands, and a fresh check confirms it while it's fresh. Once. Not for a deep wrong idea: one broken case isn't enough, so it is taught again against another.
  if (last.followUp === "check" && !last.recheck && !last.asked && !last.deep) return { kind: "teach", stopKey: last.stopKey, factSlug: last.factSlug, angle: null, again: true, checkOnly: true };
  // Show me an example and Let me play with it ask for their angle. Otherwise the model proposes from the thinking and the policy decides (a dropped interactive counts as tried for the order). Lost (the learner said so, or the judge read their answer that way): the most concrete angle left. A deep wrong idea with no usable proposal: the contrasting case, if untried.
  const order = anglesForOrder(m);
  const contrast = last.deep && !order.includes(DEEP_ANGLE) ? DEEP_ANGLE : null;
  const angle = last.asked === "example" ? EXAMPLE_ANGLE : last.asked === "play" ? PLAY_ANGLE : (validProposal(last.proposed, order) ?? contrast ?? nextAngle(order, m.lost));
  if (!angle) return null;
  return { kind: "teach", stopKey: last.stopKey, factSlug: last.factSlug, angle, again: true };
}

export function nextMove(input: PolicyInput): Move {
  const down = detour(input);
  if (down) return down;
  const retry = again(input);
  if (retry) return retry;
  const back = detourNext(input);
  if (back) return back;
  const next = input.route.find((f) => !input.taught.has(f.factSlug));
  if (next) return { kind: "teach", stopKey: next.stopKey, factSlug: next.factSlug, angle: null, again: false };
  return explainGoal(input) ?? { kind: "close" };
}

/**
 * Before the close, once something was taught: the learner explains the goal.
 * A Fact the read found missed or wrong is reopened (taught again from an
 * angle not yet tried, or its own way when they're all used) and then the goal
 * is asked again, until it lands, the learner stops, or GOAL_EXPLAINS is reached.
 */
function explainGoal(input: PolicyInput): Move | null {
  const goal = input.goal;
  if (!goal || !input.taught.size || goal.landed || goal.stopped) return null;
  if (goal.waiting) return { kind: "explain-goal" };
  const reopen = goal.reopen[0];
  if (reopen) {
    const m = factModel(input.models, reopen.factSlug);
    return { kind: "teach", stopKey: reopen.stopKey, factSlug: reopen.factSlug, angle: nextAngle(anglesForOrder(m), m.lost), again: true };
  }
  return goal.asked < GOAL_EXPLAINS ? { kind: "explain-goal" } : null;
}

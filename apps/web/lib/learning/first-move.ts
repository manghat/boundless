/**
 * The First Move: the opening step Broadly suggests once an outcome statement
 * is confirmed. A rule table over the learner's starting point, the outcome's
 * kind, its Shown By and the path they picked. No model call. The other moves
 * stay one tap away.
 *
 * Built against today's Outcome Statement (label + calibration). Shown By
 * arrives with goal-first statements (#136); until then it is null.
 */
import type { Calibration } from "./schemas";

export const FIRST_MOVES = ["from-the-ground", "find-your-edge", "straight-to-practice", "find-something-to-watch"] as const;
export type FirstMove = (typeof FIRST_MOVES)[number];

export type FirstMoveInput = {
  /** A goal-first outcome has no video yet; a video outcome already has one. */
  kind: "goal-first" | "video";
  /** The starting point the learner tapped at articulation. */
  familiarity: Calibration["familiarity"];
  path: Calibration["path"];
  /** How the learner said they'd show they've learned it, if they did. */
  shownBy: string | null;
};

export const FIRST_MOVE_COPY: Record<FirstMove, { label: string; line: string }> = {
  "from-the-ground": { label: "Start from the ground", line: "I'll lay out a route and teach it one step at a time." },
  "find-your-edge": { label: "Find your edge", line: "A few questions to find where your understanding ends, so teaching starts there." },
  "straight-to-practice": { label: "Straight to practice", line: "Skip the teaching and see what comes to mind." },
  "find-something-to-watch": { label: "Find something to watch", line: "Look for a video that teaches this." },
};

/** Shown By that asks the learner to do something, not explain it. */
const DOING = /^\s*(build|make|write|code|implement|solve|calculate|compute|derive|prove|design|train|run|debug|fix|create)\b/i;

function suggest(input: FirstMoveInput): FirstMove {
  switch (input.familiarity) {
    case "new":
      return "from-the-ground";
    case "teach-it":
      return "straight-to-practice";
    case "used-it":
      if (input.path === "hands-on" || (input.shownBy && DOING.test(input.shownBy))) return "straight-to-practice";
      return "find-your-edge";
    case "heard-of-it":
      return "find-your-edge";
  }
}

export function firstMove(input: FirstMoveInput): { suggested: FirstMove; others: FirstMove[] } {
  const offered = FIRST_MOVES.filter((m) => input.kind === "goal-first" || m !== "find-something-to-watch");
  const suggested = suggest(input);
  return { suggested, others: offered.filter((m) => m !== suggested) };
}

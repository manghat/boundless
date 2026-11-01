/**
 * What the Untangle pages draw, worked out from the engine's state and the
 * outcome's region of the map. Pure, so the pages stay thin.
 */
import { FIRST_MOVE_COPY, firstMove, type FirstMove } from "@/lib/learning/first-move";
import { FALLBACK_GOAL_ID } from "@/lib/learning/learner-map-read";
import type { Calibration, MapEdge, MapNode, MapProgress, ProgressState, TeachingAngle } from "@/lib/learning/schemas";
import { locateParts, overallConfidence, type OverallConfidence, type PartLocation } from "@/lib/learning/edge-finding";
import { anotherGo, askedToPlay, currentRoute, edgeQuestion, goalInHand, isDetourStop, phaseOf, stopStatus, type StopStatus, type UntangleEvent, type UntangleState, type UntangleStep } from "@/lib/learning/untangle";
import type { WaitContext } from "@/components/ui/waiting-lines";

export type RegionView = { nodes: MapNode[]; edges: MapEdge[]; progress: MapProgress };

/** What a re-teach says it's doing, per angle. No counts. */
const ANGLE_LINE: Record<TeachingAngle, string> = {
  "worked-example": "This time with an example, numbers and all.",
  interactive: "This time with something you can play with.",
  picture: "This time as a picture you can see.",
  analogy: "This time through something you already know.",
  derivation: "This time step by step, nothing skipped.",
  "contrasting-case": "This time side by side with a case where it breaks.",
};

/** The angle a teaching took when no hands-on version fit, as the honest note names it. */
const ANGLE_NOUN: Record<TeachingAngle, string> = {
  "worked-example": "an example",
  interactive: "something to play with",
  picture: "a picture",
  analogy: "an analogy",
  derivation: "a step-by-step version",
  "contrasting-case": "a side-by-side case",
};

/**
 * What a re-teach says it's doing. Asked for something to play with (the
 * previous go at this Fact, as the tutor reads it: `askedToPlay`) and none
 * fit: the honest note. On the interactive angle the policy reached for
 * itself, no "missing" line: just the angle it took instead.
 */
export function againLine(state: UntangleState, index: number, step: UntangleStep): string {
  if (step.angle === "interactive" && step.instead !== undefined) {
    if (askedToPlay(state, index))
      return step.instead ? `No hands-on version for this one, here's ${ANGLE_NOUN[step.instead]} instead.` : "No hands-on version for this one, so here it is in words.";
    return step.instead ? ANGLE_LINE[step.instead] : "Let's come at it another way.";
  }
  return step.angle ? ANGLE_LINE[step.angle] : "Let's come at it another way.";
}

export type UntangleMap = {
  nodes: MapNode[];
  edges: MapEdge[];
  states: Record<string, ProgressState>;
  ghostIds: string[];
  fadedIds: string[];
};

/**
 * The map beside the coach. Before the Route is confirmed its new stops are
 * ghosts, a preview drawn over the region that joins nothing. After, the
 * region is drawn as stored, with stops taken off the route set aside.
 */
export function untangleMap(state: UntangleState, region: RegionView): UntangleMap {
  const goal = region.nodes.find((n) => n.role === "goal") ?? {
    id: FALLBACK_GOAL_ID,
    label: state.outcomeLabel,
    description: state.outcomeLabel,
    role: "goal" as const,
    bloom: "apply" as const,
    coverage: "covered" as const,
  };
  const states: Record<string, ProgressState> = {};
  for (const [id, p] of Object.entries(region.progress)) states[id] = p.state;
  const rest = region.nodes.filter((n) => n.role !== "goal");
  if (state.confirmed) return { nodes: [goal, ...rest], edges: region.edges, states, ghostIds: [], fadedIds: [...state.dropped] };

  const onMap = new Set(region.nodes.map((n) => n.id));
  const route = currentRoute(state);
  const ghosts: MapNode[] = route
    .filter((s) => !onMap.has(s.key))
    .map((s) => ({ id: s.key, label: s.label, description: s.why, role: s.role, bloom: "understand", coverage: "covered" }));
  const edges = new Map(region.edges.map((e) => [`${e.from}->${e.to}`, e]));
  const chain = [...route.map((s) => s.key), goal.id];
  chain.slice(0, -1).forEach((from, i) => {
    const to = chain[i + 1]!;
    const e: MapEdge = { from, to, type: to === goal.id ? "part-of" : "prerequisite" };
    if (!edges.has(`${from}->${to}`) && !edges.has(`${to}->${from}`)) edges.set(`${from}->${to}`, e);
  });
  return { nodes: [goal, ...rest, ...ghosts], edges: [...edges.values()], states, ghostIds: ghosts.map((g) => g.id), fadedIds: [...state.dropped] };
}

/** `again`: the current stop is on another go at a Fact that hasn't landed yet. Never a count. `detour`: a foundation stop a detour put in. */
export type RailStop = { key: string; label: string; why: string; status: StopStatus; factsKept: string[]; again: boolean; detour: boolean };

/** The Route as a rail: where each stop stands and the Facts kept there, each once. */
export function routeRail(state: UntangleState): RailStop[] {
  const last = state.steps.length - 1;
  return currentRoute(state).map((s) => {
    const status = stopStatus(state, s.key);
    const kept = new Set(state.steps.filter((st) => st.stopKey === s.key && st.judgement).map((st) => st.factSlug));
    return {
      key: s.key,
      label: s.label,
      why: s.why,
      status,
      factsKept: s.facts.filter((f) => kept.has(f.slug)).map((f) => f.statement),
      again: status === "here" && anotherGo(state, last),
      detour: isDetourStop(state, s.key),
    };
  });
}

const untangleHref = (state: Pick<UntangleState, "id" | "outcomeId">) => `/o/${state.outcomeId}/untangle/${state.id}`;

export type UntangleContinue = { href: string; label: string; stopKey: string | null; why: string };

/**
 * One Continue for an Untangle still open: the Desk tile, the outcome's queue
 * and the concept's card all say it. The stop is worked out from the latest step.
 */
export function untangleContinue(state: UntangleState): UntangleContinue | null {
  if (state.status === "closed") return null;
  const href = untangleHref(state);
  if (state.status === "finding") return { href, label: "Continue · finding your edge", stopKey: null, why: "You're finding where your edge is." };
  const stop = state.status === "lesson" ? currentRoute(state).find((s) => s.key === state.steps.at(-1)?.stopKey) : undefined;
  if (stop) return { href, label: `Continue · ${stop.label}`, stopKey: stop.key, why: `Your Untangle picks up at ${stop.label}.` };
  const why = state.status === "context" ? "Your route is waiting for a yes." : "Your route is on its way.";
  return { href, label: "Continue your Untangle", stopKey: null, why };
}

/** Whether each move can be taken yet. All can: Find something to watch opens the Sources tab to add a video. */
const READY: Record<FirstMove, boolean> = {
  "from-the-ground": true,
  "find-your-edge": true,
  "straight-to-practice": true,
  "find-something-to-watch": true,
};

export type FirstMoveOption = { move: FirstMove; label: string; line: string; ready: boolean };
export type FirstMoveCard =
  | { kind: "choose"; suggested: FirstMoveOption; others: FirstMoveOption[] }
  | { kind: "continue"; href: string; label: string };

/** The workspace's opening card: one suggested First Move on a goal-first outcome, or one Continue once an Untangle exists. */
export function firstMoveCard(
  outcome: { outcomeId: string; calibration: Calibration; goalFirst: boolean },
  untangle: UntangleState | null,
): FirstMoveCard | null {
  if (untangle) {
    const open = untangleContinue(untangle);
    if (!open) return { kind: "continue", href: untangleHref(untangle), label: "Back to your Untangle" };
    return { kind: "continue", href: open.href, label: open.label };
  }
  if (!outcome.goalFirst) return null;
  const option = (move: FirstMove): FirstMoveOption => ({ move, ...FIRST_MOVE_COPY[move], ready: READY[move] });
  const { suggested, others } = firstMove({ kind: "goal-first", familiarity: outcome.calibration.familiarity, path: outcome.calibration.path, shownBy: null });
  return { kind: "choose", suggested: option(suggested), others: others.map(option) };
}

export type EdgeView = {
  /** Progress is parts of the goal located, never questions answered. */
  located: number;
  total: number;
  overall: OverallConfidence;
  parts: Pick<PartLocation, "key" | "label" | "located" | "confidence">[];
  /** The question being asked, if any. Its options never carry the right answer. */
  question: { partLabel: string; question: string; options: string[] } | null;
};

/** Edge Finding as the learner sees it: parts located, how sure Broadly is in words, and the question now. Null without Edge Finding. */
export function edgeView(state: UntangleState): EdgeView | null {
  if (!state.edge?.parts) return null;
  const parts = locateParts(state.edge);
  const now = edgeQuestion(state);
  return {
    located: parts.filter((p) => p.located).length,
    total: parts.length,
    overall: overallConfidence(parts),
    parts,
    question: now ? { partLabel: now.part.label, question: now.question.question, options: now.question.options } : null,
  };
}

/** What the learner is waiting on after sending `event` from `state`: the line the waiting indicator says. */
export function untangleWait(event: UntangleEvent, state: UntangleState): WaitContext | null {
  switch (event.type) {
    case "edge-answer":
      return "edge";
    case "edge-skip":
      return "route";
    case "confirm-route":
    case "hunch":
      return "teaching";
    case "answer":
    case "contrast-answer":
      return "judging";
    case "dispute":
      return "reread";
    case "explain-goal":
      return "goal";
    case "goal-stop":
      return "moment";
    case "control":
      return event.control === "move-on" ? null : "reteach";
    case "resume": {
      if (state.status === "finding") return "edge";
      if (state.status === "planning") return "route";
      if (state.status === "closed") return "moment";
      if (state.steps.some((s) => s.dispute?.status === "asked")) return "reread";
      const goal = goalInHand(state);
      if (goal) return goal.answer === null ? null : "goal";
      const step = state.steps.at(-1);
      if (!step) return "teaching";
      const phase = phaseOf(step);
      if (phase === "teach") return anotherGo(state, state.steps.length - 1) ? "reteach" : "teaching";
      return phase === "judging" || phase === "contrast-reading" ? "judging" : phase === "done" ? "moment" : null;
    }
    default:
      return null;
  }
}

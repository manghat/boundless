/**
 * What the Untangle pages draw, worked out from the engine's state and the
 * outcome's region of the map. Pure, so the pages stay thin.
 */
import { FIRST_MOVE_COPY, firstMove, type FirstMove } from "@/lib/learning/first-move";
import { FALLBACK_GOAL_ID } from "@/lib/learning/learner-map-read";
import type { Calibration, Grounding, MapEdge, MapNode, MapProgress, ProgressState, TeachingAngle, Verdict } from "@/lib/learning/schemas";
import { callFromPick, choiceSet } from "@/lib/learning/options";
import { locateParts, overallConfidence, type OverallConfidence, type PartLocation } from "@/lib/learning/edge-finding";
import {
  anotherGo,
  askedToPlay,
  currentRoute,
  edgeQuestion,
  goalInHand,
  isDetourStop,
  pendingWork,
  phaseOf,
  reduce,
  replacesReported,
  reportOpensRecheck,
  sameFact,
  stopStatus,
  type StopStatus,
  type UntangleEvent,
  type UntangleState,
  type UntangleStep,
} from "@/lib/learning/untangle";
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

/**
 * The region with the Route's stops that have joined it since: at confirm, and
 * again whenever a detour puts a stop in. A stop joins once; one dropped later
 * stays on, drawn faded. A detour's stop sits beneath the stop it stepped down
 * from; every other stop (a routed-back one included) is tied to the goal.
 */
export function joinedRegion(region: RegionView, state: UntangleState): RegionView {
  if (!state.confirmed) return region;
  const on = new Set(region.nodes.map((n) => n.id));
  const joined = currentRoute(state).filter((s) => !state.dropped.includes(s.key) && !on.has(s.key));
  if (!joined.length) return region;
  const goal = region.nodes.find((n) => n.role === "goal")?.id ?? FALLBACK_GOAL_ID;
  const nodes: MapNode[] = region.nodes.length
    ? region.nodes
    : [{ id: goal, label: state.outcomeLabel, description: state.outcomeLabel, role: "goal", bloom: "apply", coverage: "covered" }];
  const steppedDownFrom = (key: string) => state.detours?.find((d) => d.status === "inserted" && d.stop === key && !d.routedBack)?.stopKey;
  const edges: MapEdge[] = joined.map((s) => {
    const above = steppedDownFrom(s.key);
    if (above) return { from: s.key, to: above, type: "prerequisite" };
    return { from: s.key, to: goal, type: s.role === "prerequisite" ? "prerequisite" : "part-of" };
  });
  const added: MapNode[] = joined.map((s) => ({ id: s.key, label: s.label, description: s.why, role: s.role, bloom: "understand", coverage: "not-covered" }));
  return { ...region, nodes: [...nodes, ...added], edges: [...region.edges, ...edges] };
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
  outcome: { outcomeId: string; calibration: Calibration; goalFirst: boolean; shownBy?: string | null },
  untangle: UntangleState | null,
): FirstMoveCard | null {
  if (untangle) {
    const open = untangleContinue(untangle);
    if (!open) return { kind: "continue", href: untangleHref(untangle), label: "Back to your Untangle" };
    return { kind: "continue", href: open.href, label: open.label };
  }
  if (!outcome.goalFirst) return null;
  const option = (move: FirstMove): FirstMoveOption => ({ move, ...FIRST_MOVE_COPY[move], ready: READY[move] });
  const { suggested, others } = firstMove({ kind: "goal-first", familiarity: outcome.calibration.familiarity, path: outcome.calibration.path, shownBy: outcome.shownBy ?? null });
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
      // The engine's own reducer says what follows: the judge (thinking beside a pick, or an open answer), a contrast question, another go, or the next Fact.
      return waitOn(reduce(withStandInIdeas(state), event).state);
    case "contrast-answer":
      // A pick on a contrast with options is read in code: what comes next is a fresh check or another go.
      return event.pick !== undefined ? "reteach" : "judging";
    case "report":
      // Only a report on the live check sets off a call: its fresh check.
      return reportOpensRecheck(state, event) ? "teaching" : null;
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
      const goal = goalInHand(state);
      if (goal) return goal.answer === null ? null : "goal";
      const step = state.steps.at(-1);
      if (!step) return "teaching";
      const phase = phaseOf(step);
      if (phase === "teach") return anotherGo(state, state.steps.length - 1) ? "reteach" : "teaching";
      return phase === "judging" || phase === "contrast-writing" || phase === "contrast-reading" ? "judging" : phase === "done" ? "moment" : null;
    }
    default:
      return null;
  }
}

/** The model work `state` waits on, as the line the waiting indicator says. Null when it waits on the learner. */
function waitOn(state: UntangleState): WaitContext | null {
  switch (pendingWork(state)) {
    case "find-edge":
      return "edge";
    case "plan-route":
      return "route";
    case "teach-step":
      return anotherGo(state, state.steps.length - 1) ? "reteach" : "teaching";
    case "plan-detour":
    case "plan-next":
      return "reteach";
    case "judge":
    case "write-contrast":
    case "read-contrast":
      return "judging";
    case "read-goal":
      return "goal";
    case "write-moment":
      return "moment";
    default:
      return null;
  }
}

/**
 * The state with a stand-in for each wrong option's wrong idea on the live
 * check. The page never sees them (`untangleView`), but a fair option set
 * tags every wrong option, so the stand-in lets the reducer follow a wrong
 * pick as the server will. Wrong ideas from earlier steps are hidden too, so
 * a repeat reads as new here (a contrast question) where the server goes on.
 */
function withStandInIdeas(state: UntangleState): UntangleState {
  const step = state.steps.at(-1);
  const set = step?.teaching && choiceSet(step.teaching.check);
  if (!step?.teaching || !set) return state;
  const options = set.options.map((o, i) => (i === set.right || o.wrongIdea ? o : { ...o, wrongIdea: `the idea behind option ${i + 1}` }));
  return { ...state, steps: [...state.steps.slice(0, -1), { ...step, teaching: { ...step.teaching, check: { ...step.teaching.check, options } } }] };
}

/**
 * The call a pick shows the moment it's made, before Broadly answers: a wrong
 * pick is Not quite with its option's reply, and "I don't know" is the edge.
 * Null for a right pick (thinking beside it may still lower it) or an open check.
 */
export function instantCall(step: UntangleStep, pick: number | null): { verdict: Verdict; reply: string } | null {
  const set = step.teaching && choiceSet(step.teaching.check);
  if (!set || pick === set.right || (pick !== null && !set.options[pick])) return null;
  const { verdict, reply } = callFromPick(set, { pick, gut: null, thinking: "" }, null);
  return { verdict, reply };
}

/** The question after a miss, where the learner's thinking is their reflection and listening is on. */
export type AfterAMiss = "contrast" | "fresh-check" | "another-go";

/**
 * What step `i` asks right after a miss, if it does: its contrast question
 * (with options), a fresh check with no new teaching, or another go at the
 * Fact after a check that missed. Null on anything else.
 */
export function afterAMiss(state: UntangleState, i: number): AfterAMiss | null {
  const step = state.steps[i];
  if (!step) return null;
  if (step.contrast?.options?.length && step.contrast.answer === null) return "contrast";
  // A fresh check after a report isn't after a miss.
  if (step.recheck) return replacesReported(state, i) ? null : "fresh-check";
  const before = state.steps.slice(0, i).findLast((s) => s.factSlug === step.factSlug && s.stopKey === step.stopKey);
  const missed = before?.judgement && before.judgement.verdict !== "it";
  return missed && anotherGo(state, i) ? "another-go" : null;
}

type UntangleDetour = NonNullable<UntangleState["detours"]>[number];

/** A step in the lesson stack, by its index in the Untangle's steps. */
export type StackStep = { kind: "step"; index: number };

/**
 * A Detour inside the stop it stepped down from: its steps, and once the
 * lesson has come back up, the stop it came back up to.
 */
export type StackDetour = {
  kind: "detour";
  stopKey: string;
  label: string;
  /** The missing piece as the judge named it, if it did. */
  need: string | null;
  /** The stop it stepped down from. */
  from: string;
  steps: StackStep[];
  /** Set once a later step is back on the stop it stepped down from: the "Back up to …" line. */
  backUpTo: string | null;
  kept: string[];
  /** The stop's go-deeper page, once the Detour is over. */
  goDeeper: Grounding | null;
};

export type StackStop = {
  kind: "stop";
  stopKey: string;
  label: string;
  /** Where the stop sits on the Route; null for a stop that isn't numbered there (a foundation stop). */
  n: number | null;
  of: number;
  entries: (StackStep | StackDetour)[];
  /** Something came after it: its divider stays in the stack as the record. */
  ended: boolean;
  /** The stop's Facts kept here, each once. */
  kept: string[];
  /** Its last step was set aside with Move on anyway. */
  movedOn: boolean;
  /** The stop's go-deeper page: at its end, once, and never before its last Fact is settled. */
  goDeeper: Grounding | null;
};

export type StackSection = StackStop | { kind: "goal"; at: number };

/** The Facts of `stopKey` kept by the steps at `at` (checked, whatever the call), as statements, each once and in Route order. */
function keptOn(state: UntangleState, stopKey: string, at: number[]): string[] {
  const stop = currentRoute(state).find((s) => s.key === stopKey);
  const kept = new Set(at.map((i) => state.steps[i]!).filter((s) => s.stopKey === stopKey && s.judgement).map((s) => s.factSlug));
  return (stop?.facts ?? []).filter((f) => kept.has(f.slug)).map((f) => f.statement);
}

/** The inserted detour step `i` belongs to, if any: on its stop, from where it began until the Fact it stepped down from is taken up again. */
function detourOf(state: UntangleState, i: number): UntangleDetour | null {
  const step = state.steps[i];
  if (!step) return null;
  const mine = (state.detours ?? []).filter((d) => d.status === "inserted" && d.stop === step.stopKey && i >= d.at);
  for (const d of mine.reverse()) {
    const back = state.steps.findIndex((s, j) => j >= d.at && sameFact(s, d));
    if (back < 0 || i < back) return d;
  }
  return null;
}

/**
 * The lesson as one stack: a section per stop, holding its steps in order,
 * with a Detour as a block inside the stop it stepped down from. A go at
 * explaining the goal is a section of its own, where it was asked.
 */
export function lessonStack(state: UntangleState): StackSection[] {
  const route = currentRoute(state);
  const label = (key: string) => route.find((s) => s.key === key)?.label ?? key;
  const numbered = route.filter((s) => !state.dropped.includes(s.key) && !isDetourStop(state, s.key));
  const numberOf = (key: string) => {
    const at = numbered.findIndex((s) => s.key === key);
    return at < 0 ? null : at + 1;
  };
  const section = (key: string, entries: StackStop["entries"]): StackStop => ({
    kind: "stop",
    stopKey: key,
    label: label(key),
    n: numberOf(key),
    of: numbered.length,
    entries,
    ended: false,
    kept: [],
    movedOn: false,
    goDeeper: null,
  });
  const out: StackSection[] = [];
  const goalAt = (at: number) => {
    if ((state.goal ?? []).some((g) => g.afterStep === at)) out.push({ kind: "goal", at });
  };

  state.steps.forEach((step, i) => {
    goalAt(i);
    const entry: StackStep = { kind: "step", index: i };
    const last = out.at(-1);
    const host = last?.kind === "stop" ? last : null;
    const open = host?.entries.at(-1);
    const detour = detourOf(state, i);
    if (detour) {
      if (open?.kind === "detour" && open.stopKey === step.stopKey && open.backUpTo === null) return void open.steps.push(entry);
      const block: StackDetour = { kind: "detour", stopKey: step.stopKey, label: label(step.stopKey), need: detour.need, from: label(detour.stopKey), steps: [entry], backUpTo: null, kept: [], goDeeper: null };
      if (host?.stopKey === detour.stopKey) host.entries.push(block);
      else out.push(section(detour.stopKey, [block]));
      return;
    }
    if (host?.stopKey === step.stopKey) {
      if (open?.kind === "detour" && open.backUpTo === null) open.backUpTo = label(step.stopKey);
      return void host.entries.push(entry);
    }
    out.push(section(step.stopKey, [entry]));
  });
  goalAt(state.steps.length);

  out.forEach((s, k) => {
    if (s.kind !== "stop") return;
    s.ended = k < out.length - 1 || state.status === "closed";
    const own = s.entries.flatMap((e) => (e.kind === "step" ? [e.index] : []));
    s.kept = keptOn(state, s.stopKey, own);
    const lastOwn = own.at(-1);
    s.movedOn = lastOwn !== undefined && !!state.steps[lastOwn]!.movedOn;
    for (const e of s.entries) if (e.kind === "detour") e.kept = keptOn(state, e.stopKey, e.steps.map((d) => d.index));
  });
  // A stop may come round again in the stack, so go deeper sits at the last time it ended.
  const offered = new Set<string>();
  const goDeeperOf = (key: string, ended: boolean) => {
    const page = route.find((s) => s.key === key)?.goDeeper ?? null;
    if (!ended || !page || offered.has(key)) return null;
    offered.add(key);
    return page;
  };
  for (const s of out.toReversed()) {
    if (s.kind !== "stop") continue;
    s.goDeeper = goDeeperOf(s.stopKey, s.ended);
    for (const e of s.entries.toReversed()) if (e.kind === "detour") e.goDeeper = goDeeperOf(e.stopKey, e.backUpTo !== null);
  }
  return out;
}

/** A stop that just ended, for the stop-done moment: "Stop done · Fact kept · Next: …", or "Step down done · Back up to …". */
export type StopEnded = {
  stopKey: string;
  label: string;
  /** It was a Detour's stop. */
  stepDown: boolean;
  kept: string[];
  movedOn: boolean;
  /** What comes next: another stop, back up to the stop stepped down from, the goal in the learner's own words, or the close. */
  next: { kind: "stop" | "back-up"; label: string } | { kind: "goal" } | { kind: "close" };
};

/**
 * The pause after That's it or Move on anyway: what the stack shows until the
 * lesson moves on (the steps and goal goes there were, at the status it had),
 * and the stop that ended, if one did.
 */
export type Advance = { steps: number; goals: number; status: UntangleState["status"]; ended: StopEnded | null };

/**
 * Whether the move from `before` to `after` is one the page pauses on: the
 * live step landed (That's it) or was moved on, and something came after it.
 * Null otherwise: a miss goes straight on.
 */
export function advanceAfter(before: UntangleState, after: UntangleState): Advance | null {
  if (before.status !== "lesson") return null;
  const at = before.steps.length - 1;
  const was = before.steps[at];
  const now = after.steps[at];
  if (!was || !now || phaseOf(was) === "done" || phaseOf(now) !== "done") return null;
  const landed = now.judgement?.verdict === "it" && !now.asked && !now.lost && !now.reported && !now.movedOn;
  if (!landed && !now.movedOn) return null;
  const goals = before.goal?.length ?? 0;
  const goalNext = (after.goal?.length ?? 0) > goals;
  if (!after.steps[at + 1] && !goalNext && after.status !== "closed") return null;
  return { steps: at + 1, goals, status: before.status, ended: stopEnded(after, at, goalNext) };
}

/** The stop step `at` ended, if the lesson leaves it after that step. Going down into a Detour isn't a stop ending. */
function stopEnded(state: UntangleState, at: number, goalNext: boolean): StopEnded | null {
  const step = state.steps[at]!;
  const next = state.steps[at + 1];
  if (next && next.stopKey === step.stopKey) return null;
  if (next && (state.detours ?? []).some((d) => d.status === "inserted" && d.at === at + 1 && d.stop === next.stopKey)) return null;
  const route = currentRoute(state);
  const label = (key: string) => route.find((s) => s.key === key)?.label ?? key;
  const detour = detourOf(state, at);
  const own = state.steps.flatMap((s, i) => (i <= at && s.stopKey === step.stopKey ? [i] : []));
  return {
    stopKey: step.stopKey,
    label: label(step.stopKey),
    stepDown: !!detour,
    kept: keptOn(state, step.stopKey, own),
    movedOn: !!step.movedOn,
    next: next ? { kind: detour && next.stopKey === detour.stopKey ? "back-up" : "stop", label: label(next.stopKey) } : goalNext ? { kind: "goal" } : { kind: "close" },
  };
}

/** The Untangle as the stack shows it while an Advance holds: the steps and goal goes there were, at the status it had. */
export function heldBack(state: UntangleState, advance: Advance): UntangleState {
  return {
    ...state,
    steps: state.steps.slice(0, advance.steps),
    ...(state.goal ? { goal: state.goal.slice(0, advance.goals) } : {}),
    status: advance.status,
  };
}

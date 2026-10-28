/**
 * The Untangle engine: Broadly teaching a goal with no video. A reducer over
 * (state, event) → (next state, records to store), plus the model work the
 * state is waiting on. Every model call goes through the `UntangleTutor`
 * interface, so tests swap in the AI SDK's mock model and route handlers stay
 * thin glue: load the state, run the engine, persist.
 *
 * The flow: plan a Route → the learner confirms it (only then do its stops
 * join the outcome's region) → for each Fact on the Route, a hunch, the
 * teaching, a check → one teachable moment closes it. A check writes the Fact
 * taught and an evidence entry; it never moves Progress State. At the close
 * the Untangle offers at most engaged, and only the learner accepts.
 *
 * Everything the model is shown is assembled from the state alone, so a cold
 * resume teaches exactly as an unbroken session would.
 */
import type { Gut, Judgement, ProgressState, RouteFact, RouteStop, Teaching, TeachableMoment, Verdict } from "./schemas";

export type RouteVersion = { version: number; stops: RouteStop[] };

export type CheckAnswer = { answer: string; thinking: string; gut: Gut | null; dontKnow: boolean };
export type StepJudgement = Omit<Judgement, "verdict"> & { verdict: Verdict };

export type UntangleStep = {
  stopKey: string;
  factSlug: string;
  hunch: { prompt: string; answer: string | null };
  teaching: Teaching | null;
  check: CheckAnswer | null;
  judgement: StepJudgement | null;
};

/** Typed drafts, kept server-side for the step in hand (by its index) so a closed tab loses nothing. */
export type DraftField = "hunch" | "answer" | "thinking";
export type UntangleDrafts = { step: number; fields: Partial<Record<DraftField, string>> };

export type StepPhase ="hunch" | "teach" | "check" | "judging" | "done";

export type UntangleState = {
  id: string;
  outcomeId: string;
  outcomeLabel: string;
  status: "planning" | "context" | "lesson" | "closed";
  /** Versioned: the latest is the Route in force. */
  routes: RouteVersion[];
  confirmed: boolean;
  /** Stops the learner took off the Route; they stay on the map, shown "off the route". */
  dropped: string[];
  steps: UntangleStep[];
  moment: TeachableMoment | null;
  /** The learner's Progress State per concept key when the Untangle started. */
  held: Record<string, ProgressState>;
  /** Concepts already on the learner's map, so the Route reuses their keys. */
  known: { key: string; label: string }[];
  /** Set when the session's ceiling stopped it between steps; any event clears it. */
  stoppedFor: "ceiling" | null;
  /** The learner's answer to the close's offer. Only they move Progress State. */
  offerSettled: "accepted" | "declined" | null;
};

export type UntangleEvent =
  | { type: "start" }
  | { type: "route-planned"; stops: RouteStop[] }
  | { type: "confirm-route"; dropped?: string[] }
  | { type: "hunch"; text: string }
  | { type: "taught"; teaching: Teaching }
  | { type: "answer"; answer: string; thinking: string; gut: Gut | null; dontKnow?: boolean }
  | { type: "judged"; judgement: Judgement }
  | { type: "moment-written"; moment: TeachableMoment }
  /** The learner accepts or declines the offer made at the close. */
  | { type: "settle-offer"; accepted: boolean }
  /** Take up whatever model work is pending (after a ceiling stop or a failed call). */
  | { type: "resume" };

/** Evidence for one Fact, in the shape practice shares. An Untangle check is always recent, so never unprompted. */
export type FactEvidence = {
  factSlug: string;
  stopKey: string;
  outcomeId: string;
  mode: "recall" | "discrimination" | "composition";
  verdict: Verdict;
  gut: Gut | null;
  hintRung: 0 | 1 | 2 | 3;
  recent: boolean;
  cameToMindUnprompted: boolean;
  misconception: string | null;
};

/** What the route handler stores, in order. */
export type UntangleStore =
  | { kind: "join-region"; stops: RouteStop[] }
  | { kind: "keep-fact"; stopKey: string; fact: RouteFact }
  | { kind: "write-evidence"; evidence: FactEvidence };

export type UntangleWork = "plan-route" | "teach-step" | "judge" | "write-moment";

/** Everything a model call sees, built from the state alone. Fixed parts first. */
export type UntangleContext = {
  goal: string;
  known: { key: string; label: string; held: ProgressState }[];
  route: { key: string; label: string; why: string; status: StopStatus; facts: string[] }[];
  current: { stop: { key: string; label: string; definition: string }; fact: RouteFact; hunchAnswer: string | null; teaching: Teaching | null; check: CheckAnswer | null } | null;
  factsKept: { stopKey: string; statement: string }[];
  evidence: { factSlug: string; verdict: Verdict; gut: Gut | null }[];
  openWrongIdeas: string[];
  /** The last few steps, word for word. */
  recent: { fact: string; hunch: string; hunchAnswer: string | null; question: string | null; answer: string | null; thinking: string | null; verdict: Verdict | null }[];
};

/** The model, as an Untangle needs it. */
export type UntangleTutor = {
  planRoute(ctx: UntangleContext): Promise<RouteStop[]>;
  teachStep(ctx: UntangleContext): Promise<Teaching>;
  judge(ctx: UntangleContext): Promise<Judgement>;
  teachableMoment(ctx: UntangleContext): Promise<TeachableMoment>;
};

const RECENT_STEPS = 3;
const HELD_RANK: Record<ProgressState, number> = { "not-yet": 0, "in-view": 1, engaged: 2, demonstrated: 3 };

export function startUntangle(input: Pick<UntangleState, "id" | "outcomeId" | "outcomeLabel" | "held" | "known">): UntangleState {
  return { ...input, status: "planning", routes: [], confirmed: false, dropped: [], steps: [], moment: null, stoppedFor: null, offerSettled: null };
}

export function currentRoute(state: UntangleState): RouteStop[] {
  return state.routes.at(-1)?.stops ?? [];
}

export function phaseOf(step: UntangleStep): StepPhase {
  if (step.hunch.answer === null) return "hunch";
  if (!step.teaching) return "teach";
  if (!step.check) return "check";
  if (!step.judgement) return "judging";
  return "done";
}

/** The step the learner is on (the latest one), with its phase. The current stop is worked out from it. */
export function currentStep(state: UntangleState): (UntangleStep & { phase: StepPhase }) | null {
  const step = state.steps.at(-1);
  return step ? { ...step, phase: phaseOf(step) } : null;
}

/** The Facts still to teach, in Route order: stops not dropped and not already demonstrated. */
function schedule(state: UntangleState): { stop: RouteStop; fact: RouteFact }[] {
  const done = new Set(state.steps.map((s) => `${s.stopKey}/${s.factSlug}`));
  return currentRoute(state)
    .filter((stop) => !state.dropped.includes(stop.key) && state.held[stop.key] !== "demonstrated")
    .flatMap((stop) => stop.facts.map((fact) => ({ stop, fact })))
    .filter(({ stop, fact }) => !done.has(`${stop.key}/${fact.slug}`));
}

/** Keys and slugs unique, premises only on earlier Facts of the Route. */
function cleanRoute(stops: RouteStop[]): RouteStop[] {
  const keys = new Set<string>();
  const slugs = new Set<string>();
  const out: RouteStop[] = [];
  for (const stop of stops) {
    if (keys.has(stop.key)) continue;
    keys.add(stop.key);
    const facts = stop.facts.filter((f) => !slugs.has(f.slug)).map((f) => {
      const premises = [...new Set(f.premises)].filter((p) => slugs.has(p));
      slugs.add(f.slug);
      return { ...f, premises };
    });
    if (facts.length) out.push({ ...stop, facts });
  }
  return out;
}

function openNext(state: UntangleState): UntangleState {
  const next = schedule(state)[0];
  if (!next) return state;
  const step: UntangleStep = {
    stopKey: next.stop.key,
    factSlug: next.fact.slug,
    hunch: { prompt: next.fact.hunch, answer: null },
    teaching: null,
    check: null,
    judgement: null,
  };
  return { ...state, steps: [...state.steps, step] };
}

function withCurrent(state: UntangleState, patch: Partial<UntangleStep>): UntangleState {
  const steps = [...state.steps];
  steps[steps.length - 1] = { ...steps[steps.length - 1]!, ...patch };
  return { ...state, steps };
}

function judgedStep(state: UntangleState, judgement: StepJudgement): { state: UntangleState; stores: UntangleStore[] } {
  const step = state.steps.at(-1)!;
  const fact = currentRoute(state).find((s) => s.key === step.stopKey)?.facts.find((f) => f.slug === step.factSlug);
  const next = openNext(withCurrent(state, { judgement }));
  const stores: UntangleStore[] = [];
  if (fact) stores.push({ kind: "keep-fact", stopKey: step.stopKey, fact });
  stores.push({
    kind: "write-evidence",
    evidence: {
      factSlug: step.factSlug,
      stopKey: step.stopKey,
      outcomeId: state.outcomeId,
      mode: "recall",
      verdict: judgement.verdict,
      gut: step.check?.gut ?? null,
      hintRung: 0,
      recent: true,
      cameToMindUnprompted: false,
      misconception: judgement.misconception,
    },
  });
  return { state: next, stores };
}

/**
 * A re-route only adds: the new plan's stops lead, in its order, and every
 * stop it leaves out stays on the Route, shown "off the route". Once the
 * Route is confirmed, only the stops new to it join the region.
 */
function reroute(state: UntangleState, planned: RouteStop[]): { state: UntangleState; stores: UntangleStore[] } {
  const before = currentRoute(state);
  const plannedKeys = new Set(planned.map((s) => s.key));
  const left = before.filter((s) => !plannedKeys.has(s.key));
  const stops = cleanRoute([...planned, ...left]);
  const dropped = [...new Set([...state.dropped.filter((k) => !plannedKeys.has(k)), ...left.map((s) => s.key)])];
  const added = stops.filter((s) => !before.some((b) => b.key === s.key));
  let next: UntangleState = { ...state, routes: [...state.routes, { version: state.routes.length + 1, stops }], dropped };
  if (!state.confirmed || !added.length) return { state: next, stores: [] };
  // A lesson waiting on its next step (every Fact so far done) picks up on the new stops.
  if (currentStep(next)?.phase === "done") next = openNext(next);
  return { state: next, stores: [{ kind: "join-region", stops: added }] };
}

const unchanged = (state: UntangleState) => ({ state, stores: [] as UntangleStore[] });

export function reduce(state: UntangleState, event: UntangleEvent): { state: UntangleState; stores: UntangleStore[] } {
  const step = currentStep(state);
  switch (event.type) {
    case "start":
    case "resume":
      return unchanged(state);
    case "route-planned": {
      if (state.status === "closed") return unchanged(state);
      const stops = cleanRoute(event.stops);
      if (!stops.length) return unchanged(state);
      if (state.status === "planning") return unchanged({ ...state, status: "context", routes: [...state.routes, { version: 1, stops }] });
      return reroute(state, stops);
    }
    case "confirm-route": {
      if (state.status !== "context") return unchanged(state);
      const route = currentRoute(state);
      const dropped = [...new Set([...state.dropped, ...(event.dropped ?? [])])].filter((k) => route.some((s) => s.key === k));
      const joined = route.filter((s) => !dropped.includes(s.key));
      if (!joined.length) return unchanged(state);
      const next = openNext({ ...state, status: "lesson", confirmed: true, dropped });
      return { state: next, stores: [{ kind: "join-region", stops: joined }] };
    }
    case "hunch":
      if (state.status !== "lesson" || step?.phase !== "hunch") return unchanged(state);
      return unchanged(withCurrent(state, { hunch: { ...step.hunch, answer: event.text.trim() } }));
    case "taught":
      if (step?.phase !== "teach") return unchanged(state);
      return unchanged(withCurrent(state, { teaching: event.teaching }));
    case "answer": {
      if (step?.phase !== "check") return unchanged(state);
      const check: CheckAnswer = { answer: event.answer.trim(), thinking: event.thinking.trim(), gut: event.gut, dontKnow: !!event.dontKnow };
      const answered = withCurrent(state, { check });
      if (!check.dontKnow) return unchanged(answered);
      return judgedStep(answered, { verdict: "edge", held: [], missing: [], creditedMove: null, misconception: null, reply: "" });
    }
    case "judged":
      if (step?.phase !== "judging") return unchanged(state);
      return judgedStep(state, event.judgement);
    case "moment-written":
      if (state.status !== "lesson" || pendingWork(state) !== "write-moment") return unchanged(state);
      return unchanged({ ...state, status: "closed", moment: event.moment });
    case "settle-offer":
      if (state.offerSettled || !offerAtClose(state)) return unchanged(state);
      return unchanged({ ...state, offerSettled: event.accepted ? "accepted" : "declined" });
  }
}

/** The model work the state is waiting on, if any. */
export function pendingWork(state: UntangleState): UntangleWork | null {
  if (state.status === "planning") return "plan-route";
  if (state.status !== "lesson") return null;
  const step = currentStep(state);
  if (step?.phase === "teach") return "teach-step";
  if (step?.phase === "judging") return "judge";
  if (step?.phase === "done" && !schedule(state).length && !state.moment) return "write-moment";
  return null;
}

export type StopStatus = "taught" | "here" | "ahead" | "held" | "off";

/** Where a stop stands. The current stop is worked out from the latest step, so the Route never disagrees with what was done. */
export function stopStatus(state: UntangleState, key: string): StopStatus {
  if (state.dropped.includes(key)) return "off";
  if (state.held[key] === "demonstrated") return "held";
  const step = state.steps.at(-1);
  if (step && step.stopKey === key && phaseOf(step) !== "done") return "here";
  if (state.steps.some((s) => s.stopKey === key && s.judgement)) return "taught";
  return "ahead";
}

export function untangleContext(state: UntangleState): UntangleContext {
  const route = currentRoute(state);
  const step = state.steps.at(-1);
  const stopOf = (key: string) => route.find((s) => s.key === key);
  const factOf = (s: UntangleStep) => stopOf(s.stopKey)?.facts.find((f) => f.slug === s.factSlug);
  const currentStop = step && stopOf(step.stopKey);
  const currentFact = step && factOf(step);
  return {
    goal: state.outcomeLabel,
    known: state.known.map((k) => ({ ...k, held: state.held[k.key] ?? "not-yet" })),
    route: route.map((s) => ({
      key: s.key,
      label: s.label,
      why: s.why,
      status: stopStatus(state, s.key),
      facts: s.facts.map((f) => f.statement),
    })),
    current:
      step && currentStop && currentFact && phaseOf(step) !== "done"
        ? {
            stop: { key: currentStop.key, label: currentStop.label, definition: currentStop.definition },
            fact: currentFact,
            hunchAnswer: step.hunch.answer,
            teaching: step.teaching,
            check: step.check,
          }
        : null,
    factsKept: state.steps.flatMap((s) => (s.judgement && factOf(s) ? [{ stopKey: s.stopKey, statement: factOf(s)!.statement }] : [])),
    evidence: state.steps.flatMap((s) => (s.judgement ? [{ factSlug: s.factSlug, verdict: s.judgement.verdict, gut: s.check?.gut ?? null }] : [])),
    openWrongIdeas: [...new Set(state.steps.flatMap((s) => (s.judgement?.misconception ? [s.judgement.misconception] : [])))],
    recent: state.steps
      .filter((s) => s.judgement)
      .slice(-RECENT_STEPS)
      .map((s) => ({
        fact: factOf(s)?.statement ?? s.factSlug,
        hunch: s.hunch.prompt,
        hunchAnswer: s.hunch.answer,
        question: s.teaching?.check.question ?? null,
        answer: s.check?.answer ?? null,
        thinking: s.check?.thinking || null,
        verdict: s.judgement?.verdict ?? null,
      })),
  };
}

async function perform(work: UntangleWork, tutor: UntangleTutor, ctx: UntangleContext): Promise<UntangleEvent> {
  switch (work) {
    case "plan-route":
      return { type: "route-planned", stops: await tutor.planRoute(ctx) };
    case "teach-step":
      return { type: "taught", teaching: await tutor.teachStep(ctx) };
    case "judge":
      return { type: "judged", judgement: await tutor.judge(ctx) };
    case "write-moment":
      return { type: "moment-written", moment: await tutor.teachableMoment(ctx) };
  }
}

/**
 * Apply one event, then take every model step the state is waiting on until
 * it waits on the learner. `mayContinue` is checked before each model step
 * (between steps, never mid-step); when it says no, the session stops there
 * and a later `resume` picks it up.
 */
export async function runUntangle(
  state: UntangleState,
  event: UntangleEvent,
  deps: { tutor: UntangleTutor; mayContinue?: () => Promise<boolean> },
): Promise<{ state: UntangleState; stores: UntangleStore[] }> {
  const first = reduce(state, event);
  let next = first.state === state ? state : { ...first.state, stoppedFor: null };
  if (event.type === "resume" || event.type === "start") next = { ...next, stoppedFor: null };
  const stores = [...first.stores];
  for (let work = pendingWork(next); work; work = pendingWork(next)) {
    if (deps.mayContinue && !(await deps.mayContinue())) return { state: { ...next, stoppedFor: "ceiling" }, stores };
    const r = reduce(next, await perform(work, deps.tutor, untangleContext(next)));
    if (r.state === next) break;
    next = r.state;
    stores.push(...r.stores);
  }
  return { state: next, stores };
}

/**
 * The model steps still ahead (a teaching and a check per Fact, then the
 * close), for admitting a later-day resume. Undefined before the Route is
 * planned: the whole session is still ahead.
 */
export function stepsLeft(state: UntangleState): number | undefined {
  if (state.status === "planning") return undefined;
  if (state.status === "closed") return 0;
  const step = currentStep(state);
  const here = !step ? 0 : step.phase === "hunch" || step.phase === "teach" ? 2 : step.phase === "done" ? 0 : 1;
  return schedule(state).length * 2 + here + (state.moment ? 0 : 1);
}

/** A resume on a later (UTC) day than the session's last activity is admitted again, for its remaining steps. */
export function needsReadmission(lastActivity: Date, now: Date): boolean {
  return lastActivity.toISOString().slice(0, 10) !== now.toISOString().slice(0, 10);
}

/** At the close: engaged, at most, for each stop taught that the learner doesn't already hold at engaged or beyond. */
export function offerAtClose(state: UntangleState): { to: "engaged"; stopKeys: string[] } | null {
  if (state.status !== "closed") return null;
  const taught = new Set(state.steps.filter((s) => s.judgement).map((s) => s.stopKey));
  const stopKeys = currentRoute(state)
    .map((s) => s.key)
    .filter((k) => taught.has(k) && HELD_RANK[state.held[k] ?? "not-yet"] < HELD_RANK.engaged);
  return stopKeys.length ? { to: "engaged", stopKeys } : null;
}

/**
 * The "where were we" line for a session picked up on a later day, written in
 * code from the state alone: the last Fact kept and the stop in hand.
 */
export function whereWereWe(state: UntangleState): string | null {
  if (state.status !== "lesson") return null;
  const route = currentRoute(state);
  const kept = state.steps.filter((s) => s.judgement).at(-1);
  const keptFact = kept && route.find((s) => s.key === kept.stopKey)?.facts.find((f) => f.slug === kept.factSlug);
  const step = currentStep(state);
  const stop = step && step.phase !== "done" ? route.find((s) => s.key === step.stopKey) : undefined;
  const next = stop ? (kept?.stopKey === stop.key ? `more on ${stop.label}` : stop.label) : null;
  if (keptFact && next) return `Where were we: you kept “${keptFact.statement}” Next, ${next}.`;
  if (keptFact) return `Where were we: you kept “${keptFact.statement}”`;
  return next ? `Where were we: next, ${next}.` : null;
}

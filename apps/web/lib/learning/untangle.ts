/**
 * The Untangle engine: Broadly teaching a goal with no video. A reducer over
 * (state, event) → (next state, records to store), plus the model work the
 * state is waiting on. Every model call goes through the `UntangleTutor`
 * interface, so tests swap in the AI SDK's mock model and route handlers stay
 * thin glue: load the state, run the engine, persist.
 *
 * The flow: (on Find your edge, a short Edge Finding first, whose located
 * edge is where the Route starts) → plan a Route → the learner confirms it (only then do its stops
 * join the outcome's region) → for each Fact on the Route, a hunch, the
 * teaching, a check → one teachable moment closes it. A check writes the Fact
 * taught and an evidence entry; it never moves Progress State. At the close
 * the Untangle offers at most engaged, and only the learner accepts.
 *
 * Everything the model is shown is assembled from the state alone, so a cold
 * resume teaches exactly as an unbroken session would.
 */
import { answerEdge, cleanEdgePlan, edgeDone, edgeEvidence, heldParts, locateParts, nextQuestion, startEdgeFinding, type EdgeFinding, type PartLocation } from "./edge-finding";
import type { ContrastRead, EdgePart, Gut, Judgement, ProgressState, RouteFact, RouteStop, Teaching, TeachableMoment, Verdict } from "./schemas";

export type RouteVersion = { version: number; stops: RouteStop[] };

export type CheckAnswer = { answer: string; thinking: string; gut: Gut | null; dontKnow: boolean };
export type StepJudgement = Omit<Judgement, "verdict"> & { verdict: Verdict };

/** One contrast question for a new wrong idea, the learner's answer, and the fix given on the spot. */
export type StepContrast = { question: string; answer: string | null; outcome: "broke" | "held" | null; fix: string | null };
/** The learner said they think they were right: Broadly re-reads the answer. Only the re-read can change the call. */
export type StepDispute = { status: "asked" | "kept" | "revised"; reply: string | null };

export type UntangleStep = {
  stopKey: string;
  factSlug: string;
  hunch: { prompt: string; answer: string | null };
  teaching: Teaching | null;
  check: CheckAnswer | null;
  judgement: StepJudgement | null;
  contrast?: StepContrast | null;
  dispute?: StepDispute;
};

/** Typed drafts, kept server-side for the step in hand (by its index) so a closed tab loses nothing. */
export type DraftField = "hunch" | "answer" | "thinking";
export type UntangleDrafts = { step: number; fields: Partial<Record<DraftField, string>> };

/**
 * A video outcome's Prerequisite or Coverage Gap the Untangle was opened to fill.
 * Named by its pocket key (plan + gap id). `back` is the moment in the video it
 * unlocks: "Back to 4:12, it'll land now".
 */
export type UntangleGap = {
  key: string;
  kind: "prerequisite" | "coverage";
  title: string;
  description: string;
  closureTarget: string;
  /** The concept the gap blocks, when it names one; the Route reuses it as a stop key. */
  conceptKey: string | null;
  back: { attachmentId: string; at: number } | null;
};

export type StepPhase = "hunch" | "teach" | "check" | "judging" | "contrast" | "contrast-reading" | "done";

export type UntangleState = {
  id: string;
  outcomeId: string;
  outcomeLabel: string;
  status: "finding" | "planning" | "context" | "lesson" | "closed";
  /** Find your edge: the Edge Finding run before the Route is planned. Absent on the other First Moves. */
  edge?: EdgeFinding | null;
  /** On a video outcome: the gaps this Untangle fills, the one tapped first leading. Absent on goal-first outcomes. */
  gaps?: UntangleGap[];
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
  /** After Straight to practice: the stops whose every Fact came to mind cold. The Route starts past them. */
  heldCold?: string[];
};

export type UntangleEvent =
  | { type: "start" }
  | { type: "edge-planned"; parts: EdgePart[] }
  /** An Edge Finding answer; `choice` null is "I don't know". */
  | { type: "edge-answer"; choice: number | null; thinking: string }
  /** Skip the rest of Edge Finding and plan the Route from what's located so far. */
  | { type: "edge-skip" }
  | { type: "route-planned"; stops: RouteStop[] }
  | { type: "confirm-route"; dropped?: string[] }
  | { type: "hunch"; text: string }
  | { type: "taught"; teaching: Teaching }
  | { type: "answer"; answer: string; thinking: string; gut: Gut | null; dontKnow?: boolean }
  | { type: "judged"; judgement: Judgement }
  /** The learner's answer to a contrast question. */
  | { type: "contrast-answer"; text: string }
  | { type: "contrast-read"; read: ContrastRead }
  /** "I think I'm right": asks for a re-read of the latest check, never overrides it. */
  | { type: "dispute" }
  | { type: "reread"; judgement: Judgement }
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
  /** An Edge Finding answer: it locates the edge and never counts toward the Demonstrated bar. */
  diagnostic?: boolean;
};

/** What the route handler stores, in order. */
export type UntangleStore =
  | { kind: "join-region"; stops: RouteStop[] }
  | { kind: "keep-fact"; stopKey: string; fact: RouteFact }
  | { kind: "write-evidence"; evidence: FactEvidence }
  /** A wrong idea came back after its contrast: it earns a Repair Activity. */
  | { kind: "open-repair"; stopKey: string; belief: string; activity: string };

export type UntangleWork = "find-edge" | "plan-route" | "teach-step" | "judge" | "read-contrast" | "reread" | "write-moment";

/** Everything a model call sees, built from the state alone. Fixed parts first. */
export type UntangleContext = {
  goal: string;
  /** The video outcome's gaps the Route is pre-filled from, the tapped one first. */
  gaps: { title: string; kind: UntangleGap["kind"]; description: string; closureTarget: string; conceptKey: string | null }[];
  known: { key: string; label: string; held: ProgressState }[];
  route: { key: string; label: string; why: string; status: StopStatus; facts: string[] }[];
  /** What Edge Finding located, per part, with the learner's answers. Empty on the other First Moves. */
  edge: (PartLocation & { answers: { question: string; chose: string; right: boolean | null; thinking: string }[] })[];
  current: {
    stop: { key: string; label: string; definition: string };
    fact: RouteFact;
    hunchAnswer: string | null;
    teaching: Teaching | null;
    check: CheckAnswer | null;
    /** Set while a contrast question is out: the wrong idea it sets against a case where it breaks. */
    contrast: { wrongIdea: string; question: string; answer: string | null } | null;
  } | null;
  /** The check the learner thinks was misread, while it waits for a re-read. */
  disputed: { fact: string; question: string; answer: string; thinking: string | null; verdict: Verdict; held: string[]; missing: string[]; reply: string } | null;
  factsKept: { stopKey: string; statement: string }[];
  evidence: { factSlug: string; verdict: Verdict; gut: Gut | null }[];
  openWrongIdeas: string[];
  /** The last few steps, word for word. */
  recent: { fact: string; hunch: string; hunchAnswer: string | null; question: string | null; answer: string | null; thinking: string | null; verdict: Verdict | null }[];
};

/** The model, as an Untangle needs it. */
export type UntangleTutor = {
  findEdge(ctx: UntangleContext): Promise<EdgePart[]>;
  planRoute(ctx: UntangleContext): Promise<RouteStop[]>;
  teachStep(ctx: UntangleContext): Promise<Teaching>;
  judge(ctx: UntangleContext): Promise<Judgement>;
  readContrast(ctx: UntangleContext): Promise<ContrastRead>;
  reread(ctx: UntangleContext): Promise<Judgement>;
  teachableMoment(ctx: UntangleContext): Promise<TeachableMoment>;
};

const RECENT_STEPS = 3;
const HELD_RANK: Record<ProgressState, number> = { "not-yet": 0, "in-view": 1, engaged: 2, demonstrated: 3 };

export function startUntangle(
  input: Pick<UntangleState, "id" | "outcomeId" | "outcomeLabel" | "held" | "known">,
  opts: { findEdge?: boolean; gaps?: UntangleGap[]; planned?: { stops: RouteStop[]; heldCold: string[] } } = {},
): UntangleState {
  if (opts.findEdge) return { ...startUntangle(input, { gaps: opts.gaps }), status: "finding", edge: startEdgeFinding() };
  // After Straight to practice: its planned Route, waiting for a yes, starting past what held cold.
  const planned = opts.planned && cleanRoute(opts.planned.stops);
  if (planned?.length) return { ...startUntangle(input), status: "context", routes: [{ version: 1, stops: planned }], heldCold: opts.planned!.heldCold };
  return { ...input, ...(opts.gaps?.length ? { gaps: opts.gaps } : {}), status: "planning", routes: [], confirmed: false, dropped: [], steps: [], moment: null, stoppedFor: null, offerSettled: null };
}

export function currentRoute(state: UntangleState): RouteStop[] {
  return state.routes.at(-1)?.stops ?? [];
}

export function phaseOf(step: UntangleStep): StepPhase {
  if (step.hunch.answer === null) return "hunch";
  if (!step.teaching) return "teach";
  if (!step.check) return "check";
  if (!step.judgement) return "judging";
  if (step.contrast && step.contrast.answer === null) return "contrast";
  if (step.contrast && !step.contrast.outcome) return "contrast-reading";
  return "done";
}

/** The step the learner is on (the latest one), with its phase. The current stop is worked out from it. */
export function currentStep(state: UntangleState): (UntangleStep & { phase: StepPhase }) | null {
  const step = state.steps.at(-1);
  return step ? { ...step, phase: phaseOf(step) } : null;
}

/** Parts Edge Finding found the learner already holds. The Route starts past them. */
export function foundKeys(state: UntangleState): string[] {
  const edge = state.edge ? locateParts(state.edge).filter((p) => p.located === "holds").map((p) => p.key) : [];
  return [...edge, ...(state.heldCold ?? [])];
}

/** The Facts still to teach, in Route order: stops not dropped, not already demonstrated, not found held by Edge Finding. */
function schedule(state: UntangleState): { stop: RouteStop; fact: RouteFact }[] {
  const done = new Set(state.steps.map((s) => `${s.stopKey}/${s.factSlug}`));
  const found = foundKeys(state);
  return currentRoute(state)
    .filter((stop) => !state.dropped.includes(stop.key) && state.held[stop.key] !== "demonstrated" && !found.includes(stop.key))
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

/** Wrong ideas match loosely: case, spacing and end punctuation aside. */
const norm = (t: string) => t.toLowerCase().replace(/\s+/g, " ").replace(/[.!?;:,]+$/, "").trim();
const sameIdea = (a: string | null | undefined, b: string) => !!a && norm(a) === norm(b);

/**
 * A verdict as the learner sees it. Partly always splits what held from what
 * didn't, so a Partly with nothing held is Not quite and one with nothing
 * missing is That's it. A quote of their thinking stays only if it is theirs.
 */
function settle(raw: Judgement, check: CheckAnswer | null): StepJudgement {
  let verdict: Verdict = raw.verdict;
  if (verdict === "partly" && !raw.held.length) verdict = "notquite";
  else if (verdict === "partly" && !raw.missing.length) verdict = "it";
  const said = norm(`${check?.answer ?? ""} \n ${check?.thinking ?? ""}`);
  const quote = raw.quote?.trim() && said.includes(norm(raw.quote)) ? raw.quote.trim() : null;
  return { ...raw, verdict, quote, misconception: raw.misconception?.trim() || null };
}

function evidenceFor(state: UntangleState, step: UntangleStep, verdict: Verdict, misconception: string | null): UntangleStore {
  return {
    kind: "write-evidence",
    evidence: {
      factSlug: step.factSlug,
      stopKey: step.stopKey,
      outcomeId: state.outcomeId,
      mode: "recall",
      verdict,
      gut: step.check?.gut ?? null,
      hintRung: 0,
      recent: true,
      cameToMindUnprompted: false,
      misconception,
    },
  };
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

/** Edge Finding's answers, as Facts kept and evidence on the stops that joined. Written once the Route is confirmed, so nothing lands uninvited. */
function edgeStores(state: UntangleState, joined: RouteStop[]): UntangleStore[] {
  if (!state.edge) return [];
  const on = new Set(joined.map((s) => s.key));
  return edgeEvidence(state.edge)
    .filter((e) => on.has(e.partKey))
    .flatMap(({ partKey, fact, verdict }): UntangleStore[] => [
      { kind: "keep-fact", stopKey: partKey, fact },
      {
        kind: "write-evidence",
        evidence: {
          factSlug: fact.slug,
          stopKey: partKey,
          outcomeId: state.outcomeId,
          mode: "discrimination",
          verdict,
          gut: null,
          hintRung: 0,
          recent: false,
          cameToMindUnprompted: false,
          misconception: null,
          diagnostic: true,
        },
      },
    ]);
}

/** The current step is settled: keep its Fact, write its evidence (with the wrong idea, if still open), and open the next. */
function finishStep(state: UntangleState, misconception: string | null, extra: UntangleStore[] = []): { state: UntangleState; stores: UntangleStore[] } {
  const step = state.steps.at(-1)!;
  const fact = currentRoute(state).find((s) => s.key === step.stopKey)?.facts.find((f) => f.slug === step.factSlug);
  const stores: UntangleStore[] = [];
  if (fact) stores.push({ kind: "keep-fact", stopKey: step.stopKey, fact });
  stores.push(...extra, evidenceFor(state, step, step.judgement!.verdict, misconception));
  return { state: openNext(state), stores };
}

/**
 * A verdict arrives. A new wrong idea gets one contrast question before the
 * step closes; a wrong idea seen once before earns a Repair Activity instead.
 */
function judgedStep(state: UntangleState, raw: Judgement): { state: UntangleState; stores: UntangleStore[] } {
  const step = state.steps.at(-1)!;
  const judgement = settle(raw, step.check);
  const judged = withCurrent(state, { judgement });
  const idea = judgement.misconception;
  if (!idea) return finishStep(judged, null);
  const before = state.steps.slice(0, -1).filter((s) => sameIdea(s.judgement?.misconception, idea));
  const question = judgement.contrast?.trim();
  if (!before.length && question) return unchanged(withCurrent(judged, { contrast: { question, answer: null, outcome: null, fix: null } }));
  if (before.length !== 1) return finishStep(judged, idea);
  const activity = judgement.repair?.trim() || before[0]!.contrast?.fix || `Set "${idea}" against a few cases of your own and see where it gives way.`;
  return finishStep(judged, idea, [{ kind: "open-repair", stopKey: step.stopKey, belief: idea, activity }]);
}

/** The check a dispute may be about: the latest one judged, not already landed or disputed, before the learner moves on. */
export function disputable(state: UntangleState): number | null {
  if (state.status !== "lesson" && state.status !== "closed") return null;
  const i = state.steps.findLastIndex((s) => s.judgement);
  const step = state.steps[i];
  if (!step || phaseOf(step) !== "done" || step.dispute || step.check?.dontKnow) return null;
  if (step.judgement!.verdict !== "partly" && step.judgement!.verdict !== "notquite") return null;
  const later = state.steps.slice(i + 1);
  if (later.length > 1 || later.some((s) => s.hunch.answer !== null)) return null;
  return i;
}

function patchStep(state: UntangleState, i: number, patch: Partial<UntangleStep>): UntangleState {
  const steps = [...state.steps];
  steps[i] = { ...steps[i]!, ...patch };
  return { ...state, steps };
}

const asked = (state: UntangleState) => state.steps.findIndex((s) => s.dispute?.status === "asked");

const unchanged = (state: UntangleState) => ({ state, stores: [] as UntangleStore[] });

export function reduce(state: UntangleState, event: UntangleEvent): { state: UntangleState; stores: UntangleStore[] } {
  const step = currentStep(state);
  switch (event.type) {
    case "start":
    case "resume":
      return unchanged(state);
    case "edge-planned": {
      if (state.status !== "finding" || !state.edge || state.edge.parts) return unchanged(state);
      const edge = { ...state.edge, parts: cleanEdgePlan(event.parts) };
      return unchanged({ ...state, edge, status: edgeDone(edge) ? "planning" : "finding" });
    }
    case "edge-answer": {
      if (state.status !== "finding" || !state.edge) return unchanged(state);
      const edge = answerEdge(state.edge, event.choice, event.thinking);
      if (edge === state.edge) return unchanged(state);
      return unchanged({ ...state, edge, status: edgeDone(edge) ? "planning" : "finding" });
    }
    case "edge-skip":
      if (state.status !== "finding" || !state.edge?.parts) return unchanged(state);
      return unchanged({ ...state, edge: { ...state.edge, skipped: true }, status: "planning" });
    case "route-planned": {
      if (state.status === "closed" || state.status === "finding") return unchanged(state);
      // The parts Edge Finding found held lead the first Route, so it starts at the edge with them in view.
      const planned = new Set(event.stops.map((s) => s.key));
      const found = state.status === "planning" && state.edge ? heldParts(state.edge).filter((s) => !planned.has(s.key)) : [];
      const stops = cleanRoute([...found, ...event.stops]);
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
      return { state: next, stores: [{ kind: "join-region", stops: joined }, ...edgeStores(next, joined)] };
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
      return finishStep(withCurrent(answered, { judgement: { verdict: "edge", held: [], missing: [], creditedMove: null, misconception: null, reply: "", quote: null } }), null);
    }
    case "judged":
      if (step?.phase !== "judging") return unchanged(state);
      return judgedStep(state, event.judgement);
    case "contrast-answer":
      if (step?.phase !== "contrast" || !event.text.trim()) return unchanged(state);
      return unchanged(withCurrent(state, { contrast: { ...step.contrast!, answer: event.text.trim() } }));
    case "contrast-read": {
      if (step?.phase !== "contrast-reading") return unchanged(state);
      const settled = withCurrent(state, { contrast: { ...step.contrast!, outcome: event.read.broke ? "broke" : "held", fix: event.read.fix } });
      return finishStep(settled, event.read.broke ? null : step.judgement!.misconception);
    }
    case "dispute": {
      const i = disputable(state);
      return unchanged(i === null ? state : patchStep(state, i, { dispute: { status: "asked", reply: null } }));
    }
    case "reread": {
      const i = asked(state);
      if (i < 0) return unchanged(state);
      const was = state.steps[i]!;
      const again = settle(event.judgement, was.check);
      if (again.verdict === was.judgement!.verdict) return unchanged(patchStep(state, i, { dispute: { status: "kept", reply: again.reply } }));
      const next = patchStep(state, i, { judgement: { ...again, contrast: null, repair: null }, dispute: { status: "revised", reply: again.reply } });
      return { state: next, stores: [evidenceFor(next, was, again.verdict, again.misconception)] };
    }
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
  if (state.status === "finding") return state.edge && !state.edge.parts ? "find-edge" : null;
  if (state.status === "planning") return "plan-route";
  if (asked(state) >= 0) return "reread";
  if (state.status !== "lesson") return null;
  const step = currentStep(state);
  if (step?.phase === "teach") return "teach-step";
  if (step?.phase === "judging") return "judge";
  if (step?.phase === "contrast-reading") return "read-contrast";
  if (step?.phase === "done" && !schedule(state).length && !state.moment) return "write-moment";
  return null;
}

/** "found": Edge Finding showed the learner already holds it, so teaching starts past it. */
export type StopStatus = "taught" | "here" | "ahead" | "held" | "found" | "off";

/** Where a stop stands. The current stop is worked out from the latest step, so the Route never disagrees with what was done. */
export function stopStatus(state: UntangleState, key: string): StopStatus {
  if (state.dropped.includes(key)) return "off";
  if (state.held[key] === "demonstrated") return "held";
  if (foundKeys(state).includes(key)) return "found";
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
    gaps: (state.gaps ?? []).map(({ title, kind, description, closureTarget, conceptKey }) => ({ title, kind, description, closureTarget, conceptKey })),
    known: state.known.map((k) => ({ ...k, held: state.held[k.key] ?? "not-yet" })),
    route: route.map((s) => ({
      key: s.key,
      label: s.label,
      why: s.why,
      status: stopStatus(state, s.key),
      facts: s.facts.map((f) => f.statement),
    })),
    edge: edgeContext(state.edge),
    current:
      step && currentStop && currentFact && phaseOf(step) !== "done"
        ? {
            stop: { key: currentStop.key, label: currentStop.label, definition: currentStop.definition },
            fact: currentFact,
            hunchAnswer: step.hunch.answer,
            teaching: step.teaching,
            check: step.check,
            contrast:
              step.contrast && step.judgement?.misconception
                ? { wrongIdea: step.judgement.misconception, question: step.contrast.question, answer: step.contrast.answer }
                : null,
          }
        : null,
    disputed: disputedContext(state, factOf),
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

function edgeContext(edge: EdgeFinding | null | undefined): UntangleContext["edge"] {
  if (!edge?.parts) return [];
  return locateParts(edge).map((loc) => {
    const part = edge.parts!.find((p) => p.key === loc.key)!;
    const answers = edge.answers.flatMap((a) => {
      const q = a.partKey === loc.key ? part.questions.find((q) => q.factSlug === a.factSlug) : undefined;
      if (!q) return [];
      return [{ question: q.question, chose: a.choice === null ? "I don't know" : (q.options[a.choice] ?? ""), right: a.choice === null ? null : a.choice === q.answer, thinking: a.thinking }];
    });
    return { ...loc, answers };
  });
}

/** The Edge Finding question being asked, if any. */
export function edgeQuestion(state: UntangleState) {
  return state.status === "finding" && state.edge ? nextQuestion(state.edge) : null;
}

function disputedContext(state: UntangleState, factOf: (s: UntangleStep) => RouteFact | undefined): UntangleContext["disputed"] {
  const s = state.steps[asked(state)];
  if (!s?.judgement || !s.check) return null;
  const j = s.judgement;
  return {
    fact: factOf(s)?.statement ?? s.factSlug,
    question: s.teaching?.check.question ?? "",
    answer: s.check.answer,
    thinking: s.check.thinking || null,
    verdict: j.verdict,
    held: j.held,
    missing: j.missing,
    reply: j.reply,
  };
}

async function perform(work: UntangleWork, tutor: UntangleTutor, ctx: UntangleContext): Promise<UntangleEvent> {
  switch (work) {
    case "find-edge":
      return { type: "edge-planned", parts: await tutor.findEdge(ctx) };
    case "plan-route":
      return { type: "route-planned", stops: await tutor.planRoute(ctx) };
    case "teach-step":
      return { type: "taught", teaching: await tutor.teachStep(ctx) };
    case "judge":
      return { type: "judged", judgement: await tutor.judge(ctx) };
    case "read-contrast":
      return { type: "contrast-read", read: await tutor.readContrast(ctx) };
    case "reread":
      return { type: "reread", judgement: await tutor.reread(ctx) };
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
  if (state.status === "finding" || state.status === "planning") return undefined;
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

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
 * teaching, a check → the learner explains the goal in their own words (a
 * Fact the explanation misses is reopened, then it's asked again) → one
 * teachable moment closes it. A check writes the Fact
 * taught and an evidence entry; it never moves Progress State. At the close
 * the Untangle offers at most engaged, and only the learner accepts.
 *
 * What comes next is never decided here: once a step settles (or the learner
 * sets it aside), the reducer asks the teaching policy (./teaching-policy.ts),
 * which re-teaches a Fact that hasn't landed from a new angle and moves on
 * only when it lands or the learner chooses Move on anyway. When the policy
 * steps down to a foundation, the planner is asked for that one stop, which
 * goes in before the current one (add-only, like a re-route) and joins the
 * region tagged as a detour, unless the learner already holds it.
 *
 * Everything the model is shown is assembled from the state alone, so a cold
 * resume teaches exactly as an unbroken session would.
 */
import { answerEdge, cleanEdgePlan, edgeDone, edgeEvidence, heldParts, locateParts, nextQuestion, startEdgeFinding, type EdgeFinding, type PartLocation } from "./edge-finding";
import type { z } from "zod";
import { anglesTaught, untangleFactModels, type FactModels } from "./learner-model";
import { ANGLE_ORDER, anglesForOrder, fallbackAngle, GOAL_EXPLAINS, LOST_ANGLE_ORDER, nextMove, PLAY_ANGLE, type Move, type PolicyInput } from "./teaching-policy";
import { distinctWrongIdeas, looseText, sameWrongIdea } from "./wrong-idea";
import { NO_SOURCES } from "./grounding";
import type { OutcomeStatementView } from "./outcome-statement";
import { callFromPick, choiceSet, contrastSet, MAX_OPTIONS, MIN_OPTIONS, openCheck } from "./options";
import type {
  BloomLevel,
  checkAnswer,
  ContrastQuestion,
  ContrastRead,
  EdgePart,
  factEvidence,
  Gut,
  GoalRead,
  Judgement,
  LearnerAsk,
  LearnerControl,
  NextPlan,
  PickRead,
  ProblemAbout,
  ProblemReason,
  UntangleJudgement,
  ProgressState,
  RouteFact,
  RouteSources,
  routeVersion,
  RouteStop,
  storedJudgement,
  TaughtTeaching,
  Teaching,
  TeachingWords,
  TeachingAngle,
  TeachableMoment,
  untangleGap,
  untangleState,
  untangleStep,
  Verdict,
} from "./schemas";

export type RouteVersion = z.infer<typeof routeVersion>;

export type CheckAnswer = z.infer<typeof checkAnswer>;
export type StepJudgement = z.infer<typeof storedJudgement>;

/** One contrast question for a new wrong idea, the learner's answer, and the fix given on the spot. */
export type StepContrast = NonNullable<UntangleStep["contrast"]>;

export type UntangleStep = z.infer<typeof untangleStep>;

/** Typed drafts, kept server-side for the step in hand (by its index) so a closed tab loses nothing. */
export type DraftField = "hunch" | "answer" | "thinking";
export type UntangleDrafts = { step: number; fields: Partial<Record<DraftField, string>> };

/**
 * A video outcome's Prerequisite or Coverage Gap the Untangle was opened to fill.
 * Named by its pocket key (plan + gap id). `back` is the moment in the video it
 * unlocks: "Back to 4:12, it'll land now".
 */
export type UntangleGap = z.infer<typeof untangleGap>;

/** `contrast-writing`: a wrong pick recorded a new wrong idea, and its contrast question (with options) is being written. */
export type StepPhase = "hunch" | "teach" | "check" | "judging" | "contrast-writing" | "contrast" | "contrast-reading" | "done";

export type UntangleState = z.infer<typeof untangleState>;

export type UntangleEvent =
  | { type: "start" }
  | { type: "edge-planned"; parts: EdgePart[] }
  /** An Edge Finding answer; `choice` null is "I don't know". */
  | { type: "edge-answer"; choice: number | null; thinking: string }
  /** Skip the rest of Edge Finding and plan the Route from what's located so far. */
  | { type: "edge-skip" }
  /** `sources`: what the Route's search found, kept for its Detours. No stops: nothing stood on solid ground. */
  | { type: "route-planned"; stops: RouteStop[]; sources?: RouteSources }
  /** The foundation stop for the detour being planned; `landed`: concept keys the learner has already landed, in any outcome. */
  /** `sources`: the stored pages, with any a Detour's own search added. */
  | { type: "detour-planned"; stop: RouteStop; landed?: string[]; sources?: RouteSources }
  | { type: "confirm-route"; dropped?: string[] }
  /** A hunch: typed, or on a hunch with options the 0-based guess picked (null for "I don't know"). */
  | { type: "hunch"; text: string; pick?: number | null }
  | { type: "taught"; teaching: TaughtTeaching }
  /** An answer to the check. On a check with options, `pick` is the 0-based option picked, or null for "I don't know". */
  | { type: "answer"; answer: string; thinking: string; gut: Gut | null; dontKnow?: boolean; pick?: number | null }
  | { type: "judged"; judgement: UntangleJudgement }
  /** The judge's read of the thinking beside a pick. */
  | { type: "pick-judged"; read: PickRead }
  /** The learner's answer to a contrast question: typed, or on one with options the 0-based pick (null for "I don't know") and the thinking beside it. */
  | { type: "contrast-answer"; text: string; pick?: number | null; thinking?: string }
  /** The contrast question for a wrong idea a pick showed, with its options and fix. */
  | { type: "contrast-written"; contrast: ContrastQuestion }
  /** The planning call after a miss: the angle it proposes and what the learner seems to believe. */
  | { type: "next-planned"; plan: NextPlan }
  | { type: "contrast-read"; read: ContrastRead }
  /**
   * Instead of answering the check: Explain it differently, Show me an example
   * Let me play with it or I'm lost (a re-teach follows), or Move on anyway (the Fact stays shaky).
   */
  | { type: "control"; control: LearnerControl }
  /**
   * Report a problem with step `step`'s check or teaching. Stored for the
   * owner; never changes a verdict. On the live check, it sets the check aside
   * with no evidence and a fresh check on the same Fact follows.
   */
  | { type: "report"; step: number; about: ProblemAbout; reason: ProblemReason; note: string }
  /** Before the close: the learner explains the goal in their own words. */
  | { type: "explain-goal"; text: string }
  /** Instead of explaining the goal, the learner chooses to stop: the Untangle closes. */
  | { type: "goal-stop" }
  | { type: "goal-read"; read: GoalRead }
  | { type: "moment-written"; moment: TeachableMoment }
  /** The learner accepts or declines the offer made at the close. */
  | { type: "settle-offer"; accepted: boolean }
  /** Take up whatever model work is pending (after a ceiling stop or a failed call). */
  | { type: "resume" };

export type { LearnerControl };

/** Evidence for one Fact, in the shape practice shares. An Untangle check is always recent, so never unprompted. */
export type FactEvidence = z.infer<typeof factEvidence>;

/** What the route handler stores, in order. */
export type UntangleStore =
  /** `detour`: a foundation stop a detour put in, tagged so on the map. `under`: the stop it stepped down from, which it is linked beneath. */
  | { kind: "join-region"; stops: RouteStop[]; detour?: true; under?: string }
  | { kind: "keep-fact"; stopKey: string; fact: RouteFact; detour?: true }
  | { kind: "write-evidence"; evidence: FactEvidence }
  /** A wrong idea came back after its contrast: it earns a Repair Activity. */
  | { kind: "open-repair"; stopKey: string; belief: string; activity: string }
  /** A learner's Report a problem, with a snapshot of the step's check as it was shown. */
  | { kind: "report-problem"; report: ProblemReport };

/** A Report a problem as stored: the step it is about, what it is about, why, the learner's note, and the check's question and options as shown. */
export type ProblemReport = {
  stepIndex: number;
  about: ProblemAbout;
  reason: ProblemReason;
  note: string | null;
  question: string;
  /** The options' texts, in the order shown; null on an open-answer check. */
  options: string[] | null;
};

/** Fresh checks a Fact may get by Report a problem in one Untangle; past this, a report is only stored. */
export const MAX_RECHECKS = 2;

/**
 * What the Untangle reads from outside its own state, loaded fresh on every
 * run: the beliefs of Repairs still open on the Route's concepts, in any
 * outcome, (asked only when a detour is planned) which concepts the learner
 * model shows landed, in any outcome, and the learner model from before this
 * session for the Route's Facts, by slug (`prior`), so an angle tried in an
 * earlier session isn't tried again and a Fact landed elsewhere counts.
 */
export type UntangleOutside = { openRepairs?: string[]; landed?: (conceptKeys: string[]) => Promise<string[]>; prior?: FactModels };

/** What `runUntangle` is given from outside: the open Repairs are read only once a model call needs them, at most once per run. */
export type UntangleRunOutside = Omit<UntangleOutside, "openRepairs"> & { openRepairs?: () => Promise<string[]> };

/** No learner model from before this session. */
const NO_PRIOR: FactModels = new Map();

export type UntangleWork = "find-edge" | "plan-route" | "plan-detour" | "teach-step" | "judge" | "write-contrast" | "read-contrast" | "plan-next" | "read-goal" | "write-moment";

export type UntangleDetour = NonNullable<UntangleState["detours"]>[number];

/** Everything a model call sees, built from the state alone. Fixed parts first. */
export type UntangleContext = {
  /** The capability (the label on a legacy outcome), never the headline. */
  goal: string;
  /** The statement's other parts; null on a legacy outcome. Each prompt reads only the parts it takes. */
  aim: { shownBy: string | null; kind: BloomLevel | null; purpose: string | null } | null;
  /** The video outcome's gaps the Route is pre-filled from, the tapped one first. */
  gaps: { title: string; kind: UntangleGap["kind"]; description: string; closureTarget: string; conceptKey: string | null }[];
  known: { key: string; label: string; held: ProgressState }[];
  /** What the Route's search found: a Detour plans from these first. */
  sources: RouteSources;
  route: { key: string; label: string; why: string; status: StopStatus; facts: string[] }[];
  /**
   * What Edge Finding located, per part, with the learner's answers. Empty on the other First Moves.
   * `knows` is the part as the planner reads it: held, their edge, don't know (every answer was
   * "I don't know", so the Route starts beneath it), or null when nothing was asked.
   */
  edge: (PartLocation & { knows: PartKnowing; answers: { question: string; chose: string; right: boolean | null; wrongIdea: string | null; thinking: string }[] })[];
  current: {
    stop: { key: string; label: string; definition: string };
    fact: RouteFact;
    hunchAnswer: string | null;
    teaching: TeachingWords | null;
    check: CheckAnswer | null;
    /** Set while a contrast question is out: the wrong idea it sets against a case where it breaks. */
    contrast: { wrongIdea: string; question: string; answer: string | null } | null;
    /** The angle this teaching takes, chosen by the teaching policy. Null on a Fact's first teaching. */
    angle: TeachingAngle | null;
    /** A fresh check with no new teaching: the teaching it checks again. Null on any other step. */
    recheckOf: Teaching | null;
    /** On a re-teach after a miss: what the learner seems to believe, from their thinking. The teaching addresses it. */
    belief: string | null;
    /** On a re-teach: the wrong idea is deep, so the teaching sets it against a case unlike every earlier one (#287). */
    deep: boolean;
    /**
     * How much support the teaching gives (#287): `less` on a first teaching
     * when the learner has shown they hold the ground (a Fact under this stop
     * landed, every premise landed, or Edge Finding found them right here);
     * `concrete` when they are lost or Edge Finding found they don't know this
     * part; null otherwise. A re-teach after a miss is never `less`.
     */
    support: "less" | "concrete" | null;
    /** The check is asked in the learner's own words: open, with no options shown. */
    ownWords: boolean;
    /** On the interactive angle: the angle to teach through instead when no widget fits (null: none left, teach it its own way). Else null. */
    fallback: TeachingAngle | null;
    /** The learner pressed Let me play with it for this teaching. */
    played: boolean;
    /** Earlier goes at this Fact in this Untangle, oldest first. Empty on a first teaching. */
    earlier: (FactGo & {
      /** What that go taught: its angle (null for the Fact's first teaching) and its moves, so a re-teach doesn't redo them. */
      taught: { angle: TeachingAngle | null; steps: string[] } | null;
    })[];
    /** Wrong ideas still open on this Fact. */
    wrongIdeas: string[];
    /** The learner is lost on this Fact (they said so, or the judge read an answer that way), and it hasn't landed since. */
    lost: boolean;
    /** This stop is a foundation a detour put in: the Fact it was put beneath. */
    beneath: string | null;
    /** Taking the Fact up again after a detour: the foundation's Facts just taught. */
    cameBack: string[] | null;
    /** Taught again because the learner's explanation of the goal missed it or got it wrong: their words. Else null. */
    reopened: string | null;
    /** The wrong idea that explanation stated, if any (#307). It may be about another Fact it missed. */
    reopenedIdea: string | null;
    /** Whether the plan read the goal as procedural (#307); null on a Route planned before it said. */
    procedural: boolean | null;
  } | null;
  /** While a detour is planned: the Fact that isn't landing, the missing piece the judge named, and the goes at it so far. */
  foundation: {
    stop: string;
    fact: string;
    need: string | null;
    goes: FactGo[];
  } | null;
  /**
   * After a miss with thinking, before Another go: the Fact, every go at it in
   * this Untangle (the one just missed last, with any contrast after it), and
   * the angles not yet tried, in the policy's order. Null otherwise.
   */
  nextPlan: {
    fact: string;
    goes: FactGo[];
    angles: TeachingAngle[];
    /** A fresh check comes next with no new teaching (after Partly, or a contrast that broke): no angle to plan. */
    freshCheck: boolean;
    /** The next check may be asked in the learner's own words: none has been on this Fact yet. */
    ownWords: boolean;
  } | null;
  /** The learner's explanation of the goal, while it waits for its read: the Route's Facts it is read against (each with the earlier Facts it rests on), and earlier goes. */
  goalCheck: {
    facts: { slug: string; stop: string; statement: string; premises: string[] }[];
    answer: string;
    earlier: { answer: string; missed: string[]; wrongIdea: string | null }[];
  } | null;
  factsKept: { stopKey: string; statement: string }[];
  evidence: { factSlug: string; verdict: Verdict; gut: Gut | null }[];
  openWrongIdeas: string[];
  /** The last few steps, word for word. */
  recent: { fact: string; hunch: string; hunchAnswer: string | null; question: string | null; answer: string | null; thinking: string | null; verdict: Verdict | null }[];
};

export type PartKnowing = "held" | "edge" | "dont-know" | null;

/** One go at a Fact as a model call sees it: the check, the learner's own words (or "I don't know"), the call and what was missing, or what they pressed instead of answering. */
export type FactGo = {
  question: string | null;
  answer: string | null;
  thinking: string | null;
  verdict: Verdict | null;
  missing: string[];
  asked: LearnerAsk | null;
  /** The learner reported a problem with this go's check before answering it, and why: it was set aside. */
  reported?: ProblemReason;
  /** The contrast question that followed the check, if any: the wrong idea, their answer, what they said while answering (their reflection on the miss), and whether the idea broke. */
  contrast?: { wrongIdea: string; question: string; answer: string | null; thinking: string | null; outcome: "broke" | "held" | null } | null;
};

function factGo(s: UntangleStep): FactGo {
  const c = s.contrast;
  return {
    question: s.teaching?.check.question ?? null,
    answer: s.check?.dontKnow ? "I don't know" : (s.check?.answer ?? null),
    thinking: s.check?.thinking || null,
    verdict: s.judgement?.verdict ?? null,
    missing: s.judgement?.missing ?? [],
    asked: askedOn(s),
    ...(s.reported ? { reported: s.reported } : {}),
    ...(c && s.judgement?.misconception
      ? { contrast: { wrongIdea: s.judgement.misconception, question: c.question, answer: c.pick === null ? "I don't know" : c.answer, thinking: c.thinking || null, outcome: c.outcome } }
      : {}),
  };
}

/** A Route as planned, with what its search found. */
export type GroundedRoute = { stops: RouteStop[]; sources: RouteSources };
/** A foundation stop as planned, with the stored pages and any its own search added. */
export type GroundedFoundation = { stop: RouteStop; sources: RouteSources };

/** The model, as an Untangle needs it. */
export type UntangleTutor = {
  findEdge(ctx: UntangleContext): Promise<EdgePart[]>;
  planRoute(ctx: UntangleContext): Promise<GroundedRoute>;
  /** One foundation stop beneath the Fact in `ctx.foundation`. */
  planFoundation(ctx: UntangleContext): Promise<GroundedFoundation>;
  teachStep(ctx: UntangleContext): Promise<TaughtTeaching>;
  /** A fresh check on the Fact with no new teaching: `ctx.current.recheckOf` with only its check written anew. */
  writeCheck(ctx: UntangleContext): Promise<Teaching>;
  judge(ctx: UntangleContext): Promise<UntangleJudgement>;
  /** Only when there is thinking beside a pick: may lower a right pick, credit a move, or confirm a wrong pick's idea. */
  judgePick(ctx: UntangleContext): Promise<PickRead>;
  readContrast(ctx: UntangleContext): Promise<ContrastRead>;
  /** One call for a wrong idea a pick showed: the contrast question, its options and the fix. */
  writeContrast(ctx: UntangleContext): Promise<ContrastQuestion>;
  /** The planning call after a miss with thinking (`ctx.nextPlan`): an angle proposed and the belief line. */
  planNext(ctx: UntangleContext): Promise<NextPlan>;
  readGoal(ctx: UntangleContext): Promise<GoalRead>;
  teachableMoment(ctx: UntangleContext): Promise<TeachableMoment>;
};

const RECENT_STEPS = 3;
const HELD_RANK: Record<ProgressState, number> = { "not-yet": 0, "in-view": 1, engaged: 2, demonstrated: 3 };

/** The outcome as an Untangle reads it: from `outcomeStatement`. Legacy outcomes keep no parts. */
type StartingStatement = Pick<OutcomeStatementView, "capability" | "shownBy" | "kind" | "purpose" | "articulated">;

export function startUntangle(
  start: Pick<UntangleState, "id" | "outcomeId" | "outcomeLabel" | "held" | "known"> & { statement?: StartingStatement | null },
  opts: { findEdge?: boolean; gaps?: UntangleGap[]; planned?: { stops: RouteStop[]; heldCold: string[]; sources?: RouteSources } } = {},
): UntangleState {
  const { statement, ...rest } = start;
  const input: UntangleStart = statement?.articulated
    ? { ...rest, statement: { capability: statement.capability, shownBy: statement.shownBy, kind: statement.kind, purpose: statement.purpose } }
    : rest;
  return beginUntangle(input, opts);
}

type UntangleStart = Pick<UntangleState, "id" | "outcomeId" | "outcomeLabel" | "held" | "known" | "statement">;

function beginUntangle(input: UntangleStart, opts: Parameters<typeof startUntangle>[1] = {}): UntangleState {
  if (opts.findEdge) return { ...beginUntangle(input, { gaps: opts.gaps }), status: "finding", edge: startEdgeFinding() };
  // After Straight to practice: its planned Route, waiting for a yes, starting past what held cold.
  const planned = opts.planned && cleanRoute(opts.planned.stops);
  if (planned?.length) return { ...beginUntangle(input), status: "context", routes: [{ version: 1, stops: planned }], heldCold: opts.planned!.heldCold, ...(opts.planned!.sources ? { sources: opts.planned!.sources } : {}) };
  return { ...input, ...(opts.gaps?.length ? { gaps: opts.gaps } : {}), status: "planning", routes: [], confirmed: false, dropped: [], steps: [], moment: null, stoppedFor: null, offerSettled: null };
}

export function currentRoute(state: UntangleState): RouteStop[] {
  return state.routes.at(-1)?.stops ?? [];
}

export function phaseOf(step: UntangleStep): StepPhase {
  // Set aside: the learner asked for another way in, said they're lost, moved on (at the hunch, the check or a contrast question), or reported the check.
  if (step.asked || step.lost || step.movedOn || step.reported) return "done";
  if (step.hunch.answer === null) return "hunch";
  if (!step.teaching) return "teach";
  if (!step.check) return "check";
  if (!step.judgement) return "judging";
  if (step.judgement.contrastDue && !step.contrast) return "contrast-writing";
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

/** The Facts this Untangle teaches, in Route order: stops not dropped, not already demonstrated, not found held by Edge Finding. */
function teachable(state: UntangleState): { stop: RouteStop; fact: RouteFact }[] {
  const found = foundKeys(state);
  return currentRoute(state)
    .filter((stop) => !state.dropped.includes(stop.key) && state.held[stop.key] !== "demonstrated" && !found.includes(stop.key))
    .flatMap((stop) => stop.facts.map((fact) => ({ stop, fact })));
}

/**
 * The chain of Facts the goal rests on, for reading the learner's explanation
 * of it: every stop not dropped, including ones found held or already
 * demonstrated, since an explanation can show a wrong idea there after all.
 */
function goalChain(state: UntangleState): { stop: RouteStop; fact: RouteFact }[] {
  return currentRoute(state)
    .filter((stop) => !state.dropped.includes(stop.key))
    .flatMap((stop) => stop.facts.map((fact) => ({ stop, fact })));
}

/** The Facts not yet taught at all, in Route order. */
function schedule(state: UntangleState): { stop: RouteStop; fact: RouteFact }[] {
  const done = new Set(state.steps.map((s) => `${s.stopKey}/${s.factSlug}`));
  return teachable(state).filter(({ stop, fact }) => !done.has(`${stop.key}/${fact.slug}`));
}

/** The same Fact on the same stop: steps, detours and moves all name a Fact this way. */
export const sameFact = (a: FactRef, b: FactRef) => a.factSlug === b.factSlug && a.stopKey === b.stopKey;

/**
 * Whether the learner pressed Let me play with it for step `i`'s teaching:
 * the previous go at the same Fact asked for it (a detour may come between).
 * The tutor's context and the page's note both read it from here.
 */
export function askedToPlay(state: Pick<UntangleState, "steps">, i: number): boolean {
  const step = state.steps[i];
  return !!step && state.steps.slice(0, i).findLast((s) => sameFact(s, step))?.asked === "play";
}
type FactRef = { stopKey: string; factSlug: string };

/** Step `i` is another go at a Fact an earlier step already taught. */
export function anotherGo(state: UntangleState, i: number): boolean {
  const step = state.steps[i];
  return !!step && state.steps.slice(0, i).some((s) => sameFact(s, step));
}

/** What the learner asked for instead of answering, on a step they set aside. */
const askedOn = (s: UntangleStep): LearnerAsk | null => s.asked ?? (s.lost ? "lost" : null);

/** The detour has been left behind: the Fact it stepped down from has a step since it began. */
const resumed = (state: UntangleState, d: UntangleDetour) => state.steps.slice(d.at).some((s) => sameFact(s, d));

/** The detour waiting on the planner, if any. */
const planningDetour = (state: UntangleState) => state.detours?.find((d) => d.status === "planning");

/** What the teaching policy sees: the Route's Facts, the learner model, the latest step, and the detours taken. */
function policyInput(state: UntangleState, prior: FactModels): PolicyInput {
  const step = state.steps.at(-1);
  const route = currentRoute(state);
  return {
    route: teachable(state).map(({ stop, fact }) => ({ stopKey: stop.key, factSlug: fact.slug })),
    models: untangleFactModels(state, prior),
    taught: new Set(state.steps.map((s) => s.factSlug)),
    last: step
      ? {
          stopKey: step.stopKey,
          factSlug: step.factSlug,
          asked: askedOn(step),
          movedOn: !!step.movedOn,
          needsFoundation: step.judgement?.needsFoundation ?? null,
          judgedLost: !!step.judgement?.lost,
          followUp: followUpOf(step),
          recheck: freshCheckSpent(state, state.steps.length - 1),
          proposed: step.plan?.angle ?? null,
          deep: step.plan?.wrongIdeaDepth === "deep",
        }
      : null,
    detours: (state.detours ?? []).map((d) => ({
      stopKey: d.stopKey,
      factSlug: d.factSlug,
      foundation: detourFoundation(route, d),
      resumed: resumed(state, d),
      since: new Set(state.steps.slice(d.at).map((s) => s.factSlug)),
    })),
    goal: goalPolicy(state),
  };
}

/**
 * What a miss on an options check asks for next: a fresh check after Partly, or
 * after a contrast that broke the wrong idea. Else a re-teach (null). A step
 * answered openly keeps the re-teach it always had.
 */
function followUpOf(step: UntangleStep): "check" | null {
  if (step.check?.pick === undefined || !step.judgement) return null;
  return step.judgement.verdict === "partly" || step.contrast?.outcome === "broke" ? "check" : null;
}

/** A detour's foundation, as the policy reads it: null while it is being planned, its stop's Facts once inserted, empty once skipped or cancelled. */
function detourFoundation(route: RouteStop[], d: UntangleDetour): readonly string[] | null {
  if (d.status === "planning") return null;
  if (d.status !== "inserted") return [];
  return route.find((s) => s.key === d.stop)?.facts.map((f) => f.slug) ?? [];
}

/** The explanation of the goal in hand: asked, not yet read, and not stopped. */
export function goalInHand(state: UntangleState): NonNullable<UntangleState["goal"]>[number] | null {
  const g = state.goal?.at(-1);
  return g && !g.read && !g.stopped ? g : null;
}

/** Where explaining the goal stands, for the policy. A Fact the latest read missed is reopened until a step teaches it again. */
function goalPolicy(state: UntangleState): NonNullable<PolicyInput["goal"]> {
  const goes = state.goal ?? [];
  const latest = goes.at(-1);
  const read = latest?.read;
  const since = read ? state.steps.slice(latest.afterStep) : [];
  return {
    asked: goes.length,
    waiting: !!goalInHand(state),
    landed: !!read?.landed,
    stopped: goes.some((g) => g.stopped),
    reopen: read
      ? goalChain(state)
          .filter(({ fact }) => read.missed.includes(fact.slug) && !since.some((s) => s.factSlug === fact.slug))
          .map(({ stop, fact }) => ({ stopKey: stop.key, factSlug: fact.slug }))
      : [],
  };
}

/**
 * Where step `i` stands with the detours: the first step on a foundation stop
 * a detour put in ("into", with the missing piece and the stop it steps down
 * from), or the step taking the Fact up again after one ("back"). The page
 * tells the learner in a line.
 */
export function detourAt(state: UntangleState, i: number): { kind: "into"; need: string | null; from: string } | { kind: "back"; foundation: string } | null {
  const step = state.steps[i];
  if (!step) return null;
  const label = (key: string | null) => currentRoute(state).find((s) => s.key === key)?.label ?? key ?? "";
  const into = (state.detours ?? []).find((d) => d.status === "inserted" && d.at === i && d.stop === step.stopKey);
  if (into) return { kind: "into", need: into.need, from: label(into.stopKey) };
  const back = detourBack(state, i);
  return back ? { kind: "back", foundation: label(back.stop) } : null;
}

/** The detour step `i` comes back from: it is the first step on that detour's Fact since it began. */
function detourBack(state: UntangleState, i: number): UntangleDetour | null {
  return (
    (state.detours ?? []).find(
      (d) => d.status === "inserted" && i >= d.at && state.steps.findIndex((s, j) => j >= d.at && sameFact(s, d)) === i,
    ) ?? null
  );
}

/** A foundation stop a detour put in (or routed back to). The page marks it as a step down. */
export const isDetourStop = (state: UntangleState, key: string) => !!state.detours?.some((d) => d.status === "inserted" && d.stop === key);

/** The step's Fact kept on the map, tagged when it sits on a detour's stop. */
function keepFact(state: UntangleState, step: UntangleStep): UntangleStore[] {
  const fact = currentRoute(state).find((s) => s.key === step.stopKey)?.facts.find((f) => f.slug === step.factSlug);
  if (!fact) return [];
  return [{ kind: "keep-fact", stopKey: step.stopKey, fact, ...(isDetourStop(state, step.stopKey) ? { detour: true as const } : {}) }];
}

/**
 * The planner's foundation stop arrives. It goes in before the stop the
 * detour stepped down from, and joins the region as a detour, unless the
 * learner already holds it: Demonstrated, found by Edge Finding, or landed
 * on the learner model (in any outcome, or every one of its Facts in this
 * session). Then the detour is skipped and the Fact is taught again instead.
 * A stop already on this Route that hasn't landed is routed back to: its
 * Facts that didn't land are taught again, then the Fact is taken up.
 */
function insertDetour(state: UntangleState, detour: UntangleDetour, planned: RouteStop, landed: string[], prior: FactModels): Reduced {
  const route = currentRoute(state);
  const slugs = new Set(route.flatMap((s) => s.facts.map((f) => f.slug)));
  const stop = { ...planned, role: "prerequisite" as const, facts: planned.facts.filter((f) => !slugs.has(f.slug)) };
  const at = route.findIndex((s) => s.key === detour.stopKey);
  const existing = route.find((s) => s.key === stop.key);
  const models = untangleFactModels(state, prior);
  const landedHere = !!existing && existing.facts.every((f) => models.get(f.slug)?.grasp === "landed");
  const held = state.held[stop.key] === "demonstrated" || foundKeys(state).includes(stop.key) || landed.includes(stop.key) || landedHere;
  const settle = (patch: Partial<UntangleDetour>) => (state.detours ?? []).map((d) => (d === detour ? { ...d, ...patch } : d));
  if (existing && !held && existing.key !== detour.stopKey) {
    const back: UntangleState = { ...state, dropped: state.dropped.filter((k) => k !== existing.key), detours: settle({ status: "inserted", stop: existing.key, routedBack: true }) };
    // A stop left off the Route is back on it, and joins the region if it hadn't.
    const rejoined: UntangleStore[] = state.dropped.includes(existing.key) ? [{ kind: "join-region", stops: [existing], detour: true }] : [];
    return withStores(openNext(back, prior), rejoined);
  }
  const stops = held || existing || at < 0 || !stop.facts.length ? null : cleanRoute([...route.slice(0, at), stop, ...route.slice(at)]);
  const added = stops?.find((s) => s.key === stop.key);
  if (!stops || !added) return openNext({ ...state, detours: settle({ status: "skipped" }) }, prior);
  const next: UntangleState = { ...state, routes: [...state.routes, { version: state.routes.length + 1, stops }], detours: settle({ status: "inserted", stop: stop.key }) };
  return withStores(openNext(next, prior), [{ kind: "join-region", stops: [added], detour: true, under: detour.stopKey }]);
}

/** The policy's next move once the latest step is settled. */
function moveAfter(state: UntangleState, prior: FactModels): Move {
  return nextMove(policyInput(state, prior));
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

/** What the reducer returns: the next state and what to store, in order. */
type Reduced = { state: UntangleState; stores: UntangleStore[] };

/** Stores to go before a reduction's own. */
const withStores = (r: Reduced, before: UntangleStore[]): Reduced => ({ state: r.state, stores: [...before, ...r.stores] });

/** The step's Fact kept, and written down as moved on: never a check, so the map reads it shaky for Practice and Repairs. */
function movedOnStores(state: UntangleState, step: UntangleStep): UntangleStore[] {
  const written = evidenceFor(state, step, "edge", null);
  return [...keepFact(state, step), ...(written.kind === "write-evidence" ? [{ ...written, evidence: { ...written.evidence, movedOn: true } }] : [])];
}

/**
 * The policy leaves the latest step's Fact behind although it never landed,
 * with no check on that go (the learner only pressed for other ways in, and
 * the angles ran out): it is moved on, as if by Move on anyway, so it stays
 * shaky rather than merely met.
 */
function leaveBehind(state: UntangleState, move: Move, prior: FactModels): Reduced {
  const last = state.steps.at(-1);
  if (!last || last.check || last.movedOn || !askedOn(last)) return unchanged(state);
  if ((move.kind === "teach" || move.kind === "detour") && sameFact(move, last)) return unchanged(state);
  // Stepped down from: it is taken up again after the foundation.
  if (state.detours?.some((d) => d.status === "inserted" && sameFact(d, last) && !resumed(state, d))) return unchanged(state);
  if (untangleFactModels(state, prior).get(last.factSlug)?.grasp === "landed") return unchanged(state);
  const moved = withCurrent(state, { movedOn: true });
  return { state: moved, stores: movedOnStores(moved, last) };
}

/**
 * Take the policy's next move: open a step for a teaching (a re-teach skips
 * the hunch and takes its angle), begin a detour (the planner is asked for
 * its stop next), ask the learner to explain the goal, or leave the close to
 * `pendingWork`. A Fact left behind unlanded with no check is moved on first.
 */
function openNext(before: UntangleState, prior: FactModels): Reduced {
  if (planningDetour(before)) return unchanged(before);
  const move = moveAfter(before, prior);
  const left = leaveBehind(before, move, prior);
  const state = left.state;
  const done = (next: UntangleState): Reduced => ({ state: next, stores: left.stores });
  if (move.kind === "detour") {
    const detour: UntangleDetour = { stopKey: move.stopKey, factSlug: move.factSlug, need: move.need, at: state.steps.length, status: "planning", stop: null };
    return done({ ...state, detours: [...(state.detours ?? []), detour] });
  }
  if (move.kind === "explain-goal") {
    if (goalInHand(state)) return done(state);
    return done({ ...state, goal: [...(state.goal ?? []), { afterStep: state.steps.length, answer: null, read: null }] });
  }
  if (move.kind !== "teach") return done(state);
  // The thinking on the miss steers Another go: the planning call reads it first.
  if (planWanted(state, move)) return done(state);
  const fact = currentRoute(state).find((s) => s.key === move.stopKey)?.facts.find((f) => f.slug === move.factSlug);
  if (!fact) return done(state);
  const last = state.steps.at(-1);
  const after = last && sameFact(last, move) ? last : null;
  // A fresh check keeps the teaching before it, and so its angle.
  const angle = move.checkOnly ? state.steps.findLast((s) => sameFact(s, move) && s.teaching)?.angle : move.angle;
  const belief = !move.checkOnly && move.again ? after?.plan?.belief?.trim() : undefined;
  const deep = !move.checkOnly && move.again && after?.plan?.wrongIdeaDepth === "deep";
  // The planning call may ask for own words; code caps it at one per Fact per Untangle.
  const ownWords = !!after?.plan?.ownWords && ownWordsOpen(state, move);
  const step: UntangleStep = {
    stopKey: move.stopKey,
    factSlug: move.factSlug,
    hunch: { prompt: fact.hunch, answer: move.again ? "" : null, ...(!move.again && hunchOptions(fact) ? { options: hunchOptions(fact)! } : {}) },
    teaching: null,
    check: null,
    judgement: null,
    ...(angle ? { angle } : {}),
    ...(move.checkOnly ? { recheck: true } : {}),
    ...(belief ? { belief } : {}),
    ...(deep ? { deep: true } : {}),
    ...(ownWords ? { ownWords: true } : {}),
  };
  return done({ ...state, steps: [...state.steps, step] });
}

/** What the learner said while thinking on a step's miss: beside the check, and beside any contrast question after it. */
const missThinking = (s: UntangleStep) => [s.check?.thinking, s.contrast?.thinking].filter((t) => t?.trim()).join("\n");

/** Own words is still open on this Fact: code caps it at one own-words check per Fact per Untangle. */
const ownWordsOpen = (state: UntangleState, fact: FactRef) => !state.steps.some((s) => sameFact(s, fact) && s.ownWords);

/**
 * After a miss on an options check (or an own-words check), with thinking to
 * read: the planning call proposes the angle and the belief line before
 * Another go opens, and may make the next check own words. Before a fresh
 * check the teaching stands, so it is called only while own words is open on
 * the Fact. Empty thinking needs no call: the policy keeps its fixed order,
 * and the check keeps its options.
 */
function planWanted(state: UntangleState, move: Move): boolean {
  const last = state.steps.at(-1);
  if (!last || move.kind !== "teach" || !move.again || !sameFact(last, move)) return false;
  if (last.plan || !last.judgement || !missThinking(last) || (last.check?.pick === undefined && !last.ownWords)) return false;
  return !move.checkOnly || ownWordsOpen(state, move);
}

/** The guesses a hunch offers: its Fact's, when there are 2-4 distinct ones. Else the hunch is typed. */
function hunchOptions(fact: RouteFact): string[] | null {
  const options = (fact.hunchOptions ?? []).map((o) => o.trim()).filter((o, i, all) => o && all.findIndex((x) => looseText(x) === looseText(o)) === i);
  return options.length >= MIN_OPTIONS && options.length <= MAX_OPTIONS ? options : null;
}

/**
 * A teaching arrives: its words, the interactive that passed every check, or
 * why one was dropped. On the interactive angle with no widget at all, the
 * teaching took the next angle instead, and the step records which.
 */
function taughtStep(state: UntangleState, step: UntangleStep, taught: TaughtTeaching, prior: FactModels): Partial<UntangleStep> {
  const { interactive, interactiveDropped, htmlPending, ...teaching } = taught;
  const patch: Partial<UntangleStep> = { teaching };
  if (interactive) patch.interactive = interactive;
  if (htmlPending) patch.htmlPending = true;
  if (interactiveDropped) patch.interactiveDropped = interactiveDropped;
  if (step.angle === PLAY_ANGLE && !interactive && !interactiveDropped) {
    const m = untangleFactModels(state, prior).get(step.factSlug);
    patch.instead = fallbackAngle(m?.anglesTried ?? [], m?.lost ?? false);
  }
  return patch;
}

function withCurrent(state: UntangleState, patch: Partial<UntangleStep>): UntangleState {
  const steps = [...state.steps];
  steps[steps.length - 1] = { ...steps[steps.length - 1]!, ...patch };
  return { ...state, steps };
}

/**
 * A verdict as the learner sees it. Partly always splits what held from what
 * didn't, so a Partly with nothing held is Not quite and one with nothing
 * missing is That's it. A That's it that still shows a wrong idea is Partly,
 * with the idea missing, until a contrast breaks it (`landsIfBroken`). A
 * quote of their thinking stays only if it is theirs.
 */
function settle(raw: UntangleJudgement, check: CheckAnswer | null): StepJudgement {
  let verdict: Verdict = raw.verdict;
  let missing = raw.missing;
  const misconception = raw.misconception?.trim() || null;
  if (verdict === "partly" && !raw.held.length) verdict = "notquite";
  else if (verdict === "partly" && !raw.missing.length) verdict = "it";
  const landsIfBroken = verdict === "it" && !!misconception;
  if (landsIfBroken) {
    verdict = "partly";
    if (!missing.length) missing = [`The idea that ${misconception.replace(/[.\s]+$/, "")} still needs to give way.`];
  }
  const said = looseText(`${check?.answer ?? ""} \n ${check?.thinking ?? ""}`);
  const quote = raw.quote?.trim() && said.includes(looseText(raw.quote)) ? raw.quote.trim() : null;
  return { ...raw, verdict, missing, quote, misconception, ...(landsIfBroken ? { landsIfBroken: true } : {}) };
}

function evidenceFor(state: UntangleState, step: UntangleStep, verdict: Verdict, misconception: string | null): UntangleStore {
  // The angle the words last took: the one taken instead when no widget fit; none when the interactive was dropped.
  const angle = anglesTaught(step).at(-1);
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
      ...(angle ? { angle } : {}),
      ...(step.check && step.ownWords
        ? { pickedOption: null, wrongIdea: misconception, answered: "own-words" as const }
        : step.check && step.check.pick !== undefined
          ? { pickedOption: step.check.pick === null ? null : step.check.answer, wrongIdea: misconception, answered: "options" as const }
          : {}),
    },
  };
}

/**
 * A re-route only adds: the new plan's stops lead, in its order, and every
 * stop it leaves out stays on the Route, shown "off the route". Once the
 * Route is confirmed, only the stops new to it join the region.
 */
function reroute(state: UntangleState, planned: RouteStop[], prior: FactModels): Reduced {
  const before = currentRoute(state);
  const plannedKeys = new Set(planned.map((s) => s.key));
  const left = before.filter((s) => !plannedKeys.has(s.key));
  const stops = cleanRoute([...planned, ...left]);
  const dropped = [...new Set([...state.dropped.filter((k) => !plannedKeys.has(k)), ...left.map((s) => s.key)])];
  const added = stops.filter((s) => !before.some((b) => b.key === s.key));
  const next: UntangleState = { ...state, routes: [...state.routes, { version: state.routes.length + 1, stops }], dropped };
  if (!state.confirmed || !added.length) return { state: next, stores: [] };
  const joined: UntangleStore[] = [{ kind: "join-region", stops: added }];
  // A lesson waiting on its next step (every Fact so far done) picks up on the new stops.
  return currentStep(next)?.phase === "done" ? withStores(openNext(next, prior), joined) : { state: next, stores: joined };
}

/** Edge Finding's answers, as Facts kept and evidence on the stops that joined. Written once the Route is confirmed, so nothing lands uninvited. */
function edgeStores(state: UntangleState, joined: RouteStop[]): UntangleStore[] {
  if (!state.edge) return [];
  const on = new Set(joined.map((s) => s.key));
  return edgeEvidence(state.edge)
    .filter((e) => on.has(e.partKey))
    .flatMap(({ partKey, fact, verdict, pickedOption, wrongIdea }): UntangleStore[] => [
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
          pickedOption,
          wrongIdea,
          answered: "options",
        },
      },
    ]);
}

/** The current step is settled: keep its Fact, write its evidence (with the wrong idea, if still open), and take the policy's next move. */
function finishStep(state: UntangleState, prior: FactModels, misconception: string | null, extra: UntangleStore[] = []): Reduced {
  const step = state.steps.at(-1)!;
  const stores: UntangleStore[] = [...keepFact(state, step), ...extra, evidenceFor(state, step, step.judgement!.verdict, misconception)];
  const next = openNext(state, prior);
  return { state: next.state, stores: [...stores, ...next.stores] };
}

/**
 * A verdict arrives. A wrong idea new to this Untangle may get one contrast
 * question before the step settles (decided here, before the policy is asked
 * what comes next); a wrong idea seen once before earns a Repair Activity.
 */
function judgedStep(state: UntangleState, raw: UntangleJudgement, prior: FactModels): Reduced {
  return settledStep(state, settle(raw, state.steps.at(-1)!.check), prior);
}

/**
 * The call from a pick (./options.ts), as a judgement: the option's reply, and
 * the wrong idea only when recorded. `read` is the judge's, when there was
 * thinking. No contrast question here: a wrong idea new to this Untangle is
 * written down and the policy decides what comes next.
 */
function pickedStep(state: UntangleState, read: PickRead | null, prior: FactModels): Reduced {
  const step = state.steps.at(-1)!;
  const set = choiceSet(step.teaching!.check)!;
  const check = step.check!;
  const call = callFromPick(set, { pick: check.pick ?? null, gut: check.gut, thinking: check.thinking }, read);
  const judgement: StepJudgement = {
    verdict: call.verdict,
    held: call.verdict === "partly" ? ["The option you picked is right."] : [],
    missing: call.missing,
    creditedMove: call.creditedMove,
    misconception: call.wrongIdea,
    reply: call.reply,
    quote: call.quote,
    contrast: null,
    repair: null,
    ...(call.lost ? { lost: true } : {}),
    ...(call.needsFoundation ? { needsFoundation: call.needsFoundation } : {}),
    ...(read?.contextAddition ? { contextAddition: read.contextAddition } : {}),
  };
  if (call.verdict === "edge") return finishStep(withCurrent(state, { judgement }), prior, null);
  return settledStep(state, judgement, prior, call.comingBack);
}

/**
 * A settled judgement on the latest step: its wrong idea, if any, gets a
 * contrast question, a Repair Activity, or is written down. `comingBack`: a
 * right pick's thinking repeated a wrong idea already shown, which counts as
 * coming back, so it earns the Repair Activity and never a contrast.
 */
function settledStep(state: UntangleState, judgement: StepJudgement, prior: FactModels, comingBack = false): Reduced {
  const step = state.steps.at(-1)!;
  const judged = withCurrent(state, { judgement });
  const idea = judgement.misconception;
  if (!idea) return finishStep(judged, prior, null);
  const before = state.steps.slice(0, -1).filter((s) => sameWrongIdea(s.judgement?.misconception, idea));
  // A wrong idea new to this Untangle gets its one contrast question before the step settles; the policy decides only once it has.
  const question = (!before.length && !comingBack && judgement.contrast?.trim()) || null;
  if (question) return unchanged(withCurrent(judged, { contrast: { question, answer: null, outcome: null, fix: null } }));
  // A wrong pick's: one contrast call writes it, with options and the fix.
  if (!before.length && !comingBack && step.check?.pick != null && judgement.verdict === "notquite")
    return unchanged(withCurrent(judged, { judgement: { ...judgement, contrastDue: true } }));
  if (before.length !== 1 && !(comingBack && !before.length)) return finishStep(judged, prior, idea);
  const activity = judgement.repair?.trim() || before[0]?.contrast?.fix || `Set "${idea}" against a few cases of your own and see where it gives way.`;
  return finishStep(judged, prior, idea, [{ kind: "open-repair", stopKey: step.stopKey, belief: idea, activity }]);
}

/** The learner set the live check aside: another way in (a re-teach follows), or Move on anyway. */
function controlled(state: UntangleState, control: LearnerControl, prior: FactModels): Reduced {
  const step = state.steps.at(-1)!;
  // During a contrast question the check is already judged: it is written, with its wrong idea still open, and the step set aside.
  if (phaseOf(step) === "contrast") return finishStep(withCurrent(state, control === "move-on" ? { movedOn: true } : { lost: true }), prior, step.judgement!.misconception);
  if (control !== "move-on") return openNext(withCurrent(state, control === "lost" ? { lost: true } : { asked: control }), prior);
  const moved = withCurrent(state, { movedOn: true });
  return withStores(openNext(moved, prior), movedOnStores(moved, step));
}

/**
 * Report a problem: always stored, never a change to a verdict or its
 * evidence. On the live, unanswered check (up to MAX_RECHECKS times a Fact),
 * the check is set aside, unanswered and with no evidence, and a fresh check
 * on the same Fact follows: a `recheck` step, whose call writes only a check
 * for the teaching already shown. It stands in for the reported check, own
 * words and all. A step's teaching and its check are each reported once:
 * another report on the same one is ignored.
 */
function reported(state: UntangleState, event: Extract<UntangleEvent, { type: "report" }>): Reduced {
  const s = state.steps[event.step];
  if ((state.status !== "lesson" && state.status !== "closed") || !s?.teaching || s.reportedOn?.includes(event.about)) return unchanged(state);
  const check = s.teaching.check;
  const report: ProblemReport = {
    stepIndex: event.step,
    about: event.about,
    reason: event.reason,
    note: event.note.trim() || null,
    question: check.question,
    options: check.options?.map((o) => o.text) ?? null,
  };
  const stores: UntangleStore[] = [{ kind: "report-problem", report }];
  const noted = patchStep(state, event.step, { reportedOn: [...(s.reportedOn ?? []), event.about] });
  if (!reportOpensRecheck(state, event)) return { state: noted, stores };
  const fresh: UntangleStep = {
    stopKey: s.stopKey,
    factSlug: s.factSlug,
    hunch: { prompt: s.hunch.prompt, answer: "" },
    teaching: null,
    check: null,
    judgement: null,
    ...(s.angle ? { angle: s.angle } : {}),
    recheck: true,
    ...(s.ownWords ? { ownWords: true } : {}),
  };
  const set = withCurrent(noted, { reported: event.reason });
  return { state: { ...set, steps: [...set.steps, fresh] }, stores };
}

/** A report on step `step`'s `about` sets off a fresh check: it is on the live, unanswered check, and the Fact has fresh checks by report left. */
export function reportOpensRecheck(state: UntangleState, event: { step: number; about: ProblemAbout }): boolean {
  const s = state.steps[event.step];
  const live = !!s?.teaching && event.about === "check" && state.status === "lesson" && event.step === state.steps.length - 1 && phaseOf(s) === "check";
  return live && state.steps.filter((x) => x.reported && sameFact(x, s)).length < MAX_RECHECKS;
}

/**
 * Step `i` stands in for a reported check: the fresh check Report a problem
 * asked for, right after the step it set aside. It isn't a Partly's fresh
 * check, unless the step it stands in for was one.
 */
export function replacesReported(state: UntangleState, i: number): boolean {
  const s = state.steps[i];
  const before = state.steps[i - 1];
  return !!s?.recheck && !!before?.reported && sameFact(before, s);
}

/** Step `i` is the one fresh check a Partly (or a contrast that broke) gets, or stands in for it after a report. */
function freshCheckSpent(state: UntangleState, i: number): boolean {
  if (!state.steps[i]?.recheck) return false;
  return replacesReported(state, i) ? freshCheckSpent(state, i - 1) : true;
}

/** Patch step `i`, wherever it is. */
function patchStep(state: UntangleState, i: number, patch: Partial<UntangleStep>): UntangleState {
  const steps = [...state.steps];
  steps[i] = { ...steps[i]!, ...patch };
  return { ...state, steps };
}

/** Patch the latest go at explaining the goal. */
function patchGoal(state: UntangleState, patch: Partial<NonNullable<UntangleState["goal"]>[number]>): UntangleState {
  const goal = [...(state.goal ?? [])];
  goal[goal.length - 1] = { ...goal.at(-1)!, ...patch };
  return { ...state, goal };
}

const unchanged = (state: UntangleState) => ({ state, stores: [] as UntangleStore[] });

/**
 * `prior`: the learner model from before this session (other sessions,
 * practice, Same Idea merges), by Route slug. The session folds on top of it.
 */
export function reduce(state: UntangleState, event: UntangleEvent, prior: FactModels = NO_PRIOR): Reduced {
  const step = currentStep(state);
  switch (event.type) {
    case "start":
      return unchanged(state);
    case "resume":
      // A lesson whose latest step settled with nothing opened after it (a session stored before the policy) picks up there.
      return state.status === "lesson" && step?.phase === "done" ? openNext(state, prior) : unchanged(state);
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
      // Nothing the plan taught stood on solid ground: said plainly on the page, with Find something to watch,
      // and this outcome may start again. Parts Edge Finding found held don't make a Route on their own.
      if (state.status === "planning" && !cleanRoute(event.stops).length) return unchanged({ ...state, status: "closed", groundless: true });
      const found = state.status === "planning" && state.edge ? heldParts(state.edge).filter((s) => !planned.has(s.key)) : [];
      const stops = cleanRoute([...found, ...event.stops]);
      if (!stops.length) return unchanged(state);
      if (state.status === "planning") return unchanged({ ...state, status: "context", routes: [...state.routes, { version: 1, stops }], ...sourcesFrom(event) });
      return reroute(state, stops, prior);
    }
    case "detour-planned": {
      const detour = state.status === "lesson" ? planningDetour(state) : undefined;
      return detour ? insertDetour({ ...state, ...sourcesFrom(event) }, detour, event.stop, event.landed ?? [], prior) : unchanged(state);
    }
    case "confirm-route": {
      if (state.status !== "context") return unchanged(state);
      const route = currentRoute(state);
      const dropped = [...new Set([...state.dropped, ...(event.dropped ?? [])])].filter((k) => route.some((s) => s.key === k));
      const joined = route.filter((s) => !dropped.includes(s.key));
      if (!joined.length) return unchanged(state);
      const next = openNext({ ...state, status: "lesson", confirmed: true, dropped }, prior);
      return { state: next.state, stores: [{ kind: "join-region", stops: joined }, ...edgeStores(next.state, joined), ...next.stores] };
    }
    case "hunch": {
      if (state.status !== "lesson" || step?.phase !== "hunch") return unchanged(state);
      const options = step.hunch.options;
      if (event.pick === undefined || !options) return unchanged(withCurrent(state, { hunch: { ...step.hunch, answer: event.text.trim() } }));
      if (event.pick !== null && !options[event.pick]) return unchanged(state);
      return unchanged(withCurrent(state, { hunch: { ...step.hunch, answer: event.pick === null ? "" : options[event.pick]!, pick: event.pick } }));
    }
    case "taught":
      if (step?.phase !== "teach") return unchanged(state);
      // An own-words check is answered in the learner's words: no options to pick from.
      return unchanged(withCurrent(state, taughtStep(state, step, step.ownWords ? openCheck(event.teaching) : event.teaching, prior)));
    case "answer": {
      if (step?.phase !== "check") return unchanged(state);
      const set = choiceSet(step.teaching!.check);
      // A pick needs options; an open answer on an options check (an eval persona's, say) is judged as open answers are.
      if (event.pick !== undefined) {
        if (!set || (event.pick !== null && !set.options[event.pick])) return unchanged(state);
        const check: CheckAnswer = {
          answer: event.pick === null ? "" : set.options[event.pick]!.text,
          thinking: event.thinking.trim(),
          gut: event.gut,
          dontKnow: event.pick === null,
          pick: event.pick,
        };
        const answered = withCurrent(state, { check });
        // The call comes from the pick: the judge reads only thinking, and never "I don't know".
        return check.thinking && event.pick !== null ? unchanged(answered) : pickedStep(answered, null, prior);
      }
      const check: CheckAnswer = { answer: event.answer.trim(), thinking: event.thinking.trim(), gut: event.gut, dontKnow: !!event.dontKnow };
      const answered = withCurrent(state, { check });
      if (!check.dontKnow) return unchanged(answered);
      return finishStep(withCurrent(answered, { judgement: { verdict: "edge", held: [], missing: [], creditedMove: null, misconception: null, reply: "", quote: null } }), prior, null);
    }
    case "judged":
      if (step?.phase !== "judging" || step.check?.pick !== undefined) return unchanged(state);
      return judgedStep(state, event.judgement, prior);
    case "pick-judged":
      if (step?.phase !== "judging" || step.check?.pick === undefined) return unchanged(state);
      return pickedStep(state, event.read, prior);
    case "control": {
      if (state.status !== "lesson" || !step) return unchanged(state);
      // Another way in only on a live check; Move on anyway and I'm lost wherever the step waits on the learner (or on a stalled teaching).
      const anywhere = event.control === "move-on" || event.control === "lost";
      const open = step.phase === "check" || (anywhere && (step.phase === "hunch" || step.phase === "teach" || step.phase === "contrast"));
      return open ? controlled(state, event.control, prior) : unchanged(state);
    }
    case "contrast-written": {
      if (step?.phase !== "contrast-writing") return unchanged(state);
      const set = contrastSet(event.contrast);
      // An unusable contrast is left out: the wrong idea stays written down, and Another go follows.
      if (!set) return finishStep(withCurrent(state, { judgement: { ...step.judgement!, contrastDue: false } }), prior, step.judgement!.misconception);
      return unchanged(withCurrent(state, { contrast: { question: set.question, options: set.options, right: set.right, answer: null, outcome: null, fix: set.fix } }));
    }
    case "contrast-answer": {
      if (step?.phase !== "contrast") return unchanged(state);
      const c = step.contrast!;
      if (c.options?.length && c.right !== undefined) {
        // The contrast answer is read from the pick: the right one means the wrong idea broke, any other that it held.
        if (event.pick === undefined || (event.pick !== null && !c.options[event.pick])) return unchanged(state);
        const broke = event.pick === c.right;
        const thinking = event.thinking?.trim() || null;
        const answered = withCurrent(state, { contrast: { ...c, answer: event.pick === null ? "" : c.options[event.pick]!, pick: event.pick, thinking, outcome: broke ? "broke" : "held" } });
        return finishStep(answered, prior, broke ? null : step.judgement!.misconception);
      }
      if (!event.text.trim()) return unchanged(state);
      return unchanged(withCurrent(state, { contrast: { ...c, answer: event.text.trim() } }));
    }
    case "next-planned": {
      if (state.status !== "lesson" || pendingWork(state, prior) !== "plan-next") return unchanged(state);
      const { missKind, wrongIdeaDepth } = event.plan;
      const plan = {
        angle: event.plan.angle?.trim() || null,
        belief: event.plan.belief?.trim() || null,
        ...(event.plan.ownWords ? { ownWords: true } : {}),
        ...(missKind ? { missKind } : {}),
        // Depth belongs to a wrong idea only.
        ...(missKind === "wrong-idea" && wrongIdeaDepth ? { wrongIdeaDepth } : {}),
      };
      return openNext(withCurrent(state, { plan }), prior);
    }
    case "contrast-read": {
      if (step?.phase !== "contrast-reading") return unchanged(state);
      const j = step.judgement!;
      // A check right but for this wrong idea lands once the contrast breaks it.
      const landed = event.read.broke && j.landsIfBroken ? { judgement: { ...j, verdict: "it" as const, missing: [] } } : {};
      const settled = withCurrent(state, { ...landed, contrast: { ...step.contrast!, outcome: event.read.broke ? "broke" : "held", fix: event.read.fix } });
      return finishStep(settled, prior, event.read.broke ? null : step.judgement!.misconception);
    }
    case "report":
      return reported(state, event);
    case "explain-goal": {
      const g = state.status === "lesson" ? goalInHand(state) : null;
      if (!g || g.answer !== null || !event.text.trim()) return unchanged(state);
      return unchanged(patchGoal(state, { answer: event.text.trim() }));
    }
    case "goal-stop": {
      const g = state.status === "lesson" ? goalInHand(state) : null;
      if (!g || g.answer !== null) return unchanged(state);
      return unchanged(patchGoal(state, { stopped: true }));
    }
    case "goal-read": {
      if (state.status !== "lesson" || pendingWork(state, prior) !== "read-goal") return unchanged(state);
      // Only Facts on the Route can be reopened; a read that names none of them carries the goal,
      // unless it states a wrong idea, which never lands, whatever the read's `landed` says (#307):
      // with no Fact named, it goes back over the last one, the nearest to the goal, so it is still taught.
      const chain = goalChain(state).map(({ fact }) => fact.slug);
      const named = event.read.missed.filter((slug, i, all) => chain.includes(slug) && all.indexOf(slug) === i);
      // A placeholder ("none", "N/A") isn't a wrong idea; and with no Fact left on the chain there is nothing to go back over.
      const stated = event.read.misconception?.trim() ?? "";
      const misconception = stated && !/^(none|n\/?a|null|nothing)\.?$/i.test(stated) ? stated : null;
      const landed = !(misconception && chain.length) && (event.read.landed || !named.length);
      const missed = landed ? [] : named.length ? named : chain.slice(-1);
      const read = { landed, missed, misconception, reply: event.read.reply };
      return openNext(patchGoal(state, { read }), prior);
    }
    case "moment-written":
      if (state.status !== "lesson" || pendingWork(state, prior) !== "write-moment") return unchanged(state);
      return unchanged({ ...state, status: "closed", moment: event.moment });
    case "settle-offer":
      if (state.offerSettled || !offerAtClose(state)) return unchanged(state);
      return unchanged({ ...state, offerSettled: event.accepted ? "accepted" : "declined" });
  }
}

/** Whether the plan read the goal as procedural: any stop it marked so; null when no stop says (a Route from before #307). */
export function proceduralRoute(stops: RouteStop[]): boolean | null {
  const said = stops.flatMap((s) => (s.procedural === undefined ? [] : [s.procedural]));
  return said.length ? said.some(Boolean) : null;
}

/** An event's sources, as a state patch: only when any page was found. */
function sourcesFrom(event: { sources?: RouteSources }): Pick<UntangleState, "sources"> {
  return event.sources?.pages.length ? { sources: event.sources } : {};
}

/** The model work the state is waiting on, if any. */
export function pendingWork(state: UntangleState, prior: FactModels = NO_PRIOR): UntangleWork | null {
  if (state.status === "finding") return state.edge && !state.edge.parts ? "find-edge" : null;
  if (state.status === "planning") return "plan-route";
  if (state.status !== "lesson") return null;
  if (planningDetour(state)) return "plan-detour";
  const step = currentStep(state);
  if (step?.phase === "teach") return "teach-step";
  if (step?.phase === "judging") return "judge";
  if (step?.phase === "contrast-writing") return "write-contrast";
  if (step?.phase === "contrast-reading") return "read-contrast";
  if (step?.phase === "done" && planWanted(state, moveAfter(state, prior))) return "plan-next";
  const g = goalInHand(state);
  if (g) return g.answer !== null ? "read-goal" : null;
  // Every Fact settled, or nothing on the Route left to teach (Edge Finding found it all held): the close.
  if ((!step || step.phase === "done") && !state.moment && moveAfter(state, prior).kind === "close") return "write-moment";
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

export function untangleContext(state: UntangleState, outside: UntangleOutside = {}): UntangleContext {
  const route = currentRoute(state);
  const step = state.steps.at(-1);
  const stopOf = (key: string) => route.find((s) => s.key === key);
  const factOf = (s: UntangleStep) => stopOf(s.stopKey)?.facts.find((f) => f.slug === s.factSlug);
  const currentStop = step && stopOf(step.stopKey);
  const currentFact = step && factOf(step);
  const models = untangleFactModels(state, outside.prior);
  const model = step && models.get(step.factSlug);
  const earlier = step ? state.steps.slice(0, -1).filter((s) => sameFact(s, step)) : [];
  const reopening = step ? reopenedBy(state, step) : undefined;
  const reopenedIdea = reopening?.read?.misconception ?? null;
  return {
    goal: state.statement?.capability ?? state.outcomeLabel,
    aim: state.statement ? { shownBy: state.statement.shownBy, kind: state.statement.kind, purpose: state.statement.purpose } : null,
    gaps: (state.gaps ?? []).map(({ title, kind, description, closureTarget, conceptKey }) => ({ title, kind, description, closureTarget, conceptKey })),
    known: state.known.map((k) => ({ ...k, held: state.held[k.key] ?? "not-yet" })),
    sources: state.sources ?? NO_SOURCES,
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
            angle: step.angle ?? null,
            recheckOf: step.recheck ? (earlier.findLast((s) => s.teaching)?.teaching ?? null) : null,
            belief: step.belief ?? null,
            deep: !!step.deep,
            support: supportFor(state, models, currentStop, currentFact, earlier.length > 0, model?.lost ?? false),
            ownWords: !!step.ownWords,
            fallback: step.angle === PLAY_ANGLE ? fallbackAngle(model?.anglesTried ?? [], model?.lost ?? false) : null,
            played: askedToPlay(state, state.steps.length - 1),
            earlier: earlier.map((s) => ({
              ...factGo(s),
              taught: s.teaching ? { angle: s.instead ?? s.angle ?? null, steps: s.teaching.steps.map((m) => `${m.head}: ${m.body}`) } : null,
            })),
            wrongIdeas: model?.openWrongIdeas ?? [],
            lost: model?.lost ?? false,
            beneath: beneathOf(state, step, factOf),
            cameBack: stopOf(detourBack(state, state.steps.length - 1)?.stop ?? "")?.facts.map((f) => f.statement) ?? null,
            reopened: reopening?.answer ?? null,
            // Already open on this Fact, it is listed there: no need to say it twice.
            reopenedIdea: model?.openWrongIdeas.some((idea) => sameWrongIdea(idea, reopenedIdea)) ? null : reopenedIdea,
            procedural: proceduralRoute(currentRoute(state)),
          }
        : null,
    foundation: foundationContext(state, factOf),
    nextPlan: nextPlanContext(state, models, factOf, outside.prior ?? NO_PRIOR),
    goalCheck: goalCheckContext(state),
    factsKept: state.steps.flatMap((s, i) =>
      s.judgement && factOf(s) && !state.steps.slice(0, i).some((e) => e.judgement && sameFact(e, s)) ? [{ stopKey: s.stopKey, statement: factOf(s)!.statement }] : [],
    ),
    evidence: state.steps.flatMap((s) => (s.judgement ? [{ factSlug: s.factSlug, verdict: s.judgement.verdict, gut: s.check?.gut ?? null }] : [])),
    // Open on the learner model (a contrast that broke one closes it), and the Repairs still open on the Route's concepts.
    openWrongIdeas: distinctWrongIdeas([...[...models.values()].flatMap((m) => m.openWrongIdeas), ...(outside.openRepairs ?? [])]),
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

/** The latest explanation of the goal that reopened this step's Fact. */
function reopenedBy(state: UntangleState, step: UntangleStep) {
  return state.goal?.findLast((g) => g.read?.missed.includes(step.factSlug) && g.afterStep < state.steps.length);
}

/** How much support a teaching gives, from what the learner has shown (see `UntangleContext["current"]["support"]`). */
function supportFor(state: UntangleState, models: FactModels, stop: RouteStop, fact: RouteFact, again: boolean, lost: boolean): "less" | "concrete" | null {
  const part = edgeContext(state.edge).find((p) => p.key === stop.key);
  if (lost || (!again && part?.knows === "dont-know")) return "concrete";
  if (again) return null;
  const landed = (slug: string) => models.get(slug)?.grasp === "landed";
  const sibling = stop.facts.some((f) => f.slug !== fact.slug && landed(f.slug));
  const premises = fact.premises.length > 0 && fact.premises.every(landed);
  const edgeRight = part?.knows === "edge" && part.answers.some((a) => a.right);
  return sibling || premises || edgeRight ? "less" : null;
}

function edgeContext(edge: EdgeFinding | null | undefined): UntangleContext["edge"] {
  if (!edge?.parts) return [];
  return locateParts(edge).map((loc) => {
    const part = edge.parts!.find((p) => p.key === loc.key)!;
    const answers = edge.answers.flatMap((a) => {
      const q = a.partKey === loc.key ? part.questions.find((q) => q.factSlug === a.factSlug) : undefined;
      if (!q) return [];
      const right = a.choice === null ? null : a.choice === q.answer;
      const wrongIdea = right === false ? q.wrongIdeas?.[a.choice!]?.trim() || null : null;
      return [{ question: q.question, chose: a.choice === null ? "I don't know" : (q.options[a.choice] ?? ""), right, wrongIdea, thinking: a.thinking }];
    });
    const knows: PartKnowing =
      loc.located === "holds" ? "held" : !answers.length ? null : answers.every((a) => a.right === null) ? "dont-know" : "edge";
    return { ...loc, knows, answers };
  });
}

/** The Edge Finding question being asked, if any. */
export function edgeQuestion(state: UntangleState) {
  return state.status === "finding" && state.edge ? nextQuestion(state.edge) : null;
}

/** On a detour's foundation stop: the Fact it was put beneath. */
function beneathOf(state: UntangleState, step: UntangleStep, factOf: (s: UntangleStep) => RouteFact | undefined): string | null {
  const d = state.detours?.find((d) => d.status === "inserted" && d.stop === step.stopKey);
  return d ? (factOf({ ...step, stopKey: d.stopKey, factSlug: d.factSlug })?.statement ?? null) : null;
}

function foundationContext(state: UntangleState, factOf: (s: UntangleStep) => RouteFact | undefined): UntangleContext["foundation"] {
  const d = planningDetour(state);
  const from = d && state.steps.filter((s) => sameFact(s, d));
  const fact = from?.[0] && factOf(from[0]);
  if (!d || !from || !fact) return null;
  return {
    stop: currentRoute(state).find((s) => s.key === d.stopKey)?.label ?? d.stopKey,
    fact: fact.statement,
    need: d.need,
    // Every go answered or set aside: I'm lost, pressed before any check, steps down too.
    goes: from.filter((s) => s.check || askedOn(s)).map(factGo),
  };
}

function nextPlanContext(state: UntangleState, models: FactModels, factOf: (s: UntangleStep) => RouteFact | undefined, prior: FactModels): UntangleContext["nextPlan"] {
  const last = state.steps.at(-1);
  const fact = last && factOf(last);
  if (!last || !fact || phaseOf(last) !== "done") return null;
  const move = moveAfter(state, prior);
  if (!planWanted(state, move) || move.kind !== "teach") return null;
  const m = models.get(last.factSlug);
  // A dropped interactive counts as tried for the order (`anglesForOrder`), so it isn't offered again.
  const tried = m ? anglesForOrder(m) : [];
  const angles = (m?.lost ? LOST_ANGLE_ORDER : ANGLE_ORDER).filter((a) => !tried.includes(a));
  return { fact: fact.statement, goes: state.steps.filter((s) => sameFact(s, last)).map(factGo), angles, freshCheck: !!move.checkOnly, ownWords: ownWordsOpen(state, move) };
}

function goalCheckContext(state: UntangleState): UntangleContext["goalCheck"] {
  const g = goalInHand(state);
  if (!g?.answer) return null;
  const chain = goalChain(state);
  const slugs = new Set(chain.map(({ fact }) => fact.slug));
  // Links only to Facts still on the Route: a dropped stop's Facts aren't asked for.
  const facts = chain.map(({ stop, fact }) => ({ slug: fact.slug, stop: stop.label, statement: fact.statement, premises: fact.premises.filter((p) => slugs.has(p)) }));
  const statement = (slug: string) => facts.find((f) => f.slug === slug)?.statement ?? slug;
  return {
    facts,
    answer: g.answer,
    earlier: (state.goal ?? []).flatMap((e) => (e.read && e.answer ? [{ answer: e.answer, missed: e.read.missed.map(statement), wrongIdea: e.read.misconception ?? null }] : [])),
  };
}

async function perform(work: UntangleWork, tutor: UntangleTutor, ctx: UntangleContext, outside: UntangleOutside = {}): Promise<UntangleEvent> {
  switch (work) {
    case "find-edge":
      return { type: "edge-planned", parts: await tutor.findEdge(ctx) };
    case "plan-route":
      return { type: "route-planned", ...(await tutor.planRoute(ctx)) };
    case "plan-detour": {
      const { stop, sources } = await tutor.planFoundation(ctx);
      return { type: "detour-planned", stop, sources, landed: (await outside.landed?.([stop.key])) ?? [] };
    }
    case "teach-step":
      return { type: "taught", teaching: await (ctx.current?.recheckOf ? tutor.writeCheck(ctx) : tutor.teachStep(ctx)) };
    case "judge":
      if (ctx.current?.check?.pick !== undefined) return { type: "pick-judged", read: await tutor.judgePick(ctx) };
      return { type: "judged", judgement: await tutor.judge(ctx) };
    case "write-contrast":
      return { type: "contrast-written", contrast: await tutor.writeContrast(ctx) };
    case "read-contrast":
      return { type: "contrast-read", read: await tutor.readContrast(ctx) };
    case "plan-next":
      return { type: "next-planned", plan: await tutor.planNext(ctx) };
    case "read-goal":
      return { type: "goal-read", read: await tutor.readGoal(ctx) };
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
  deps: { tutor: UntangleTutor; mayContinue?: () => Promise<boolean>; outside?: UntangleRunOutside },
): Promise<{ state: UntangleState; stores: UntangleStore[] }> {
  const prior = deps.outside?.prior ?? NO_PRIOR;
  let outside: UntangleOutside | null = null;
  const loaded = async (): Promise<UntangleOutside> =>
    (outside ??= { ...deps.outside, openRepairs: (await deps.outside?.openRepairs?.()) ?? [] });
  const first = reduce(state, event, prior);
  let next = first.state === state ? state : { ...first.state, stoppedFor: null };
  if (event.type === "resume" || event.type === "start") next = { ...next, stoppedFor: null };
  const stores = [...first.stores];
  for (let work = pendingWork(next, prior); work; work = pendingWork(next, prior)) {
    if (deps.mayContinue && !(await deps.mayContinue())) return { state: { ...next, stoppedFor: "ceiling" }, stores };
    const known = await loaded();
    const r = reduce(next, await perform(work, deps.tutor, untangleContext(next, known), known), prior);
    if (r.state === next) break;
    next = r.state;
    stores.push(...r.stores);
  }
  return { state: next, stores };
}

/** Re-teaches expected per Fact still to settle, for estimating what a resume needs (each a teaching and a check). */
const EXPECTED_RETEACHES = 1;
/** One detour's model steps: planning its stop, fact-checking it, a search and a second fact-check when a Fact comes back ungrounded, then a teaching and a check. */
const DETOUR_STEPS = 6;

/**
 * The model steps still ahead, for admitting a later-day resume: a teaching
 * and a check per Fact, the re-teaches expected for the Facts not yet
 * settled, one detour unless one was taken, the reads of the explained goal
 * still allowed (with a reopened Fact taught between them), and the close.
 * An upper estimate, so a resume is admitted for enough. Undefined before the
 * Route is planned: the whole session is still ahead.
 */
export function stepsLeft(state: UntangleState): number | undefined {
  if (state.status === "finding" || state.status === "planning") return undefined;
  if (state.status === "closed") return 0;
  const step = currentStep(state);
  const here = !step ? 0 : step.phase === "hunch" || step.phase === "teach" ? 2 : step.phase === "done" ? 0 : 1;
  const ahead = schedule(state).length;
  const unsettled = ahead + (step && step.phase !== "done" ? 1 : 0);
  const reteach = 2 * EXPECTED_RETEACHES * unsettled;
  const detour = state.detours?.length ? 0 : DETOUR_STEPS;
  const done = state.goal?.some((g) => g.stopped || g.read?.landed);
  const reads = done ? 0 : Math.max(1, GOAL_EXPLAINS - (state.goal?.filter((g) => g.read).length ?? 0));
  const goal = reads + 2 * Math.max(0, reads - 1);
  return ahead * 2 + here + reteach + detour + goal + (state.moment ? 0 : 1);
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

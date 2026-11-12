/**
 * The Practice Session engine: about six problems on Facts the learner
 * has met, one at a time, each set after the last one's verdict. A reducer
 * over (state, event) → (next state, records to store), plus the model work
 * the state is waiting on. Every model call goes through `PracticeTutor`, so
 * tests swap in the AI SDK's mock model.
 *
 * The learner picks concepts; Broadly picks the Facts (`pickFacts`). A
 * problem names no target until after its verdict. A hint ladder ends in a
 * worked step and is never a penalty: it only stops the answer counting as
 * "came to mind unprompted". A Fact met recently is marked so, and never
 * counts as unprompted. Each answer writes one evidence entry per target
 * Fact; a session never adds ideas to the map and never moves Progress State.
 * The close is one teachable moment.
 *
 * At most one Nutshell ends a session (see ./nutshell): it targets a concept's
 * every met Fact, has fixed wording and no hints, and writes evidence only for
 * the Facts its sentence states or gets wrong.
 *
 * At most one Spot the mistake is set a session (see ./spot-the-mistake): the
 * learner finds the one wrong idea planted in a worked answer. What was
 * planted, and where, stays server-side.
 *
 * Everything the model is shown is assembled from the state alone, so a cold
 * resume carries on exactly as an unbroken session would.
 */
import type { z } from "zod";
import { keptWords, nutshellProblem } from "./nutshell";
import { sameWrongIdea } from "./wrong-idea";
import type {
  checkAnswer,
  Gut,
  PracticeMode,
  PracticeProblem,
  PracticeWayIn,
  Rung,
  RouteStop,
  TeachableMoment,
  Verdict,
  practiceEntry,
  practiceFact,
  practiceItem,
  practiceState,
  storedJudgement,
} from "./schemas";

/** About six problems: practice fits a short sitting. */
export const PROBLEM_COUNT = 6;
/** A Fact met within the last day is recent: "we'll come back to this after a gap". */
export const RECENT_MS = 24 * 60 * 60 * 1000;
const RECENT_ITEMS = 3;

export type { PracticeMode, Rung };

type MetFact = Omit<PracticeFact, "mode" | "contrast" | "with">;

/** A Practice Session idle this long closes quietly: every answer already wrote its evidence. */
export const IDLE_CLOSE_MS = 2 * 60 * 60 * 1000;

/**
 * Where the learner came in: the Desk's "Worth revisiting" band, a video right
 * after watching, a goal-first outcome right after teaching, concepts tapped
 * on the map, or Straight to practice. Absent on a session from the
 * workspace's practice card. Each kind is one of `practiceWayIn`.
 */
export type PracticeEntry = z.infer<typeof practiceEntry>;

/**
 * A met Fact picked for this session, with the mode the learner map chose for
 * it (`practiceModes`; recall when absent). Only the server sees it until the
 * problem's verdict.
 */
export type PracticeFact = z.infer<typeof practiceFact>;

/**
 * The hidden difficulty band: an internal dial that holds the learner near
 * 85% success, never shown. A clean answer nudges it up; a miss drops it
 * further, so it settles where about one in seven misses.
 */
export const TARGET_SUCCESS = 0.85;
export const START_BAND = 3;
const BAND = { min: 1, max: 5, up: 0.3 } as const;
const BAND_DOWN = (BAND.up * TARGET_SUCCESS) / (1 - TARGET_SUCCESS);

export type PracticeAnswer = z.infer<typeof checkAnswer>;
export type PracticeJudgement = z.infer<typeof storedJudgement>;
export type PracticeItem = z.infer<typeof practiceItem>;

export type ItemPhase = "setting" | "answer" | "judging" | "done";

/** A Practice Session as stored (`practiceState` in ./schemas). What held cold on Straight to practice tells an Untangle where to begin. */
export type PracticeState = z.infer<typeof practiceState>;

export type PracticeEvent =
  | { type: "start" }
  | { type: "problem-set"; problem: PracticeProblem }
  | { type: "hint" }
  | { type: "answer"; answer: string; thinking: string; gut: Gut | null; dontKnow?: boolean }
  | { type: "judged"; judgement: PracticeJudgement }
  | { type: "moment-written"; moment: TeachableMoment }
  | { type: "resume" };

/** Evidence for one Fact, the shape every session shares (see FactEvidence in ./untangle). */
export type PracticeEvidence = {
  factId: string;
  outcomeId: string | null;
  mode: PracticeMode;
  verdict: Verdict;
  gut: Gut | null;
  hintRung: Rung;
  recent: boolean;
  cameToMindUnprompted: boolean;
  /** Answered on Straight to practice, before anything was taught. */
  coldStart: boolean;
  misconception: string | null;
};

export type PracticeStore = { kind: "write-evidence"; evidence: PracticeEvidence };
export type PracticeWork = "set-problem" | "judge" | "write-moment";

/** Everything a model call sees, built from the state alone. Fixed parts first. */
export type PracticeContext = {
  goal: string;
  current: {
    mode: PracticeMode;
    targets: { factId: string; concept: string; statement: string }[];
    /** A tell-apart problem's concept beside the target. */
    contrast: { concept: string; definition: string | null } | null;
    /** A Spot the mistake problem's wrong idea to plant; null for the model to write one. */
    plant: string | null;
    /** The hidden band, in words, and how the last answer steers this problem. */
    difficulty: string;
    steer: string | null;
    problem: PracticeProblem | null;
    rung: Rung;
    answer: PracticeAnswer | null;
  } | null;
  openWrongIdeas: string[];
  /** The answered problems, word for word, latest last. */
  recent: { facts: string[]; question: string; rung: Rung; answer: string; thinking: string | null; gut: Gut | null; verdict: Verdict }[];
};

/** The model, as a Practice Session needs it. */
export type PracticeTutor = {
  setProblem(ctx: PracticeContext): Promise<PracticeProblem>;
  judge(ctx: PracticeContext): Promise<PracticeJudgement>;
  teachableMoment(ctx: PracticeContext): Promise<TeachableMoment>;
};

export function startPractice(input: Pick<PracticeState, "id" | "outcomeId" | "outcomeLabel" | "facts"> & Pick<Partial<PracticeState>, "entry" | "coldStart" | "plan" | "planSources">): PracticeState {
  const facts = input.coldStart ? input.facts.map((f) => ({ ...f, recent: false })) : input.facts;
  return { ...input, facts, status: "open", items: [], moment: null, stoppedFor: null, band: START_BAND };
}

/**
 * After Straight to practice, where an Untangle would begin: the concepts
 * whose every answered problem came cleanly with no hint. The Route starts
 * past them. Empty for any other session.
 */
export function heldCold(state: PracticeState): string[] {
  if (!state.coldStart) return [];
  const clean = new Map<string, boolean>();
  for (const item of state.items) {
    if (!item.judgement) continue;
    const ok = item.judgement.verdict === "it" && item.rung === 0;
    for (const f of factsOf(state, item)) clean.set(f.conceptKey, (clean.get(f.conceptKey) ?? true) && ok);
  }
  return [...clean].filter(([, ok]) => ok).map(([key]) => key);
}

/** Close an open session quietly once it has sat idle about two hours. No teachable moment: the answers already wrote evidence. */
export function closeIfIdle(state: PracticeState, lastActivityAt: Date, now: Date): PracticeState {
  if (state.status !== "open" || now.getTime() - lastActivityAt.getTime() < IDLE_CLOSE_MS) return state;
  return { ...state, status: "closed", closedIdle: true, stoppedFor: null };
}

export function phaseOf(item: PracticeItem): ItemPhase {
  if (!item.problem) return "setting";
  if (!item.answer) return "answer";
  if (!item.judgement) return "judging";
  return "done";
}

export function currentItem(state: PracticeState): (PracticeItem & { phase: ItemPhase }) | null {
  const item = state.items.at(-1);
  return item ? { ...item, phase: phaseOf(item) } : null;
}

/** A met Fact the learner chose to practise, with when it was met. */
export type EligibleFact = Omit<PracticeFact, "recent"> & { metAt: string };

/**
 * Broadly picks the Facts: those the learner model holds shaky first (left
 * shaky in teaching, Move on anyway included, or missed since), then those
 * met after a gap, then the ones with the least evidence so far, the longest
 * met first, spread across the chosen concepts in turn within each tier.
 */
export function pickFacts(eligible: EligibleFact[], evidence: { factId: string }[], now: Date, count = PROBLEM_COUNT, shaky: ReadonlySet<string> = new Set()): PracticeFact[] {
  const seen = new Map<string, number>();
  for (const e of evidence) seen.set(e.factId, (seen.get(e.factId) ?? 0) + 1);
  const recent = (f: EligibleFact) => now.getTime() - new Date(f.metAt).getTime() < RECENT_MS;
  const steady = (f: EligibleFact) => Number(!shaky.has(f.id));
  const ranked = [...eligible].sort(
    (a, b) =>
      steady(a) - steady(b) ||
      Number(recent(a)) - Number(recent(b)) ||
      (seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0) ||
      a.metAt.localeCompare(b.metAt) ||
      a.id.localeCompare(b.id),
  );
  const picks: EligibleFact[] = [];
  const perConcept = new Map<string, number>();
  while (picks.length < count && ranked.length) {
    // The best-ranked Fact from a concept with the fewest picks so far, within the best tier left.
    const tier = ranked.filter((f) => steady(f) === steady(ranked[0]!));
    const fewest = Math.min(...tier.map((f) => perConcept.get(f.conceptKey) ?? 0));
    const i = ranked.findIndex((f) => steady(f) === steady(ranked[0]!) && (perConcept.get(f.conceptKey) ?? 0) === fewest);
    const [f] = ranked.splice(i, 1);
    picks.push(f!);
    perConcept.set(f!.conceptKey, fewest + 1);
  }
  return picks.map(({ metAt: _, ...f }, i) => ({ ...f, recent: recent(picks[i]!) }));
}

const missed = (item: PracticeItem | undefined) => item?.judgement?.verdict === "notquite" || item?.judgement?.verdict === "edge";
const clean = (item: PracticeItem) => item.judgement?.verdict === "it" && item.rung === 0;

/** The band after an answer: up a little on a clean one, down further on a miss, halfway on a partial. */
export function steerBand(band: number, item: PracticeItem): number {
  const step = clean(item) ? BAND.up : missed(item) ? -BAND_DOWN : -BAND_DOWN / 2;
  return Math.min(BAND.max, Math.max(BAND.min, band + step));
}

/** A Nutshell asks that every met Fact has landed: an answer this session that didn't land on one takes that away. */
function nutshellStands(fact: PracticeFact, items: PracticeItem[]): boolean {
  const ids = new Set([fact.id, ...(fact.with ?? []).map((f) => f.id)]);
  const landed = (i: PracticeItem) => i.judgement?.verdict === "it" && !i.judgement.misconception;
  return items.every((i) => landed(i) || !i.factIds.some((id) => ids.has(id)));
}

/**
 * Whether this session has opened what a Spot the mistake problem might plant:
 * its given wrong idea on any Fact, or, with the model to choose, any wrong
 * idea on this Fact, which the model could write back in other words.
 */
const plantOpened = (fact: PracticeFact, items: PracticeItem[]) =>
  items.some((i) => {
    const idea = i.judgement?.misconception;
    return !!idea && (fact.plant ? sameWrongIdea(idea, fact.plant) : i.factIds.includes(fact.id));
  });

/**
 * The mode a Fact is set in now: the one the map chose, dropped back a mode
 * when the answer just before missed (a chain falls to telling apart if it
 * can, else recall; Spot the mistake falls to recall). A Nutshell keeps its
 * place through a miss elsewhere, and falls to recall of its first Fact when
 * this session shook one of its Facts.
 */
function modeNow(fact: PracticeFact, items: PracticeItem[]): PracticeMode {
  const planned = fact.mode ?? "recall";
  if (planned === "nutshell") return nutshellStands(fact, items) ? "nutshell" : "recall";
  if (planned === "mistake" && plantOpened(fact, items)) return "recall";
  if (!missed(items.at(-1)) || planned === "recall") return planned;
  return planned === "composition" && fact.contrast ? "discrimination" : "recall";
}

/** The modes that target the Fact's `with` as well as the Fact. */
const TARGETS_WITH: ReadonlySet<PracticeMode> = new Set<PracticeMode>(["composition", "nutshell"]);

function openNext(state: PracticeState): PracticeState {
  const next = state.facts[state.items.length];
  if (!next) return state;
  const mode = modeNow(next, state.items);
  const factIds = TARGETS_WITH.has(mode) ? [next.id, ...(next.with ?? []).map((f) => f.id)] : [next.id];
  // A Nutshell's wording is fixed, so it opens already set: no model call.
  const problem = mode === "nutshell" ? nutshellProblem(next.conceptLabel) : null;
  const item: PracticeItem = { factIds, mode, problem, rung: 0, answer: null, judgement: null };
  return { ...state, items: [...state.items, item] };
}

function withCurrent(state: PracticeState, patch: Partial<PracticeItem>): PracticeState {
  const items = [...state.items];
  items[items.length - 1] = { ...items[items.length - 1]!, ...patch };
  return { ...state, items };
}

/** The item's target Facts: the Fact it was set for, then any it chains with. */
const factsOf = (state: PracticeState, item: PracticeItem): MetFact[] => {
  const all = new Map<string, MetFact>();
  for (const f of state.facts) for (const g of [f, ...(f.with ?? [])]) if (!all.has(g.id)) all.set(g.id, g);
  return item.factIds.flatMap((id) => all.get(id) ?? []);
};

function evidenceOf(state: PracticeState, item: PracticeItem): PracticeEvidence[] {
  const judgement = item.judgement;
  if (!judgement) return [];
  const entry = (f: MetFact, verdict: Verdict, misconception: string | null): PracticeEvidence => ({
    factId: f.id,
    outcomeId: f.outcomeId ?? state.outcomeId,
    mode: item.mode,
    verdict,
    gut: item.answer?.gut ?? null,
    hintRung: item.rung,
    recent: f.recent,
    // A recent Fact, or one reached with help, never counts as having come to mind unprompted.
    cameToMindUnprompted: verdict === "it" && !f.recent && item.rung === 0,
    coldStart: !!state.coldStart,
    misconception,
  });
  if (item.mode !== "nutshell") return factsOf(state, item).map((f) => entry(f, judgement.verdict, judgement.misconception));
  // A Nutshell needn't list its Facts: wrong is not quite, stated gets the call, left out gets nothing.
  return factsOf(state, item).flatMap((f) => {
    if (judgement.wrongFactIds?.includes(f.id)) return [entry(f, "notquite", judgement.misconception)];
    return judgement.statedFactIds?.includes(f.id) ? [entry(f, judgement.verdict, null)] : [];
  });
}

function judgedItem(state: PracticeState, judgement: PracticeJudgement) {
  const judged = withCurrent(state, { judgement });
  const item = judged.items.at(-1)!;
  const stores = evidenceOf(judged, item).map((evidence): PracticeStore => ({ kind: "write-evidence", evidence }));
  return { state: openNext({ ...judged, band: steerBand(judged.band ?? START_BAND, item) }), stores };
}

/**
 * What keeping the session's Nutshell would store. Only one called That's it
 * can be kept; the words come from the stored answer, unless it is too long
 * to fit and `shortened` is the learner's own cut (see `keptWords`).
 */
export function nutshellToKeep(state: PracticeState, shortened?: string): { kind: "keep"; index: number; conceptId: string; text: string } | { kind: "kept" } | { kind: "not-landed" } | { kind: "too-long" } {
  const index = state.items.findIndex((i) => i.mode === "nutshell");
  const item = state.items[index];
  const conceptId = state.facts.find((f) => f.mode === "nutshell")?.conceptId;
  if (!item?.answer || !conceptId || item.judgement?.verdict !== "it") return { kind: "not-landed" };
  if (item.nutshellKept) return { kind: "kept" };
  const text = keptWords(item.answer.answer, shortened);
  return text ? { kind: "keep", index, conceptId, text } : { kind: "too-long" };
}

const unchanged = (state: PracticeState) => ({ state, stores: [] as PracticeStore[] });

export function reduce(state: PracticeState, event: PracticeEvent): { state: PracticeState; stores: PracticeStore[] } {
  if (state.status === "closed") return unchanged(state);
  const item = currentItem(state);
  switch (event.type) {
    case "start":
      return unchanged(state.items.length ? state : openNext(state));
    case "resume":
      return unchanged(state);
    case "problem-set":
      if (item?.phase !== "setting") return unchanged(state);
      // The tutor gives up on a worked answer that won't pass its check, and sets recall instead.
      return unchanged(withCurrent(state, { problem: event.problem, mode: item.mode === "mistake" && !event.problem.worked ? "recall" : item.mode }));
    case "hint":
      if (item?.phase !== "answer" || item.rung >= 3 || item.mode === "nutshell") return unchanged(state);
      return unchanged(withCurrent(state, { rung: (item.rung + 1) as Rung }));
    case "answer": {
      if (item?.phase !== "answer") return unchanged(state);
      const answer: PracticeAnswer = { answer: event.answer.trim(), thinking: event.thinking.trim(), gut: event.gut, dontKnow: !!event.dontKnow };
      const answered = withCurrent(state, { answer });
      if (!answer.dontKnow) return unchanged(answered);
      return judgedItem(answered, { verdict: "edge", held: [], missing: [], creditedMove: null, misconception: null, reply: "" });
    }
    case "judged":
      if (item?.phase !== "judging") return unchanged(state);
      return judgedItem(state, event.judgement);
    case "moment-written":
      if (pendingWork(state) !== "write-moment") return unchanged(state);
      return unchanged({ ...state, status: "closed", moment: event.moment });
  }
}

/** The model work the state is waiting on, if any. */
export function pendingWork(state: PracticeState): PracticeWork | null {
  if (state.status !== "open") return null;
  const item = currentItem(state);
  if (!item) return null;
  if (item.phase === "setting") return "set-problem";
  if (item.phase === "judging") return "judge";
  if (item.phase === "done" && state.items.length >= state.facts.length && !state.moment) return "write-moment";
  return null;
}

function contrastOf(state: PracticeState, item: PracticeItem): NonNullable<PracticeContext["current"]>["contrast"] {
  if (item.mode !== "discrimination") return null;
  const c = state.facts.find((f) => f.id === item.factIds[0])?.contrast;
  return c ? { concept: c.label, definition: c.definition } : null;
}

/** The hidden band in words for the model. Never shown to the learner. */
function difficultyWords(band: number): string {
  if (band < 1.75) return "gentle: one step, in a setting close to familiar";
  if (band < 2.5) return "easy-going: one or two steps";
  if (band < 3.5) return "middling: two steps, in a fresh setting";
  if (band < 4.25) return "demanding: a few steps, in an unfamiliar setting";
  return "stretching: several steps, an unfamiliar setting, a tempting wrong turn";
}

/** How the answer just before steers this problem. */
function steerWords(previous: PracticeItem | undefined): string | null {
  if (!previous?.judgement) return null;
  if (clean(previous)) return "the last answer came cleanly, so make this one a step harder.";
  if (missed(previous)) return "the last answer missed, so make this one gentler and come at it from a different side.";
  return "the last answer half-landed, so keep this one about as hard and aim at the part that slipped.";
}

export function practiceContext(state: PracticeState): PracticeContext {
  const item = state.items.at(-1);
  const answered = state.items.filter((i) => i.judgement && i.problem && i.answer);
  return {
    goal: state.outcomeLabel,
    current:
      item && phaseOf(item) !== "done"
        ? {
            mode: item.mode,
            targets: factsOf(state, item).map((f) => ({ factId: f.id, concept: f.conceptLabel, statement: f.statement })),
            contrast: contrastOf(state, item),
            plant: state.facts.find((f) => f.id === item.factIds[0])?.plant ?? null,
            difficulty: difficultyWords(state.band ?? START_BAND),
            steer: steerWords(state.items.at(-2)),
            problem: item.problem,
            rung: item.rung,
            answer: item.answer,
          }
        : null,
    openWrongIdeas: [...new Set(state.items.flatMap((i) => (i.judgement?.misconception ? [i.judgement.misconception] : [])))],
    // The close sees every answer (about six); a problem or a verdict sees the last few.
    recent: (pendingWork(state) === "write-moment" ? answered : answered.slice(-RECENT_ITEMS)).map((i) => ({
      facts: factsOf(state, i).map((f) => f.statement),
      // A worked answer is part of what was asked; what was planted in it is not.
      question: [...(i.problem!.worked ?? []), i.problem!.question].join(" "),
      rung: i.rung,
      answer: i.answer!.dontKnow ? "(I don't know)" : i.answer!.answer,
      thinking: i.answer!.thinking || null,
      gut: i.answer!.gut,
      verdict: i.judgement!.verdict,
    })),
  };
}

async function perform(work: PracticeWork, tutor: PracticeTutor, ctx: PracticeContext): Promise<PracticeEvent> {
  switch (work) {
    case "set-problem":
      return { type: "problem-set", problem: await tutor.setProblem(ctx) };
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
export async function runPractice(
  state: PracticeState,
  event: PracticeEvent,
  deps: { tutor: PracticeTutor; mayContinue?: () => Promise<boolean> },
): Promise<{ state: PracticeState; stores: PracticeStore[] }> {
  const first = reduce(state, event);
  let next = first.state === state && event.type !== "resume" && event.type !== "start" ? state : { ...first.state, stoppedFor: null };
  const stores = [...first.stores];
  for (let work = pendingWork(next); work; work = pendingWork(next)) {
    if (deps.mayContinue && !(await deps.mayContinue())) return { state: { ...next, stoppedFor: "ceiling" }, stores };
    const r = reduce(next, await perform(work, deps.tutor, practiceContext(next)));
    if (r.state === next) break;
    next = r.state;
    stores.push(...r.stores);
  }
  return { state: next, stores };
}

/** The model steps still ahead (a problem and a verdict per Fact, a verdict alone on a Nutshell, then the close), for admitting a later-day resume. */
export function stepsLeft(state: PracticeState): number {
  if (state.status === "closed") return 0;
  const item = currentItem(state);
  const here = !item || item.phase === "done" ? 0 : item.phase === "setting" ? 2 : 1;
  const ahead = state.facts.slice(state.items.length).reduce((n, f) => n + (modeNow(f, state.items) === "nutshell" ? 1 : 2), 0);
  return ahead + here + 1;
}

// ---------------------------------------------------------------------------
// What the learner's page sees
// ---------------------------------------------------------------------------

/** What an answer wrote, behind the quiet "What this wrote" link. */
export type WroteView = { fact: string; mode: PracticeMode; verdict: Verdict; gut: Gut | null; hintRung: Rung; recent: boolean; cameToMindUnprompted: boolean };

export type PracticeItemView = {
  mode: PracticeMode;
  /** What was planted in a worked answer, and where, is never here. */
  problem: Pick<PracticeProblem, "question" | "hints" | "worked"> | null;
  rung: Rung;
  /** "We'll come back to this after a gap": a recent Fact never counts as unprompted. */
  recent: boolean;
  answer: PracticeAnswer | null;
  judgement: Omit<PracticeJudgement, "misconception" | "wrongFactIds" | "statedFactIds"> | null;
  /** Named only after the verdict. A Nutshell has no one Fact to name. */
  target: { conceptLabel: string; statement: string } | null;
  wrote: WroteView[] | null;
  /** On a Nutshell that landed: whether it has been kept yet. Null anywhere else. */
  keep: { kept: boolean } | null;
};

export type PracticeView = {
  id: string;
  outcomeId: string | null;
  outcomeLabel: string;
  /** The strip above the stack: where the learner came from. */
  origin: { eyebrow: string; line: string };
  /** The way in, for what the close offers next. */
  from: PracticeWayIn;
  /** Closed by itself after about two hours idle. */
  closedIdle: boolean;
  status: PracticeState["status"];
  total: number;
  items: PracticeItemView[];
  moment: TeachableMoment | null;
  stoppedFor: PracticeState["stoppedFor"];
  /** The mode rail: one mode per problem, as set or (ahead) as planned. */
  modes: PracticeMode[];
  /** The lighting map: one node per concept in the session, unnamed until a problem on it has its verdict. */
  map: { label: string | null; lit: "dark" | "met" | "held" }[];
  /** The close's offer; a held-back concept is named, but the wrong idea Broadly suspects stays server-side. */
  offer: { demonstrated: { key: string; label: string }[]; heldBack: { key: string; label: string }[]; anotherPass: { key: string; label: string }[] } | null;
  offerAnswer: PracticeState["offerAnswer"] | null;
};

const listed = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** The strip's words for where the learner came in. */
export function practiceOrigin(state: Pick<PracticeState, "entry" | "outcomeLabel">): PracticeView["origin"] {
  const entry = state.entry;
  switch (entry?.kind) {
    case "desk":
      return { eyebrow: "From your Desk", line: "What's due, mixed across your outcomes." };
    case "video":
      return { eyebrow: "After watching", line: `What you just met in ${entry.title}, while it's fresh.` };
    case "taught":
      return { eyebrow: "After teaching", line: `What your Untangle just taught on ${state.outcomeLabel}.` };
    case "map":
      return { eyebrow: "From the map", line: `Practising ${listed(entry.concepts)}.` };
    case "straight":
      return { eyebrow: "Straight to practice", line: "Nothing taught first: what comes to mind shows where an Untangle would begin." };
    default:
      return { eyebrow: "From the workspace", line: `A session on ${state.outcomeLabel}.` };
  }
}

/** Each concept the session touches lights once a problem on it has a verdict: held when one landed, met otherwise. */
function lightingMap(state: PracticeState): PracticeView["map"] {
  const nodes = new Map<string, { label: string | null; lit: "dark" | "met" | "held" }>();
  for (const f of state.facts) for (const g of [f, ...(f.with ?? [])]) if (!nodes.has(g.conceptKey)) nodes.set(g.conceptKey, { label: null, lit: "dark" });
  for (const item of state.items) {
    if (!item.judgement) continue;
    for (const f of factsOf(state, item)) {
      const node = nodes.get(f.conceptKey)!;
      node.label = f.conceptLabel;
      if (node.lit !== "held") node.lit = item.judgement.verdict === "it" ? "held" : "met";
    }
  }
  return [...nodes.values()];
}

/**
 * The state as the page may see it: no Fact or concept named before its
 * verdict, and a wrong idea Broadly suspects or planted stays server-side. Hints show
 * only up to the rung asked for, so a later rung is never shown early.
 */
export function practiceView(state: PracticeState): PracticeView {
  return {
    id: state.id,
    outcomeId: state.outcomeId,
    outcomeLabel: state.outcomeLabel,
    origin: practiceOrigin(state),
    from: state.entry?.kind ?? "workspace",
    closedIdle: !!state.closedIdle,
    status: state.status,
    total: state.facts.length,
    moment: state.moment,
    stoppedFor: state.stoppedFor,
    modes: state.facts.map((f, i) => state.items[i]?.mode ?? f.mode ?? "recall"),
    map: lightingMap(state),
    offer: state.offer
      ? {
          demonstrated: state.offer.demonstrated.map(({ key, label }) => ({ key, label })),
          heldBack: state.offer.heldBack.map(({ key, label }) => ({ key, label })),
          anotherPass: state.offer.anotherPass.map(({ key, label }) => ({ key, label })),
        }
      : null,
    offerAnswer: state.offerAnswer ?? null,
    items: state.items.map((item) => {
      const facts = factsOf(state, item);
      const judged = !!item.judgement;
      const { misconception: _, wrongFactIds: _wrong, statedFactIds: _stated, ...judgement } = item.judgement ?? ({} as PracticeJudgement);
      return {
        mode: item.mode,
        problem: item.problem && { question: item.problem.question, hints: item.problem.hints.slice(0, item.rung), ...(item.problem.worked ? { worked: item.problem.worked } : {}) },
        rung: item.rung,
        recent: facts.some((f) => f.recent),
        answer: item.answer,
        judgement: judged ? judgement : null,
        target: judged && item.mode !== "nutshell" && facts[0] ? { conceptLabel: facts[0].conceptLabel, statement: facts[0].statement } : null,
        wrote: judged ? evidenceOf(state, item).map((e) => ({ fact: facts.find((f) => f.id === e.factId)!.statement, mode: e.mode, verdict: e.verdict, gut: e.gut, hintRung: e.hintRung, recent: e.recent, cameToMindUnprompted: e.cameToMindUnprompted })) : null,
        keep: item.mode === "nutshell" && item.judgement?.verdict === "it" ? { kept: !!item.nutshellKept } : null,
      };
    }),
  };
}

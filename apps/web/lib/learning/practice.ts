/**
 * The Practice Session engine: about six recall problems on Facts the learner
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
 * Everything the model is shown is assembled from the state alone, so a cold
 * resume carries on exactly as an unbroken session would.
 */
import type { Gut, Judgement, PracticeProblem, TeachableMoment, Verdict } from "./schemas";

/** About six problems: practice fits a short sitting. */
export const PROBLEM_COUNT = 6;
/** A Fact met within the last day is recent: "we'll come back to this after a gap". */
export const RECENT_MS = 24 * 60 * 60 * 1000;
const RECENT_ITEMS = 3;

export type Rung = 0 | 1 | 2 | 3;
export type PracticeMode = "recall" | "discrimination" | "composition";

/** A met Fact picked for this session. Only the server sees it until the problem's verdict. */
export type PracticeFact = { id: string; conceptKey: string; conceptLabel: string; statement: string; recent: boolean };

export type PracticeAnswer = { answer: string; thinking: string; gut: Gut | null; dontKnow: boolean };
export type PracticeJudgement = Omit<Judgement, "verdict"> & { verdict: Verdict };

export type PracticeItem = {
  /** The target Facts. One per recall problem; later modes may target several. */
  factIds: string[];
  mode: PracticeMode;
  problem: PracticeProblem | null;
  /** Highest hint rung asked for; 3 is the worked step. */
  rung: Rung;
  answer: PracticeAnswer | null;
  judgement: PracticeJudgement | null;
};

export type ItemPhase = "setting" | "answer" | "judging" | "done";

export type PracticeState = {
  id: string;
  outcomeId: string;
  outcomeLabel: string;
  status: "open" | "closed";
  /** The Facts Broadly picked, in the order they'll be set. */
  facts: PracticeFact[];
  items: PracticeItem[];
  moment: TeachableMoment | null;
  /** Set when the session's ceiling stopped it between steps; any event clears it. */
  stoppedFor: "ceiling" | null;
};

export type PracticeEvent =
  | { type: "start" }
  | { type: "problem-set"; problem: PracticeProblem }
  | { type: "hint" }
  | { type: "answer"; answer: string; thinking: string; gut: Gut | null; dontKnow?: boolean }
  | { type: "judged"; judgement: Judgement }
  | { type: "moment-written"; moment: TeachableMoment }
  | { type: "resume" };

/** Evidence for one Fact, the shape every session shares (see FactEvidence in ./untangle). */
export type PracticeEvidence = {
  factId: string;
  outcomeId: string;
  mode: PracticeMode;
  verdict: Verdict;
  gut: Gut | null;
  hintRung: Rung;
  recent: boolean;
  cameToMindUnprompted: boolean;
  misconception: string | null;
};

export type PracticeStore = { kind: "write-evidence"; evidence: PracticeEvidence };
export type PracticeWork = "set-problem" | "judge" | "write-moment";

/** Everything a model call sees, built from the state alone. Fixed parts first. */
export type PracticeContext = {
  goal: string;
  current: {
    mode: PracticeMode;
    targets: { concept: string; statement: string }[];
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
  judge(ctx: PracticeContext): Promise<Judgement>;
  teachableMoment(ctx: PracticeContext): Promise<TeachableMoment>;
};

export function startPractice(input: Pick<PracticeState, "id" | "outcomeId" | "outcomeLabel" | "facts">): PracticeState {
  return { ...input, status: "open", items: [], moment: null, stoppedFor: null };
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
 * Broadly picks the Facts: those met after a gap first, then the ones with
 * the least evidence so far, the longest met first, spread across the chosen
 * concepts in turn.
 */
export function pickFacts(eligible: EligibleFact[], evidence: { factId: string }[], now: Date, count = PROBLEM_COUNT): PracticeFact[] {
  const seen = new Map<string, number>();
  for (const e of evidence) seen.set(e.factId, (seen.get(e.factId) ?? 0) + 1);
  const recent = (f: EligibleFact) => now.getTime() - new Date(f.metAt).getTime() < RECENT_MS;
  const ranked = [...eligible].sort(
    (a, b) => Number(recent(a)) - Number(recent(b)) || (seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0) || a.metAt.localeCompare(b.metAt) || a.id.localeCompare(b.id),
  );
  const picks: EligibleFact[] = [];
  const perConcept = new Map<string, number>();
  while (picks.length < count && ranked.length) {
    // The best-ranked Fact from a concept with the fewest picks so far.
    const fewest = Math.min(...ranked.map((f) => perConcept.get(f.conceptKey) ?? 0));
    const i = ranked.findIndex((f) => (perConcept.get(f.conceptKey) ?? 0) === fewest);
    const [f] = ranked.splice(i, 1);
    picks.push(f!);
    perConcept.set(f!.conceptKey, fewest + 1);
  }
  return picks.map(({ metAt: _, ...f }, i) => ({ ...f, recent: recent(picks[i]!) }));
}

function openNext(state: PracticeState): PracticeState {
  const next = state.facts[state.items.length];
  if (!next) return state;
  const item: PracticeItem = { factIds: [next.id], mode: "recall", problem: null, rung: 0, answer: null, judgement: null };
  return { ...state, items: [...state.items, item] };
}

function withCurrent(state: PracticeState, patch: Partial<PracticeItem>): PracticeState {
  const items = [...state.items];
  items[items.length - 1] = { ...items[items.length - 1]!, ...patch };
  return { ...state, items };
}

const factsOf = (state: PracticeState, item: PracticeItem) => item.factIds.flatMap((id) => state.facts.filter((f) => f.id === id));

function evidenceOf(state: PracticeState, item: PracticeItem): PracticeEvidence[] {
  if (!item.judgement) return [];
  const verdict = item.judgement.verdict;
  return factsOf(state, item).map((f) => ({
    factId: f.id,
    outcomeId: state.outcomeId,
    mode: item.mode,
    verdict,
    gut: item.answer?.gut ?? null,
    hintRung: item.rung,
    recent: f.recent,
    // A recent Fact, or one reached with help, never counts as having come to mind unprompted.
    cameToMindUnprompted: verdict === "it" && !f.recent && item.rung === 0,
    misconception: item.judgement!.misconception,
  }));
}

function judgedItem(state: PracticeState, judgement: PracticeJudgement) {
  const judged = withCurrent(state, { judgement });
  const stores = evidenceOf(judged, judged.items.at(-1)!).map((evidence): PracticeStore => ({ kind: "write-evidence", evidence }));
  return { state: openNext(judged), stores };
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
      return unchanged(withCurrent(state, { problem: event.problem }));
    case "hint":
      if (item?.phase !== "answer" || item.rung >= 3) return unchanged(state);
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

export function practiceContext(state: PracticeState): PracticeContext {
  const item = state.items.at(-1);
  const answered = state.items.filter((i) => i.judgement && i.problem && i.answer);
  return {
    goal: state.outcomeLabel,
    current:
      item && phaseOf(item) !== "done"
        ? {
            mode: item.mode,
            targets: factsOf(state, item).map((f) => ({ concept: f.conceptLabel, statement: f.statement })),
            problem: item.problem,
            rung: item.rung,
            answer: item.answer,
          }
        : null,
    openWrongIdeas: [...new Set(state.items.flatMap((i) => (i.judgement?.misconception ? [i.judgement.misconception] : [])))],
    // The close sees every answer (about six); a problem or a verdict sees the last few.
    recent: (pendingWork(state) === "write-moment" ? answered : answered.slice(-RECENT_ITEMS)).map((i) => ({
      facts: factsOf(state, i).map((f) => f.statement),
      question: i.problem!.question,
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

/** The model steps still ahead (a problem and a verdict per Fact, then the close), for admitting a later-day resume. */
export function stepsLeft(state: PracticeState): number {
  if (state.status === "closed") return 0;
  const item = currentItem(state);
  const here = !item || item.phase === "done" ? 0 : item.phase === "setting" ? 2 : 1;
  return (state.facts.length - state.items.length) * 2 + here + 1;
}

// ---------------------------------------------------------------------------
// What the learner's page sees
// ---------------------------------------------------------------------------

/** What an answer wrote, behind the quiet "What this wrote" link. */
export type WroteView = { fact: string; mode: PracticeMode; verdict: Verdict; gut: Gut | null; hintRung: Rung; recent: boolean; cameToMindUnprompted: boolean };

export type PracticeItemView = {
  mode: PracticeMode;
  problem: PracticeProblem | null;
  rung: Rung;
  /** "We'll come back to this after a gap": a recent Fact never counts as unprompted. */
  recent: boolean;
  answer: PracticeAnswer | null;
  judgement: Omit<PracticeJudgement, "misconception"> | null;
  /** Named only after the verdict. */
  target: { conceptLabel: string; statement: string } | null;
  wrote: WroteView[] | null;
};

export type PracticeView = {
  id: string;
  outcomeId: string;
  outcomeLabel: string;
  status: PracticeState["status"];
  total: number;
  items: PracticeItemView[];
  moment: TeachableMoment | null;
  stoppedFor: PracticeState["stoppedFor"];
};

/**
 * The state as the page may see it: no Fact or concept named before its
 * verdict, and a wrong idea Broadly suspects stays server-side. Hints show
 * only up to the rung asked for, so a later rung is never shown early.
 */
export function practiceView(state: PracticeState): PracticeView {
  return {
    id: state.id,
    outcomeId: state.outcomeId,
    outcomeLabel: state.outcomeLabel,
    status: state.status,
    total: state.facts.length,
    moment: state.moment,
    stoppedFor: state.stoppedFor,
    items: state.items.map((item) => {
      const facts = factsOf(state, item);
      const judged = !!item.judgement;
      const { misconception: _, ...judgement } = item.judgement ?? ({} as PracticeJudgement);
      return {
        mode: item.mode,
        problem: item.problem && { question: item.problem.question, hints: item.problem.hints.slice(0, item.rung) },
        rung: item.rung,
        recent: facts.some((f) => f.recent),
        answer: item.answer,
        judgement: judged ? judgement : null,
        target: judged && facts[0] ? { conceptLabel: facts[0].conceptLabel, statement: facts[0].statement } : null,
        wrote: judged ? evidenceOf(state, item).map((e) => ({ fact: facts.find((f) => f.id === e.factId)!.statement, mode: e.mode, verdict: e.verdict, gut: e.gut, hintRung: e.hintRung, recent: e.recent, cameToMindUnprompted: e.cameToMindUnprompted })) : null,
      };
    }),
  };
}

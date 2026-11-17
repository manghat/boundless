/**
 * Plays one learner through a whole Untangle against a tutor, in memory: the
 * engine's reducer and model steps, never a database. The learner is anything
 * that answers what the page would ask (a persona model in the evaluation
 * harness, a script in tests). Pure apart from the tutor and learner it is given.
 */
import {
  anotherGo,
  currentRoute,
  currentStep,
  detourAt,
  edgeQuestion,
  goalInHand,
  pendingWork,
  runUntangle,
  sameFact,
  startUntangle,
  type LearnerControl,
  type UntangleEvent,
  type UntangleState,
  type UntangleTutor,
} from "@/lib/learning/untangle";
import { pageNumber } from "@/lib/learning/grounding";
import { LEARNER_CONTROL_LABEL, type Gut, type RouteFact, type Teaching } from "@/lib/learning/schemas";
import type { OutcomeParts } from "./cases";

/** What the page asks the learner for. `soFar` is the session as the learner has seen it. */
export type LearnerAsk = { soFar: string } & (
  | { kind: "edge"; question: string; options: string[] }
  /** `options`: what the hunch offers to guess from; absent on an open hunch. */
  | { kind: "hunch"; prompt: string; options?: string[] }
  /**
   * `attempt`: which go at this Fact the check is, from 1 (a re-teach makes it 2 and on).
   * `options`: the check's options, in order; absent on an own-words or open check.
   */
  | { kind: "check"; question: string; teaching: Teaching; attempt: number; options?: string[] }
  /** `reply`: what Broadly said of the check. `options`: absent on an open contrast question. */
  | { kind: "contrast"; question: string; reply: string; options?: string[] }
  /** Before the close: explain the goal in your own words. `reply`: what Broadly said of the last go, if any. */
  | { kind: "goal"; goal: string; reply: string | null }
);

/** What a hunch or a contrast question lets the learner press instead of answering. */
export type AwayControl = Extract<LearnerControl, "lost" | "move-on">;

export type LearnerReply =
  /** `choice` null is "I don't know". */
  | { kind: "edge"; choice: number | null; thinking: string }
  /**
   * `pick`: on a question with options, the 0-based option picked, or null for "I don't know"
   * (absent on an open one, which takes `text` or `answer`). `control`: press one of the
   * page's controls instead of answering (the rest is then ignored).
   */
  | { kind: "hunch"; text: string; pick?: number | null; control?: AwayControl | null }
  | { kind: "check"; answer: string; thinking: string; dontKnow: boolean; gut?: Gut | null; pick?: number | null; control?: LearnerControl | null }
  | { kind: "contrast"; text: string; pick?: number | null; thinking?: string; control?: AwayControl | null }
  /** `stop`: choose Stop here instead of explaining (the text is then ignored). */
  | { kind: "goal"; text: string; stop?: boolean };

export type Learner = { respond(ask: LearnerAsk): Promise<LearnerReply> };

export type PlayedSession = {
  state: UntangleState;
  /** "stuck": the engine waits on nothing the harness can answer (a model step that made no progress). "groundless": the Route came out empty, so nothing was taught. */
  endedBy: "closed" | "groundless" | "turn-cap" | "stuck";
  learnerTurns: number;
  /** Tutor steps, by kind: a step may make more than one model call (planRoute and planFoundation are fact-checked, teachStep too). The report counts model calls from the metered records. */
  tutorCalls: Partial<Record<keyof UntangleTutor, number>>;
  /** Distinct Facts a check was judged on, and those whose first check wasn't "it". */
  facts: { taught: number; struggled: number };
  /** Foundation stops a detour put on the Route (skipped detours don't count). */
  detours: number;
  /** Teachings shown, and how many carried an interactive, carried none, or had theirs dropped by the checks. */
  interactives: InteractiveTally;
  /** The whole session, everything Broadly decided included, for the grader. */
  transcript: string;
};

/** A session that runs this long has lost its way; the report shows it as such. */
export const MAX_LEARNER_TURNS = 40;

export async function playSession(input: {
  /** With `statement`, the outcome is played as an articulated one, its parts read as the app reads them (#257). */
  outcome: { id: string; label: string; statement?: OutcomeParts };
  learner: Learner;
  tutor: UntangleTutor;
  maxTurns?: number;
}): Promise<PlayedSession> {
  const tutorCalls: PlayedSession["tutorCalls"] = {};
  const tutor = counted(input.tutor, tutorCalls);
  const maxTurns = input.maxTurns ?? MAX_LEARNER_TURNS;
  const start = startUntangle(
    {
      id: `unt_eval_${input.outcome.id}`,
      outcomeId: input.outcome.id,
      outcomeLabel: input.outcome.label,
      statement: input.outcome.statement ? { ...input.outcome.statement, articulated: true } : null,
      held: {},
      known: [],
    },
    { findEdge: true },
  );
  let state = (await runUntangle(start, { type: "start" }, { tutor })).state;
  let learnerTurns = 0;
  let endedBy: PlayedSession["endedBy"] = "stuck";
  const step = async (event: UntangleEvent) => {
    state = (await runUntangle(state, event, { tutor })).state;
  };

  while (true) {
    if (state.status === "closed") {
      endedBy = state.groundless ? "groundless" : "closed";
      break;
    }
    if (state.status === "context") {
      await step({ type: "confirm-route" });
      continue;
    }
    const ask = askOf(state);
    if (!ask || pendingWork(state)) break;
    if (learnerTurns >= maxTurns) {
      endedBy = "turn-cap";
      break;
    }
    learnerTurns++;
    const before = state;
    await step(eventFor(await input.learner.respond(ask)));
    if (state === before) break;
  }
  const detours = (state.detours ?? []).filter((d) => d.status === "inserted").length;
  return { state, endedBy, learnerTurns, tutorCalls, facts: factTally(state), detours, interactives: interactiveTally(state), transcript: sessionTranscript(state) };
}

export type InteractiveTally = {
  /** Steps whose teaching was shown. */
  teachings: number;
  /** Of those, the ones shown with an interactive. */
  shown: number;
  /** The ones the tutor gave no interactive (null is a normal answer). */
  none: number;
  /** The ones whose interactive failed a check and was dropped: taught in words. */
  dropped: number;
  /** Each drop's reason, in step order. */
  dropReasons: string[];
};

/**
 * What a step did about an interactive. Read loosely: `interactive` (on the
 * step or its teaching) and `interactiveDropped` (a reason) are optional, and
 * older steps have neither.
 */
export function stepInteractive(step: UntangleState["steps"][number]): { kind: "shown"; spec: unknown } | { kind: "dropped"; reason: string } | { kind: "none" } {
  const dropped = field(step, "interactiveDropped");
  if (dropped !== undefined && dropped !== null && dropped !== false) return { kind: "dropped", reason: dropReason(dropped) };
  const spec = field(step, "interactive") ?? field(step.teaching, "interactive");
  return spec === undefined || spec === null ? { kind: "none" } : { kind: "shown", spec };
}

function field(o: unknown, key: string): unknown {
  return o !== null && typeof o === "object" ? (o as Record<string, unknown>)[key] : undefined;
}

function dropReason(d: unknown): string {
  if (typeof d === "string") return d || "unspecified";
  const reason = field(d, "reason") ?? field(d, "kind");
  return typeof reason === "string" && reason ? reason : "unspecified";
}

function interactiveTally(state: UntangleState): InteractiveTally {
  const tally: InteractiveTally = { teachings: 0, shown: 0, none: 0, dropped: 0, dropReasons: [] };
  for (const s of state.steps) {
    if (!s.teaching) continue;
    tally.teachings++;
    const i = stepInteractive(s);
    if (i.kind === "dropped") {
      tally.dropped++;
      tally.dropReasons.push(i.reason);
    } else tally[i.kind]++;
  }
  return tally;
}

function factTally(state: UntangleState): PlayedSession["facts"] {
  const first = new Map<string, string>();
  for (const s of state.steps) {
    const key = `${s.stopKey}/${s.factSlug}`;
    if (s.judgement && !first.has(key)) first.set(key, s.judgement.verdict);
  }
  return { taught: first.size, struggled: [...first.values()].filter((v) => v !== "it").length };
}

function counted(tutor: UntangleTutor, calls: PlayedSession["tutorCalls"]): UntangleTutor {
  const wrap = <K extends keyof UntangleTutor>(k: K) =>
    ((ctx: Parameters<UntangleTutor[K]>[0]) => {
      calls[k] = (calls[k] ?? 0) + 1;
      return tutor[k](ctx);
    }) as UntangleTutor[K];
  return {
    findEdge: wrap("findEdge"),
    planRoute: wrap("planRoute"),
    planFoundation: wrap("planFoundation"),
    teachStep: wrap("teachStep"),
    writeCheck: wrap("writeCheck"),
    judge: wrap("judge"),
    judgePick: wrap("judgePick"),
    readContrast: wrap("readContrast"),
    writeContrast: wrap("writeContrast"),
    planNext: wrap("planNext"),
    readGoal: wrap("readGoal"),
    teachableMoment: wrap("teachableMoment"),
  };
}

/** What the page is asking the learner for now, if anything. */
function askOf(state: UntangleState): LearnerAsk | null {
  const soFar = sessionTranscript(state, { asLearner: true });
  const edge = edgeQuestion(state);
  if (edge) return { soFar, kind: "edge", question: edge.question.question, options: edge.question.options };
  const goal = state.status === "lesson" ? goalInHand(state) : null;
  if (goal?.answer === null) return { soFar, kind: "goal", goal: state.outcomeLabel, reply: state.goal?.findLast((g) => g.read)?.read?.reply ?? null };
  const step = state.status === "lesson" ? currentStep(state) : null;
  if (step?.phase === "hunch") return { soFar, kind: "hunch", prompt: step.hunch.prompt, ...(step.hunch.options?.length ? { options: step.hunch.options } : {}) };
  if (step?.phase === "check") {
    const attempt = state.steps.filter((s) => sameFact(s, step)).length;
    const options = step.teaching!.check.options?.map((o) => o.text);
    return { soFar, kind: "check", question: step.teaching!.check.question, teaching: step.teaching!, attempt, ...(options?.length ? { options } : {}) };
  }
  if (step?.phase === "contrast") {
    const c = step.contrast!;
    return { soFar, kind: "contrast", question: c.question, reply: step.judgement!.reply, ...(c.options?.length ? { options: c.options } : {}) };
  }
  return null;
}

function eventFor(reply: LearnerReply): UntangleEvent {
  switch (reply.kind) {
    case "edge":
      return { type: "edge-answer", choice: reply.choice, thinking: reply.thinking };
    case "hunch":
      if (reply.control) return { type: "control", control: reply.control };
      return reply.pick === undefined ? { type: "hunch", text: reply.text } : { type: "hunch", text: reply.text, pick: reply.pick };
    case "check":
      if (reply.control) return { type: "control", control: reply.control };
      if (reply.pick !== undefined) return { type: "answer", answer: "", thinking: reply.thinking, gut: reply.gut ?? null, pick: reply.pick };
      return { type: "answer", answer: reply.answer, thinking: reply.thinking, gut: reply.gut ?? null, dontKnow: reply.dontKnow };
    case "contrast":
      if (reply.control) return { type: "control", control: reply.control };
      return reply.pick === undefined ? { type: "contrast-answer", text: reply.text } : { type: "contrast-answer", text: reply.text, pick: reply.pick, thinking: reply.thinking ?? "" };
    case "goal":
      return reply.stop ? { type: "goal-stop" } : { type: "explain-goal", text: reply.text };
  }
}

const numbered = (options: string[]) => options.map((o, n) => `(${n + 1}) ${o}`).join(" ");

/**
 * The session as text. `asLearner` leaves out what the page keeps server-side
 * (wrong ideas Broadly suspects, what held and what was missing, right answers
 * to Edge Finding questions not yet answered); the grader reads it all.
 */
export function sessionTranscript(state: UntangleState, opts: { asLearner?: boolean } = {}): string {
  const all = !opts.asLearner;
  const lines = [`Goal: ${state.outcomeLabel}`];
  const parts = state.edge?.parts ?? [];
  if (state.edge?.answers.length) {
    lines.push("", "## Edge Finding");
    for (const a of state.edge.answers) {
      const q = parts.find((p) => p.key === a.partKey)?.questions.find((q) => q.factSlug === a.factSlug);
      if (!q) continue;
      const chose = a.choice === null ? "I don't know" : q.options[a.choice];
      lines.push(`- Q: ${q.question} Options: ${q.options.map((o, i) => `(${i + 1}) ${o}`).join(" ")}`);
      lines.push(`  Learner chose: ${chose}${a.choice === null ? "" : a.choice === q.answer ? " (right)" : " (wrong)"}${a.thinking ? ` Thinking: ${a.thinking}` : ""}`);
    }
  }
  // Questions from the Edge Finding thinking, as the route screen shows them.
  for (const a of state.edgeAsked ?? [])
    lines.push(`Broadly (you asked: ${a.question}): ${a.about === "later" ? `it comes up later${a.stop ? `, at ${a.stop}` : ""}.` : "kept as a direction of its own, to untangle next."}`);
  const route = currentRoute(state);
  if (state.groundless) lines.push("", "Broadly: couldn't find solid ground for this one. Find something to watch.");
  if (route.length && state.confirmed) {
    lines.push("", "## Route");
    const detourStops = new Set((state.detours ?? []).flatMap((d) => (d.status === "inserted" && d.stop ? [d.stop] : [])));
    const sources = state.sources?.pages ?? [];
    // What each Fact rests on, and what the search found, for the grader: exact detail is checked against these.
    const marks = (f: RouteFact) => (all && f.grounding !== undefined ? ` [${f.grounding ? `page ${pageNumber(sources, f.grounding)}` : "ungrounded"}${f.exact ? ", exact" : ""}]` : "");
    route.forEach((s, i) => lines.push(`${i + 1}. ${s.label}${detourStops.has(s.key) ? " (detour)" : ""}: ${s.facts.map((f) => `${f.statement}${marks(f)}`).join(" | ")}`));
    if (all && sources.length) {
      lines.push("", "## Sources", ...sources.map((p, n) => `[${n + 1}] ${p.title} (${p.url})`), ...(state.sources?.passages ?? []).map((s) => `- ${s.pages.map((n) => `[${n}]`).join("")} ${s.text}`));
    }
  }
  const goalGoes = (at: number) => {
    for (const g of (state.goal ?? []).filter((g) => g.afterStep === at)) {
      lines.push("", "## Explain the goal", "Broadly: Explain the goal in your own words.");
      if (g.stopped) lines.push("Learner pressed: Stop here");
      else if (g.answer !== null) lines.push(`Learner: ${g.answer}`);
      if (g.read) {
        lines.push(`Broadly: ${g.read.reply}`);
        if (all) lines.push(`  [${g.read.landed ? "landed" : `missed, reopened: ${g.read.missed.join("; ")}`}]`);
      }
    }
  };
  state.steps.forEach((s, i) => {
    goalGoes(i);
    const stop = route.find((r) => r.key === s.stopKey);
    const fact = stop?.facts.find((f) => f.slug === s.factSlug);
    const again = anotherGo(state, i);
    const detour = detourAt(state, i);
    if (detour?.kind === "into") lines.push("", `Detour: stepping down from ${detour.from} to ${stop?.label ?? s.stopKey}${detour.need ? ` (missing: ${detour.need})` : ""}`);
    if (detour?.kind === "back") lines.push("", `Back from the detour through ${detour.foundation}`);
    lines.push("", `## Step ${i + 1}: ${stop?.label ?? s.stopKey}${again ? " (another go at the same Fact)" : ""}${all ? ` (Fact: ${fact?.statement ?? s.factSlug})` : ""}`);
    if (again) lines.push(`Broadly (re-teach${s.angle ? `, angle: ${s.angle}` : ""})${all && s.deep ? " [another contrast: the wrong idea is deep]" : ""}`);
    else {
      lines.push(`Broadly (hunch): ${s.hunch.prompt}${s.hunch.options?.length ? ` Options: ${numbered(s.hunch.options)}` : ""}`);
      if (s.hunch.pick !== undefined) lines.push(`Learner guessed: ${s.hunch.pick === null ? "I don't know" : `(${s.hunch.pick + 1}) ${s.hunch.options?.[s.hunch.pick] ?? ""}`}`);
      else if (s.hunch.answer !== null) lines.push(`Learner: ${s.hunch.answer || "(skipped)"}`);
    }
    if (s.teaching) {
      const t = s.teaching;
      if (!s.recheck) {
        lines.push(`Broadly (teaching): ${t.resolution} ${t.fact} ${t.because}`);
        for (const m of t.steps) lines.push(`  - ${m.head}: ${m.body}`);
        const interactive = stepInteractive(s);
        if (interactive.kind === "shown") lines.push(`Broadly (interactive): ${JSON.stringify(interactive.spec)}`);
        if (interactive.kind === "dropped") lines.push(`Broadly: The hands-on part didn't build, so here it is in words.${all ? ` [interactive dropped: ${interactive.reason}]` : ""}`);
      }
      const options = t.check.options ?? [];
      lines.push(`Broadly (${s.recheck ? "fresh check, same teaching" : s.ownWords ? "check, in your own words" : "check"}): ${t.check.question}`);
      options.forEach((o, n) => lines.push(`  (${n + 1}) ${o.text}${all ? ` [${n === t.check.right ? "right" : `wrong idea: ${o.wrongIdea ?? "untagged"}`}]` : ""}`));
    }
    const gut = s.check?.gut ? `, gut: ${s.check.gut}` : "";
    if (s.check?.pick !== undefined) {
      const p = s.check.pick;
      lines.push(`Learner picked: ${p === null ? "I don't know" : `(${p + 1}) ${s.check.answer}`}${gut}${s.check.thinking ? ` (thinking: ${s.check.thinking})` : ""}`);
    } else if (s.check) lines.push(`Learner: ${s.check.dontKnow ? "I don't know" : s.check.answer}${gut}${s.check.thinking ? ` (thinking: ${s.check.thinking})` : ""}`);
    else {
      const pressed: LearnerControl | null = s.movedOn ? "move-on" : s.lost ? "lost" : (s.asked ?? null);
      if (pressed) lines.push(`Learner pressed: ${LEARNER_CONTROL_LABEL[pressed]}`);
    }
    const j = s.judgement;
    if (j) {
      lines.push(`Broadly (verdict ${j.verdict}): ${j.reply}`);
      // Questions from their thinking, as the learner sees them under the verdict.
      for (const a of j.asked ?? [])
        lines.push(
          a.about === "this-step"
            ? `Broadly (you asked: ${a.question}): ${a.answer ?? "(no answer)"}`
            : a.about === "later"
              ? `Broadly (you asked: ${a.question}): it comes up later${a.stop ? `, at ${a.stop}` : ""}.`
              : `Broadly (you asked: ${a.question}): kept as a direction of its own, to untangle next.`,
        );
      if (all) {
        if (j.held.length) lines.push(`  [held: ${j.held.join("; ")}]`);
        if (j.missing.length) lines.push(`  [missing: ${j.missing.join("; ")}]`);
        if (j.misconception) lines.push(`  [wrong idea: ${j.misconception}]`);
      }
    }
    if (s.contrast) {
      const c = s.contrast;
      lines.push(`Broadly (contrast): ${c.question}`);
      (c.options ?? []).forEach((o, n) => lines.push(`  (${n + 1}) ${o}${all && n === c.right ? " [right]" : ""}`));
      if (c.pick !== undefined) lines.push(`Learner picked: ${c.pick === null ? "I don't know" : `(${c.pick + 1}) ${c.answer}`}${c.thinking ? ` (thinking: ${c.thinking})` : ""}`);
      else if (c.answer !== null) lines.push(`Learner: ${c.answer}`);
      if (s.contrast.fix) lines.push(`Broadly (fix): ${s.contrast.fix}${all && s.contrast.outcome ? ` [wrong idea ${s.contrast.outcome}]` : ""}`);
    }
    // The planning call's read of the miss, before the next go (#287).
    if (all && s.plan?.missKind) lines.push(`  [miss read as: ${s.plan.missKind}${s.plan.wrongIdeaDepth ? `, ${s.plan.wrongIdeaDepth}` : ""}]`);
  });
  goalGoes(state.steps.length);
  if (state.moment) lines.push("", "## Close", `Broadly: ${state.moment.lean} ${state.moment.start}`);
  return lines.join("\n");
}

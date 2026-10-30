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
import { LEARNER_CONTROL_LABEL, type Teaching } from "@/lib/learning/schemas";

/** What the page asks the learner for. `soFar` is the session as the learner has seen it. */
export type LearnerAsk = { soFar: string } & (
  | { kind: "edge"; question: string; options: string[] }
  | { kind: "hunch"; prompt: string }
  /** `attempt`: which go at this Fact the check is, from 1 (a re-teach makes it 2 and on). */
  | { kind: "check"; question: string; teaching: Teaching; attempt: number }
  | { kind: "contrast"; question: string; reply: string }
  /** Before the close: explain the goal in your own words. `reply`: what Broadly said of the last go, if any. */
  | { kind: "goal"; goal: string; reply: string | null }
);

/** What a hunch or a contrast question lets the learner press instead of answering. */
export type AwayControl = Extract<LearnerControl, "lost" | "move-on">;

export type LearnerReply =
  /** `choice` null is "I don't know". */
  | { kind: "edge"; choice: number | null; thinking: string }
  /** `control`: I'm lost or Move on anyway instead (the text is then ignored). */
  | { kind: "hunch"; text: string; control?: AwayControl | null }
  /** `control`: press one of the page's controls instead of answering (the answer is then ignored). */
  | { kind: "check"; answer: string; thinking: string; dontKnow: boolean; control?: LearnerControl | null }
  | { kind: "contrast"; text: string; control?: AwayControl | null }
  /** `stop`: choose Stop here instead of explaining (the text is then ignored). */
  | { kind: "goal"; text: string; stop?: boolean };

export type Learner = { respond(ask: LearnerAsk): Promise<LearnerReply> };

export type PlayedSession = {
  state: UntangleState;
  /** "stuck": the engine waits on nothing the harness can answer (a model step that made no progress). */
  endedBy: "closed" | "turn-cap" | "stuck";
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
  outcome: { id: string; label: string };
  learner: Learner;
  tutor: UntangleTutor;
  maxTurns?: number;
}): Promise<PlayedSession> {
  const tutorCalls: PlayedSession["tutorCalls"] = {};
  const tutor = counted(input.tutor, tutorCalls);
  const maxTurns = input.maxTurns ?? MAX_LEARNER_TURNS;
  const start = startUntangle({ id: `unt_eval_${input.outcome.id}`, outcomeId: input.outcome.id, outcomeLabel: input.outcome.label, held: {}, known: [] }, { findEdge: true });
  let state = (await runUntangle(start, { type: "start" }, { tutor })).state;
  let learnerTurns = 0;
  let endedBy: PlayedSession["endedBy"] = "stuck";
  const step = async (event: UntangleEvent) => {
    state = (await runUntangle(state, event, { tutor })).state;
  };

  while (true) {
    if (state.status === "closed") {
      endedBy = "closed";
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
    judge: wrap("judge"),
    readContrast: wrap("readContrast"),
    reread: wrap("reread"),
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
  if (step?.phase === "hunch") return { soFar, kind: "hunch", prompt: step.hunch.prompt };
  if (step?.phase === "check") {
    const attempt = state.steps.filter((s) => sameFact(s, step)).length;
    return { soFar, kind: "check", question: step.teaching!.check.question, teaching: step.teaching!, attempt };
  }
  if (step?.phase === "contrast") return { soFar, kind: "contrast", question: step.contrast!.question, reply: step.judgement!.reply };
  return null;
}

function eventFor(reply: LearnerReply): UntangleEvent {
  switch (reply.kind) {
    case "edge":
      return { type: "edge-answer", choice: reply.choice, thinking: reply.thinking };
    case "hunch":
      return reply.control ? { type: "control", control: reply.control } : { type: "hunch", text: reply.text };
    case "check":
      if (reply.control) return { type: "control", control: reply.control };
      return { type: "answer", answer: reply.answer, thinking: reply.thinking, gut: null, dontKnow: reply.dontKnow };
    case "contrast":
      return reply.control ? { type: "control", control: reply.control } : { type: "contrast-answer", text: reply.text };
    case "goal":
      return reply.stop ? { type: "goal-stop" } : { type: "explain-goal", text: reply.text };
  }
}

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
  const route = currentRoute(state);
  if (route.length && state.confirmed) {
    lines.push("", "## Route");
    const detourStops = new Set((state.detours ?? []).flatMap((d) => (d.status === "inserted" && d.stop ? [d.stop] : [])));
    route.forEach((s, i) => lines.push(`${i + 1}. ${s.label}${detourStops.has(s.key) ? " (detour)" : ""}: ${s.facts.map((f) => f.statement).join(" | ")}`));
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
    if (again) lines.push(`Broadly (re-teach${s.angle ? `, angle: ${s.angle}` : ""})`);
    else {
      lines.push(`Broadly (hunch): ${s.hunch.prompt}`);
      if (s.hunch.answer !== null) lines.push(`Learner: ${s.hunch.answer || "(skipped)"}`);
    }
    if (s.teaching) {
      const t = s.teaching;
      lines.push(`Broadly (teaching): ${t.resolution} ${t.fact} ${t.because}`);
      for (const m of t.steps) lines.push(`  - ${m.head}: ${m.body}`);
      const interactive = stepInteractive(s);
      if (interactive.kind === "shown") lines.push(`Broadly (interactive): ${JSON.stringify(interactive.spec)}`);
      if (interactive.kind === "dropped") lines.push(`Broadly: The hands-on part didn't build, so here it is in words.${all ? ` [interactive dropped: ${interactive.reason}]` : ""}`);
      lines.push(`Broadly (check): ${t.check.question}`);
    }
    if (s.check) lines.push(`Learner: ${s.check.dontKnow ? "I don't know" : s.check.answer}${s.check.thinking ? ` (thinking: ${s.check.thinking})` : ""}`);
    else {
      const pressed: LearnerControl | null = s.movedOn ? "move-on" : s.lost ? "lost" : (s.asked ?? null);
      if (pressed) lines.push(`Learner pressed: ${LEARNER_CONTROL_LABEL[pressed]}`);
    }
    const j = s.judgement;
    if (j) {
      lines.push(`Broadly (verdict ${j.verdict}): ${j.reply}`);
      if (all) {
        if (j.held.length) lines.push(`  [held: ${j.held.join("; ")}]`);
        if (j.missing.length) lines.push(`  [missing: ${j.missing.join("; ")}]`);
        if (j.misconception) lines.push(`  [wrong idea: ${j.misconception}]`);
      }
    }
    if (s.contrast) {
      lines.push(`Broadly (contrast): ${s.contrast.question}`);
      if (s.contrast.answer !== null) lines.push(`Learner: ${s.contrast.answer}`);
      if (s.contrast.fix) lines.push(`Broadly (fix): ${s.contrast.fix}${all && s.contrast.outcome ? ` [wrong idea ${s.contrast.outcome}]` : ""}`);
    }
  });
  goalGoes(state.steps.length);
  if (state.moment) lines.push("", "## Close", `Broadly: ${state.moment.lean} ${state.moment.start}`);
  return lines.join("\n");
}

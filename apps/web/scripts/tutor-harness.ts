/**
 * The evaluation harness: plays learner personas against the real Untangle
 * tutor on the outcomes in lib/harness/cases.ts, grades every session on the
 * rubric with a model, and writes a Markdown report. Outside CI: it spends
 * real Gemini calls (about $0.40 for the default 4 × 2 run).
 *
 *   bun --conditions=react-server --env-file=.env.local scripts/tutor-harness.ts \
 *     [--personas lost-beginner,expert] [--outcomes seasons] [--runs 1] \
 *     [--out ../../docs/evals/untangle-baseline.md] [--transcripts <dir>] [--title "…"]
 *
 * Needs only GEMINI_API_KEY. The Untangle runs in memory (reducer and real
 * tutor); no database is touched, and database URLs are cleared before
 * anything loads. See docs/evals/README.md for when a run is required.
 */
for (const k of Object.keys(process.env)) if (k.endsWith("DATABASE_URL")) delete process.env[k];

const { mkdirSync, writeFileSync } = await import("node:fs");
const { dirname, join } = await import("node:path");
const { parseArgs } = await import("node:util");
const { untangleTutor } = await import("@/lib/ai/untangle-tutor");
const { tutor } = await import("@/lib/ai/tutor");
const { HARNESS_PROMPT_VERSION, UNTANGLE_PROMPT_VERSION } = await import("@/lib/ai/prompts");
const { estimatedCostUsd } = await import("@/lib/learning/cost");
const { DEFAULT_RUNS, OUTCOMES, PERSONAS } = await import("@/lib/harness/cases");
const { gradeSession, personaLearner } = await import("@/lib/harness/models");
const { playSession } = await import("@/lib/harness/play");
const { renderReport, teachingCallTotals } = await import("@/lib/harness/report");
type SessionResult = import("@/lib/harness/report").SessionResult;
type AiCallRecord = import("@/lib/learning/cost").AiCallRecord;

if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set (run with --env-file=.env.local).");

const { values: args } = parseArgs({
  options: {
    personas: { type: "string" },
    outcomes: { type: "string" },
    runs: { type: "string" },
    out: { type: "string" },
    transcripts: { type: "string" },
    title: { type: "string" },
    concurrency: { type: "string" },
  },
});
const pick = <T extends { id: string }>(all: T[], ids: string | undefined) => {
  if (!ids) return all;
  const chosen = ids.split(",").map((id) => all.find((x) => x.id === id) ?? (() => { throw new Error(`Unknown case: ${id}`); })());
  return chosen;
};
const personas = pick(PERSONAS, args.personas);
const outcomes = pick(OUTCOMES, args.outcomes);
const runs = Number(args.runs ?? DEFAULT_RUNS);
const now = new Date();
const callCost = (c: AiCallRecord) => estimatedCostUsd({ ...c, createdAt: now });
const cost = (calls: AiCallRecord[]) => calls.reduce((n, c) => n + callCost(c), 0);

const jobs = outcomes.flatMap((outcome) => personas.flatMap((persona) => Array.from({ length: runs }, (_, run) => ({ outcome, persona, run }))));

async function one({ outcome, persona, run }: (typeof jobs)[number]): Promise<SessionResult> {
  const tutorCalls: AiCallRecord[] = [];
  const harnessCalls: AiCallRecord[] = [];
  const base = { persona: persona.label, outcome: outcome.label };
  const tag = `${persona.id} × ${outcome.id}${runs > 1 ? ` #${run + 1}` : ""}`;
  try {
    const played = await playSession({
      outcome: { id: `${outcome.id}-${persona.id}-${run}`, label: outcome.label },
      learner: personaLearner(persona, outcome, (c) => harnessCalls.push(c)),
      tutor: untangleTutor((c) => void tutorCalls.push(c)),
    });
    const grade = await gradeSession({ transcript: played.transcript, persona, outcome }, (c) => harnessCalls.push(c));
    if (args.transcripts) {
      mkdirSync(args.transcripts, { recursive: true });
      writeFileSync(join(args.transcripts, `${tag.replace(/[^a-z0-9#-]+/gi, "_")}.md`), `${played.transcript}\n\n---\n\n${JSON.stringify(grade, null, 2)}\n`);
    }
    console.log(`done ${tag}: ${played.endedBy}, ${played.learnerTurns} turns, ${tutorCalls.length} tutor calls`);
    return {
      ...base,
      endedBy: played.endedBy,
      learnerTurns: played.learnerTurns,
      tutorCalls: tutorCalls.length,
      tutorCostUsd: cost(tutorCalls),
      harnessCostUsd: cost(harnessCalls),
      factsTaught: played.facts.taught,
      factsStruggled: played.facts.struggled,
      detours: played.detours,
      interactives: played.interactives,
      teachingCalls: teachingCallTotals(tutorCalls, callCost),
      grade,
    };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    console.error(`failed ${tag}: ${error}`);
    return { ...base, endedBy: "error", learnerTurns: 0, tutorCalls: tutorCalls.length, tutorCostUsd: cost(tutorCalls), harnessCostUsd: cost(harnessCalls), factsTaught: 0, factsStruggled: 0, teachingCalls: teachingCallTotals(tutorCalls, callCost), grade: null, error };
  }
}

/** Sessions run a few at a time; results keep the job order. */
const results: SessionResult[] = new Array(jobs.length);
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(Number(args.concurrency ?? 4), jobs.length) }, async () => {
    while (next < jobs.length) {
      const i = next++;
      results[i] = await one(jobs[i]!);
    }
  }),
);

const report = renderReport(results, {
  title: args.title ?? "Untangle evaluation",
  date: now.toISOString().slice(0, 10),
  model: tutor().modelId("reason"),
  promptVersion: UNTANGLE_PROMPT_VERSION,
  harnessVersion: HARNESS_PROMPT_VERSION,
});
const out = args.out ?? join(import.meta.dirname, "../../../docs/evals", `untangle-${now.toISOString().slice(0, 10)}.md`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, report);
console.log(`\nReport: ${out}`);
console.log(report.split("\n").filter((l) => l.startsWith("Tutor cost") || l.startsWith("Harness overhead")).join("\n"));

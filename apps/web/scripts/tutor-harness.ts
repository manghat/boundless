/**
 * The evaluation harness: plays learner personas against the real Untangle
 * tutor on the outcomes in lib/harness/cases.ts, grades every session on the
 * rubric with a model, and writes a Markdown report. Outside CI: it spends
 * real Gemini calls (about $0.40 for the default 4 × 2 run).
 *
 *   bun --conditions=react-server --env-file=.env.local scripts/tutor-harness.ts \
 *     [--personas lost-beginner,expert] [--outcomes seasons] [--runs 1] [--articulated] \
 *     [--out ../../docs/evals/untangle-<date>.md] [--transcripts <dir>] [--items <file.json>] [--title "…"] \
 *     [--baseline ../../docs/evals/untangle-2026-11-03-wording-calibrated.md]
 *
 * Every run keeps the eval itself and its raw material beside the report, in
 * docs/evals/runs/<report name>/: eval.json (the exact personas and outcomes
 * played, the options, the models and prompt versions, and the git commit that
 * holds the harness's prompts and rubric), each session's transcript and grade,
 * and every judged item with the judge's read. A later model, prompt or judge
 * can be tried on the same eval. --transcripts and --items move the last two.
 *
 * Needs only GEMINI_API_KEY. The Untangle runs in memory (reducer and real
 * tutor); no database is touched, and database URLs are cleared before
 * anything loads. See docs/evals/README.md for when a run is required.
 */
for (const k of Object.keys(process.env)) if (k.endsWith("DATABASE_URL")) delete process.env[k];

const { existsSync, mkdirSync, readFileSync, writeFileSync } = await import("node:fs");
const { basename, dirname, join } = await import("node:path");
const { execFileSync } = await import("node:child_process");
const { parseArgs } = await import("node:util");
const { untangleTutor } = await import("@/lib/ai/untangle-tutor");
const { tutor } = await import("@/lib/ai/tutor");
const { HARNESS_PROMPT_VERSION, UNTANGLE_PROMPT_VERSION } = await import("@/lib/ai/prompts");
const { MODEL_IDS } = await import("@/lib/ai/models");
const { estimatedCostUsd } = await import("@/lib/learning/cost");
const { DEFAULT_RUNS, OUTCOMES, PERSONAS } = await import("@/lib/harness/cases");
const { gradeSession, personaLearner, reviewStep } = await import("@/lib/harness/models");
const { heldWrongIdea } = await import("@/lib/harness/cases");
const { judgeFails, judgedItems, sessionChecks, stepItems } = await import("@/lib/harness/steps");
const { baselineTotals } = await import("@/lib/harness/gate");
type StepReview = import("@/lib/learning/schemas").StepReview;
const { playSession } = await import("@/lib/harness/play");
const { currentRoute } = await import("@/lib/learning/untangle");
const { emptiedCoreStops, renderReport, searchCallTotals, teachingCallTotals } = await import("@/lib/harness/report");
type SessionResult = import("@/lib/harness/report").SessionResult;
type AiCallRecord = import("@/lib/learning/cost").AiCallRecord;
type UnsourcedDrop = import("@/lib/learning/fact-check").UnsourcedDrop;

if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set (run with --env-file=.env.local).");

const { values: args } = parseArgs({
  options: {
    personas: { type: "string" },
    outcomes: { type: "string" },
    /** Play each outcome as an articulated one, with its Outcome Statement parts (#257). */
    articulated: { type: "boolean" },
    runs: { type: "string" },
    out: { type: "string" },
    transcripts: { type: "string" },
    items: { type: "string" },
    title: { type: "string" },
    concurrency: { type: "string" },
    baseline: { type: "string" },
  },
});
const pick = <T extends { id: string }>(all: T[], ids: string | undefined) => {
  if (!ids) return all;
  const chosen = ids.split(",").map((id) => all.find((x) => x.id === id) ?? (() => { throw new Error(`Unknown case: ${id}`); })());
  return chosen;
};
const personas = pick(PERSONAS.filter((p) => args.personas || !p.apart), args.personas);
const outcomes = pick(OUTCOMES.filter((o) => args.outcomes || !o.apart), args.outcomes);
const runs = Number(args.runs ?? DEFAULT_RUNS);
const now = new Date();
const callCost = (c: AiCallRecord) => estimatedCostUsd({ ...c, createdAt: now });
const cost = (calls: AiCallRecord[]) => calls.reduce((n, c) => n + callCost(c), 0);

const out = args.out ?? join(import.meta.dirname, "../../../docs/evals", `untangle-${now.toISOString().slice(0, 10)}.md`);
const runDir = join(dirname(out), "runs", basename(out, ".md"));
const transcriptsDir = args.transcripts ?? join(runDir, "transcripts");
const itemsFile = args.items ?? join(runDir, "items.json");

// The eval as run: enough to play it again on another model, or to read a later run against it.
const git = (...a: string[]) => execFileSync("git", a, { cwd: import.meta.dirname, encoding: "utf8" }).trim();
mkdirSync(runDir, { recursive: true });
writeFileSync(
  join(runDir, "eval.json"),
  JSON.stringify(
    {
      title: args.title ?? "Untangle evaluation",
      date: now.toISOString(),
      // The harness's persona, grader and step-review prompts and the rubric live in code at this commit.
      commit: git("rev-parse", "HEAD"),
      uncommittedChanges: git("status", "--porcelain", "--", ".").length > 0,
      models: MODEL_IDS,
      untanglePromptVersion: UNTANGLE_PROMPT_VERSION,
      harnessPromptVersion: HARNESS_PROMPT_VERSION,
      options: { runs, articulated: !!args.articulated, baseline: args.baseline ?? null },
      personas,
      outcomes,
    },
    null,
    2,
  ),
);

const jobs = outcomes.flatMap((outcome) => personas.flatMap((persona) => Array.from({ length: runs }, (_, run) => ({ outcome, persona, run }))));

async function one({ outcome, persona, run }: (typeof jobs)[number]): Promise<SessionResult> {
  const tutorCalls: AiCallRecord[] = [];
  const harnessCalls: AiCallRecord[] = [];
  const unsourced: UnsourcedDrop[] = [];
  const base = { persona: persona.label, outcome: outcome.label };
  const tag = `${persona.id} × ${outcome.id}${runs > 1 ? ` #${run + 1}` : ""}`;
  try {
    const played = await playSession({
      outcome: { id: `${outcome.id}-${persona.id}-${run}`, label: outcome.label, ...(args.articulated ? { statement: outcome.statement } : {}) },
      learner: personaLearner(persona, outcome, (c) => harnessCalls.push(c)),
      tutor: untangleTutor((c) => void tutorCalls.push(c), { onDropped: (d) => void unsourced.push(d) }),
    });
    const grade = await gradeSession({ transcript: played.transcript, persona, outcome }, (c) => harnessCalls.push(c));
    // The wording judge and option grader, one call per step, a few at a time; a failed call leaves its step unjudged.
    const reviews: (StepReview | null)[] = new Array(played.state.steps.length).fill(null);
    let at = 0;
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        while (at < played.state.steps.length) {
          const i = at++;
          const items = judgedItems(stepItems(played.state, i));
          if (!items.length) continue;
          const cut = played.transcript.indexOf(`\n## Step ${i + 2}:`);
          const step = `${cut < 0 ? played.transcript : played.transcript.slice(0, cut)}\n\n(Judge only step ${i + 1}.)`;
          reviews[i] = await reviewStep({ step, items: items.map((it) => ({ id: it.id, field: it.field, text: it.text, options: it.options })), heldIdea: heldWrongIdea(persona, outcome) }, (c) =>
            harnessCalls.push(c),
          ).catch((e: unknown) => {
            console.error(`step review ${tag} step ${i + 1}: ${e instanceof Error ? e.message : String(e)}`);
            return null;
          });
        }
      }),
    );
    const checks = sessionChecks(played.state, reviews);
    mkdirSync(transcriptsDir, { recursive: true });
    writeFileSync(join(transcriptsDir, `${tag.replace(/[^a-z0-9#-]+/gi, "_")}.md`), `${played.transcript}\n\n---\n\n${JSON.stringify(grade, null, 2)}\n`);
    const routeFacts = currentRoute(played.state).flatMap((s) => s.facts);
    console.log(`done ${tag}: ${played.endedBy}, ${played.learnerTurns} turns, ${tutorCalls.length} tutor calls, plans ${JSON.stringify(unsourced.map((d) => [d.planned, d.facts.length, d.stops]))}, Route ${routeFacts.length} Facts`);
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
      search: searchCallTotals(tutorCalls, callCost),
      routeFacts: { all: routeFacts.length, grounded: routeFacts.filter((f) => f.grounding).length },
      unsourced,
      grade,
      checks,
    };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    console.error(`failed ${tag}: ${error}`);
    // What the rule dropped before the error still counts toward the gate.
    return { ...base, endedBy: "error", unsourced, learnerTurns: 0, tutorCalls: tutorCalls.length, tutorCostUsd: cost(tutorCalls), harnessCostUsd: cost(harnessCalls), factsTaught: 0, factsStruggled: 0, teachingCalls: teachingCallTotals(tutorCalls, callCost), search: searchCallTotals(tutorCalls, callCost), grade: null, error };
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

const baselinePath = args.baseline ?? join(import.meta.dirname, "../../../docs/evals/untangle-2026-11-03-wording-calibrated.md");
const baseline = existsSync(baselinePath) ? { label: baselinePath.split("/").pop()!, totals: baselineTotals(readFileSync(baselinePath, "utf8")) } : undefined;
const report = renderReport(results, {
  baseline,
  title: args.title ?? "Untangle evaluation",
  date: now.toISOString().slice(0, 10),
  model: tutor().modelId("reason"),
  promptVersion: UNTANGLE_PROMPT_VERSION,
  harnessVersion: HARNESS_PROMPT_VERSION,
});
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, report);
console.log(`\nReport: ${out}`);
{
  // Every judged item with the script's flags and the judge's read: for hand-labelling (#239) and for trying another judge later.
  const items = results.flatMap((r) =>
    (r.checks?.judged ?? []).map(({ item, read }) => ({
      id: `${r.persona}|${r.outcome}|${item.step}|${item.id}`,
      field: item.field,
      text: item.text,
      ...(item.options ? { options: item.options } : {}),
      flags: item.measure.flags,
      judgeFails: judgeFails(read),
      read,
    })),
  );
  mkdirSync(dirname(itemsFile), { recursive: true });
  writeFileSync(itemsFile, JSON.stringify(items, null, 2));
  console.log(`Items: ${items.length} in ${itemsFile}; transcripts in ${transcriptsDir}`);
}
console.log(report.split("\n").filter((l) => l.startsWith("Tutor cost") || l.startsWith("Harness overhead") || /^\| [^|]+ \| (pass|fail|report) \|/.test(l)).join("\n"));
// The gate fails on any core stop a drop emptied (#307): name each Route and stop that tripped it.
for (const stop of emptiedCoreStops(results)) console.log(`Core stop emptied: ${stop}`);

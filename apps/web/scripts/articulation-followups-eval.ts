/**
 * The articulation follow-up eval (#258): runs the hand-written cases in
 * lib/learning/fixtures/articulation-followups.ts against the real model
 * through the articulation tutor (one-slot alternatives and level
 * re-inference), checks each reply by rule, and writes a Markdown report.
 * Outside CI: it spends real Gemini calls (a few cents for the whole set).
 *
 *   bun --conditions=react-server --env-file=.env.local scripts/articulation-followups-eval.ts \
 *     [--cases sb-react-work,lv-fix-bug] [--runs 1] [--title "…"] \
 *     [--out ../../docs/evals/articulation-followups-<date>.md]
 *
 * Every run keeps the eval itself beside the report, in
 * docs/evals/runs/<report name>/: eval.json (the cases, the models, the
 * prompt version and the git commit that holds the prompts), each call's
 * prompt and reply in transcripts/, and every checked item in items.json.
 *
 * Needs only GEMINI_API_KEY. No database is touched; database URLs are
 * cleared before anything loads.
 */
for (const k of Object.keys(process.env)) if (k.endsWith("DATABASE_URL")) delete process.env[k];

const { mkdirSync, writeFileSync } = await import("node:fs");
const { basename, dirname, join } = await import("node:path");
const { execFileSync } = await import("node:child_process");
const { parseArgs } = await import("node:util");
const { articulationTutor } = await import("@/lib/ai/articulation-tutor");
const { ARTICULATION_PROMPT_VERSION, statementAlternativesPrompt, statementLevelPrompt } = await import("@/lib/ai/prompts");
const { MODEL_IDS } = await import("@/lib/ai/models");
const { estimatedCostUsd } = await import("@/lib/learning/cost");
const { purposeWords } = await import("@/lib/learning/outcome-statement");
const { ARTICULATION_FOLLOWUP_CASES } = await import("@/lib/learning/fixtures/articulation-followups");
const { checkAlternatives, checkLevel } = await import("@/lib/learning/articulation-checks");
type AiCallRecord = import("@/lib/learning/cost").AiCallRecord;
type CheckResult = import("@/lib/learning/articulation-checks").CheckResult;

const { values: args } = parseArgs({
  options: { cases: { type: "string" }, runs: { type: "string" }, title: { type: "string" }, out: { type: "string" } },
});
const cases = args.cases
  ? args.cases.split(",").map((id) => ARTICULATION_FOLLOWUP_CASES.find((c) => c.id === id) ?? (() => { throw new Error(`Unknown case: ${id}`); })())
  : ARTICULATION_FOLLOWUP_CASES;
const runs = Number(args.runs ?? 1);
const now = new Date();
const title = args.title ?? "Articulation follow-ups";
const out = args.out ?? join(import.meta.dirname, "../../../docs/evals", `articulation-followups-${now.toISOString().slice(0, 10)}.md`);
const runDir = join(dirname(out), "runs", basename(out, ".md"));
mkdirSync(join(runDir, "transcripts"), { recursive: true });

const git = (...a: string[]) => execFileSync("git", a, { cwd: import.meta.dirname, encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
const uncommittedChanges = git("status", "--porcelain", "--", ".").length > 0;
writeFileSync(
  join(runDir, "eval.json"),
  JSON.stringify({ title, date: now.toISOString(), commit, uncommittedChanges, models: MODEL_IDS, articulationPromptVersion: ARTICULATION_PROMPT_VERSION, options: { runs }, cases }, null, 2) + "\n",
);

type Item = { id: string; run: number; call: string; note: string; reply: unknown; checks: CheckResult[]; latencyMs: number | null; costUsd: number; error?: string };
const items: Item[] = [];

for (let run = 1; run <= runs; run++) {
  for (const c of cases) {
    const calls: AiCallRecord[] = [];
    const tutor = articulationTutor({ record: (call) => void calls.push(call) });
    const prompt =
      c.call === "alternatives"
        ? statementAlternativesPrompt({ ...c.input, purpose: purposeWords(c.input.purpose) })
        : statementLevelPrompt({ ...c.input, purpose: purposeWords(c.input.purpose) });
    let reply: unknown = null;
    let checks: CheckResult[] = [];
    let error: string | undefined;
    try {
      if (c.call === "alternatives") {
        const r = await tutor.alternatives(c.input);
        reply = r;
        checks = checkAlternatives(c.input, r.alternatives);
      } else {
        const r = await tutor.reinfer(c.input);
        reply = r;
        checks = checkLevel(c.accepted, r.bloom);
      }
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
      checks = [{ check: "call succeeded", pass: false, detail: error }];
    }
    const costUsd = calls.reduce((n, call) => n + estimatedCostUsd({ ...call, createdAt: now }), 0);
    const item: Item = { id: c.id, run, call: c.call, note: c.note, reply, checks, latencyMs: calls[0]?.latencyMs ?? null, costUsd, ...(error ? { error } : {}) };
    items.push(item);
    writeFileSync(join(runDir, "transcripts", `${c.id}-run${run}.json`), JSON.stringify({ case: c, prompt, reply, checks, calls }, null, 2) + "\n");
    console.log(`${checks.every((x) => x.pass) ? "pass" : "FAIL"}  ${c.id} (run ${run})`);
  }
}
writeFileSync(join(runDir, "items.json"), JSON.stringify(items, null, 2) + "\n");

// The report.
const passed = items.filter((i) => i.checks.every((x) => x.pass)).length;
const byCheck = new Map<string, { pass: number; total: number }>();
for (const i of items) for (const x of i.checks) {
  const t = byCheck.get(x.check) ?? { pass: 0, total: 0 };
  t.total++;
  if (x.pass) t.pass++;
  byCheck.set(x.check, t);
}
const totalCost = items.reduce((n, i) => n + i.costUsd, 0);
const latencies = items.map((i) => i.latencyMs).filter((n): n is number => n !== null).sort((a, b) => a - b);
const median = latencies.length ? latencies[Math.floor(latencies.length / 2)]! : null;
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
const replyText = (i: Item) => {
  const r = i.reply as { alternatives?: string[]; bloom?: string } | null;
  if (!r) return `error: ${i.error ?? "none"}`;
  return r.alternatives ? r.alternatives.map((a) => `“${a}”`).join("<br>") : `${r.bloom}`;
};

const report = `# ${title}

- Date: ${now.toISOString()}
- Model (reason): ${MODEL_IDS.reason}
- Articulation prompt version: ${ARTICULATION_PROMPT_VERSION}
- Commit: ${commit}${uncommittedChanges ? " (uncommitted changes)" : ""}
- Cases: ${cases.length} from \`lib/learning/fixtures/articulation-followups.ts\`, ${runs} run(s)
- Raw material: \`runs/${basename(out, ".md")}/\` (eval.json, transcripts/, items.json)

## Totals

- Items passing every check: **${passed} / ${items.length}**
- Cost: $${totalCost.toFixed(4)} (median latency ${median === null ? "n/a" : `${(median / 1000).toFixed(1)} s`})

| Check | Pass |
|---|---|
${[...byCheck].map(([k, t]) => `| ${k} | ${t.pass} / ${t.total} |`).join("\n")}

## Items

| Case | Run | Call | What it tests | Reply | Failed checks |
|---|---|---|---|---|---|
${items
  .map((i) => {
    const failedChecks = i.checks.filter((x) => !x.pass).map((x) => `${x.check}${x.detail ? `: ${x.detail}` : ""}`);
    return `| ${i.id} | ${i.run} | ${i.call} | ${cell(i.note)} | ${cell(replyText(i))} | ${cell(failedChecks.join("; ")) || "none"} |`;
  })
  .join("\n")}
`;
writeFileSync(out, report);
console.log(`\n${passed}/${items.length} passing, $${totalCost.toFixed(4)}. Report: ${out}`);

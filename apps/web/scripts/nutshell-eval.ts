/**
 * The Nutshell judge's eval (#282): runs the hand-labelled cases in
 * lib/learning/fixtures/nutshell-reads.ts through the real judge, the practice
 * tutor, and writes a Markdown report. A case agrees when the call and the
 * wrong slugs both match its labels; the bar is 80%. Outside CI: it spends
 * real Gemini calls.
 *
 *   bun --conditions=react-server --env-file=.env.local scripts/nutshell-eval.ts \
 *     [--cases attention-lands,seasons-thin] [--runs 1] [--title "…"] \
 *     [--out ../../docs/evals/nutshell-<date>.md]
 *
 * Every run keeps the eval itself beside the report, in
 * docs/evals/runs/<report name>/: eval.json, each call's prompt and read in
 * transcripts/, and every judged item in items.json.
 *
 * Needs only GEMINI_API_KEY. No database is touched; database URLs are
 * cleared before anything loads.
 */
for (const k of Object.keys(process.env)) if (k.endsWith("DATABASE_URL")) delete process.env[k];

const { mkdirSync, writeFileSync } = await import("node:fs");
const { basename, dirname, join } = await import("node:path");
const { execFileSync } = await import("node:child_process");
const { parseArgs } = await import("node:util");
const { practiceTutor } = await import("@/lib/ai/practice-tutor");
const { nutshellJudgePrompt, PRACTICE_PROMPT_VERSION } = await import("@/lib/ai/prompts");
const { MODEL_IDS } = await import("@/lib/ai/models");
const { estimatedCostUsd } = await import("@/lib/learning/cost");
const { NUTSHELL_READ_CASES } = await import("@/lib/learning/fixtures/nutshell-reads");
const { nutshellProblem } = await import("@/lib/learning/nutshell");
type AiCallRecord = import("@/lib/learning/cost").AiCallRecord;
type PracticeContext = import("@/lib/learning/practice").PracticeContext;
type Case = import("@/lib/learning/fixtures/nutshell-reads").NutshellReadCase;

const { values: args } = parseArgs({ options: { cases: { type: "string" }, runs: { type: "string" }, title: { type: "string" }, out: { type: "string" } } });
const cases = args.cases
  ? args.cases.split(",").map((id) => NUTSHELL_READ_CASES.find((c) => c.id === id) ?? (() => { throw new Error(`Unknown case: ${id}`); })())
  : NUTSHELL_READ_CASES;
const runs = Number(args.runs ?? 1);
const now = new Date();
const title = args.title ?? "Nutshell judge";
const out = args.out ?? join(import.meta.dirname, "../../../docs/evals", `nutshell-${now.toISOString().slice(0, 10)}.md`);
const runDir = join(dirname(out), "runs", basename(out, ".md"));
mkdirSync(join(runDir, "transcripts"), { recursive: true });

const git = (...a: string[]) => execFileSync("git", a, { cwd: import.meta.dirname, encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
const uncommittedChanges = git("status", "--porcelain", "--", ".").length > 0;
writeFileSync(join(runDir, "eval.json"), JSON.stringify({ title, date: now.toISOString(), commit, uncommittedChanges, models: MODEL_IDS, practicePromptVersion: PRACTICE_PROMPT_VERSION, options: { runs }, cases }, null, 2) + "\n");

/** The judge's whole input, as a session with this Nutshell open would build it. */
const contextOf = (c: Case): PracticeContext => ({
  goal: `Understand ${c.concept}`,
  current: {
    mode: "nutshell",
    targets: c.facts.map((f) => ({ factId: f.slug, concept: c.concept, statement: f.statement })),
    contrast: null,
    plant: null,
    difficulty: "",
    steer: null,
    problem: nutshellProblem(c.concept),
    rung: 0,
    answer: { answer: c.sentence, thinking: "", gut: null, dontKnow: false },
  },
  openWrongIdeas: [],
  recent: [],
});

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

type Item = { id: string; run: number; kind: Case["kind"]; sentence: string; expected: string; call: string | null; expectedWrong: string[]; wrong: string[]; stated: string[]; misconception: string | null; reply: string | null; agrees: boolean; latencyMs: number | null; costUsd: number; error?: string };
const items: Item[] = [];

for (let run = 1; run <= runs; run++) {
  for (const c of cases) {
    const calls: AiCallRecord[] = [];
    const tutor = practiceTutor((call) => void calls.push(call));
    const ctx = contextOf(c);
    let read: Awaited<ReturnType<typeof tutor.judge>> | null = null;
    let error: string | undefined;
    try {
      read = await tutor.judge(ctx);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    const wrong = read?.wrongFactIds ?? [];
    const agrees = read?.verdict === c.expected && sameSet(wrong, c.wrong);
    const costUsd = calls.reduce((n, call) => n + estimatedCostUsd({ ...call, createdAt: now }), 0);
    items.push({ id: c.id, run, kind: c.kind, sentence: c.sentence, expected: c.expected, call: read?.verdict ?? null, expectedWrong: c.wrong, wrong, stated: read?.statedFactIds ?? [], misconception: read?.misconception ?? null, reply: read?.reply ?? null, agrees, latencyMs: calls[0]?.latencyMs ?? null, costUsd, ...(error ? { error } : {}) });
    writeFileSync(join(runDir, "transcripts", `${c.id}-run${run}.json`), JSON.stringify({ case: c, prompt: nutshellJudgePrompt(ctx), read, error, calls }, null, 2) + "\n");
    console.log(`${agrees ? "agree   " : "DISAGREE"}  ${c.id} (run ${run}): ${read?.verdict ?? error}`);
  }
}
writeFileSync(join(runDir, "items.json"), JSON.stringify(items, null, 2) + "\n");

const agreed = items.filter((i) => i.agrees).length;
const callAgreed = items.filter((i) => i.call === i.expected).length;
const pct = (n: number, of: number) => `${Math.round((n / (of || 1)) * 100)}%`;
const totalCost = items.reduce((n, i) => n + i.costUsd, 0);
const cell = (s: string | null) => (s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const slugs = (s: string[]) => s.join(", ") || "none";
const byKind = [...new Set(items.map((i) => i.kind))].map((k) => {
  const of = items.filter((i) => i.kind === k);
  return `| ${k} | ${of.filter((i) => i.agrees).length} / ${of.length} |`;
});
const disagreements = items.filter((i) => !i.agrees);

writeFileSync(
  out,
  `# ${title}

- Date: ${now.toISOString()}
- Model (reason): ${MODEL_IDS.reason}
- Practice prompt version: ${PRACTICE_PROMPT_VERSION}
- Commit: ${commit}${uncommittedChanges ? " (uncommitted changes)" : ""}
- Cases: ${cases.length} from \`lib/learning/fixtures/nutshell-reads.ts\`, ${runs} run(s)
- Raw material: \`runs/${basename(out, ".md")}/\` (eval.json, transcripts/, items.json)

## Totals

- Agreement with the labels (call and wrong slugs): **${agreed} / ${items.length} (${pct(agreed, items.length)})**. The bar is 80%.
- On the call alone: ${callAgreed} / ${items.length} (${pct(callAgreed, items.length)})
- Cost: $${totalCost.toFixed(4)}

| Kind | Agree |
|---|---|
${byKind.join("\n")}

## Disagreements

${
  disagreements.length
    ? `| Case | Run | Sentence | Label | Judge | Label's wrong | Judge's wrong | Reply |
|---|---|---|---|---|---|---|---|
${disagreements.map((i) => `| ${i.id} | ${i.run} | ${cell(i.sentence)} | ${i.expected} | ${i.call ?? `error: ${cell(i.error ?? "")}`} | ${slugs(i.expectedWrong)} | ${slugs(i.wrong)} | ${cell(i.reply)} |`).join("\n")}`
    : "None."
}

## Items

| Case | Run | Label | Judge | Wrong | Stated | Agrees |
|---|---|---|---|---|---|---|
${items.map((i) => `| ${i.id} | ${i.run} | ${i.expected} | ${i.call ?? "error"} | ${slugs(i.wrong)} | ${slugs(i.stated)} | ${i.agrees ? "yes" : "no"} |`).join("\n")}
`,
);
console.log(`\n${agreed}/${items.length} agree (${pct(agreed, items.length)}), $${totalCost.toFixed(4)}. Report: ${out}`);

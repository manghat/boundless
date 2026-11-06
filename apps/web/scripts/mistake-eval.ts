/**
 * The Spot the mistake eval (#288). Two parts, both on the real practice tutor:
 *
 * - Judge: runs the hand-labelled answers in
 *   lib/learning/fixtures/mistake-judge-cases.ts through the real judge. A case
 *   agrees when the verdict matches and the misconception is as labelled.
 * - Worked answers: runs the real `setProblem` on each fixture Fact, once with
 *   a wrong idea to plant and once leaving the model to choose, then a reader
 *   that is told nothing of the plant goes through each worked answer step by
 *   step. Any worked answer it doesn't read as holding exactly one mistake is
 *   flagged, and so is one it finds in another step than the setter said.
 *
 *   bun --conditions=react-server --env-file=.env.local scripts/mistake-eval.ts \
 *     [--cases seasons-endorses,softmax-fix-no-name] [--no-worked] [--runs 1] [--title "…"] \
 *     [--out ../../docs/evals/mistake-<date>.md]
 *
 * Every run keeps the eval itself beside the report, in
 * docs/evals/runs/<report name>/: eval.json, each call's prompt and read in
 * transcripts/, and every item in items.json. The working bar is 80% agreement
 * and no flagged worked answer.
 *
 * Needs only GEMINI_API_KEY. No database is touched; database URLs are
 * cleared before anything loads.
 */
for (const k of Object.keys(process.env)) if (k.endsWith("DATABASE_URL")) delete process.env[k];

const { mkdirSync, writeFileSync } = await import("node:fs");
const { basename, dirname, join } = await import("node:path");
const { execFileSync } = await import("node:child_process");
const { parseArgs } = await import("node:util");
const { generateText, Output } = await import("ai");
const { z } = await import("zod");
const { practiceTutor } = await import("@/lib/ai/practice-tutor");
const { practiceJudgePrompt, PRACTICE_PROMPT_VERSION } = await import("@/lib/ai/prompts");
const { MODEL_IDS } = await import("@/lib/ai/models");
const { tutor: modelTutor } = await import("@/lib/ai/tutor");
const { estimatedCostUsd, usageFromCall } = await import("@/lib/learning/cost");
const { MISTAKE_CASES, MISTAKE_SETS } = await import("@/lib/learning/fixtures/mistake-judge-cases");
const { sameWrongIdea } = await import("@/lib/learning/wrong-idea");
type AiCallRecord = import("@/lib/learning/cost").AiCallRecord;
type PracticeContext = import("@/lib/learning/practice").PracticeContext;
type PracticeProblem = import("@/lib/learning/schemas").PracticeProblem;
type PracticeAnswer = import("@/lib/learning/practice").PracticeAnswer;
type MistakeSet = import("@/lib/learning/fixtures/mistake-judge-cases").MistakeSet;
type MistakeCase = import("@/lib/learning/fixtures/mistake-judge-cases").MistakeCase;

const { values: args } = parseArgs({ options: { cases: { type: "string" }, "no-worked": { type: "boolean" }, runs: { type: "string" }, title: { type: "string" }, out: { type: "string" } } });
const cases = args.cases ? args.cases.split(",").map((id) => MISTAKE_CASES.find((c) => c.id === id) ?? (() => { throw new Error(`Unknown case: ${id}`); })()) : MISTAKE_CASES;
const runs = Number(args.runs ?? 1);
const now = new Date();
const title = args.title ?? "Spot the mistake";
const out = args.out ?? join(import.meta.dirname, "../../../docs/evals", `mistake-${now.toISOString().slice(0, 10)}.md`);
const runDir = join(dirname(out), "runs", basename(out, ".md"));
mkdirSync(join(runDir, "transcripts"), { recursive: true });

const git = (...a: string[]) => execFileSync("git", a, { cwd: import.meta.dirname, encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
const uncommittedChanges = git("status", "--porcelain", "--", ".").length > 0;
writeFileSync(join(runDir, "eval.json"), JSON.stringify({ title, date: now.toISOString(), commit, uncommittedChanges, models: MODEL_IDS, practicePromptVersion: PRACTICE_PROMPT_VERSION, options: { runs, worked: !args["no-worked"] }, sets: MISTAKE_SETS, cases }, null, 2) + "\n");

const contextOf = (set: MistakeSet, plant: string | null, problem: PracticeProblem | null, answer: PracticeAnswer | null): PracticeContext => ({
  goal: `Understand ${set.concept}`,
  current: {
    mode: "mistake",
    targets: [{ factId: set.id, concept: set.concept, statement: set.statement }],
    contrast: null,
    plant,
    difficulty: "middling: two steps, in a fresh setting",
    steer: null,
    problem,
    rung: 0,
    answer,
  },
  openWrongIdeas: [],
  recent: [],
});

const costOf = (calls: AiCallRecord[]) => calls.reduce((n, call) => n + estimatedCostUsd({ ...call, createdAt: now }), 0);
const cell = (s: string | null | undefined) => (s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const pct = (n: number, of: number) => `${Math.round((n / (of || 1)) * 100)}%`;

// The judge ------------------------------------------------------------------

const misconceptionAgrees = (label: MistakeCase["misconception"], read: string | null | undefined, planted: string) =>
  label === "any" || (label === "none" ? !read?.trim() : sameWrongIdea(read, planted));

type JudgeItem = { id: string; run: number; kind: MistakeCase["kind"]; answer: string; expected: string; call: string | null; expectedMisconception: string; misconception: string | null; reply: string | null; verdictAgrees: boolean; agrees: boolean; costUsd: number; error?: string };
const judged: JudgeItem[] = [];

for (let run = 1; run <= runs; run++) {
  for (const c of cases) {
    const set = MISTAKE_SETS.find((s) => s.id === c.set)!;
    const calls: AiCallRecord[] = [];
    const tutor = practiceTutor((call) => void calls.push(call));
    const ctx = contextOf(set, null, { question: set.question, hints: [], worked: set.worked, plantedWrongIdea: set.plantedWrongIdea, plantedStep: set.plantedStep }, { answer: c.answer, thinking: "", gut: c.gut ?? null, dontKnow: false });
    let read: Awaited<ReturnType<typeof tutor.judge>> | null = null;
    let error: string | undefined;
    try {
      read = await tutor.judge(ctx);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    const verdictAgrees = read?.verdict === c.expected;
    const agrees = verdictAgrees && misconceptionAgrees(c.misconception, read?.misconception, set.plantedWrongIdea);
    judged.push({ id: c.id, run, kind: c.kind, answer: c.answer, expected: c.expected, call: read?.verdict ?? null, expectedMisconception: c.misconception, misconception: read?.misconception ?? null, reply: read?.reply ?? null, verdictAgrees, agrees, costUsd: costOf(calls), ...(error ? { error } : {}) });
    writeFileSync(join(runDir, "transcripts", `judge-${c.id}-run${run}.json`), JSON.stringify({ case: c, prompt: practiceJudgePrompt(ctx), read, error, calls }, null, 2) + "\n");
    console.log(`${agrees ? "agree   " : "DISAGREE"}  ${c.id} (run ${run}): ${read?.verdict ?? error} / ${read?.misconception ?? "no misconception"}`);
  }
}

// Worked answers --------------------------------------------------------------

type StepRead = { steps: { step: number; read: "correct" | "mistake" | "carries-forward"; why: string }[] };
const stepRead = z.object({
  steps: z.array(z.object({ step: z.number().int(), read: z.enum(["correct", "mistake", "carries-forward"]), why: z.string() })),
}) as import("zod").ZodType<StepRead>;

/** Told nothing of the plant: it reads the worked answer against the Fact, as a careful marker would. */
const readerPrompt = (set: MistakeSet, worked: string[]) => `You are checking a short worked answer against one true Fact. Go through it step by step and read each step:
- "correct": true, and sound reasoning from what came before.
- "mistake": this step brings in a false claim or faulty reasoning of its own.
- "carries-forward": this step reasons soundly from an earlier mistake, so its only fault is the earlier one. It adds no new error.
A step that is a sensible simplification is correct. Don't be pedantic about rounding, wording or what the step leaves out.

The Fact: ${set.statement}

The worked answer:
${worked.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;

type WorkedItem = { set: string; planted: "given" | "model"; worked: string[] | null; question: string; hints: string[]; plantedWrongIdea: string | null; plantedStep: number | null; mistakes: number | null; readerSteps: number[]; fellBack: boolean; flag: string | null; costUsd: number; error?: string };
const workedItems: WorkedItem[] = [];

if (!args["no-worked"]) {
  for (const set of MISTAKE_SETS) {
    for (const planted of ["given", "model"] as const) {
      const calls: AiCallRecord[] = [];
      const ctx = contextOf(set, planted === "given" ? set.plantedWrongIdea : null, null, null);
      let item: WorkedItem;
      let read: StepRead | null = null;
      let prompt: string | null = null;
      try {
        const problem = await practiceTutor((call) => void calls.push(call)).setProblem(ctx);
        if (problem.worked) {
          prompt = readerPrompt(set, problem.worked);
          const startedAt = Date.now();
          const { output, usage, providerMetadata } = await generateText({ model: modelTutor().model("reason"), output: Output.object({ schema: stepRead, name: "steps" }), prompt });
          calls.push({ model: modelTutor().modelId("reason"), name: "steps", latencyMs: Date.now() - startedAt, ...usageFromCall({ usage, providerMetadata }) });
          read = output;
        }
        const mistakes = read?.steps.filter((s) => s.read === "mistake").map((s) => s.step) ?? [];
        const flag = !problem.worked ? "no worked answer: fell back to recall" : mistakes.length !== 1 ? `${mistakes.length} mistakes read` : mistakes[0] !== problem.plantedStep ? `mistake read in step ${mistakes[0]}, setter said ${problem.plantedStep}` : null;
        item = { set: set.id, planted, worked: problem.worked ?? null, question: problem.question, hints: problem.hints, plantedWrongIdea: problem.plantedWrongIdea ?? null, plantedStep: problem.plantedStep ?? null, mistakes: read ? mistakes.length : null, readerSteps: mistakes, fellBack: !problem.worked, flag, costUsd: costOf(calls) };
      } catch (e) {
        const error = e instanceof Error ? e.message : String(e);
        item = { set: set.id, planted, worked: null, question: "", hints: [], plantedWrongIdea: null, plantedStep: null, mistakes: null, readerSteps: [], fellBack: false, flag: `error: ${error}`, costUsd: costOf(calls), error };
      }
      workedItems.push(item);
      writeFileSync(join(runDir, "transcripts", `worked-${set.id}-${planted}.json`), JSON.stringify({ set, planted, item, readerPrompt: prompt, read, calls }, null, 2) + "\n");
      console.log(`${item.flag ? "FLAGGED " : "one     "}  ${set.id} (${planted}): ${item.flag ?? `step ${item.plantedStep}: ${item.plantedWrongIdea}`}`);
    }
  }
}

writeFileSync(join(runDir, "items.json"), JSON.stringify({ judged, worked: workedItems }, null, 2) + "\n");

// The report ------------------------------------------------------------------

const agreed = judged.filter((i) => i.agrees).length;
const verdictAgreed = judged.filter((i) => i.verdictAgrees).length;
const totalCost = [...judged, ...workedItems].reduce((n, i) => n + i.costUsd, 0);
const flagged = workedItems.filter((i) => i.flag);
const byKind = [...new Set(judged.map((i) => i.kind))].map((k) => {
  const of = judged.filter((i) => i.kind === k);
  return `| ${k} | ${of.filter((i) => i.agrees).length} / ${of.length} |`;
});
const disagreements = judged.filter((i) => !i.agrees);

writeFileSync(
  out,
  `# ${title}

- Date: ${now.toISOString()}
- Model (reason): ${MODEL_IDS.reason}
- Practice prompt version: ${PRACTICE_PROMPT_VERSION}
- Commit: ${commit}${uncommittedChanges ? " (uncommitted changes)" : ""}
- Cases: ${cases.length} from \`lib/learning/fixtures/mistake-judge-cases.ts\`, ${runs} run(s); ${workedItems.length} worked answers
- Raw material: \`runs/${basename(out, ".md")}/\` (eval.json, transcripts/, items.json)

## Totals

- Agreement with the labels (verdict and misconception): **${agreed} / ${judged.length} (${pct(agreed, judged.length)})**. The working bar is 80%.
- On the verdict alone: ${verdictAgreed} / ${judged.length} (${pct(verdictAgreed, judged.length)})
- Worked answers flagged: **${flagged.length} / ${workedItems.length}**
- Cost: $${totalCost.toFixed(4)}

| Kind | Agree |
|---|---|
${byKind.join("\n")}

## Disagreements

${
  disagreements.length
    ? `| Case | Run | Answer | Label | Judge | Label's misconception | Judge's misconception | Reply |
|---|---|---|---|---|---|---|---|
${disagreements.map((i) => `| ${i.id} | ${i.run} | ${cell(i.answer)} | ${i.expected} | ${i.call ?? `error: ${cell(i.error)}`} | ${i.expectedMisconception} | ${cell(i.misconception)} | ${cell(i.reply)} |`).join("\n")}`
    : "None."
}

## Judge items

| Case | Run | Label | Judge | Misconception | Agrees |
|---|---|---|---|---|---|
${judged.map((i) => `| ${i.id} | ${i.run} | ${i.expected} | ${i.call ?? "error"} | ${cell(i.misconception)} | ${i.agrees ? "yes" : "no"} |`).join("\n")}

## Worked answers

| Fact | Plant | Wrong idea | Setter's step | Reader's mistakes | Flag |
|---|---|---|---|---|---|
${workedItems.map((i) => `| ${i.set} | ${i.planted} | ${cell(i.plantedWrongIdea)} | ${i.plantedStep ?? ""} | ${i.readerSteps.join(", ") || "none"} | ${cell(i.flag) || "one mistake"} |`).join("\n")}

${workedItems.map((i) => `### ${i.set} (${i.planted})\n\n${i.worked?.map((s, n) => `${n + 1}. ${s}`).join("\n") ?? "(none)"}\n\nAsked: ${i.question}\n\nHints: ${i.hints.join(" / ")}`).join("\n\n")}
`,
);
console.log(`\n${agreed}/${judged.length} agree (${pct(agreed, judged.length)}), ${flagged.length}/${workedItems.length} worked flagged, $${totalCost.toFixed(4)}. Report: ${out}`);

// @ts-nocheck: a bun script, not part of the app build.
// PROTOTYPE (#224). bun app/proto/kit/gen/run.ts <tries e.g. 1,2,3> [facts e.g. 1,2]
// Every Gemini call goes through the shared harness (measure.ts). Validates each
// output (zod + deterministic checks) and merges it into fixtures/runs.json.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { FACTS, userPrompt } from "./facts";
import { validate } from "../kit";

const PROTO = "/private/tmp/claude-501/-Users-ashwinmanghat-Documents-Broadly/38bf311d-a99b-4bad-964d-9801c7e72937/scratchpad/proto";
const LEDGER = join(PROTO, "ledger.jsonl");
const HERE = import.meta.dir;
const RUNS = join(HERE, "..", "fixtures", "runs.json");
const BUDGET = 2.0;

const kitSpent = () =>
  readFileSync(LEDGER, "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((r) => r.label.startsWith("kit-")).reduce((s, r) => s + r.usd, 0);

const tries = (process.argv[2] ?? "1").split(",").map(Number);
const only = process.argv[3]?.split(",").map(Number);
mkdirSync(join(PROTO, "kit"), { recursive: true });
mkdirSync(join(HERE, "..", "fixtures"), { recursive: true });
const runs: Record<string, any> = existsSync(RUNS) ? JSON.parse(readFileSync(RUNS, "utf8")) : {};

async function one(f: (typeof FACTS)[number], t: number) {
  if (kitSpent() >= BUDGET) return console.error(`budget reached, skipping kit-${f.n}-${t}`);
  const promptFile = join(PROTO, "kit", `fact-${f.n}.txt`);
  writeFileSync(promptFile, userPrompt(f));
  const p = Bun.spawn(["bun", join(PROTO, "measure.ts"), `kit-${f.n}-${t}`, promptFile, "--json", "--thinking", "low", "--system", join(HERE, "system.txt")], {
    env: { ...process.env, PROTO_CAP_USD: "5" },
    stdout: "pipe",
    stderr: "pipe",
  });
  const out = await new Response(p.stdout).text();
  await p.exited;
  const row = JSON.parse(out.split("\n")[0]!);
  let raw: unknown = null, errors: string[] = [], ok = false;
  if (row.outFile) {
    try {
      raw = JSON.parse(readFileSync(row.outFile, "utf8"));
      const v = validate(raw);
      ok = v.ok;
      errors = v.errors;
    } catch (e) {
      errors = [`not JSON: ${(e as Error).message}`];
    }
  } else errors = [`call failed: ${row.error}`];
  runs[`${f.n}-${t}`] = { fact: f.n, try: t, ok, errors, outTok: row.outTok, inTok: row.inTok, ms: row.ms, usd: row.usd, output: raw };
  console.log(`kit-${f.n}-${t} ${ok ? "PASS" : "FAIL"} ${row.outTok}tok ${row.ms}ms $${row.usd.toFixed(5)} ${(raw as any)?.interactive?.kind ?? "null"} ${errors.join(" | ")}`);
}

const jobs = FACTS.filter((f) => !only || only.includes(f.n)).flatMap((f) => tries.map((t) => () => one(f, t)));
// 6 at a time
for (let i = 0; i < jobs.length; i += 6) await Promise.all(jobs.slice(i, i + 6).map((j) => j()));
writeFileSync(RUNS, JSON.stringify(runs, null, 1));
console.log(`kit spend so far: $${kitSpent().toFixed(4)} of $${BUDGET}`);

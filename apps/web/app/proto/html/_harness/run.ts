// @ts-nocheck -- PROTOTYPE harness (#224), ran from the session scratchpad with playwright installed there.
// PROTOTYPE (#224). Drives generate -> check -> (one fix) for a fact.
// bun run.ts <fact#> <try#> [<try#> ...]
import { readFileSync, writeFileSync, existsSync, appendFileSync } from "node:fs";
import { stripFences } from "./wrap";

process.chdir(import.meta.dir);
const PROTO = "/private/tmp/claude-501/-Users-ashwinmanghat-Documents-Broadly/38bf311d-a99b-4bad-964d-9801c7e72937/scratchpad/proto";
const BUDGET = 2.5;

function htmlSpent(): number {
  return readFileSync(`${PROTO}/ledger.jsonl`, "utf8").trim().split("\n").filter(Boolean)
    .map((l) => JSON.parse(l)).filter((r) => r.label.startsWith("html-")).reduce((s, r) => s + r.usd, 0);
}

async function gen(label: string, promptFile: string): Promise<{ row: any } | null> {
  if (htmlSpent() >= BUDGET - 0.05) { console.error(`BUDGET STOP at ${label}: $${htmlSpent().toFixed(3)}`); return null; }
  const p = Bun.spawnSync(["bun", `${PROTO}/measure.ts`, label, promptFile, "--thinking", "low", "--system", "system.md"], { env: { ...process.env, PROTO_CAP_USD: "5" } });
  const out = p.stdout.toString();
  const line = out.split("\n").find((l) => l.startsWith("{"));
  if (!line) { console.error(label, out, p.stderr.toString()); return null; }
  return { row: JSON.parse(line) };
}

function check(rawFile: string, name: string): any {
  const p = Bun.spawnSync(["bun", "check.ts", rawFile, name]);
  const line = p.stdout.toString().split("\n").find((l) => l.startsWith("{"));
  if (!line) return { ok: false, errors: ["checker crashed: " + p.stderr.toString().slice(0, 300)] };
  return JSON.parse(line);
}

const [fact, ...tries] = process.argv.slice(2);
for (const t of tries) {
  const name = `html-${fact}-${t}`;
  const g = await gen(name, `prompts/fact${fact}.md`);
  if (!g) break;
  if (!g.row.ok) { appendFileSync("runs.jsonl", JSON.stringify({ fact, t, name, genError: g.row.error, gen: g.row }) + "\n"); continue; }
  const c1 = check(g.row.outFile, name);
  const rec: any = { fact: Number(fact), t: Number(t), name, gen: g.row, check: c1, firstOk: c1.ok };
  if (!c1.ok) {
    const prev = stripFences(readFileSync(g.row.outFile, "utf8"));
    const fixPrompt = readFileSync(`prompts/fact${fact}.md`, "utf8") +
      `\n\nYou already wrote the document below. When it ran in the sandbox and its controls were used, it produced these errors:\n\n${c1.errors.join("\n")}\n${(c1.csp || []).join("\n")}\n\nFix them. Return the complete corrected HTML document only.\n\n<previous-document>\n${prev}\n</previous-document>\n`;
    const fpf = `prompts/${name}-fix1.md`;
    writeFileSync(fpf, fixPrompt);
    const f = await gen(`${name}-fix1`, fpf);
    if (f && f.row.ok) {
      const c2 = check(f.row.outFile, `${name}-fix1`);
      rec.fix = f.row;
      rec.fixCheck = c2;
    }
  }
  appendFileSync("runs.jsonl", JSON.stringify(rec) + "\n");
  console.log(name, "first:", c1.ok, "fix:", rec.fixCheck?.ok ?? "-", "spent", htmlSpent().toFixed(3));
}

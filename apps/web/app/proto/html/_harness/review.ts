// @ts-nocheck -- PROTOTYPE harness (#224), ran from the session scratchpad with playwright installed there.
// Blind text-only fact-check pass on a try that ran clean but was visibly wrong.
// bun review.ts <fact> <try>   -> generates html-<fact>-<try>-fix1 through the shared harness, then checks it.
import { readFileSync, writeFileSync } from "node:fs";
process.chdir(import.meta.dir);
const PROTO = "/private/tmp/claude-501/-Users-ashwinmanghat-Documents-Broadly/38bf311d-a99b-4bad-964d-9801c7e72937/scratchpad/proto";
const [fact, t] = process.argv.slice(2);
const name = `html-${fact}-${t}-fix1`;
const prompt = readFileSync(`prompts/fact${fact}.md`, "utf8") +
  `\n\nYou already wrote the document below. It runs without errors. Before a learner sees it, review it as a strict fact-checker: trace the code that computes every number shown and every shape drawn, at the starting state and as each control moves. If anything is mathematically or scientifically wrong, or what is drawn disagrees with the numbers shown, fix it. Return the complete HTML document only (unchanged if it is already right).\n\n<previous-document>\n${readFileSync(`clean/html-${fact}-${t}.html`, "utf8")}\n</previous-document>\n`;
writeFileSync(`prompts/${name}.md`, prompt);
const g = Bun.spawnSync(["bun", `${PROTO}/measure.ts`, name, `prompts/${name}.md`, "--thinking", "low", "--system", "system.md"], { env: { ...process.env, PROTO_CAP_USD: "5" } });
const row = JSON.parse(g.stdout.toString().split("\n").find((l) => l.startsWith("{"))!);
console.log(JSON.stringify(row));
const c = Bun.spawnSync(["bun", "check.ts", row.outFile, name]);
console.log(c.stdout.toString());

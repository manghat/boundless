// @ts-nocheck: a bun script, not part of the app build.
// PROTOTYPE (#224). Re-run zod + deterministic checks over saved outputs (no Gemini calls).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { validate } from "../kit";

const RUNS = join(import.meta.dir, "..", "fixtures", "runs.json");
const runs = JSON.parse(readFileSync(RUNS, "utf8"));
for (const [k, r] of Object.entries<any>(runs)) {
  if (r.output === null) continue;
  const v = validate(r.output);
  if (r.firstValidation === undefined) r.firstValidation = { ok: r.ok, errors: r.errors };
  r.ok = v.ok;
  r.errors = v.errors;
  console.log(k, v.ok ? "PASS" : "FAIL", r.output?.interactive?.kind ?? "null", v.errors.join(" | "));
}
writeFileSync(RUNS, JSON.stringify(runs, null, 1));

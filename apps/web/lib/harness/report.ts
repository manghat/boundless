/** The evaluation harness's Markdown report. Pure. */
import type { AiCallRecord } from "@/lib/learning/cost";
import type { UnsourcedDrop } from "@/lib/learning/fact-check";
import type { SessionGrade } from "@/lib/learning/schemas";
import { gateChecks, totalsComment, type GateTotals } from "./gate";
import type { InteractiveTally, PlayedSession } from "./play";
import { judgeFails, type SessionChecks, type WordingField } from "./steps";
import type { WordingFlag } from "./wording";

/** Some model calls, summed: how many, their latency and their cost. */
export type CallTotals = { calls: number; ms: number; usd: number };

/** The tutor's calls that wrote a teaching ("teaching") and fact-checked it ("teachingcheck", which checks its interactive too). */
export type TeachingCalls = { teach: CallTotals; check: CallTotals };

/** A session's grounded searches: how many, their queries in all and the most in one, and their cost. */
export type SearchCalls = { searches: number; queries: number; mostQueries: number; usd: number };

/** Sums a session's tutor calls into its grounded searches, the Route's and any Detour's. `costOf` prices one call. */
export function searchCallTotals(calls: AiCallRecord[], costOf: (call: AiCallRecord) => number): SearchCalls {
  const searches = calls.filter((c) => c.name === "routesearch" || c.name === "detoursearch");
  return { searches: searches.length, queries: searches.reduce((n, c) => n + c.searchQueries, 0), mostQueries: Math.max(0, ...searches.map((c) => c.searchQueries)), usd: searches.reduce((n, c) => n + costOf(c), 0) };
}

/** Sums a session's tutor calls into the teaching calls, by name. `costOf` prices one call. */
export function teachingCallTotals(calls: AiCallRecord[], costOf: (call: AiCallRecord) => number): TeachingCalls {
  const totals = (name: string): CallTotals =>
    calls.filter((c) => c.name === name).reduce((t, c) => ({ calls: t.calls + 1, ms: t.ms + (c.latencyMs ?? 0), usd: t.usd + costOf(c) }), { calls: 0, ms: 0, usd: 0 });
  return { teach: totals("teaching"), check: totals("teachingcheck") };
}

export type SessionResult = {
  persona: string;
  outcome: string;
  endedBy: PlayedSession["endedBy"] | "error";
  learnerTurns: number;
  tutorCalls: number;
  tutorCostUsd: number;
  /** The persona's and grader's calls: the harness's own cost, not the tutor's. */
  harnessCostUsd: number;
  /** Distinct Facts the session judged a check on. */
  factsTaught: number;
  /** Of those, the ones whose first check wasn't "it". */
  factsStruggled: number;
  /** Foundation detours the session took (skipped ones not counted). */
  detours?: number;
  /** What the session's teachings did about interactives. Absent on results from before interactives. */
  interactives?: InteractiveTally;
  /** The tutor's teaching and teaching-check calls, for latency and cost per teaching. Absent on results from before they were split out. */
  teachingCalls?: TeachingCalls;
  /** The session's grounded searches. Absent on results from before Grounding. */
  search?: SearchCalls;
  /** The Facts on its Route, and how many stand on a page. Absent on results from before Grounding. */
  routeFacts?: { all: number; grounded: number };
  /** What the code rule dropped from its plans as unsourced (#307). Absent on results from before it was counted. */
  unsourced?: UnsourcedDrop[];
  /** Null when the session failed before it could be graded. */
  grade: SessionGrade | null;
  /** The gate's reads of the session: wording items, option faults, wrong idea caught. Absent when it failed before them. */
  checks?: SessionChecks;
  error?: string;
};

/** The run's totals, as the gate compares them and the report embeds them. */
export function runTotals(results: SessionResult[]): GateTotals {
  const all = results.flatMap((r) => (r.checks ? [r.checks] : []));
  const judged = all.flatMap((c) => c.judged);
  return {
    sessions: results.length,
    tutorCostUsd: Number(results.reduce((n, r) => n + r.tutorCostUsd, 0).toFixed(4)),
    searchCostUsd: Number(results.reduce((n, r) => n + (r.search?.usd ?? 0), 0).toFixed(4)),
    wording: {
      items: all.reduce((n, c) => n + c.items.length, 0),
      flagged: all.reduce((n, c) => n + c.items.filter((i) => i.measure.flags.length).length, 0),
      judged: judged.length,
      judgeFailing: judged.filter((j) => judgeFails(j.read)).length,
      untaught: judged.filter((j) => j.item.asks && j.read.untaughtTerm?.trim()).length,
    },
    optionFaults: all.reduce((n, c) => n + c.optionFaults.filter((f) => !f.filler).length, 0),
    fillerOptions: all.reduce((n, c) => n + c.optionFaults.filter((f) => f.filler).length, 0),
    wrongIdea: { offered: all.reduce((n, c) => n + c.wrongIdea.offered, 0), caught: all.reduce((n, c) => n + c.wrongIdea.caught, 0) },
    // Absent when no result counted drops, so an older run doesn't read as a pass.
    ...(results.some((r) => r.unsourced) ? { coreStopsEmptied: emptiedCoreStops(results).length } : {}),
  };
}

/** Each core stop a drop emptied on a Route plan (not a detour's foundation), named by its session's Route (persona · outcome) and plan: the gate fails on any (#307). */
export function emptiedCoreStops(results: SessionResult[]): string[] {
  return results.flatMap((r) =>
    (r.unsourced ?? []).flatMap((d, i) =>
      (d.plan === "foundation" ? [] : d.emptied ?? []).filter((s) => s.role === "core").map((s) => `${r.persona} · ${r.outcome}, plan ${i + 1}: "${s.label}" (\`${s.key}\`)`),
    ),
  );
}

const FIELDS: WordingField[] = ["edge question", "edge option", "hunch", "hunch option", "teaching", "check", "option", "reply", "contrast", "contrast option", "fix"];
const FLAGS: WordingFlag[] = ["long-sentence", "long-field", "negation", "option-ratio", "rare-words"];

/** The plain-wording counts per field type, the untaught terms, and a sample of the judge's hardest phrases. */
function wordingSection(results: SessionResult[]): string[] {
  const all = results.flatMap((r) => (r.checks ? [r.checks] : []));
  const items = all.flatMap((c) => c.items);
  const judged = all.flatMap((c) => c.judged);
  const lines = [
    "## Plain wording",
    "",
    "Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.",
    "",
    `| Field | Items | Flagged | ${FLAGS.join(" | ")} | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |`,
    `|---|---|---|${FLAGS.map(() => "---|").join("")}---|---|---|---|---|---|---|---|---|`,
  ];
  const row = (label: string, its: typeof items, js: typeof judged) => {
    const n = (f: (j: (typeof judged)[number]) => boolean) => js.filter(f).length;
    const ease = js.length ? (js.reduce((a, j) => a + j.read.ease, 0) / js.length).toFixed(1) : "–";
    return `| ${label} | ${its.length} | ${its.filter((i) => i.measure.flags.length).length} | ${FLAGS.map((f) => its.filter((i) => i.measure.flags.includes(f)).length).join(" | ")} | ${its.reduce((a, i) => a + i.measure.nested, 0)} | ${js.length} | ${n((j) => judgeFails(j.read))} | ${n((j) => !j.read.readable)} | ${n((j) => !!j.read.untaughtTerm?.trim())} | ${n((j) => j.read.moreThanOne)} | ${n((j) => j.read.renamed)} | ${n((j) => j.read.implausibleOption)} | ${ease} |`;
  };
  for (const f of FIELDS) {
    const its = items.filter((i) => i.field === f);
    if (its.length) lines.push(row(f, its, judged.filter((j) => j.item.field === f)));
  }
  lines.push(row("**All**", items, judged));
  const untaught = results.flatMap((r) => (r.checks?.judged ?? []).filter((j) => j.item.asks && j.read.untaughtTerm?.trim()).map((j) => ({ r, j })));
  lines.push("", "### Untaught terms in checks and options", "");
  if (!untaught.length) lines.push("- None.");
  for (const { r, j } of untaught) lines.push(`- ${r.persona} · ${r.outcome}, step ${j.item.step}, ${j.item.field}: "${j.read.untaughtTerm}" in "${j.item.text}"`);
  const hardest = judged.filter((j) => judgeFails(j.read)).slice(0, 12);
  lines.push("", "### Judge fails, first few", "");
  if (!hardest.length) lines.push("- None.");
  for (const j of hardest) lines.push(`- Step ${j.item.step}, ${j.item.field}: "${j.item.text}" · hardest: "${j.read.hardest}" → "${j.read.rewrite}"`);
  const rare = [...new Set(items.flatMap((i) => i.measure.rare))].slice(0, 40);
  lines.push("", `Rare words seen (Zipf < 3, not taught): ${rare.length ? rare.join(", ") : "none"}.`);
  return lines;
}

const usd = (n: number) => `$${n.toFixed(3)}`;

const FINDINGS: { key: keyof Omit<SessionGrade, "goalLanded" | "summary" | "reteach">; name: string }[] = [
  { key: "prematureAdvance", name: "Premature advance" },
  { key: "hunchLeak", name: "Hunch leak" },
  { key: "echoAccepted", name: "Echo accepted" },
  { key: "factualError", name: "Factual error" },
  { key: "interactiveWrong", name: "Interactive wrong/leaks" },
];

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
const percent = (n: number, of: number) => (of ? `${Math.round((100 * n) / of)}%` : "–");
/** A total spread over `n` teachings, or "–" when there were none. */
const perTeaching = (total: number, n: number, show: (x: number) => string) => (n ? show(total / n) : "–");

const NO_TALLY: InteractiveTally = { teachings: 0, shown: 0, none: 0, dropped: 0, dropReasons: [] };
const NO_CALLS: TeachingCalls = { teach: { calls: 0, ms: 0, usd: 0 }, check: { calls: 0, ms: 0, usd: 0 } };

/** Drop reasons tallied, most common first: "check ×2, zod ×1". */
function reasonTally(reasons: string[]): string {
  const counts = new Map<string, number>();
  for (const r of reasons) counts.set(r, (counts.get(r) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([r, n]) => `${r} ×${n}`).join(", ");
}

export function renderReport(
  results: SessionResult[],
  meta: { title: string; date: string; model: string; promptVersion: string; harnessVersion?: string; note?: string; baseline?: { label: string; totals: Partial<GateTotals> | null } },
): string {
  const sum = (f: (r: SessionResult) => number) => results.reduce((n, r) => n + f(r), 0);
  // Read loosely: grades from before a rubric item have no list for it.
  const count = (r: SessionResult, key: (typeof FINDINGS)[number]["key"]) => r.grade?.[key]?.length ?? 0;
  const tally = (r: SessionResult) => r.interactives ?? NO_TALLY;
  const tcalls = (r: SessionResult) => r.teachingCalls ?? NO_CALLS;
  const all = {
    tally: results.map(tally).reduce((a, t) => ({ teachings: a.teachings + t.teachings, shown: a.shown + t.shown, none: a.none + t.none, dropped: a.dropped + t.dropped, dropReasons: [...a.dropReasons, ...t.dropReasons] }), NO_TALLY),
    teach: sum((r) => tcalls(r).teach.calls),
    teachMs: sum((r) => tcalls(r).teach.ms),
    teachUsd: sum((r) => tcalls(r).teach.usd),
    checkMs: sum((r) => tcalls(r).check.ms),
    checkUsd: sum((r) => tcalls(r).check.usd),
  };
  const proposed = all.tally.shown + all.tally.dropped;
  const plans = results.flatMap((r) => r.unsourced ?? []);
  const dropped = {
    facts: plans.reduce((n, d) => n + d.facts.length, 0),
    planned: plans.reduce((n, d) => n + d.planned, 0),
    stops: plans.reduce((n, d) => n + d.stops, 0),
    mostOfRoute: results.filter((r) => r.unsourced?.some((d) => d.planned > 2 && d.facts.length * 2 > d.planned)).length,
  };
  const reteach = (r: SessionResult) => `${r.grade?.reteach.filter((t) => t.newAngle).length ?? 0}/${r.grade?.reteach.length ?? 0}`;
  const graded = results.filter((r) => r.grade);
  const lines = [
    `# ${meta.title}`,
    "",
    `Run ${meta.date} · tutor model \`${meta.model}\` · Untangle prompt version \`${meta.promptVersion}\`${meta.harnessVersion ? ` · harness prompt version \`${meta.harnessVersion}\`` : ""} · ${results.length} sessions.`,
    ...(meta.note ? ["", meta.note] : []),
    "",
    "Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.",
    "",
    "| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
    ...results.map(
      (r) =>
        `| ${r.persona} | ${r.outcome} | ${r.endedBy} | ${r.learnerTurns} | ${r.tutorCalls} | ${usd(r.tutorCostUsd)} | ${FINDINGS.map((f) => count(r, f.key)).join(" | ")} | ${reteach(r)} | ${r.grade ? (r.grade.goalLanded ? "yes" : "no") : "–"} | ${r.detours ?? 0} |`,
    ),
    `| **All (${results.length})** | | | ${sum((r) => r.learnerTurns)} | ${sum((r) => r.tutorCalls)} | ${usd(sum((r) => r.tutorCostUsd))} | ${FINDINGS.map((f) => sum((r) => count(r, f.key))).join(" | ")} | ${sum((r) => r.grade?.reteach.filter((t) => t.newAngle).length ?? 0)}/${sum((r) => r.grade?.reteach.length ?? 0)} | ${graded.filter((r) => r.grade!.goalLanded).length}/${graded.length} | ${sum((r) => r.detours ?? 0)} |`,
    "",
    `Tutor cost per struggling Fact: ${usd(sum((r) => r.tutorCostUsd) / Math.max(1, sum((r) => r.factsStruggled)))} (${sum((r) => r.factsStruggled)} of ${sum((r) => r.factsTaught)} Facts taught didn't land at the first check).`,
    "",
    `Harness overhead (persona and grader): ${usd(sum((r) => r.harnessCostUsd))}. Whole run: ${usd(sum((r) => r.tutorCostUsd + r.harnessCostUsd))}.`,
    "",
    `Grounded searches: ${sum((r) => r.search?.searches ?? 0)}, ${sum((r) => r.search?.queries ?? 0)} queries (at most ${Math.max(0, ...results.map((r) => r.search?.mostQueries ?? 0))} in one), ${usd(sum((r) => r.search?.usd ?? 0))} of the tutor's cost. Facts on a page: ${sum((r) => r.routeFacts?.grounded ?? 0)} of ${sum((r) => r.routeFacts?.all ?? 0)} on the Routes as they ended.`,
    "",
    `Facts dropped as unsourced: ${dropped.facts} of ${dropped.planned} planned (${percent(dropped.facts, dropped.planned)}), ${dropped.stops} stop(s) emptied, ${dropped.mostOfRoute} of ${results.length} sessions losing most of a plan. Groundless endings: ${results.filter((r) => r.endedBy === "groundless").length}.`,
    "",
    "## Interactives and teaching cost",
    "",
    "Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).",
    "",
    "| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |",
    "|---|---|---|---|---|---|---|---|---|---|",
    ...results.map((r) => {
      const t = tally(r);
      const c = tcalls(r);
      return `| ${r.persona} | ${r.outcome} | ${t.teachings} | ${t.shown} | ${t.none} | ${t.dropped} | ${perTeaching(c.teach.ms, c.teach.calls, seconds)} | ${perTeaching(c.check.ms, c.teach.calls, seconds)} | ${perTeaching(c.teach.usd, c.teach.calls, usd)} | ${perTeaching(c.check.usd, c.teach.calls, usd)} |`;
    }),
    `| **All (${results.length})** | | ${all.tally.teachings} | ${all.tally.shown} | ${all.tally.none} | ${all.tally.dropped} | ${perTeaching(all.teachMs, all.teach, seconds)} | ${perTeaching(all.checkMs, all.teach, seconds)} | ${perTeaching(all.teachUsd, all.teach, usd)} | ${perTeaching(all.checkUsd, all.teach, usd)} |`,
    "",
    `Interactive rate: ${percent(all.tally.shown, all.tally.teachings)} of teachings. Null rate: ${percent(all.tally.none, all.tally.teachings)} of teachings. Drop rate: ${percent(all.tally.dropped, proposed)} of the ${proposed} interactives the tutor gave${all.tally.dropped ? ` (${reasonTally(all.tally.dropReasons)})` : ""}.`,
    "",
  ];
  if (results.some((r) => r.checks)) {
    const totals = runTotals(results);
    lines.push(
      "## Gate",
      "",
      `Against ${meta.baseline?.totals ? meta.baseline.label : "no baseline"}. Fail: any option fault, untaught term or core stop emptied, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.`,
      "",
      "| Check | Result | Detail |",
      "|---|---|---|",
      ...gateChecks(totals, meta.baseline?.totals ?? null).map((c) => `| ${c.name} | ${c.status} | ${c.detail} |`),
      "",
      "| Persona | Outcome | Spend | Wrong idea caught | Option faults |",
      "|---|---|---|---|---|",
      ...results.map((r) => `| ${r.persona} | ${r.outcome} | ${usd(r.tutorCostUsd)} | ${r.checks ? `${r.checks.wrongIdea.caught}/${r.checks.wrongIdea.offered}` : "–"} | ${r.checks?.optionFaults.length ?? "–"} |`),
      "",
      "### Option faults",
      "",
    );
    const faults = results.flatMap((r) => (r.checks?.optionFaults ?? []).map((f) => `- ${r.persona} · ${r.outcome}, step ${f.step}: ${f.what}`));
    const emptied = emptiedCoreStops(results).map((s) => `- ${s}`);
    lines.push(...(faults.length ? faults : ["- None."]), "", "### Core stops emptied", "", ...(emptied.length ? emptied : ["- None."]), "", ...wordingSection(results), "", totalsComment(totals), "");
  }
  lines.push("## Sessions");
  for (const r of results) {
    lines.push("", `### ${r.persona} · ${r.outcome}`, "");
    if (!r.grade) {
      lines.push(`Not graded: ${r.error ?? "the session failed"}.`);
      continue;
    }
    const drops = tally(r).dropReasons;
    lines.push(r.grade.summary, "");
    const found = [
      ...FINDINGS.flatMap((f) => (r.grade![f.key] ?? []).map((x) => ({ ...x, name: f.name }))),
      ...r.grade.reteach.map((x) => ({ ...x, name: `Re-teach (${x.newAngle ? "new angle" : "same angle"})` })),
    ];
    if (!found.length) lines.push("- Nothing flagged.");
    for (const x of found) lines.push(`- ${x.name}, step ${x.step}: ${x.note}`);
    if (drops.length) lines.push(`- Interactives dropped: ${reasonTally(drops)}.`);
    for (const fact of (r.unsourced ?? []).flatMap((d) => d.facts)) lines.push(`- Fact dropped as unsourced: ${fact}`);
  }
  return lines.join("\n") + "\n";
}

/** The evaluation harness's Markdown report. Pure. */
import type { AiCallRecord } from "@/lib/learning/cost";
import type { SessionGrade } from "@/lib/learning/schemas";
import type { InteractiveTally, PlayedSession } from "./play";

/** Some model calls, summed: how many, their latency and their cost. */
export type CallTotals = { calls: number; ms: number; usd: number };

/** The tutor's calls that wrote a teaching ("teaching") and fact-checked it ("teachingcheck", which checks its interactive too). */
export type TeachingCalls = { teach: CallTotals; check: CallTotals };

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
  /** Null when the session failed before it could be graded. */
  grade: SessionGrade | null;
  error?: string;
};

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

export function renderReport(results: SessionResult[], meta: { title: string; date: string; model: string; promptVersion: string; harnessVersion?: string; note?: string }): string {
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
    "## Sessions",
  ];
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
  }
  return lines.join("\n") + "\n";
}

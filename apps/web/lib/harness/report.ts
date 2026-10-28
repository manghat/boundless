/** The evaluation harness's Markdown report. Pure. */
import type { SessionGrade } from "@/lib/learning/schemas";
import type { PlayedSession } from "./play";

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
];

export function renderReport(results: SessionResult[], meta: { title: string; date: string; model: string; promptVersion: string; harnessVersion?: string; note?: string }): string {
  const sum = (f: (r: SessionResult) => number) => results.reduce((n, r) => n + f(r), 0);
  const count = (r: SessionResult, key: (typeof FINDINGS)[number]["key"]) => r.grade?.[key].length ?? 0;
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
    "| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|---|",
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
    "## Sessions",
  ];
  for (const r of results) {
    lines.push("", `### ${r.persona} · ${r.outcome}`, "");
    if (!r.grade) {
      lines.push(`Not graded: ${r.error ?? "the session failed"}.`);
      continue;
    }
    lines.push(r.grade.summary, "");
    const found = [
      ...FINDINGS.flatMap((f) => r.grade![f.key].map((x) => ({ ...x, name: f.name }))),
      ...r.grade.reteach.map((x) => ({ ...x, name: `Re-teach (${x.newAngle ? "new angle" : "same angle"})` })),
    ];
    if (!found.length) lines.push("- Nothing flagged.");
    for (const x of found) lines.push(`- ${x.name}, step ${x.step}: ${x.note}`);
  }
  return lines.join("\n") + "\n";
}

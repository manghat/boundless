/**
 * The Outcome Statement, in parts (spec #254). Pure: every question about a
 * statement is answered here with no model call. Every reader that plans
 * against an outcome goes through `outcomeStatement` / `capabilityOf`, so a
 * legacy outcome (no statement version) reads its label as its capability and
 * behaves exactly as before.
 */
import { z } from "zod";
import { bloomLevel, type BloomLevel, type Calibration } from "./schemas";

/** The one plain-words vocabulary for a Bloom level. Bloom itself is named only under "Why this kind?". */
export const KIND_WORDS: Record<BloomLevel, string> = {
  remember: "Recall it",
  understand: "Explain it",
  apply: "Use it",
  analyze: "Take it apart",
  evaluate: "Weigh it up",
  create: "Build with it",
};

export const kindSource = z.enum(["chosen", "inferred"]);
export type KindSource = z.infer<typeof kindSource>;

/** How a statement version came about. */
export const statementEntry = z.enum(["goal", "candidate", "candidate-rewritten", "kind-first", "existing", "branch", "refinement"]);
export type StatementEntry = z.infer<typeof statementEntry>;

export const PURPOSE_OPTIONS = {
  "for-work": "For work",
  "a-project": "A project of mine",
  curiosity: "Curiosity",
  "to-teach": "To teach someone",
} as const;
export type PurposeOption = keyof typeof PURPOSE_OPTIONS;

/** Outcome Purpose: the option tapped, or the learner's own words. Never drafted. Absent = blank. */
export const outcomePurpose = z.union([
  z.object({ option: z.enum(Object.keys(PURPOSE_OPTIONS) as [PurposeOption, ...PurposeOption[]]) }),
  z.object({ words: z.string().trim().min(1).max(200) }),
]);
export type OutcomePurpose = z.infer<typeof outcomePurpose>;

/** The parts a learner confirms, as the API takes them. Saved as a statement version. */
export const statementParts = z.object({
  capability: z.string().trim().min(3).max(200),
  shownBy: z.string().trim().min(3).max(200),
  kind: bloomLevel,
  kindSource,
  entry: statementEntry,
});
export type StatementParts = z.infer<typeof statementParts>;

/** The parts that drive planning: a change to any of them is an Outcome Refinement. */
export type PlanningParts = { capability: string; shownBy: string | null; kind: BloomLevel | null };

export type StatementVersion = {
  id: string;
  version: number;
  capability: string;
  shownBy: string;
  kind: BloomLevel;
  kindSource: KindSource;
  entry: StatementEntry;
};

/** What a reader needs from an outcome row: its label (the headline), its current version and its purpose. */
export type StatementHolder = { label: string; statement: StatementVersion | null; purpose: OutcomePurpose | null };

export type OutcomeStatementView = {
  /** The learner's own words. Display only. */
  headline: string;
  /** What Broadly plans for. The label on a legacy outcome. */
  capability: string;
  shownBy: string | null;
  kind: BloomLevel | null;
  kindSource: KindSource | null;
  /** In words, ready for a prompt or the hero. */
  purpose: string | null;
  articulated: boolean;
};

export function purposeWords(p: OutcomePurpose | null | undefined): string | null {
  if (!p) return null;
  return "option" in p ? PURPOSE_OPTIONS[p.option] : p.words.trim() || null;
}

/** The one accessor every reader goes through. */
export function outcomeStatement(o: StatementHolder): OutcomeStatementView {
  const s = o.statement;
  if (!s) return { headline: o.label, capability: o.label, shownBy: null, kind: null, kindSource: null, purpose: null, articulated: false };
  return {
    headline: o.label,
    capability: s.capability,
    shownBy: s.shownBy,
    kind: s.kind,
    kindSource: s.kindSource,
    purpose: purposeWords(o.purpose),
    articulated: true,
  };
}

export function capabilityOf(o: StatementHolder): string {
  return outcomeStatement(o).capability;
}

/** The planning parts a plan made now would be made for. */
export function planFor(o: StatementHolder): PlanningParts {
  const { capability, shownBy, kind } = outcomeStatement(o);
  return { capability, shownBy, kind };
}

const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** "Here's what I'll plan for": the capability differs from the headline. */
export function showsPlanFor(o: StatementHolder): boolean {
  return Boolean(o.statement) && plain(o.statement!.capability) !== plain(o.label);
}

const sameParts = (a: PlanningParts, b: PlanningParts) => a.capability.trim() === b.capability.trim() && (a.shownBy ?? "").trim() === (b.shownBy ?? "").trim() && a.kind === b.kind;

/**
 * Whether a saved plan was made for something other than what the outcome now
 * asks for. `planStatement` is the version the plan recorded; a plan made
 * before parts existed has only `planForLabel`, and reads as made for that
 * label alone. Headline and purpose never stale anything.
 */
export function planIsStale(plan: { planForLabel: string | null; planStatement: PlanningParts | null }, o: StatementHolder): boolean {
  if (!plan.planStatement && plan.planForLabel === null) return false;
  if (!o.statement) return plan.planForLabel !== null && plan.planForLabel !== o.label;
  const madeFor = plan.planStatement ?? { capability: plan.planForLabel!, shownBy: null, kind: null };
  return !sameParts(madeFor, planFor(o));
}

/** The retired calibration intent, mapped loosely to a purpose for the existing-outcome offer. */
export function purposeFromIntent(intent: Calibration["intent"]): OutcomePurpose | null {
  switch (intent) {
    case "curious":
      return { option: "curiosity" };
    case "for-work":
      return { option: "for-work" };
    case "teach-others":
      return { option: "to-teach" };
    default:
      return null;
  }
}

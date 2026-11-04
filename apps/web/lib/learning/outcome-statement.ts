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

// ---------------------------------------------------------------------------
// The Outcome Reflection's sentence, its confirm gate and its event (#257)
// ---------------------------------------------------------------------------

export type Person = "first" | "second";

/** Switches the learner's own words into the sentence's person. Leaves first person alone. */
export function inPerson(words: string, person: Person): string {
  if (person === "first") return words;
  return words
    .replace(/\bI['’]m\b/g, "you're")
    .replace(/\bI['’]ve\b/g, "you've")
    .replace(/\bI['’]d\b/g, "you'd")
    .replace(/\bI['’]ll\b/g, "you'll")
    .replace(/\bI\b/g, "you")
    .replace(/\bmyself\b/gi, "yourself")
    .replace(/\bmy\b/gi, "your")
    .replace(/\bmine\b/gi, "yours")
    .replace(/\bme\b/gi, "you");
}

/** Lower-cases the first letter so a part reads mid-sentence; "I" stays a capital. */
export function midSentence(s: string): string {
  const t = s.trim();
  return /^I\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
}

const PURPOSE_CLAUSES: Record<PurposeOption, Record<Person, string>> = {
  "for-work": { first: "for work", second: "for work" },
  "a-project": { first: "for a project of mine", second: "for a project of yours" },
  curiosity: { first: "out of curiosity", second: "out of curiosity" },
  "to-teach": { first: "to teach someone", second: "to teach someone" },
};

/** Words that already join a reason onto the sentence, so "because" isn't added before them. */
const JOINED = /^(because|so|for|to|as|since)\b/i;

/** Purpose in the sentence: an option as its phrase, the learner's own words as "because …". */
export function purposeClause(p: OutcomePurpose, person: Person = "second"): string {
  if ("option" in p) return PURPOSE_CLAUSES[p.option][person];
  const words = inPerson(midSentence(p.words), person);
  return JOINED.test(words) ? words : `because ${words}`;
}

export type SentencePart = "capability" | "purpose" | "shownBy";
export type SentenceSegment = { type: "text"; text: string } | { type: "slot"; part: SentencePart; value: string | null; placeholder: string };

const PLACEHOLDERS: Record<SentencePart, string> = {
  capability: "what you'll be able to do",
  purpose: "why",
  shownBy: "how you'd show it",
};

/**
 * The Outcome Reflection as one sentence of text and slots. Second person is
 * the reflection's guess ("Sounds like you want to …. Close?"); first person
 * is the learner's own sentence. An empty slot carries a placeholder for a
 * dashed blank; `text` writes it as "___".
 */
export function slotSentence(
  parts: { capability: string | null; purpose: OutcomePurpose | null; purposeSkipped: boolean; shownBy: string | null },
  person: Person,
): { segments: SentenceSegment[]; text: string } {
  const you = person === "second";
  const purpose = parts.purpose ? purposeClause(parts.purpose, person) : parts.purposeSkipped ? "for no particular reason" : null;
  const slot = (part: SentencePart, value: string | null): SentenceSegment => ({ type: "slot", part, value: value?.trim() ? value.trim() : null, placeholder: PLACEHOLDERS[part] });
  const segments: SentenceSegment[] = [
    { type: "text", text: you ? "Sounds like you want to " : "I want to be able to " },
    slot("capability", parts.capability ? midSentence(parts.capability) : null),
    { type: "text", text: ", " },
    slot("purpose", purpose),
    { type: "text", text: you ? ", and you'd show it by " : ", and I'd show it by " },
    slot("shownBy", parts.shownBy ? inPerson(midSentence(parts.shownBy), person) : null),
    { type: "text", text: you ? ". Close?" : "." },
  ];
  const text = segments.map((s) => (s.type === "text" ? s.text : (s.value ?? "___"))).join("");
  return { segments, text };
}

/**
 * Where the Shown By came from: offered (in place, not yet touched), picked
 * from the drafts, the learner's own words, or none yet.
 */
export type ShownBySource = "none" | "offered" | "picked" | "own-words";

/**
 * "That's it" unlocks only when the statement is whole and holds something of
 * the learner's: a purpose tapped, or a Shown By picked or edited. A
 * pre-filled starting point never counts.
 */
export function canConfirm(s: { capability: string | null; shownBy: string | null; kind: BloomLevel | null; purposeTapped: boolean; shownBySource: ShownBySource }): boolean {
  if (!s.capability?.trim() || !s.shownBy?.trim() || !s.kind) return false;
  return s.purposeTapped || s.shownBySource === "picked" || s.shownBySource === "own-words";
}

/**
 * The one kind a purpose points to, or null when it's broad and the drafts
 * should spread across kinds. Only "To teach someone" points to one
 * (owner, 2026-11-03). Own words are left to the drafting call.
 */
export function purposeKind(p: OutcomePurpose | null): BloomLevel | null {
  return p && "option" in p && p.option === "to-teach" ? "understand" : null;
}

/**
 * Kind tension (#258): the kind the learner chose and the level their own
 * words read as disagree. Asked once, as a guess, in place of "Close?"; the
 * learner decides which is closer.
 */
export type KindTension = { chosen: BloomLevel; inferred: BloomLevel; shownBy: string; question: string };

export function kindTension(t: { chosen: BloomLevel | null; inferred: BloomLevel | null; shownBy: string }): KindTension | null {
  if (!t.chosen || !t.inferred || t.chosen === t.inferred) return null;
  const shownBy = t.shownBy.trim();
  return {
    chosen: t.chosen,
    inferred: t.inferred,
    shownBy,
    question: `You picked ${KIND_WORDS[t.chosen]}, but \u2018${shownBy}\u2019 sounds more like ${KIND_WORDS[t.inferred]}. Which is closer?`,
  };
}

/** `OutcomeStatementConfirmed`: flags only, never the learner's words (#142 §3). */
export const confirmFlags = z.object({
  entry: statementEntry,
  purpose: z.enum(["option", "own-words", "skipped", "none"]),
  shownBy: z.enum(["draft", "own-words", "offered"]),
  levelSource: kindSource,
  /** Whether the learner said Not quite before confirming (#258). */
  reflection: z.enum(["thats-it", "not-quite"]),
  /** The part they reopened after Not quite. */
  notQuitePart: z.enum(["capability", "purpose", "shownBy"]).nullable().default(null),
  /** The kind-tension prompt: never shown, shown and left, or the button chosen. */
  kindTension: z.enum(["none", "shown", "kept", "switched"]).default("none"),
  headlineEdited: z.boolean(),
  secondsToConfirm: z.number().int().min(0).max(86_400),
});
export type ConfirmFlags = z.infer<typeof confirmFlags>;

/**
 * Weak or engaged, from the flags alone, for the owner's fit metrics; never
 * shown to the learner. Engaged when the learner gave a reason, put
 * something in their own words or corrected the draft (Not quite, or an
 * answer to the tension prompt); weak when the only touch was a drafted
 * Shown By.
 */
export function confirmClass(f: ConfirmFlags): "weak" | "engaged" {
  const corrected = f.reflection === "not-quite" || f.kindTension === "kept" || f.kindTension === "switched";
  return f.purpose === "option" || f.purpose === "own-words" || f.shownBy === "own-words" || f.headlineEdited || corrected ? "engaged" : "weak";
}

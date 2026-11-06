/**
 * Learner Context, the pure part: what the learner has told Broadly about
 * themselves, one raw document (GLOSSARY.md). Broadly only ever appends a
 * whole line to it or takes that same line back out; everything else in the
 * text is the learner's, byte for byte. The rest of the feature:
 * ./learner-context-service.ts (stored, learner-scoped), `learnerContextBlock`
 * in lib/ai/prompts.ts (what prompts read).
 */

/** What the learner may type or paste. */
export const TYPED_LIMIT = 6_000;
/** Appended additions may take the document here; at it, proposals stop. */
export const CEILING = 10_000;
/** One sentence. Anything longer isn't one. */
export const ADDITION_LIMIT = 300;
/** How many additions the page lists. */
export const RECENT_ADDITIONS = 5;

export type AdditionSource = "proposal" | "auto";

/** The session step an addition came from, so its reply can follow what happens to the line. */
export type AdditionFrom = { kind: "untangle" | "practice"; id: string; index: number };

/** A line Broadly appended that is still in the text. */
export type ContextAddition = { id: string; text: string; source: AdditionSource; at: string; from: AdditionFrom | null };

/** What `learning_events` records of a change: that it happened, never the text. */
export const CONTEXT_EVENT = "LearnerContextChanged";
export type ContextEvent = { kind: "save" | "clear" | "addition" | "undo" | "auto-add"; chars: number; source: "typed" | "pasted" | AdditionSource };

/** The Desk's invitation to bring what their AI knows, as the learner answered it. All that's ever recorded of it. */
export const CONTEXT_INVITATION_EVENT = "ContextInvitationAnswered";
export const INVITATION_ANSWERS = ["skip", "reminded"] as const;
export type InvitationAnswer = (typeof INVITATION_ANSWERS)[number];
export type InvitationStage = "invite" | "remind";

/**
 * What the Desk offers. The invitation stands until it's answered, for anyone
 * who has never had a Learner Context. Skipped, it comes back for one visit,
 * smaller, after a finished session. Having a context, or having cleared one,
 * ends it.
 */
export function invitationStage(seen: { hadContext: boolean; skipped: boolean; reminded: boolean; finishedSinceSkip: boolean }): InvitationStage | null {
  if (seen.hadContext || seen.reminded) return null;
  if (!seen.skipped) return "invite";
  return seen.finishedSinceSkip ? "remind" : null;
}

/** How much text arriving at once counts as a paste-back, whatever the box already holds. */
export const PASTE_BACK_FROM = 200;

/**
 * Whether a paste is the learner bringing a brief in, which waits for them to
 * read it and save, rather than a few words dropped into what they're writing,
 * which autosaves like typing.
 */
export function isPasteBack(before: string, pasted: string): boolean {
  if (!pasted.trim()) return false;
  return !before.trim() || pasted.length >= PASTE_BACK_FROM;
}

/** The judge's sentence as one line, or null when there's nothing to keep or it is more than a sentence. */
export function cleanAddition(raw: string | null | undefined): string | null {
  const line = raw?.replace(/\s+/g, " ").trim();
  return line && line.length <= ADDITION_LIMIT ? line : null;
}

/** The text with one more line at its end. What was there stays exactly as it was. */
export function appendLine(text: string, line: string): string {
  return text ? `${text}\n${line}` : line;
}

const sameLine = (a: string, b: string) => a.trim() === b.trim();

/** Whether the line is in the text as a whole line, not as part of a longer one. */
export function hasLine(text: string, line: string): boolean {
  return text.split("\n").some((l) => sameLine(l, line));
}

/** The text with the last whole-line copy of `line` taken out, and nothing else changed; null when it isn't there. */
export function removeLine(text: string, line: string): string | null {
  const lines = text.split("\n");
  const at = lines.findLastIndex((l) => sameLine(l, line));
  if (at < 0) return null;
  lines.splice(at, 1);
  return lines.join("\n");
}

/** The text already says this, near enough: "I'm a nurse." is in "I'm a nurse in Leeds", not in "I'm a nursery teacher". */
export function alreadySaid(text: string, line: string): boolean {
  const words = line.replace(/[.!\s]+$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|\\W)${words}(\\W|$)`, "i").test(text);
}

/** Whether one more line stays within the ceiling. */
export function fitsCeiling(text: string, line: string): boolean {
  return appendLine(text, line).length <= CEILING;
}

/** The additions whose line is still in the text. An addition the learner reworded is theirs now. */
export function liveAdditions<A extends Pick<ContextAddition, "text">>(text: string, additions: A[]): A[] {
  return additions.filter((a) => hasLine(text, a.text));
}

/** The text's length without Broadly's appended lines: what the 6,000 caps. */
export function typedLength(text: string, additions: Pick<ContextAddition, "text">[]): number {
  return liveAdditions(text, additions).reduce((n, a) => n - a.text.length - 1, text.length);
}

/**
 * Why this text can't be saved, or null when it can. What's typed is capped at
 * 6,000 beside Broadly's lines, but an edit that doesn't grow the text is held
 * only to the ceiling, so the learner can always rework what's there.
 */
export function saveFault(text: string, additions: Pick<ContextAddition, "text">[], storedLength: number): "over-ceiling" | "over-typed" | null {
  if (text.length > CEILING) return "over-ceiling";
  return typedLength(text, additions) > TYPED_LIMIT && text.length > storedLength ? "over-typed" : null;
}

/** The page's nudge: past 6,000 it asks gently, at the ceiling it asks the learner to trim. */
export function lengthNote(text: string): "long" | "full" | null {
  return text.length >= CEILING ? "full" : text.length > TYPED_LIMIT ? "long" : null;
}

/** The newest additions first, as the page lists them. */
export const recentAdditions = <A,>(additions: A[]) => additions.slice(-RECENT_ADDITIONS).reverse();

export type AdditionStatus = "proposed" | "added" | "kept" | "declined" | "undone";

type Settled = { contextAddition?: string | null; additionStatus?: AdditionStatus; additionId?: string };

/** A step's addition as stored, carried onto its next state: a Keep landing while the next step was worked out is never lost. */
function carryOne<J extends Settled>(stored: J | null | undefined, next: J | null): J | null {
  if (!next || !stored?.additionStatus || stored.additionStatus === next.additionStatus) return next;
  return { ...next, contextAddition: stored.contextAddition, additionStatus: stored.additionStatus, additionId: stored.additionId };
}

/** `carryOne` over a session's steps or items, by position. */
export function carryAdditions<J extends Settled, S extends { judgement: J | null }>(stored: S[], next: S[]): S[] {
  return next.map((s, i) => {
    const judgement = carryOne(stored[i]?.judgement, s.judgement);
    return judgement === s.judgement ? s : { ...s, judgement };
  });
}

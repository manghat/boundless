/**
 * Wrong ideas, matched loosely: the one matcher the learner model, the
 * Untangle and its prompts share. Two wordings are the same wrong idea when
 * they differ only in case, spacing and end punctuation.
 */

/** Text as the loose matcher reads it: lower case, single spaces, no end punctuation. */
export const looseText = (t: string) => t.toLowerCase().replace(/\s+/g, " ").replace(/[.!?;:,]+$/, "").trim();

/** The same wrong idea, case, spacing and end punctuation aside. */
export const sameWrongIdea = (a: string | null | undefined, b: string | null | undefined) => !!a && !!b && looseText(a) === looseText(b);

/** Each wrong idea once, in the words first used. */
export function distinctWrongIdeas(ideas: readonly string[]): string[] {
  const out: string[] = [];
  for (const idea of ideas) if (idea.trim() && !out.some((w) => sameWrongIdea(w, idea))) out.push(idea);
  return out;
}

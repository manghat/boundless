/**
 * Untaught terms in a check, in code (#250): a check or option may only use
 * what the learner has been shown. The judge's question 2 catches the rest in
 * the harness; this is the cheap part that needs no model, for the two kinds
 * that slipped through: a symbol (f(x), dy/dx, Δx) and a multi-word term the
 * check's own vocab names (tangent line). A single word is left to the prompt,
 * since everyday words are never untaught and code can't tell them apart.
 */
import type { TeachingWords } from "./schemas";
import type { UntangleContext } from "./untangle";

/** What a check reads as: its question, the terms it says the learner may use, and its options' texts. */
export type CheckText = { question: string; vocab?: string[]; options?: { text: string }[] };

/** Function notation: one to three letters straight against a short bracket (f(x), f'(2), ln(x)). Not "side(s)". */
const FUNCTION = /(?<![\p{L}\p{N}])(\p{L}{1,3}['′]*)\(([^()\s][^()]{0,7})\)/gu;
/** Leibniz notation: dy/dx, d/dx. */
const LEIBNIZ = /(?<![\p{L}\p{N}])d\p{L}?\s*\/\s*d\p{L}(?![\p{L}\p{N}])/gu;
/** A calculus sign, with the letter it carries: Δx, ∂f, ∫, Σ. */
const SIGN = /[Δ∂∫∑Σ∇]\p{L}?/gu;

/** A symbol as compared: no spaces, one kind of prime. */
const tight = (s: string) => s.replace(/\s+/g, "").replace(/′/g, "'");
/** Words as compared: lowercase, a plural's s dropped, single spaces. */
const loose = (s: string) =>
  (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w)).join(" ");

/** The symbols in a text, each once, as written. */
function symbols(text: string): string[] {
  const found = [...text.matchAll(FUNCTION)].filter((m) => m[2] !== "s").map((m) => m[0]);
  found.push(...[...text.matchAll(LEIBNIZ)].map((m) => m[0]), ...[...text.matchAll(SIGN)].map((m) => m[0]));
  return [...new Set(found.map(tight))];
}

/** A symbol is taught when it appears in what was shown; a function's name with any argument counts (f(2) teaches f(x)). */
function symbolTaught(symbol: string, shown: string): boolean {
  if (tight(shown).includes(symbol)) return true;
  const fn = symbol.match(/^(\p{L}{1,3}'*)\(/u);
  return !!fn && new RegExp(`(?<![\\p{L}\\p{N}'])${fn[1]!}\\(`, "u").test(shown.replace(/′/g, "'"));
}

/**
 * The terms a check uses that `taught` (everything the learner has been shown
 * or said) never did: its symbols, and the multi-word terms from its vocab
 * that the question or an option uses. Empty when it is all taught.
 */
export function untaughtTerms(check: CheckText, taught: string[]): string[] {
  const text = [check.question, ...(check.options ?? []).map((o) => o.text)].join("\n");
  const shown = taught.join("\n");
  const shownLoose = ` ${loose(shown)} `;
  const usedLoose = ` ${loose(text)} `;
  const terms = (check.vocab ?? [])
    .map((v) => v.trim())
    .filter((v) => loose(v).split(" ").length >= 2 && symbols(v).length === 0)
    .filter((v) => usedLoose.includes(` ${loose(v)} `) && !shownLoose.includes(` ${loose(v)} `));
  return [...symbols(text).filter((s) => !symbolTaught(s, shown)), ...new Set(terms)];
}

/** What a rewrite is told about the untaught terms: empty when there are none. */
export function untaughtNote(terms: string[]): string {
  if (!terms.length) return "";
  const named = terms.map((t) => `"${t}"`).join(", ");
  return `The check used ${named}, which the teaching hasn't used or shown the learner. Ask it, and write every option, only in words and symbols the teaching uses, or say the idea in everyday words.`;
}

/**
 * Everything the learner has been shown or has said before this check: the
 * goal, the stop and its Fact, the hunch, Edge Finding's questions, the stops
 * already taught, earlier goes at this Fact, and the teaching itself.
 */
export function taughtTexts(ctx: UntangleContext, t: TeachingWords): string[] {
  const c = ctx.current;
  const texts: (string | null | undefined)[] = [ctx.goal, t.resolution, t.fact, t.because, ...t.steps.flatMap((s) => [s.head, s.body])];
  for (const stop of ctx.route ?? []) if (stop.status !== "ahead" && stop.status !== "off") texts.push(stop.label, ...stop.facts);
  for (const part of ctx.edge ?? []) for (const a of part.answers ?? []) texts.push(a.question, a.chose, a.thinking);
  if (c) {
    texts.push(c.stop?.label, c.stop?.definition, c.fact?.statement, c.fact?.hunch, ...(c.fact?.hunchOptions ?? []), c.hunchAnswer, c.check?.answer, c.check?.thinking);
    for (const go of c.earlier ?? []) texts.push(go.question, go.answer, go.thinking, ...(go.taught?.steps ?? []));
  }
  return texts.filter((s): s is string => !!s?.trim());
}

/**
 * Option checks, in code: whether a teaching's option set is fair to ask, the
 * shuffle before it is stored, and the call made from the learner's pick.
 * Correctness comes from the pick with no model call; the judge (only when
 * there is thinking) can lower a right pick to Partly, credit a move, or
 * confirm a wrong pick's idea is really held. It never raises a call.
 */
import type { CheckOption, ContrastQuestion, Gut, PickRead, Teaching, Verdict } from "./schemas";
import { looseText } from "./wrong-idea";

/** The right option is "noticeably the longest" when it runs past the longest wrong one by this ratio or more. */
export const LENGTH_CUE_RATIO = 1.3;
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 4;

/** A check's options as the code check reads them: absent on an open-answer check. Edge Finding's options have no reply. */
export type OptionCheck = { options?: { text: string; wrongIdea: string | null }[]; right?: number };
/** A check that has its options. */
export type ChoiceSet = { options: CheckOption[]; right: number };

/** `two-right`: the teaching fact-check found other than exactly one right option. */
export type OptionFault = "count" | "right" | "length-cue" | "untagged" | "duplicate" | "all-none" | "two-right";

const ALL_NONE = /\b(all|none|both|neither) of (the )?(above|these|them|those)\b|\bboth [a-d] and [a-d]\b/i;

/** What makes an option set unfair to ask. Empty when it is fair. */
export function optionSetFaults(check: OptionCheck): OptionFault[] {
  const options = check.options ?? [];
  if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS) return ["count"];
  const right = check.right;
  if (right === undefined || !Number.isInteger(right) || right < 0 || right >= options.length) return ["right"];
  const faults = new Set<OptionFault>();
  const wrong = options.filter((_, i) => i !== right);
  const longestWrong = Math.max(...wrong.map((o) => o.text.trim().length));
  if (options[right]!.text.trim().length >= LENGTH_CUE_RATIO * longestWrong) faults.add("length-cue");
  if (wrong.some((o) => !o.wrongIdea?.trim())) faults.add("untagged");
  const texts = options.map((o) => looseText(o.text));
  if (texts.some((t, i) => !t || texts.indexOf(t) !== i)) faults.add("duplicate");
  if (options.some((o) => ALL_NONE.test(o.text))) faults.add("all-none");
  return [...faults];
}

/** The options in a fresh order (Fisher–Yates), the right index following its option. */
export function shuffleOptions<C extends { options: unknown[]; right: number }>(check: C, random: () => number = Math.random): C {
  const order = check.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return { ...check, options: order.map((i) => check.options[i]!), right: order.indexOf(check.right) };
}

/**
 * A contrast question fit to ask, its options trimmed and shuffled: a
 * question, 2-4 distinct options, the right one in range, and a fix. Null when
 * it isn't, so the contrast is left out rather than asked unfairly.
 */
export function contrastSet(c: ContrastQuestion, random: () => number = Math.random): ContrastQuestion | null {
  const options = c.options.map((o) => o.trim());
  const texts = options.map(looseText);
  const fair =
    c.question.trim() &&
    c.fix.trim() &&
    options.length >= MIN_OPTIONS &&
    options.length <= MAX_OPTIONS &&
    Number.isInteger(c.right) &&
    c.right >= 0 &&
    c.right < options.length &&
    texts.every((t, i) => t && texts.indexOf(t) === i) &&
    !options.some((o) => ALL_NONE.test(o));
  return fair ? shuffleOptions({ question: c.question.trim(), options, right: c.right, fix: c.fix.trim() }, random) : null;
}

/** The teaching with its check made open: the free-text check, for when its option set failed the code check twice. */
export function openCheck<T extends Teaching>(t: T): T {
  const { options: _options, right: _right, ...check } = t.check;
  return { ...t, check };
}

/** The check's options, when it has a set to pick from. Null on an open-answer check. */
export function choiceSet(check: { options?: CheckOption[]; right?: number }): ChoiceSet | null {
  return check.options?.length && check.right !== undefined ? { options: check.options, right: check.right } : null;
}

/** What the learner gave on an options check: the 0-based pick (null for "I don't know"), the Gut Check and the thinking. */
export type Pick = { pick: number | null; gut: Gut | null; thinking: string };

/** The call a pick makes, and what goes with it. `wrongIdea` is recorded only as the rules allow. */
export type PickCall = {
  verdict: Verdict;
  wrongIdea: string | null;
  reply: string;
  missing: string[];
  creditedMove: string | null;
  quote: string | null;
  lost: boolean;
  needsFoundation: string | null;
  /** A right pick whose thinking repeated a wrong idea already shown: it counts as coming back. */
  comingBack: boolean;
};

/**
 * The call from a pick. Right with no thinking is That's it; with thinking,
 * the judge's read can lower it to Partly. Wrong is Not quite, and its tagged
 * wrong idea is recorded when the judge confirms it is held, or, with no
 * thinking, when the Gut Check isn't Guessing. "I don't know" is the edge.
 * `read` is the judge's read of the thinking: null when there was none.
 */
export function callFromPick(check: ChoiceSet, given: Pick, read: PickRead | null): PickCall {
  const base = { missing: [], comingBack: false, creditedMove: read?.creditedMove?.trim() || null, quote: quoteOf(read, given.thinking), lost: !!read?.lost, needsFoundation: read?.needsFoundation?.trim() || null };
  if (given.pick === null) return { ...base, verdict: "edge", wrongIdea: null, reply: "" };
  const option = check.options[given.pick]!;
  if (given.pick === check.right) {
    // Thinking that repeats a wrong idea already shown: Partly, whatever the pick, and the idea is back.
    const repeats = read?.repeats?.trim();
    if (repeats) {
      const missing = read?.missing?.trim() || `The idea that ${repeats.replace(/[.\s]+$/, "")} still needs to give way.`;
      return { ...base, verdict: "partly", wrongIdea: repeats, reply: option.reply, missing: [missing], comingBack: true };
    }
    if (!read?.rightForWrongReason) return { ...base, verdict: "it", wrongIdea: null, reply: option.reply };
    const missing = read.missing?.trim() || "The reasoning behind it needs another look.";
    return { ...base, verdict: "partly", wrongIdea: null, reply: option.reply, missing: [missing] };
  }
  const held = given.thinking.trim() ? !!read?.wrongIdeaHeld : given.gut !== "guessing";
  return { ...base, verdict: "notquite", wrongIdea: held ? option.wrongIdea?.trim() || null : null, reply: option.reply };
}

/** A quote stays only if it is the learner's own words. */
function quoteOf(read: PickRead | null, thinking: string): string | null {
  const q = read?.quote?.trim();
  return q && looseText(thinking).includes(looseText(q)) ? q : null;
}

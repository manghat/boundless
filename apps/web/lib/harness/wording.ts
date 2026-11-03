/**
 * The plain-wording script measures (decision #220), run by the evaluation
 * harness on every hunch, teaching, check, option, reply, contrast question
 * and fix in a transcript. Pure and free: they count surface features
 * directly, since readability formulas don't work on text this short.
 */
import { COMMON_WORDS } from "./zipf-en";

/** What an item is, which sets its caps. A contrast question counts as a check, its options as options, and the fix as a reply. */
export type WordingKind = "hunch" | "teaching" | "check" | "option" | "reply";

export type WordingItem = {
  kind: WordingKind;
  text: string;
  /** On a hunch or check with options: the option texts, for the length ratio. */
  options?: string[];
};

export type WordingFlag = "long-sentence" | "long-field" | "negation" | "option-ratio" | "rare-words";

export type WordingMeasure = {
  words: number;
  /** Words in the longest sentence. */
  longestSentence: number;
  sentences: number;
  negations: number;
  /** Longest option over shortest, in words; 1 without options. */
  optionRatio: number;
  rare: string[];
  /** Relative clauses and brackets: reported, never flagged. */
  nested: number;
  flags: WordingFlag[];
};

/**
 * The caps an item is flagged against, set by calibration (#239): against 40
 * hand-labelled items (lib/harness/fixtures/plain-labels.json) the first caps
 * (sentences 20, stems 20, options 12, replies 25) agreed on 23; these on 36.
 */
export const WORDING_CAPS = {
  sentenceWords: 25,
  replySentenceWords: 25,
  stemWords: 35,
  optionWords: 17,
  replyWords: 28,
  replySentences: 2,
  optionRatio: 2,
  rareWords: 2,
} as const;

const common = new Set(COMMON_WORDS.split(" "));

export function words(text: string): string[] {
  return (text.toLowerCase().replace(/’/g, "'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) ?? []);
}

/** Sentences, split after . ! or ? and a space (so 2.718 stays whole). */
export function sentences(text: string): string[] {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => words(s).length);
}

const NEGATION = /^(not|no|never|none|nothing|neither|nor|nobody|nowhere|except|without|cannot)$/;

export function negations(text: string): number {
  return words(text).filter((w) => NEGATION.test(w) || w.endsWith("n't")).length;
}

export function optionLengthRatio(options: string[]): number {
  const lengths = options.map((o) => words(o).length).filter((n) => n > 0);
  if (lengths.length < 2) return 1;
  return Math.max(...lengths) / Math.min(...lengths);
}

/** A word's plain forms, so a plural or possessive matches its known word. */
const forms = (w: string) => [w, w.replace(/'s$/, ""), w.replace(/s$/, ""), w.replace(/es$/, "")];

/** Words under Zipf 3 that aren't `known` (the Fact, the stop's name, earlier teaching), numbers and single letters aside. */
export function rareWords(text: string, known: Set<string>): string[] {
  return words(text).filter((w) => w.length > 1 && !/\d/.test(w) && !forms(w).some((f) => common.has(f) || known.has(f)));
}

/** Every word of `texts`, as a known set for `rareWords`. */
export function knownWords(...texts: string[]): Set<string> {
  return new Set(texts.flatMap((t) => words(t).flatMap(forms)));
}

export function measureWording(item: WordingItem, known: Set<string>): WordingMeasure {
  const parts = sentences(item.text);
  const count = words(item.text).length;
  const longestSentence = Math.max(0, ...parts.map((s) => words(s).length));
  const neg = negations(item.text);
  const optionRatio = item.options?.length ? optionLengthRatio(item.options) : 1;
  const rare = rareWords(item.text, known);
  const nested = (item.text.match(/\b(which|that|whereas|whereby)\b/gi) ?? []).length + (item.text.match(/[([]/g) ?? []).length;
  const c = WORDING_CAPS;
  const reply = item.kind === "reply";
  const flags: WordingFlag[] = [];
  if (longestSentence > (reply ? c.replySentenceWords : c.sentenceWords)) flags.push("long-sentence");
  const overCap =
    item.kind === "hunch" || item.kind === "check"
      ? count > c.stemWords
      : item.kind === "option"
        ? count > c.optionWords
        : reply
          ? count > c.replyWords || parts.length > c.replySentences
          : false;
  if (overCap) flags.push("long-field");
  if ((item.kind === "hunch" || item.kind === "check") && neg > 0) flags.push("negation");
  if (optionRatio > c.optionRatio) flags.push("option-ratio");
  if (rare.length > c.rareWords) flags.push("rare-words");
  return { words: count, longestSentence, sentences: parts.length, negations: neg, optionRatio, rare, nested, flags };
}

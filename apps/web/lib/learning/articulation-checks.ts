/**
 * Rule checks for the articulation follow-up eval (#258): properties a
 * one-slot alternative or a re-read level must have, checked by script with
 * no model. Pure; used by `scripts/articulation-followups-eval.ts`.
 */
import type { BloomLevel } from "./schemas";
import { shapeAlternatives, type AlternativesInput } from "./articulation";

export type CheckResult = { check: string; pass: boolean; detail?: string };

const VAGUE = new Set(["understand", "learn", "know", "master", "grasp", "comprehend", "appreciate", "get", "be", "become", "improve"]);
const SCORE = /\b(score|scores|scored|grade|graded|exam|quiz|test result|certificate|certified|certification|marks)\b/i;
const STOP = new Set(["about", "after", "again", "their", "there", "these", "those", "which", "while", "would", "could", "should", "being", "other", "something", "someone", "with", "from", "into", "when", "what", "that", "this", "your", "they", "them", "then", "than", "able", "make", "makes", "show", "like", "just", "very", "learn"]);

const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}'’-]+/gu) ?? [];
const contentWords = (s: string) => new Set(words(s).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.replace(/(ing|es|s|ed)$/, "")));

/** Checks the model's raw alternatives, as the engine would shape them, for the slot they replace. */
export function checkAlternatives(input: AlternativesInput, raw: string[]): CheckResult[] {
  const shaped = shapeAlternatives({ alternatives: raw }, input);
  const out: CheckResult[] = [
    { check: "2-3 alternatives", pass: shaped.length >= 2 && shaped.length <= 3, detail: `${shaped.length} after shaping` },
    { check: "none repeats the replaced wording", pass: shaped.length === Math.min(raw.length, 3) },
  ];
  if (input.slot === "shownBy") {
    const notIng = shaped.filter((a) => !/ing$/i.test(words(a)[0] ?? ""));
    const scores = shaped.filter((a) => SCORE.test(a));
    const long = shaped.filter((a) => words(a).length > 16);
    out.push({ check: "an -ing phrase", pass: !notIng.length, detail: notIng.join(" | ") || undefined });
    out.push({ check: "a demonstration, never a score", pass: !scores.length, detail: scores.join(" | ") || undefined });
    const keep = [...contentWords(`${input.capability} ${input.words}`)];
    const offTopic = shaped.filter((a) => ![...contentWords(a)].some((w) => keep.some((k) => k.includes(w) || w.includes(k))));
    const you = shaped.filter((a) => /\b(you|your|yours|yourself)\b/i.test(a));
    out.push({ check: "about 10 words (16 at most)", pass: !long.length, detail: long.join(" | ") || undefined });
    // A set: one alternative may say the topic another way ("p = 0.04"), but not all of them.
    out.push({ check: "keeps the learner's topic", pass: offTopic.length <= 1, detail: offTopic.join(" | ") || undefined });
    out.push({ check: "in the learner's voice (no you/your)", pass: !you.length, detail: you.join(" | ") || undefined });
  } else {
    const vague = shaped.filter((a) => VAGUE.has(words(a)[0] ?? ""));
    const long = shaped.filter((a) => words(a).length >= 14);
    const keep = contentWords(`${input.capability} ${input.words}`);
    const lost = shaped.filter((a) => ![...contentWords(a)].some((w) => keep.has(w)));
    out.push({ check: "an observable verb", pass: !vague.length, detail: vague.join(" | ") || undefined });
    out.push({ check: "under 14 words", pass: !long.length, detail: long.join(" | ") || undefined });
    out.push({ check: "keeps the learner's content", pass: !lost.length, detail: lost.join(" | ") || undefined });
  }
  return out;
}

export function checkLevel(accepted: BloomLevel[], bloom: BloomLevel): CheckResult[] {
  return [{ check: "kind accepted", pass: accepted.includes(bloom), detail: bloom }];
}

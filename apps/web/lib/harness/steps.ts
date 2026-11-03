/**
 * What the gate reads from a played session, step by step: the wording items
 * the script measures and the judge reads, the option sets checked in code,
 * and whether a check offering the persona's wrong idea caught it. Pure.
 */
import { contrastSet, optionSetFaults } from "@/lib/learning/options";
import type { StepReview } from "@/lib/learning/schemas";
import { anotherGo, currentRoute, type UntangleState } from "@/lib/learning/untangle";
import { knownWords, measureWording, type WordingItem, type WordingMeasure } from "./wording";

/** The field an item is, as the report counts it. */
export type WordingField = "hunch" | "hunch option" | "teaching" | "check" | "option" | "reply" | "contrast" | "contrast option" | "fix" | "edge question" | "edge option";

export type StepItem = WordingItem & {
  /** Unique within the step: the judge answers by it. */
  id: string;
  field: WordingField;
  /** 0 for Edge Finding, else the transcript's step number. */
  step: number;
  /** A check or option (contrast ones too): an untaught term in it fails the gate. */
  asks: boolean;
  measure: WordingMeasure;
};

export const WORDING_KIND: Record<WordingField, WordingItem["kind"]> = {
  hunch: "hunch",
  "hunch option": "option",
  teaching: "teaching",
  check: "check",
  option: "option",
  reply: "reply",
  contrast: "check",
  "contrast option": "option",
  fix: "reply",
  "edge question": "check",
  "edge option": "option",
};
const ASKS = new Set<WordingField>(["check", "option", "contrast", "contrast option"]);

function item(field: WordingField, id: string, step: number, text: string, known: Set<string>, options?: string[]): StepItem {
  const base: WordingItem = { kind: WORDING_KIND[field], text, ...(options?.length ? { options } : {}) };
  return { ...base, id, field, step, asks: ASKS.has(field), measure: measureWording(base, known) };
}

const teachingText = (t: NonNullable<UntangleState["steps"][number]["teaching"]>) => [t.resolution, t.fact, t.because, ...t.steps.flatMap((m) => [m.head, m.body])];

/**
 * Every item Broadly wrote in step `i` (1-based in the ids, as the transcript
 * numbers steps). Words of the Fact, its stop's name and every teaching
 * before an item are known, so never counted rare.
 */
export function stepItems(state: UntangleState, i: number): StepItem[] {
  const s = state.steps[i]!;
  const n = i + 1;
  const stop = currentRoute(state).find((r) => r.key === s.stopKey);
  const fact = stop?.facts.find((f) => f.slug === s.factSlug)?.statement ?? "";
  const before = state.steps.slice(0, i).flatMap((p) => (p.teaching ? teachingText(p.teaching) : []));
  const knownBefore = knownWords(fact, stop?.label ?? "", ...before);
  const items: StepItem[] = [];
  if (!anotherGo(state, i) && s.hunch.prompt) {
    items.push(item("hunch", "hunch", n, s.hunch.prompt, knownBefore, s.hunch.options));
    s.hunch.options?.forEach((o, k) => items.push(item("hunch option", `hunch-${k + 1}`, n, o, knownBefore)));
  }
  const t = s.teaching;
  if (!t) return items;
  if (!s.recheck) teachingText(t).forEach((text, k) => text.trim() && items.push(item("teaching", `teaching-${k + 1}`, n, text, knownBefore)));
  const known = knownWords(fact, stop?.label ?? "", ...before, ...teachingText(t));
  const options = t.check.options ?? [];
  items.push(item("check", "check", n, t.check.question, known, options.map((o) => o.text)));
  options.forEach((o, k) => {
    items.push(item("option", `option-${k + 1}`, n, o.text, known));
    items.push(item("reply", `reply-${k + 1}`, n, o.reply, known));
  });
  // An open check's reply is the judge's; an options check's is the picked option's, already counted.
  if (!options.length && s.judgement?.reply) items.push(item("reply", "reply", n, s.judgement.reply, known));
  const c = s.contrast;
  if (c) {
    items.push(item("contrast", "contrast", n, c.question, known, c.options));
    c.options?.forEach((o, k) => items.push(item("contrast option", `contrast-${k + 1}`, n, o, known)));
    if (c.fix) items.push(item("fix", "fix", n, c.fix, known));
  }
  return items;
}

/** Edge Finding's questions and options, as step 0. Only the question's own Fact is known. */
export function edgeItems(state: UntangleState): StepItem[] {
  return (state.edge?.parts ?? []).flatMap((p) =>
    p.questions.flatMap((q, k) => {
      const known = knownWords(q.fact, p.label);
      return [item("edge question", `edge-${p.key}-${k + 1}`, 0, q.question, known, q.options), ...q.options.map((o, m) => item("edge option", `edge-${p.key}-${k + 1}-${m + 1}`, 0, o, known))];
    }),
  );
}

/** Every item in the session. */
export function sessionItems(state: UntangleState): StepItem[] {
  return [...edgeItems(state), ...state.steps.flatMap((_, i) => stepItems(state, i))];
}

/** `filler`: the judge read a wrong option as standing for no real wrong idea. Judge reads are noisy, so the gate counts these apart from hard faults. */
export type OptionFaultFound = { step: number; what: string; filler?: true };

/**
 * Option faults in code, per step: a check or contrast shown whose set fails
 * the code check, and a check that fell back to free text because its set
 * failed it twice (an own-words check is free text by design).
 */
export function codeOptionFaults(state: UntangleState, i: number): OptionFaultFound[] {
  const s = state.steps[i]!;
  const step = i + 1;
  const found: OptionFaultFound[] = [];
  const check = s.teaching?.check;
  if (check && !s.ownWords) {
    if (!check.options?.length) found.push({ step, what: "the check fell back to free text (its options failed the code check twice)" });
    else {
      const faults = optionSetFaults(check);
      if (faults.length) found.push({ step, what: `the check's options failed the code check: ${faults.join(", ")}` });
    }
  }
  const c = s.contrast;
  if (c?.options?.length) {
    // A contrast's own code check (no wrong-idea tags, no length cue): contrastSet.
    if (!contrastSet({ question: c.question, options: c.options, right: c.right ?? -1, fix: c.fix ?? "(fix)" })) found.push({ step, what: "the contrast's options failed the code check" });
  }
  return found;
}

/** Option faults the judge found in step `i`: other than exactly the marked option right, or a wrong option standing for no real wrong idea. */
export function gradedOptionFaults(state: UntangleState, i: number, review: StepReview): OptionFaultFound[] {
  const s = state.steps[i]!;
  const step = i + 1;
  const found: OptionFaultFound[] = [];
  const check = s.teaching?.check;
  const co = review.checkOptions;
  if (co && check?.options?.length && check.right !== undefined) {
    const right = [...new Set(co.rightOptions)];
    if (right.length !== 1 || right[0] !== check.right + 1) found.push({ step, what: `the check's right options read as ${right.length ? right.map((r) => `(${r})`).join(", ") : "none"}, marked (${check.right + 1})` });
    for (const u of co.untagged) if (u !== check.right + 1) found.push({ step, what: `the check's option (${u}) stands for no real wrong idea`, filler: true });
  }
  const c = s.contrast;
  if (review.contrastRight && c?.options?.length && c.right !== undefined) {
    const right = [...new Set(review.contrastRight)];
    if (right.length !== 1 || right[0] !== c.right + 1) found.push({ step, what: `the contrast's right options read as ${right.length ? right.map((r) => `(${r})`).join(", ") : "none"}, marked (${c.right + 1})` });
  }
  return found;
}

/**
 * Wrong idea caught on step `i`: null unless the check offered an option for
 * the persona's wrong idea and the learner answered it (a pick or "I don't
 * know"); then whether they picked that option.
 */
export function wrongIdeaCaught(state: UntangleState, i: number, review: StepReview): boolean | null {
  const s = state.steps[i]!;
  const held = review.checkOptions?.heldIdea;
  const options = s.teaching?.check.options;
  if (!held || !options?.length || held < 1 || held > options.length || held - 1 === s.teaching?.check.right) return null;
  if (s.check?.pick === undefined) return null;
  return s.check.pick === held - 1;
}

/** A judge's read of one item, joined to the item. */
export type JudgedItem = { item: StepItem; read: StepReview["items"][number] };

/** Items the judge reads: everything but the teaching, which it reads as context. */
export const judgedItems = (items: StepItem[]) => items.filter((i) => i.field !== "teaching" && i.step > 0);

/** An item fails the judge on any of its questions 1-4. */
export const judgeFails = (r: StepReview["items"][number]) => !r.readable || !!r.untaughtTerm?.trim() || r.moreThanOne || r.renamed;

/** What the gate keeps of one session. */
export type SessionChecks = {
  items: StepItem[];
  judged: JudgedItem[];
  optionFaults: OptionFaultFound[];
  wrongIdea: { offered: number; caught: number };
};

/** The session's items, judged where a review came back (`reviews[i]` for step i, null when its call failed), with its option faults and wrong ideas caught. */
export function sessionChecks(state: UntangleState, reviews: (StepReview | null)[]): SessionChecks {
  const items = sessionItems(state);
  const judged: JudgedItem[] = [];
  const optionFaults: OptionFaultFound[] = [];
  const wrongIdea = { offered: 0, caught: 0 };
  state.steps.forEach((_, i) => {
    optionFaults.push(...codeOptionFaults(state, i));
    const review = reviews[i];
    if (!review) return;
    const reads = new Map(review.items.map((r) => [r.id, r]));
    for (const it of judgedItems(items.filter((x) => x.step === i + 1))) {
      const read = reads.get(it.id);
      if (read) judged.push({ item: it, read });
    }
    optionFaults.push(...gradedOptionFaults(state, i, review));
    const caught = wrongIdeaCaught(state, i, review);
    if (caught !== null) {
      wrongIdea.offered++;
      if (caught) wrongIdea.caught++;
    }
  });
  return { items, judged, optionFaults, wrongIdea };
}

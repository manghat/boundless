/**
 * The articulation engine (spec #254): one reducer for every surface that
 * puts an Outcome Statement into words. (state, event) → (next state, work to
 * do). The work is a model call the caller carries out through the tutor
 * interface (on the server) or its route (in the browser), then feeds back as
 * an event. Pure and client-safe.
 *
 * Goal-first on Learner Home (#257): the learner's words, the purpose tap,
 * the drafted Shown By options, the starting point and "That's it". Then the
 * single follow-up (#258): "Not quite" asks which part is off and reopens
 * that one slot, or, when a chosen kind and the learner's words disagree, the
 * kind-tension guess takes its place. After it the learner edits freely.
 * Kind-first (#259): a kind chip under the blank is a way in, not a tap. It
 * sets the kind as chosen, so every draft stays within it.
 * Candidates and workspace edits join it in later tickets.
 */
import { z } from "zod";
import { bloomLevel, type BloomLevel, type Calibration } from "./schemas";
import {
  KIND_WORDS,
  canConfirm,
  kindTension,
  purposeKind,
  type ConfirmFlags,
  type KindSource,
  type KindTension,
  type OutcomePurpose,
  type SentencePart,
  type ShownBySource,
  type StatementEntry,
  type StatementParts,
} from "./outcome-statement";

/** One paired draft: a Shown By and the capability and level it implies (#144 §5). */
export const statementDraft = z.object({
  shownBy: z.string().trim().min(3).max(200),
  capability: z.string().trim().min(3).max(200),
  bloom: bloomLevel,
});
export type StatementDraft = z.infer<typeof statementDraft>;

/** What the draft call returns: 2-3 drafts, and the one kind an own-words purpose points to, if it points to one. */
export type DraftReply = { drafts: StatementDraft[]; oneKind: BloomLevel | null };

/** What the draft call is given. Purpose is passed as the learner gave it, never drafted. */
export type DraftInput = { words: string; purpose: OutcomePurpose | null; kind: BloomLevel | null };

/** The slots the model offers alternatives for. Purpose is never drafted. */
export type AlternativeSlot = "capability" | "shownBy";

/**
 * One-slot mode (#144 §8): the kept parts go in fixed, 2-3 alternatives come
 * back for the reopened slot. `current` is the wording being replaced.
 */
export type AlternativesInput = {
  slot: AlternativeSlot;
  words: string;
  capability: string;
  shownBy: string | null;
  purpose: OutcomePurpose | null;
  kind: BloomLevel | null;
  current: string | null;
};
export type AlternativesReply = { alternatives: string[] };

/** Level re-inference (#144 §6): the statement with the learner's own Shown By in, its level out. */
export type ReinferInput = { words: string; capability: string; shownBy: string; purpose: OutcomePurpose | null };
export type ReinferReply = { bloom: BloomLevel };

export type Familiarity = Calibration["familiarity"];

/**
 * The single follow-up after the first draft: unused; Not quite said, asking
 * which part; one part reopened; the kind-tension guess in its place; done,
 * after which the learner edits freely with no more questions.
 */
export type FollowUp = "unused" | "which-part" | "reopened" | "tension" | "done";

/** What the round brought for the reopened slot, kept for free editing after it. */
export type RoundOptions = { part: AlternativeSlot; options: string[] | null; loading: boolean; failed: boolean; request: number; input: AlternativesInput | null };
type Tap = "purpose" | "shownBy" | "startingPoint";

export type ArticulationState = {
  entry: StatementEntry;
  /** The learner's own words: the headline. */
  headline: string;
  headlineEdited: boolean;
  purpose: OutcomePurpose | null;
  purposeAnswer: "open" | "tapped" | "skipped";
  drafts: StatementDraft[] | null;
  drafting: boolean;
  draftFailed: boolean;
  /** Counts draft requests, so a reply for words since rewritten is ignored. */
  draftRequest: number;
  picked: number | null;
  shownBy: string | null;
  shownBySource: ShownBySource;
  /** What Broadly plans for: the learner's words until a draft brings one. */
  capability: string | null;
  kind: BloomLevel | null;
  kindSource: KindSource | null;
  /** A kind the learner started from (kind-first, #259). */
  chosenKind: BloomLevel | null;
  /** Pre-filled; changing it is a tap but never counts toward the confirm gate. */
  startingPoint: Familiarity;
  taps: Tap[];
  tapsBeforeDraft: number | null;
  /** Re-reading the level after an own-words Shown By; That's it waits on it. */
  reinferring: boolean;
  levelRequest: number;
  followUp: FollowUp;
  reopened: SentencePart | null;
  saidNotQuite: boolean;
  notQuitePart: SentencePart | null;
  tension: KindTension | null;
  tensionAnswer: "none" | "shown" | "kept" | "switched";
  roundOptions: RoundOptions | null;
  alternativesRequest: number;
  status: "open" | "confirmed";
  startedAt: number;
  confirmedAt: number | null;
};

export type ArticulationEvent =
  | { type: "goal-typed"; words: string }
  /** Kind-first: a kind chip picked, with the words in the blank; the chosen one again turns it off. A way in, never a tap. */
  | { type: "kind-chosen"; kind: BloomLevel; words: string }
  | { type: "purpose"; purpose: OutcomePurpose }
  | { type: "purpose-skipped" }
  | { type: "drafted"; request: number; reply: DraftReply }
  | { type: "draft-failed"; request: number }
  | { type: "retry-draft" }
  | { type: "shown-by-picked"; index: number }
  | { type: "shown-by-own"; words: string }
  | { type: "starting-point"; familiarity: Familiarity }
  | { type: "thats-it"; at: number }
  | { type: "not-quite" }
  /** After Not quite, the slot the learner tapped. */
  | { type: "reopen"; part: SentencePart }
  | { type: "alternatives"; request: number; reply: AlternativesReply }
  | { type: "alternatives-failed"; request: number }
  | { type: "retry-alternatives" }
  | { type: "alternative-picked"; part: AlternativeSlot; text: string }
  | { type: "capability-own"; words: string }
  | { type: "reinferred"; request: number; reply: ReinferReply }
  | { type: "reinfer-failed"; request: number }
  /** The tension guess: keep the chosen kind and redraft Shown By within it. */
  | { type: "tension-keep" }
  /** The tension guess: switch to the kind the learner's words sound like. */
  | { type: "tension-switch" }
  /** Back from That's it to the open sentence, before the outcome is opened. */
  | { type: "change" };

export type ArticulationWork =
  | { type: "draft"; request: number; input: DraftInput }
  | { type: "alternatives"; request: number; input: AlternativesInput }
  | { type: "reinfer"; request: number; input: ReinferInput };

export type Reduced = { state: ArticulationState; work: ArticulationWork | null };

export function startArticulation(input: { at: number; startingPoint: Familiarity; chosenKind?: BloomLevel | null }): ArticulationState {
  const chosenKind = input.chosenKind ?? null;
  return {
    entry: chosenKind ? "kind-first" : "goal",
    headline: "",
    headlineEdited: false,
    purpose: null,
    purposeAnswer: "open",
    drafts: null,
    drafting: false,
    draftFailed: false,
    draftRequest: 0,
    picked: null,
    shownBy: null,
    shownBySource: "none",
    capability: null,
    kind: chosenKind,
    kindSource: chosenKind ? "chosen" : null,
    chosenKind,
    startingPoint: input.startingPoint,
    taps: [],
    tapsBeforeDraft: null,
    reinferring: false,
    levelRequest: 0,
    followUp: "unused",
    reopened: null,
    saidNotQuite: false,
    notQuitePart: null,
    tension: null,
    tensionAnswer: "none",
    roundOptions: null,
    alternativesRequest: 0,
    status: "open",
    startedAt: input.at,
    confirmedAt: null,
  };
}

const MAX_DRAFTS = 3;

const capitalised = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Shapes the model's drafts to what the purpose asks. One kind wanted (a
 * chosen kind, a purpose that points to one, or the model's read of
 * own-words): every draft takes that kind and shares the first capability.
 * Broad: one draft per kind, unless that would leave fewer than two.
 */
export function shapeDrafts(reply: DraftReply, oneKind: BloomLevel | null): StatementDraft[] {
  const seen = new Set<string>();
  const drafts = reply.drafts
    .map((d) => ({ shownBy: d.shownBy.trim(), capability: capitalised(d.capability.trim()), bloom: d.bloom }))
    .filter((d) => d.shownBy && d.capability && !seen.has(d.shownBy.toLowerCase()) && seen.add(d.shownBy.toLowerCase()));
  if (oneKind) {
    const capability = (drafts.find((d) => d.bloom === oneKind) ?? drafts[0])?.capability;
    return drafts.slice(0, MAX_DRAFTS).map((d) => ({ ...d, bloom: oneKind, capability: capability ?? d.capability }));
  }
  const kinds = new Set<BloomLevel>();
  const spread = drafts.filter((d) => !kinds.has(d.bloom) && kinds.add(d.bloom));
  return (spread.length >= 2 ? spread : drafts).slice(0, MAX_DRAFTS);
}

const tapped = (s: ArticulationState, tap: Tap): Tap[] => (s.taps.includes(tap) ? s.taps : [...s.taps, tap]);

/** Ask for drafts, or wait for the purpose. */
function draftIfReady(s: ArticulationState): Reduced {
  if (s.purposeAnswer === "open" || !s.headline) return { state: s, work: null };
  const request = s.draftRequest + 1;
  const state: ArticulationState = { ...s, drafting: true, draftFailed: false, draftRequest: request, tapsBeforeDraft: s.tapsBeforeDraft ?? s.taps.length };
  return { state, work: { type: "draft", request, input: { words: s.headline, purpose: s.purpose, kind: s.chosenKind } } };
}

const unchanged = (state: ArticulationState): Reduced => ({ state, work: null });

const same = (a: string | null, b: string | null) => (a ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() === (b ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Up to 3 distinct alternatives, none just repeating the wording they replace. */
export function shapeAlternatives(reply: AlternativesReply, input: Pick<AlternativesInput, "slot" | "current">): string[] {
  const out: string[] = [];
  for (const raw of reply.alternatives) {
    const a = input.slot === "capability" ? capitalised(raw.trim()) : raw.trim();
    if (a.length < 3 || same(a, input.current) || out.some((o) => same(o, a))) continue;
    out.push(a);
  }
  return out.slice(0, MAX_DRAFTS);
}

/** An edit made in the reopened slot (or before choosing one) ends the round: the learner edits freely after it. */
function endRound(s: ArticulationState): ArticulationState {
  if (s.followUp !== "which-part" && s.followUp !== "reopened") return s;
  const roundOptions = s.roundOptions?.loading ? null : s.roundOptions;
  return { ...s, followUp: "done", reopened: null, roundOptions };
}

/** Ask for alternatives for one slot, or use what's already in hand. */
function askAlternatives(s: ArticulationState, part: AlternativeSlot): Reduced {
  if (part === "shownBy") {
    // Drafts that already share the kept capability are alternatives with no wait.
    const inHand = (s.drafts ?? []).filter((d) => d.capability === s.capability && !same(d.shownBy, s.shownBy)).map((d) => d.shownBy);
    if (inHand.length >= 2 && s.tensionAnswer !== "kept") return unchanged({ ...s, roundOptions: { part, options: inHand.slice(0, MAX_DRAFTS), loading: false, failed: false, request: s.alternativesRequest, input: null } });
  }
  const request = s.alternativesRequest + 1;
  const input: AlternativesInput = {
    slot: part,
    words: s.headline,
    capability: s.capability ?? s.headline,
    shownBy: part === "capability" ? s.shownBy : null,
    purpose: s.purpose,
    kind: s.kind,
    current: part === "capability" ? s.capability : (s.shownBy ?? s.tension?.shownBy ?? null),
  };
  return { state: { ...s, alternativesRequest: request, roundOptions: { part, options: null, loading: true, failed: false, request, input } }, work: { type: "alternatives", request, input } };
}

/** Re-read the level once for an own-words Shown By. */
function reinfer(s: ArticulationState): Reduced {
  const request = s.levelRequest + 1;
  return {
    state: { ...s, reinferring: true, levelRequest: request },
    work: { type: "reinfer", request, input: { words: s.headline, capability: s.capability ?? s.headline, shownBy: s.shownBy!, purpose: s.purpose } },
  };
}

/**
 * New words or a new chosen kind: a rewrite always regenerates, since the
 * drafts described the old ones. It moves past an unanswered tension guess.
 */
function rewrite(s: ArticulationState, words: string, chosenKind: BloomLevel | null): ArticulationState {
  const base = s.followUp === "tension" ? { ...s, followUp: "done" as const, tension: null } : endRound(s);
  return {
    ...base,
    headline: words,
    headlineEdited: (s.headline !== "" && words !== s.headline) || s.headlineEdited,
    capability: words,
    drafts: null,
    drafting: false,
    draftFailed: false,
    picked: null,
    shownBy: null,
    shownBySource: "none",
    chosenKind,
    kind: chosenKind,
    kindSource: chosenKind ? "chosen" : null,
    reinferring: false,
    roundOptions: null,
  };
}

export function reduce(s: ArticulationState, e: ArticulationEvent): Reduced {
  if (e.type === "change") return unchanged(s.status === "confirmed" ? { ...s, status: "open", confirmedAt: null } : s);
  if (s.status === "confirmed") return unchanged(s);
  // The tension guess waits on its two buttons; only a rewrite of the words moves past it.
  if (s.followUp === "tension" && !["tension-keep", "tension-switch", "goal-typed", "kind-chosen", "starting-point"].includes(e.type)) return unchanged(s);
  switch (e.type) {
    case "goal-typed": {
      const words = e.words.trim();
      if (words.length < 3 || words === s.headline) return unchanged(s);
      return draftIfReady(rewrite(s, words, s.chosenKind));
    }
    case "kind-chosen": {
      const words = e.words.trim();
      if (words.length < 3) return unchanged(s);
      // Tapping the chosen kind again turns it off: back to the plain goal path, redrafted from the words.
      if (s.entry === "kind-first" && e.kind === s.chosenKind) return draftIfReady({ ...rewrite(s, words, null), entry: "goal" });
      return draftIfReady({ ...rewrite(s, words, e.kind), entry: "kind-first" });
    }
    case "purpose": {
      const next: ArticulationState = { ...endRound(s), purpose: e.purpose, purposeAnswer: "tapped", taps: tapped(s, "purpose") };
      return s.drafts || s.drafting ? unchanged(next) : draftIfReady(next);
    }
    case "purpose-skipped": {
      const next: ArticulationState = { ...endRound(s), purpose: null, purposeAnswer: "skipped", taps: tapped(s, "purpose") };
      return s.drafts || s.drafting ? unchanged(next) : draftIfReady(next);
    }
    case "drafted": {
      if (e.request !== s.draftRequest || !s.drafting) return unchanged(s);
      const drafts = shapeDrafts(e.reply, s.chosenKind ?? purposeKind(s.purpose) ?? e.reply.oneKind);
      if (!drafts.length) return unchanged({ ...s, drafting: false, draftFailed: true });
      return unchanged({ ...s, drafts, drafting: false, draftFailed: false });
    }
    case "draft-failed":
      return e.request === s.draftRequest ? unchanged({ ...s, drafting: false, draftFailed: true }) : unchanged(s);
    case "retry-draft":
      return s.draftFailed ? draftIfReady(s) : unchanged(s);
    case "shown-by-picked": {
      const d = s.drafts?.[e.index];
      if (!d) return unchanged(s);
      return unchanged({
        ...endRound(s),
        reinferring: false,
        picked: e.index,
        shownBy: d.shownBy,
        shownBySource: "picked",
        capability: d.capability,
        kind: s.chosenKind ?? d.bloom,
        kindSource: s.chosenKind ? "chosen" : "inferred",
        taps: tapped(s, "shownBy"),
      });
    }
    case "shown-by-own": {
      const words = e.words.trim();
      if (words.length < 3 || !s.drafts) return unchanged(s);
      // Own words keep the capability and level of the draft in hand, then the level is re-read once.
      const basis = s.drafts[s.picked ?? 0]!;
      const keep = s.picked !== null || s.shownBySource === "own-words" || s.followUp !== "unused";
      return reinfer({
        ...endRound(s),
        shownBy: words,
        shownBySource: "own-words",
        capability: keep ? s.capability : basis.capability,
        kind: s.chosenKind ?? (keep ? s.kind : basis.bloom),
        kindSource: s.chosenKind ? "chosen" : "inferred",
        taps: tapped(s, "shownBy"),
      });
    }
    case "reinferred": {
      if (e.request !== s.levelRequest || !s.reinferring) return unchanged(s);
      const done = { ...s, reinferring: false };
      if (s.chosenKind) {
        // A chosen kind is never overridden by inference; a disagreement is asked about once, if the follow-up is still unused.
        const tension = s.followUp === "unused" ? kindTension({ chosen: s.chosenKind, inferred: e.reply.bloom, shownBy: s.shownBy ?? "" }) : null;
        return unchanged(tension ? { ...done, followUp: "tension", tension, tensionAnswer: "shown" } : done);
      }
      return unchanged({ ...done, kind: e.reply.bloom, kindSource: "inferred" });
    }
    case "reinfer-failed":
      return e.request === s.levelRequest ? unchanged({ ...s, reinferring: false }) : unchanged(s);
    case "not-quite":
      return canSayNotQuite(s) ? unchanged({ ...s, followUp: "which-part", saidNotQuite: true }) : unchanged(s);
    case "reopen": {
      if (s.followUp !== "which-part") return unchanged(s);
      const next: ArticulationState = { ...s, followUp: "reopened", reopened: e.part, notQuitePart: e.part };
      return e.part === "purpose" ? unchanged(next) : askAlternatives(next, e.part);
    }
    case "alternatives": {
      const r = s.roundOptions;
      if (!r || !r.loading || e.request !== r.request) return unchanged(s);
      const options = shapeAlternatives(e.reply, { slot: r.part, current: r.input?.current ?? null });
      return unchanged({ ...s, roundOptions: { ...r, loading: false, failed: !options.length, options: options.length ? options : null } });
    }
    case "alternatives-failed": {
      const r = s.roundOptions;
      if (!r || !r.loading || e.request !== r.request) return unchanged(s);
      return unchanged({ ...s, roundOptions: { ...r, loading: false, failed: true } });
    }
    case "retry-alternatives": {
      const r = s.roundOptions;
      if (!r?.failed || s.followUp !== "reopened") return unchanged(s);
      return askAlternatives(s, r.part);
    }
    case "alternative-picked": {
      const r = s.roundOptions;
      if (!r || r.part !== e.part || !r.options?.includes(e.text)) return unchanged(s);
      const next = endRound(s);
      if (e.part === "capability") return unchanged({ ...next, capability: e.text });
      return unchanged({ ...next, shownBy: e.text, shownBySource: "picked", reinferring: false, taps: tapped(s, "shownBy") });
    }
    case "capability-own": {
      const words = capitalised(e.words.trim());
      if (words.length < 3 || !s.headline) return unchanged(s);
      return unchanged({ ...endRound(s), capability: words });
    }
    case "tension-keep": {
      if (s.followUp !== "tension" || !s.tension) return unchanged(s);
      const next: ArticulationState = { ...s, followUp: "reopened", reopened: "shownBy", tensionAnswer: "kept", shownBy: null, shownBySource: "none", picked: null };
      return askAlternatives(next, "shownBy");
    }
    case "tension-switch": {
      if (s.followUp !== "tension" || !s.tension) return unchanged(s);
      const kind = s.tension.inferred;
      return unchanged({ ...s, followUp: "done", tension: null, tensionAnswer: "switched", kind, chosenKind: kind, kindSource: "chosen" });
    }
    case "starting-point":
      return unchanged({ ...s, startingPoint: e.familiarity, taps: tapped(s, "startingPoint") });
    case "thats-it":
      return confirmable(s) ? unchanged({ ...s, status: "confirmed", confirmedAt: e.at }) : unchanged(s);
  }
  return unchanged(s);
}

export type ArticulationTutor = {
  draft(input: DraftInput): Promise<DraftReply>;
  alternatives(input: AlternativesInput): Promise<AlternativesReply>;
  reinfer(input: ReinferInput): Promise<ReinferReply>;
};

/** Apply one event, then carry out the work it asks for until the state waits on the learner. */
export async function runArticulation(state: ArticulationState, event: ArticulationEvent, deps: { tutor: ArticulationTutor }): Promise<ArticulationState> {
  let r = reduce(state, event);
  while (r.work) r = reduce(r.state, await perform(r.work, deps.tutor));
  return r.state;
}

/** Carries out one piece of work as the event that answers it. A failed call is an event too. */
export async function perform(work: ArticulationWork, tutor: ArticulationTutor): Promise<ArticulationEvent> {
  try {
    switch (work.type) {
      case "draft":
        return { type: "drafted", request: work.request, reply: await tutor.draft(work.input) };
      case "alternatives":
        return { type: "alternatives", request: work.request, reply: await tutor.alternatives(work.input) };
      case "reinfer":
        return { type: "reinferred", request: work.request, reply: await tutor.reinfer(work.input) };
    }
  } catch {
    return failed(work);
  }
}

/** The event a piece of work answers with when its call fails. */
export function failed(work: ArticulationWork): ArticulationEvent {
  if (work.type === "draft") return { type: "draft-failed", request: work.request };
  if (work.type === "alternatives") return { type: "alternatives-failed", request: work.request };
  return { type: "reinfer-failed", request: work.request };
}

// ---------------------------------------------------------------------------
// What the surfaces read
// ---------------------------------------------------------------------------

export function confirmable(s: ArticulationState): boolean {
  if (s.reinferring || s.followUp === "tension") return false;
  return canConfirm({ capability: s.capability, shownBy: s.shownBy, kind: s.kind, purposeTapped: s.purposeAnswer === "tapped", shownBySource: s.shownBySource });
}

/** "Not quite" is offered once, once the sentence is whole and nothing is still being drafted. */
export function canSayNotQuite(s: ArticulationState): boolean {
  return s.status === "open" && s.followUp === "unused" && Boolean(s.capability && s.shownBy) && !s.drafting && !s.reinferring;
}

export type FollowUpPrompt =
  | { type: "which-part"; question: string }
  | { type: "tension"; question: string; keep: string; switchTo: string };

/**
 * The one follow-up question the reflection asks in place of "Close?", if
 * any. One value, so "Which part's off?" and the tension guess are never
 * both shown.
 */
export function followUpPrompt(s: ArticulationState): FollowUpPrompt | null {
  if (s.status === "confirmed") return null;
  if (s.followUp === "which-part") return { type: "which-part", question: "Which part\u2019s off? Tap it in the sentence." };
  if (s.followUp === "tension" && s.tension)
    return { type: "tension", question: s.tension.question, keep: `${KIND_WORDS[s.tension.chosen]}, redraft how I\u2019d show it`, switchTo: KIND_WORDS[s.tension.inferred] };
  return null;
}

/** The tray that's open under the sentence: a reopened slot's, else the tap order's (purpose, then Shown By). */
export function openTray(s: ArticulationState): SentencePart | null {
  if (!s.headline || s.status === "confirmed") return null;
  if (s.followUp === "which-part" || s.followUp === "tension") return null;
  if (s.followUp === "reopened") return s.reopened;
  if (s.purposeAnswer === "open") return "purpose";
  return s.shownBy ? null : "shownBy";
}

export type SlotOption = { text: string; on: boolean; event: ArticulationEvent };
export type SlotTray = { options: SlotOption[]; loading: boolean; failed: boolean; retry: ArticulationEvent | null; ownWords: boolean };

/**
 * What a slot's tray offers: for Shown By the drafts, or while reopened only
 * the round's alternatives; for the capability the round's rewordings. Each
 * comes with In my words…. After the round, its alternatives stay on offer
 * for free editing.
 */
export function slotOptions(s: ArticulationState, part: AlternativeSlot): SlotTray {
  const r = s.roundOptions?.part === part ? s.roundOptions : null;
  const reopenedHere = s.followUp === "reopened" && s.reopened === part;
  const alternatives: SlotOption[] = (r?.options ?? []).map((text) => ({
    text,
    on: part === "capability" ? s.capability === text : s.shownBy === text,
    event: { type: "alternative-picked", part, text },
  }));
  if (reopenedHere) return { options: alternatives, loading: Boolean(r?.loading), failed: Boolean(r?.failed), retry: r?.failed ? { type: "retry-alternatives" } : null, ownWords: true };
  if (part === "capability") return { options: alternatives, loading: false, failed: false, retry: null, ownWords: true };
  const drafts: SlotOption[] = (s.drafts ?? []).map((d, index) => ({ text: d.shownBy, on: s.shownBySource === "picked" && s.picked === index && s.shownBy === d.shownBy, event: { type: "shown-by-picked", index } }));
  const options = [...drafts, ...alternatives.filter((a) => !drafts.some((d) => same(d.text, a.text)))];
  return { options, loading: !s.drafts && !s.draftFailed, failed: s.draftFailed, retry: s.draftFailed ? { type: "retry-draft" } : null, ownWords: Boolean(s.drafts) };
}

export type KindChip = { kind: BloomLevel; label: string; on: boolean; disabled: boolean };

/**
 * The kind-first row under the blank (#259): Or start from what you want to
 * do with it. The chips turn on once something is typed, so they shape a goal
 * rather than replace it; the chosen one shows as on.
 */
export function kindFirstChips(words: string, s: ArticulationState | null): KindChip[] {
  const off = words.trim().length < 3 || s?.status === "confirmed";
  return (Object.keys(KIND_WORDS) as BloomLevel[]).map((kind) => ({ kind, label: KIND_WORDS[kind], on: s?.entry === "kind-first" && s.chosenKind === kind, disabled: off }));
}

/** The starting point sits beside the sentence once Shown By is filled. */
export function showsStartingPoint(s: ArticulationState): boolean {
  return Boolean(s.shownBy);
}

/** Taps the learner has made, one per part (purpose, Shown By, starting point). */
export function tapsTaken(s: ArticulationState): number {
  return s.taps.length;
}

export function confirmFlagsOf(s: ArticulationState): ConfirmFlags {
  return {
    entry: s.entry,
    purpose: s.purposeAnswer === "skipped" ? "skipped" : !s.purpose ? "none" : "option" in s.purpose ? "option" : "own-words",
    shownBy: s.shownBySource === "own-words" ? "own-words" : s.shownBySource === "picked" ? "draft" : "offered",
    levelSource: s.kindSource ?? "inferred",
    reflection: s.saidNotQuite ? "not-quite" : "thats-it",
    notQuitePart: s.notQuitePart,
    kindTension: s.tensionAnswer,
    headlineEdited: s.headlineEdited,
    secondsToConfirm: Math.max(0, Math.min(86_400, Math.round(((s.confirmedAt ?? s.startedAt) - s.startedAt) / 1000))),
  };
}

/** The body that opens the outcome once confirmed: the parts, the purpose and the confirm flags. */
export function confirmPayload(s: ArticulationState): {
  resourceId: null;
  label: string;
  origin: null;
  calibration: { familiarity: Familiarity };
  statement: StatementParts;
  purpose: OutcomePurpose | null;
  confirm: ConfirmFlags;
} {
  if (s.status !== "confirmed" || !s.capability || !s.shownBy || !s.kind) throw new Error("The statement isn't confirmed yet");
  return {
    resourceId: null,
    label: s.headline,
    origin: null,
    calibration: { familiarity: s.startingPoint },
    statement: { capability: s.capability, shownBy: s.shownBy, kind: s.kind, kindSource: s.kindSource ?? "inferred", entry: s.entry },
    purpose: s.purpose,
    confirm: confirmFlagsOf(s),
  };
}

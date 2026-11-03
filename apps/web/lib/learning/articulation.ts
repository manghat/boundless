/**
 * The articulation engine (spec #254): one reducer for every surface that
 * puts an Outcome Statement into words. (state, event) → (next state, work to
 * do). The work is a model call the caller carries out through the tutor
 * interface (on the server) or its route (in the browser), then feeds back as
 * an event. Pure and client-safe.
 *
 * This first slice is goal-first on Learner Home (#257): the learner's words,
 * the purpose tap, the drafted Shown By options, the starting point and
 * "That's it". Not quite, kind-first, candidates and workspace edits join it
 * in later tickets.
 */
import { z } from "zod";
import { bloomLevel, type BloomLevel, type Calibration } from "./schemas";
import {
  canConfirm,
  purposeKind,
  type ConfirmFlags,
  type KindSource,
  type OutcomePurpose,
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

export type Familiarity = Calibration["familiarity"];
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
  status: "open" | "confirmed";
  startedAt: number;
  confirmedAt: number | null;
};

export type ArticulationEvent =
  | { type: "goal-typed"; words: string }
  | { type: "purpose"; purpose: OutcomePurpose }
  | { type: "purpose-skipped" }
  | { type: "drafted"; request: number; reply: DraftReply }
  | { type: "draft-failed"; request: number }
  | { type: "retry-draft" }
  | { type: "shown-by-picked"; index: number }
  | { type: "shown-by-own"; words: string }
  | { type: "starting-point"; familiarity: Familiarity }
  | { type: "thats-it"; at: number }
  /** Back from That's it to the open sentence, before the outcome is opened. */
  | { type: "change" };

export type ArticulationWork = { type: "draft"; request: number; input: DraftInput };

export type Reduced = { state: ArticulationState; work: ArticulationWork | null };

export function startArticulation(input: { at: number; startingPoint: Familiarity }): ArticulationState {
  return {
    entry: "goal",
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
    kind: null,
    kindSource: null,
    chosenKind: null,
    startingPoint: input.startingPoint,
    taps: [],
    tapsBeforeDraft: null,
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

export function reduce(s: ArticulationState, e: ArticulationEvent): Reduced {
  if (e.type === "change") return unchanged(s.status === "confirmed" ? { ...s, status: "open", confirmedAt: null } : s);
  if (s.status === "confirmed") return unchanged(s);
  switch (e.type) {
    case "goal-typed": {
      const words = e.words.trim();
      if (words.length < 3 || words === s.headline) return unchanged(s);
      // A rewrite always regenerates: the drafts described the old words.
      const next: ArticulationState = {
        ...s,
        headline: words,
        headlineEdited: s.headline !== "" || s.headlineEdited,
        capability: words,
        drafts: null,
        drafting: false,
        draftFailed: false,
        picked: null,
        shownBy: null,
        shownBySource: "none",
        kind: s.chosenKind,
        kindSource: s.chosenKind ? "chosen" : null,
      };
      return draftIfReady(next);
    }
    case "purpose": {
      const next: ArticulationState = { ...s, purpose: e.purpose, purposeAnswer: "tapped", taps: tapped(s, "purpose") };
      return s.drafts || s.drafting ? unchanged(next) : draftIfReady(next);
    }
    case "purpose-skipped": {
      const next: ArticulationState = { ...s, purpose: null, purposeAnswer: "skipped", taps: tapped(s, "purpose") };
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
        ...s,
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
      // Until level re-inference (#258), own words keep the capability and level of the draft in hand.
      const basis = s.drafts[s.picked ?? 0]!;
      return unchanged({
        ...s,
        shownBy: words,
        shownBySource: "own-words",
        capability: s.picked !== null ? s.capability : basis.capability,
        kind: s.chosenKind ?? (s.picked !== null ? s.kind : basis.bloom),
        kindSource: s.chosenKind ? "chosen" : "inferred",
        taps: tapped(s, "shownBy"),
      });
    }
    case "starting-point":
      return unchanged({ ...s, startingPoint: e.familiarity, taps: tapped(s, "startingPoint") });
    case "thats-it":
      return confirmable(s) ? unchanged({ ...s, status: "confirmed", confirmedAt: e.at }) : unchanged(s);
  }
  return unchanged(s);
}

export type ArticulationTutor = { draft(input: DraftInput): Promise<DraftReply> };

/** Apply one event, then carry out the work it asks for until the state waits on the learner. */
export async function runArticulation(state: ArticulationState, event: ArticulationEvent, deps: { tutor: ArticulationTutor }): Promise<ArticulationState> {
  let r = reduce(state, event);
  while (r.work) r = reduce(r.state, await perform(r.work, deps.tutor));
  return r.state;
}

/** Carries out one piece of work as the event that answers it. A failed call is an event too. */
export async function perform(work: ArticulationWork, tutor: ArticulationTutor): Promise<ArticulationEvent> {
  try {
    return { type: "drafted", request: work.request, reply: await tutor.draft(work.input) };
  } catch {
    return { type: "draft-failed", request: work.request };
  }
}

// ---------------------------------------------------------------------------
// What the surfaces read
// ---------------------------------------------------------------------------

export function confirmable(s: ArticulationState): boolean {
  return canConfirm({ capability: s.capability, shownBy: s.shownBy, kind: s.kind, purposeTapped: s.purposeAnswer === "tapped", shownBySource: s.shownBySource });
}

/** The tray that's open under the sentence, following the tap order: purpose, then Shown By. */
export function openTray(s: ArticulationState): "purpose" | "shownBy" | null {
  if (!s.headline || s.status === "confirmed") return null;
  if (s.purposeAnswer === "open") return "purpose";
  return s.shownBy ? null : "shownBy";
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
    reflection: "thats-it",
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

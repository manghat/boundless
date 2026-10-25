"use client";
/**
 * PROTOTYPE — throwaway. The articulation rules every variant shares, so the
 * variants differ only in shape. Encodes the decisions from #138 (parts),
 * #139 (kind), #140 (taps + reflection) and #143 (edit kinds), in memory only.
 */
import { useEffect, useMemo, useReducer } from "react";
import {
  CANDIDATES,
  classifyEdit,
  draftShownByForGoal,
  goalKindDraft,
  PURPOSES,
  redraftForKind,
  VIDEO_KIND_DRAFTS,
  vagueVerb,
  WORKSPACE,
  type Candidate,
  type EditKind,
  type Familiarity,
  type Kind,
  type ShownByOption,
} from "./fixtures";

export type Surface = "picker" | "goal" | "workspace";
export type Part = "capability" | "shownBy" | "purpose";

export type Statement = {
  surface: Surface;
  source: "candidate" | "own-words" | "kind-first" | "goal" | "existing" | null;
  candidateId: string | null;
  /** The learner's words: what the headline says. */
  headline: string;
  /** What planning reads: always an observable verb. */
  capability: string;
  shownBy: string | null;
  shownByKind: Kind | null;
  shownByOptions: ShownByOption[];
  /** "thinking" while the canned goal-first model call runs. */
  optionsState: "none" | "thinking" | "ready";
  purpose: string | null;
  purposeCustom: string | null;
  purposeSkipped: boolean;
  kind: Kind | null;
  kindSource: "chosen" | "inferred" | null;
  startingPoint: Familiarity;
  touchedPurpose: boolean;
  touchedShownBy: boolean;
  reflection: "closed" | "open" | "which-part" | "confirmed";
  followUpUsed: boolean;
  reopened: Part | null;
  /** Workspace only. */
  edit: { text: string; kind: EditKind; capability: string } | null;
  plans: "fresh" | "stale";
  branchedOff: string | null;
  log: string[];
};

function initial(surface: Surface): Statement {
  const base: Statement = {
    surface,
    source: null,
    candidateId: null,
    headline: "",
    capability: "",
    shownBy: null,
    shownByKind: null,
    shownByOptions: [],
    optionsState: "none",
    purpose: null,
    purposeCustom: null,
    purposeSkipped: false,
    kind: null,
    kindSource: null,
    startingPoint: "heard-of-it",
    touchedPurpose: false,
    touchedShownBy: false,
    reflection: "closed",
    followUpUsed: false,
    reopened: null,
    edit: null,
    plans: "fresh",
    branchedOff: null,
    log: [],
  };
  if (surface !== "workspace") return base;
  return {
    ...base,
    source: "existing",
    headline: WORKSPACE.headline,
    capability: WORKSPACE.capability,
    shownBy: WORKSPACE.shownBy,
    shownByKind: WORKSPACE.kind,
    purpose: WORKSPACE.purpose,
    kind: WORKSPACE.kind,
    kindSource: WORKSPACE.kindSource,
    startingPoint: "used-it",
    reflection: "confirmed",
  };
}

type Action =
  | { type: "reset"; surface: Surface }
  | { type: "pickCandidate"; candidate: Candidate }
  | { type: "ownWords" }
  | { type: "headline"; text: string }
  | { type: "goalReady" }
  | { type: "chooseKind"; kind: Kind }
  | { type: "purpose"; id: string | null; custom?: string }
  | { type: "skipPurpose" }
  | { type: "shownBy"; option: ShownByOption }
  | { type: "shownByCustom"; text: string }
  | { type: "startingPoint"; value: Familiarity }
  | { type: "openReflection" }
  | { type: "confirm" }
  | { type: "notQuite" }
  | { type: "reopen"; part: Part }
  | { type: "keepKind" }
  | { type: "switchKind" }
  | { type: "editPreview"; text: string }
  | { type: "editCancel" }
  | { type: "editSave" }
  | { type: "branch" }
  | { type: "stepKind"; kind: Kind }
  | { type: "workspaceShownBy"; text: string };

const log = (s: Statement, line: string): string[] => [...s.log.slice(-7), line];

function reduce(s: Statement, a: Action): Statement {
  switch (a.type) {
    case "reset":
      return initial(a.surface);

    case "pickCandidate":
      return {
        ...initial(s.surface),
        startingPoint: s.startingPoint,
        source: "candidate",
        candidateId: a.candidate.id,
        headline: a.candidate.label,
        capability: a.candidate.label,
        shownByOptions: a.candidate.shownBy,
        optionsState: "ready",
        kind: a.candidate.kind,
        kindSource: "inferred",
        log: log(s, `picked candidate “${a.candidate.id}”`),
      };

    case "ownWords":
      return { ...initial(s.surface), startingPoint: s.startingPoint, source: "own-words", candidateId: "own", log: log(s, "chose own words") };

    case "headline": {
      const vague = vagueVerb(a.text);
      // A non-vague line can stand as the capability; a vague one waits for Shown By to supply an observable verb (#139 §6).
      const capability = s.source === "candidate" || !vague ? a.text : s.shownByOptions.find((o) => o.line === s.shownBy)?.capability ?? "";
      const next = { ...s, headline: a.text, capability };
      if (s.source === null && s.surface === "goal") next.source = "goal";
      if (s.reflection === "confirmed") next.reflection = "open";
      return next;
    }

    case "goalReady": {
      // Own words beside a video: options come from what the video can show; goal-first: from the goal + purpose.
      const options =
        s.surface === "picker"
          ? CANDIDATES.slice(0, 3).map((c): ShownByOption => ({ ...c.shownBy[0]!, capability: c.label }))
          : draftShownByForGoal(s.headline, s.purpose);
      return { ...s, shownByOptions: options, optionsState: "ready", log: log(s, "drafted Shown By options (one model call)") };
    }

    case "chooseKind": {
      const draft = s.surface === "picker" ? VIDEO_KIND_DRAFTS[a.kind] ?? goalKindDraft("neural networks", a.kind) : goalKindDraft(s.headline || "it", a.kind);
      return {
        ...s,
        source: s.surface === "goal" && s.headline ? "goal" : "kind-first",
        candidateId: s.surface === "picker" ? `kind:${a.kind}` : s.candidateId,
        headline: s.surface === "goal" && s.headline ? s.headline : draft.capability,
        capability: draft.capability,
        shownByOptions: draft.shownBy,
        optionsState: "ready",
        shownBy: null,
        shownByKind: null,
        touchedShownBy: false,
        kind: a.kind,
        kindSource: "chosen",
        reflection: s.reflection === "confirmed" ? "open" : s.reflection,
        log: log(s, `kind-first: ${a.kind}`),
      };
    }

    case "purpose": {
      const next = {
        ...s,
        purpose: a.id,
        purposeCustom: a.custom ?? null,
        purposeSkipped: false,
        touchedPurpose: true,
        reopened: s.reopened === "purpose" ? null : s.reopened,
        log: log(s, `purpose: ${a.custom ? `“${a.custom}”` : a.id}`),
      };
      // Goal-first: the one model call happens after the purpose tap.
      if ((s.source === "goal" || s.source === "own-words") && s.optionsState === "none") next.optionsState = "thinking";
      return next;
    }

    case "skipPurpose":
      return {
        ...s,
        purpose: null,
        purposeCustom: null,
        purposeSkipped: true,
        touchedPurpose: false,
        optionsState: (s.source === "goal" || s.source === "own-words") && s.optionsState === "none" ? "thinking" : s.optionsState,
        log: log(s, "purpose: no particular reason"),
      };

    case "shownBy": {
      const o = a.option;
      const inferred = s.kindSource !== "chosen";
      const vague = vagueVerb(s.headline);
      return {
        ...s,
        shownBy: o.line,
        shownByKind: o.kind,
        touchedShownBy: true,
        kind: inferred ? o.kind : s.kind,
        kindSource: inferred ? "inferred" : "chosen",
        capability: o.capability && (s.source === "goal" || vague || !s.capability) ? o.capability : s.capability,
        reopened: s.reopened === "shownBy" ? null : s.reopened,
        log: log(s, `shown by: ${o.id}${!inferred && o.kind !== s.kind ? " (disagrees with chosen kind)" : ""}`),
      };
    }

    case "shownByCustom":
      return { ...s, shownBy: a.text, shownByKind: s.shownByKind, touchedShownBy: true, reopened: null, log: log(s, "shown by: in my words") };

    case "startingPoint":
      return { ...s, startingPoint: a.value };

    case "openReflection":
      return { ...s, reflection: "open" };

    case "confirm":
      return { ...s, reflection: "confirmed", reopened: null, log: log(s, "That’s it") };

    case "notQuite":
      return { ...s, reflection: "which-part", followUpUsed: true, log: log(s, "Not quite") };

    case "reopen":
      return { ...s, reflection: "open", reopened: a.part, log: log(s, `reopened ${a.part}`) };

    case "keepKind": {
      const fit = s.shownByOptions.filter((o) => o.kind === s.kind);
      const kd = s.kind ? (s.surface === "picker" ? VIDEO_KIND_DRAFTS[s.kind] : goalKindDraft(s.headline, s.kind)) : null;
      return {
        ...s,
        shownByOptions: fit.length ? fit : kd?.shownBy ?? s.shownByOptions,
        shownBy: null,
        shownByKind: null,
        touchedShownBy: false,
        followUpUsed: true,
        reopened: "shownBy",
        log: log(s, "tension: kept kind, redraft Shown By"),
      };
    }

    case "switchKind":
      return { ...s, kind: s.shownByKind, kindSource: "chosen", followUpUsed: true, log: log(s, `tension: switched to ${s.shownByKind}`) };

    case "editPreview": {
      const c = classifyEdit(s.capability, a.text);
      return { ...s, edit: { text: a.text, kind: c.kind, capability: c.capability } };
    }

    case "editCancel":
      return { ...s, edit: null };

    case "editSave": {
      if (!s.edit || s.edit.kind === "none") return { ...s, edit: null };
      if (s.edit.kind === "rewording")
        return { ...s, headline: s.edit.text, edit: null, log: log(s, "rewording saved silently (event log only)") };
      if (s.edit.kind === "refinement")
        return { ...s, headline: s.edit.text, capability: s.edit.capability, plans: "stale", edit: null, log: log(s, "Outcome Refinement: plans stale, version saved") };
      return { ...s, headline: s.edit.text, capability: s.edit.capability, plans: "stale", edit: null, log: log(s, "redirect: changed this one (no branch)") };
    }

    case "branch":
      return { ...s, branchedOff: s.edit?.text ?? null, edit: null, log: log(s, `branched: new goal-first outcome “${s.edit?.text}”`) };

    case "stepKind": {
      const r = redraftForKind(a.kind);
      return {
        ...s,
        kind: a.kind,
        kindSource: "chosen",
        capability: r.capability,
        headline: r.capability,
        shownBy: r.shownBy.line,
        shownByKind: a.kind,
        plans: "stale",
        log: log(s, `kind → ${a.kind}: redrafted, Outcome Refinement`),
      };
    }

    case "workspaceShownBy":
      return { ...s, shownBy: a.text, plans: "stale", log: log(s, "Shown By edited: Outcome Refinement, plans stale") };
  }
}

export function useArticulation(surface: Surface) {
  const [s, dispatch] = useReducer(reduce, surface, initial);

  // The canned "model call" for Shown By options.
  useEffect(() => {
    if (s.optionsState !== "thinking") return;
    const t = setTimeout(() => dispatch({ type: "goalReady" }), 900);
    return () => clearTimeout(t);
  }, [s.optionsState]);

  const derived = useMemo(() => {
    const purposePhrase = s.purposeCustom ? `because ${s.purposeCustom}` : PURPOSES.find((p) => p.id === s.purpose)?.phrase ?? null;
    const tension = s.kindSource === "chosen" && s.shownByKind !== null && s.kind !== null && s.shownByKind !== s.kind;
    // That's it turns on with a touch on purpose, or a picked/edited Shown By. A pre-filled starting point never counts (#140 §6).
    const touched = (s.touchedPurpose && !s.purposeSkipped) || s.touchedShownBy;
    const canConfirm = Boolean(s.capability.trim()) && Boolean(s.shownBy) && touched && !(tension && !s.followUpUsed);
    const vague = vagueVerb(s.headline);
    const purposeAnswered = s.touchedPurpose || s.purposeSkipped;
    return { purposePhrase, tension, canConfirm, vague, purposeAnswered };
  }, [s]);

  return { s, dispatch, ...derived };
}

export type Articulation = ReturnType<typeof useArticulation>;

export function pickCandidateById(id: string): Candidate | undefined {
  return CANDIDATES.find((c) => c.id === id);
}

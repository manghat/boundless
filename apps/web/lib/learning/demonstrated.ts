/**
 * The learner map module, read side: the Demonstrated bar. Pure — no IO.
 *
 * Demonstrated stays an offer the learner accepts, made at a Practice
 * Session's close. A concept is ready for it when (a) every Fact the learner
 * has met under it came back after a gap — its latest answer right, not
 * recent, short of the worked step, and not a guess — and (b) it has one
 * structural piece: a chain that used it, else telling it apart, else two
 * recalls in separate sittings a gap apart. Edge Finding answers locate the
 * edge and never count, either way. An open wrong idea holds the
 * offer, and says so. Existing Demonstrated states are never re-judged.
 *
 * A Demonstrated concept missed with confidence, or more than once, earns
 * "Give it another pass?"; a reopen is the learner's choice.
 */
import type { Gut, ProgressState, Verdict } from "./schemas";
import type { PracticeMode } from "./practice";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Two recalls count as spaced when a day or more apart, in separate sittings. */
export const SPACED_RECALL_MS = DAY_MS;

/** One answer on one Fact, as the bar reads it: the evidence every session writes. */
export type BarEvidence = {
  factId: string;
  mode: PracticeMode;
  verdict: Verdict;
  gut: Gut | null;
  hintRung: number;
  recent: boolean;
  misconception: string | null;
  /** The sitting that wrote it (a session's or conversation's id). */
  sessionId: string | null;
  at: string;
  /** An Edge Finding answer: it locates the edge, before any teaching, and never counts toward the bar. */
  diagnostic?: boolean;
};

/** Which structural piece earned the offer, recorded for tuning the bar after launch. */
export type EarnedPath = "composition" | "discrimination" | "spaced-recalls";

export type FactHold = "unanswered" | "recent" | "worked-step" | "guessing" | "missed";
export type Holding = { kind: "fact"; factId: string; why: FactHold } | { kind: "structure" } | { kind: "wrong-idea"; belief: string };

export type Readiness = { ready: true; path: EarnedPath } | { ready: false; holding: Holding[] };

/** Why an answer doesn't count toward the bar, or null when it does. */
function holdOf(e: BarEvidence): FactHold | null {
  if (e.recent) return "recent";
  if (e.hintRung >= 3) return "worked-step";
  if (e.gut === "guessing") return "guessing";
  if (e.verdict !== "it") return "missed";
  return null;
}

const byTime = (evidence: readonly BarEvidence[]) => [...evidence].sort((a, b) => a.at.localeCompare(b.at));

function structuralPath(evidence: BarEvidence[]): EarnedPath | null {
  const counted = evidence.filter((e) => holdOf(e) === null);
  if (counted.some((e) => e.mode === "composition")) return "composition";
  if (counted.some((e) => e.mode === "discrimination")) return "discrimination";
  const recalls = counted.filter((e) => e.mode === "recall");
  for (const a of recalls) {
    for (const b of recalls) {
      if (a.sessionId !== b.sessionId && new Date(b.at).getTime() - new Date(a.at).getTime() >= SPACED_RECALL_MS) return "spaced-recalls";
    }
  }
  return null;
}

/**
 * Whether one concept is ready for the Demonstrated offer, and if not, what
 * holds it. `evidence` is every answer on the concept's Facts (a chain may
 * reach it through a Fact not in `metFactIds`); `openWrongIdeas` are its open
 * Repair Activities' beliefs.
 */
export function demonstratedReadiness(input: { metFactIds: string[]; evidence: BarEvidence[]; openWrongIdeas: string[] }): Readiness {
  const evidence = byTime(input.evidence.filter((e) => !e.diagnostic));
  const latest = new Map<string, BarEvidence>();
  for (const e of evidence) latest.set(e.factId, e);

  const holding: Holding[] = [];
  const met = [...new Set(input.metFactIds)];
  for (const factId of met) {
    const last = latest.get(factId);
    const why = last ? holdOf(last) : "unanswered";
    if (why) holding.push({ kind: "fact", factId, why });
  }
  if (met.length && !holding.length && !structuralPath(evidence)) holding.push({ kind: "structure" });
  if (!met.length) holding.push({ kind: "structure" });

  const beliefs = new Set(input.openWrongIdeas.map((b) => b.trim()).filter(Boolean));
  for (const factId of met) {
    const belief = latest.get(factId)?.misconception?.trim();
    if (belief) beliefs.add(belief);
  }
  for (const belief of beliefs) holding.push({ kind: "wrong-idea", belief });

  if (holding.length) return { ready: false, holding };
  return { ready: true, path: structuralPath(evidence)! };
}

/** An answer a conversation wrote on one Fact: the evidence shape, less where and when it is stored. */
export type ConversationAnswer = Omit<BarEvidence, "sessionId" | "at">;

/**
 * An Evidence Conversation's read, as evidence: each met Fact of a concept it
 * read gets an answer — right for a solid or strong showing, partly for an
 * emerging one, not quite (with the wrong idea) for a suspected misconception.
 * A Fact met within the last day is recent and never counts. It is recall,
 * so a conversation alone never supplies the structural piece.
 */
export function conversationEvidence(
  read: { demonstrated: { nodeId: string; strength: "emerging" | "solid" | "strong" }[]; misconceptions: { nodeId: string | null; belief: string }[] },
  met: { id: string; conceptKey: string; metAt: string }[],
  now: string,
): ConversationAnswer[] {
  const verdict = new Map<string, { verdict: Verdict; misconception: string | null }>();
  for (const d of read.demonstrated) verdict.set(d.nodeId, { verdict: d.strength === "emerging" ? "partly" : "it", misconception: null });
  for (const m of read.misconceptions) if (m.nodeId && m.belief.trim()) verdict.set(m.nodeId, { verdict: "notquite", misconception: m.belief.trim() });
  return met.flatMap((f) => {
    const v = verdict.get(f.conceptKey);
    if (!v) return [];
    const recent = new Date(now).getTime() - new Date(f.metAt).getTime() < DAY_MS;
    return [{ factId: f.id, mode: "recall" as const, verdict: v.verdict, gut: null, hintRung: 0, recent, misconception: v.misconception }];
  });
}

/** Why Broadly asks "Give it another pass?": a confident miss, or more than one miss. */
export type PassReason = "confident" | "repeated";

const isMiss = (e: BarEvidence) => e.verdict === "notquite" || e.verdict === "edge";

/**
 * "Give it another pass?" for a Demonstrated concept: a miss the learner was
 * sure of, or a second miss since it was Demonstrated. Asked only at the
 * close of a session that missed it, so a declined pass isn't asked again
 * until it misses again.
 */
export function anotherPassFor(input: { demonstratedAt: string; sessionId: string; evidence: BarEvidence[] }): PassReason | null {
  const since = new Date(input.demonstratedAt).getTime();
  const misses = input.evidence.filter((e) => isMiss(e) && new Date(e.at).getTime() > since);
  const here = misses.filter((e) => e.sessionId === input.sessionId);
  if (!here.length) return null;
  if (here.some((e) => e.gut === "sure")) return "confident";
  return misses.length >= 2 ? "repeated" : null;
}

/** A concept a session touched, with what the bar reads of it. */
export type CloseConcept = {
  key: string;
  label: string;
  state: ProgressState;
  /** When its current state was accepted. */
  stateSince: string;
  metFactIds: string[];
  evidence: BarEvidence[];
  openWrongIdeas: string[];
};

/** What a Practice Session's close offers. Only the learner's acceptance moves Progress State. */
export type CloseOffer = {
  demonstrated: { key: string; label: string; path: EarnedPath }[];
  /** Ready but for an open wrong idea: said so, so the learner knows what's in the way. */
  heldBack: { key: string; label: string; beliefs: string[] }[];
  anotherPass: { key: string; label: string; why: PassReason }[];
};

/** The offer at a session's close, over the concepts it touched; null when there's nothing to say. */
export function closeOffer(sessionId: string, concepts: CloseConcept[]): CloseOffer | null {
  const offer: CloseOffer = { demonstrated: [], heldBack: [], anotherPass: [] };
  for (const c of concepts) {
    if (c.state === "demonstrated") {
      const why = anotherPassFor({ demonstratedAt: c.stateSince, sessionId, evidence: c.evidence });
      if (why) offer.anotherPass.push({ key: c.key, label: c.label, why });
      continue;
    }
    const r = demonstratedReadiness(c);
    if (r.ready) offer.demonstrated.push({ key: c.key, label: c.label, path: r.path });
    else if (r.holding.every((h) => h.kind === "wrong-idea")) {
      offer.heldBack.push({ key: c.key, label: c.label, beliefs: r.holding.flatMap((h) => (h.kind === "wrong-idea" ? [h.belief] : [])) });
    }
  }
  return offer.demonstrated.length || offer.heldBack.length || offer.anotherPass.length ? offer : null;
}

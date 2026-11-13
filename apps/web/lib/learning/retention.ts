/**
 * Whether what Broadly teaches stays. Two numbers, from evidence that already
 * exists, with no model in the loop. Pure: the store gathers the rows.
 *
 * - Held at three days: of the Facts that landed in an Untangle, the share
 *   whose first practice answer afterwards came to mind unprompted. A landed
 *   Fact is first due three days on (see `storeUntangleShakyDue`), so this is
 *   recall after a gap, not straight after teaching.
 * - Came back: of the learners who closed an Untangle at least three days ago,
 *   the share who answered any practice question after closing it.
 *
 * Neither is a score of a learner. They are how Broadly finds out whether its
 * own teaching works, and they are read as counts: under MIN_TO_READ, a share
 * is not shown at all.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
export const GAP_DAYS = 3;
/** Below this many in the denominator, the page says "too few to read" instead of a share. */
export const MIN_TO_READ = 20;

export type EvidenceRow = {
  learnerId: string;
  factId: string;
  sessionId: string | null;
  verdict: string;
  cameToMindUnprompted: boolean;
  diagnostic: boolean;
  createdAt: Date;
};

export type ClosedUntangle = { learnerId: string; closedAt: Date };

const fromUntangle = (r: EvidenceRow) => r.sessionId?.startsWith("unt_") ?? false;
const fromPractice = (r: EvidenceRow) => r.sessionId?.startsWith("prc_") ?? false;

export type HeldReading = {
  /** Landed Facts whose first practice answer came to mind unprompted. */
  held: number;
  /** Landed Facts that have had a first practice answer (the denominator). */
  answered: number;
  /** Landed more than three days ago and never practised: not counted either way. */
  dueUnanswered: number;
  /** Landed less than three days ago. */
  notYetDue: number;
};

/** Held at three days, over every learner's evidence. */
export function heldAtThreeDays(rows: readonly EvidenceRow[], now: Date): HeldReading {
  const byFact = new Map<string, EvidenceRow[]>();
  for (const r of rows) {
    const key = `${r.learnerId}:${r.factId}`;
    byFact.set(key, [...(byFact.get(key) ?? []), r]);
  }
  const out: HeldReading = { held: 0, answered: 0, dueUnanswered: 0, notYetDue: 0 };
  for (const list of byFact.values()) {
    const sorted = [...list].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const landed = sorted.find((r) => fromUntangle(r) && r.verdict === "it" && !r.diagnostic);
    if (!landed) continue;
    const first = sorted.find((r) => fromPractice(r) && r.createdAt > landed.createdAt);
    if (first) {
      out.answered++;
      if (first.cameToMindUnprompted) out.held++;
    } else if (now.getTime() - landed.createdAt.getTime() >= GAP_DAYS * DAY_MS) out.dueUnanswered++;
    else out.notYetDue++;
  }
  return out;
}

export type CameBackReading = { cameBack: number; eligible: number };

/** Came back: per learner, from their earliest Untangle closed at least three days ago. */
export function cameBack(closed: readonly ClosedUntangle[], rows: readonly EvidenceRow[], now: Date): CameBackReading {
  const firstClose = new Map<string, Date>();
  for (const c of closed) {
    if (now.getTime() - c.closedAt.getTime() < GAP_DAYS * DAY_MS) continue;
    const seen = firstClose.get(c.learnerId);
    if (!seen || c.closedAt < seen) firstClose.set(c.learnerId, c.closedAt);
  }
  let back = 0;
  for (const [learnerId, at] of firstClose) if (rows.some((r) => r.learnerId === learnerId && fromPractice(r) && r.createdAt > at)) back++;
  return { cameBack: back, eligible: firstClose.size };
}

/** A share in words, or why there isn't one. Never a bare percentage on a small count. */
export function readShare(part: number, whole: number): string {
  if (whole < MIN_TO_READ) return `${part} of ${whole}: too few to read`;
  return `${part} of ${whole} (${Math.round((part / whole) * 100)}%)`;
}

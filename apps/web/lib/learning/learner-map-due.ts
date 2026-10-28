/**
 * The learner map, read for due dates: when each Fact comes back, Held Up,
 * and the Desk's "Worth revisiting". Pure — no IO.
 */
import type { ConceptProgress, LearnerMapView } from "./learner-map-read";

/**
 * Days until a Fact comes back, by the spacing step it is on. Round 1 is the
 * old first Follow-up round's three days, so a converted round keeps its
 * meaning; past the last step the gap stays at its widest.
 */
export const SPACING_DAYS = [3, 10, 30, 90] as const;
/** A missed or helped Fact comes back after the shortest gap that still counts as a gap. */
export const RETRY_DAYS = 1;
const DAY_MS = 24 * 60 * 60 * 1000;

/** One Fact's due date: `round` is the spacing step it is waiting on. */
export type FactDue = { factId: string; round: number; dueAt: string };
/** A practice answer on one Fact, as due dates read it. */
export type DueAnswer = { factId: string; cameToMindUnprompted: boolean; recent: boolean; at: string };

const daysAfter = (from: string | Date, days: number) => new Date(new Date(from).getTime() + days * DAY_MS).toISOString();
const spacing = (round: number) => SPACING_DAYS[Math.min(round, SPACING_DAYS.length) - 1]!;

/**
 * A Fact's next due date after one answer. Coming to mind unprompted once it
 * was due earns the next, wider step; before it was due, it earns nothing. A
 * recent Fact is dated for after a gap if it has no date yet. A miss, or an
 * answer reached with help, starts the spacing again, soon.
 */
export function nextDue(current: FactDue | null, answer: DueAnswer): FactDue {
  const { factId } = answer;
  if (answer.cameToMindUnprompted) {
    if (current && answer.at < current.dueAt) return current;
    const round = Math.min((current?.round ?? 0) + 1, SPACING_DAYS.length);
    return { factId, round, dueAt: daysAfter(answer.at, spacing(round)) };
  }
  if (answer.recent) return current ?? { factId, round: 1, dueAt: daysAfter(answer.at, spacing(1)) };
  return { factId, round: 1, dueAt: daysAfter(answer.at, RETRY_DAYS) };
}

/** Answers applied in order: the due dates they changed, one per Fact. */
export function dueDatesAfter(current: FactDue[], answers: DueAnswer[]): FactDue[] {
  const original = new Map(current.map((d) => [d.factId, d]));
  const due = new Map(original);
  for (const a of answers) due.set(a.factId, nextDue(due.get(a.factId) ?? null, a));
  return [...due.values()].filter((d) => {
    const o = original.get(d.factId);
    return !o || o.round !== d.round || o.dueAt !== d.dueAt;
  });
}

/** A newly Demonstrated concept's Facts with no due date come back a few days on. */
export function firstDueDates(factIds: string[], current: FactDue[], at: Date): FactDue[] {
  const dated = new Set(current.map((d) => d.factId));
  return [...new Set(factIds)].filter((id) => !dated.has(id)).map((factId) => ({ factId, round: 1, dueAt: daysAfter(at, spacing(1)) }));
}

/**
 * Facts left shaky (a check that didn't land, or Move on anyway) come back
 * soon: a day on, at the first spacing step. One already due sooner keeps
 * its date. Returns the due dates it changed, one per Fact.
 */
export function shakyDueDates(factIds: string[], current: FactDue[], at: Date): FactDue[] {
  const dated = new Map(current.map((d) => [d.factId, d]));
  const soon = daysAfter(at, RETRY_DAYS);
  return [...new Set(factIds)].filter((id) => !(dated.get(id) && dated.get(id)!.dueAt <= soon)).map((factId) => ({ factId, round: 1, dueAt: soon }));
}

/**
 * Held Up, read from practice: a Demonstrated concept whose Facts keep coming
 * to mind unprompted. At least two such answers since it was Demonstrated,
 * the latest a gap after it, and the latest answer on it holding. The round
 * says how long on, in time (a few days, a couple of weeks, a month). Held Up
 * once marked is never taken back, and its round never lowers.
 */
export function heldUpFrom(progress: ConceptProgress | undefined, evidence: { cameToMindUnprompted: boolean; at: string | Date }[]): { round: number; at: string } | null {
  if (progress?.state !== "demonstrated") return null;
  const kept = progress.heldUp ?? null;
  const since = new Date(progress.updatedAt).getTime();
  const after = evidence
    .map((e) => ({ came: e.cameToMindUnprompted, at: new Date(e.at).toISOString() }))
    .filter((e) => new Date(e.at).getTime() > since)
    .sort((a, b) => a.at.localeCompare(b.at));
  const latest = after.at(-1);
  if (after.filter((e) => e.came).length < 2 || !latest?.came) return kept;
  const gapDays = (new Date(latest.at).getTime() - since) / DAY_MS;
  if (gapDays < SPACING_DAYS[0]) return kept;
  const round = gapDays >= SPACING_DAYS[2] ? 3 : gapDays >= SPACING_DAYS[1] ? 2 : 1;
  return { round: Math.max(round, kept?.round ?? 0), at: latest.at };
}

/** A Desk line in "Worth revisiting": due Facts on concepts of one outcome, to start practice on. */
export type RevisitGroup = { outcomeId: string; outcomeLabel: string; concepts: string[]; factIds: string[]; round: number };

/** The Desk shows at most this many, so it never reads like a backlog. */
export const DESK_REVISITS = 2;

/**
 * "Worth revisiting": Facts due by `now`, grouped under the first outcome
 * their concept (read through any Same Idea merge) sits on, earliest due
 * first. A gentle few, never a count of what's waiting.
 */
export function worthRevisiting(
  view: Pick<LearnerMapView, "concepts" | "links" | "outcomes" | "aliasOf">,
  facts: { id: string; conceptId: string }[],
  due: FactDue[],
  now: Date,
  limit = DESK_REVISITS,
): RevisitGroup[] {
  const conceptOf = new Map(facts.map((f) => [f.id, view.aliasOf?.[f.conceptId] ?? f.conceptId]));
  const label = new Map(view.concepts.map((c) => [c.id, c.label]));
  const outcomeLabel = new Map(view.outcomes.map((o) => [o.id, o.label]));
  const groups = new Map<string, RevisitGroup>();
  const ready = due.filter((d) => new Date(d.dueAt).getTime() <= now.getTime()).sort((a, b) => a.dueAt.localeCompare(b.dueAt) || a.factId.localeCompare(b.factId));
  for (const d of ready) {
    const conceptId = conceptOf.get(d.factId);
    const outcomeId = conceptId && view.links.find((l) => l.conceptId === conceptId && outcomeLabel.has(l.outcomeId))?.outcomeId;
    if (!conceptId || !outcomeId) continue;
    const g = groups.get(outcomeId) ?? { outcomeId, outcomeLabel: outcomeLabel.get(outcomeId)!, concepts: [], factIds: [], round: d.round };
    const name = label.get(conceptId);
    if (name && !g.concepts.includes(name)) g.concepts.push(name);
    g.factIds.push(d.factId);
    groups.set(outcomeId, g);
  }
  return [...groups.values()].slice(0, limit);
}

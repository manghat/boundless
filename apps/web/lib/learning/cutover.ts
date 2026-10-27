/**
 * The cutover transform: one learner's old records (per-outcome map JSON,
 * the Concept Ledger, Follow-up Challenge rounds, outcome progress and
 * watched coverage) become records on their one Learning Map. Pure — no IO.
 *
 * - Old slugs become the learner's arrival keys; nothing is rewritten.
 * - Video understandings go first, so neutral definitions are written before
 *   any outcome-framed wording (which lands on the outcome↔concept link).
 * - The goal node's progress stays as outcome history; the goal is the
 *   outcome itself, not a concept.
 * - Carry-over retires (Progress State is per concept now), and supports
 *   edges are dropped by the one writer.
 * - The 60%-watched engaged was never accepted: it becomes a watched mark.
 * - Follow-up rounds become per-Fact due dates.
 *
 * Idempotent: given what the learner's map already holds, a rerun adds nothing.
 */
import { emptyLearnerMap, writeLearnerMap, type LearnerMapSnapshot, type LearnerMapWrite, type MapConcept, type MapFact, type MapLogEntry, type MapRecordSource } from "./learner-map";
import type { CoverageRanges, MapNode, MapProgress, ProgressState, ResourceUnderstanding } from "./schemas";
import type { LedgerEntry } from "./ledger";
import { coveredFraction } from "./map";

export type LegacyLearner = {
  resources: { id: string; externalId: string; understanding: ResourceUnderstanding | null }[];
  outcomes: { id: string; label: string; nodes: MapNode[]; progress: MapProgress; updatedAt: string }[];
  attachments: { id: string; outcomeId: string; resourceId: string; coverage: CoverageRanges; updatedAt: string }[];
  ledger: LedgerEntry[];
  followUps: { id: string; outcomeId: string; nodeId: string; round: number; dueAt: string; status: string }[];
};

/** What the learner's new records already hold, so a rerun adds nothing. */
export type CutoverExisting = {
  map: LearnerMapSnapshot;
  /** Concepts that already have a Progress State. */
  progressConceptIds: string[];
  /** Outcomes whose goal history was already kept. */
  goalHistoryOutcomeIds: string[];
  /** Watched marks already stored, as `watchedKey`s. */
  watchedKeys: string[];
  /** Fact ids by key. */
  factIdsByKey: Record<string, string>;
  /** Facts that already have a due date. */
  dueFactIds: string[];
};

export function noneExisting(): CutoverExisting {
  return { map: emptyLearnerMap(), progressConceptIds: [], goalHistoryOutcomeIds: [], watchedKeys: [], factIdsByKey: {}, dueFactIds: [] };
}

/** What the new records hold once a cutover write is stored on top of `existing`. */
export function afterCutover(existing: CutoverExisting, write: CutoverWrite): CutoverExisting {
  return {
    map: fold(existing.map, write.map),
    progressConceptIds: [...existing.progressConceptIds, ...write.progress.map((p) => p.conceptId)],
    goalHistoryOutcomeIds: [...existing.goalHistoryOutcomeIds, ...write.goalHistory.map((g) => g.outcomeId)],
    watchedKeys: [...existing.watchedKeys, ...write.watched.map(watchedKey)],
    factIdsByKey: { ...existing.factIdsByKey, ...Object.fromEntries(write.facts.map((f) => [f.key, f.id])) },
    dueFactIds: [...existing.dueFactIds, ...write.dueDates.map((d) => d.factId)],
  };
}

/** When a Fact next comes back for practice. `round` is the spacing step it is waiting on. */
export type FactDueDate = { id: string; factId: string; round: number; dueAt: string; source: MapRecordSource };

export type WatchedMark = { id: string; conceptId: string; resourceId: string; segmentIndex: number; watchedAt: string };

/** The goal node's accepted progress, kept as the outcome's history (the goal is the outcome, not a concept). */
export type GoalHistory = { outcomeId: string; nodeId: string; state: ProgressState; evidenceIds: string[]; updatedAt: string };

export type ProgressRecord = { id: string; conceptId: string; state: ProgressState; evidenceIds: string[]; outcomeId: string };

export type CutoverWrite = {
  map: LearnerMapWrite;
  goalHistory: GoalHistory[];
  progress: ProgressRecord[];
  watched: WatchedMark[];
  facts: MapFact[];
  dueDates: FactDueDate[];
};

/** Fold one writer result into a running snapshot, so later sources see what earlier ones added. */
function fold(snapshot: LearnerMapSnapshot, write: LearnerMapWrite): LearnerMapSnapshot {
  const links = new Map(snapshot.links.map((l) => [`${l.outcomeId} ${l.conceptId}`, l]));
  for (const l of write.links) links.set(`${l.outcomeId} ${l.conceptId}`, l);
  return { concepts: [...snapshot.concepts, ...write.concepts], edges: [...snapshot.edges, ...write.edges], links: [...links.values()] };
}

function mergeWrites(a: LearnerMapWrite, b: LearnerMapWrite): LearnerMapWrite {
  const links = new Map(a.links.map((l) => [`${l.outcomeId} ${l.conceptId}`, l]));
  for (const l of b.links) links.set(`${l.outcomeId} ${l.conceptId}`, l);
  return { concepts: [...a.concepts, ...b.concepts], edges: [...a.edges, ...b.edges], links: [...links.values()], log: [...a.log, ...b.log] };
}

export function cutoverLearner(legacy: LegacyLearner, existing: CutoverExisting, newId: (prefix: string) => string): CutoverWrite {
  let snapshot = existing.map;
  let map: LearnerMapWrite = { concepts: [], edges: [], links: [], log: [] };
  const write = (w: LearnerMapWrite) => {
    snapshot = fold(snapshot, w);
    map = mergeWrites(map, w);
  };

  // Neutral definitions first: every video the learner holds, then each old map's links.
  for (const r of legacy.resources) {
    if (r.understanding) write(writeLearnerMap(snapshot, { kind: "video-understanding", resourceId: r.id, externalId: r.externalId, understanding: r.understanding }, newId));
  }
  for (const o of legacy.outcomes) write(writeLearnerMap(snapshot, { kind: "migration", outcomeId: o.id, nodes: o.nodes }, newId));

  // A held concept no old map names any more still arrives, so nothing the learner holds is lost.
  const known = new Set(snapshot.concepts.map((c) => c.key));
  for (const e of legacy.ledger) {
    if (known.has(e.conceptId)) continue;
    known.add(e.conceptId);
    const concept: MapConcept = { id: newId("con"), key: e.conceptId, label: e.label, definition: null, source: { kind: "migration", outcomeId: e.outcomeId, nodeId: e.conceptId } };
    write({ concepts: [concept], edges: [], links: [], log: [{ type: "ConceptAdded", conceptId: concept.id, key: concept.key, source: concept.source }] });
  }
  const conceptFor = new Map(snapshot.concepts.map((c) => [c.key, c]));

  const goalHistory: GoalHistory[] = [];
  const kept = new Set(existing.goalHistoryOutcomeIds);
  for (const o of legacy.outcomes) {
    for (const node of o.nodes) {
      const p = o.progress[node.id];
      if (node.role !== "goal" || !p || kept.has(o.id)) continue;
      goalHistory.push({ outcomeId: o.id, nodeId: node.id, state: p.state, evidenceIds: p.evidenceIds, updatedAt: p.updatedAt });
    }
  }

  return {
    map,
    goalHistory,
    progress: progressStates(legacy, conceptFor, new Set(existing.progressConceptIds), newId),
    watched: watchedMarks(legacy, conceptFor, new Set(existing.watchedKeys), newId),
    ...dueDates(legacy, snapshot, conceptFor, existing, newId, (e) => map.log.push(e)),
  };
}

/** The key of the Fact that carries a migrated concept's statement (and its Follow-up due date). */
export const statementFactKey = (conceptKey: string) => `${conceptKey}#statement`;

/**
 * Each concept's waiting Follow-up round becomes a due date on a Fact under
 * it: the concept's statement, neutral where the video gave one. Done rounds
 * are history; a re-opened round waits until the concept is shown again.
 * The earliest waiting round wins when several outcomes followed it up.
 */
function dueDates(
  legacy: LegacyLearner,
  snapshot: LearnerMapSnapshot,
  conceptFor: Map<string, MapConcept>,
  existing: CutoverExisting,
  newId: (prefix: string) => string,
  log: (e: MapLogEntry) => void,
): { facts: MapFact[]; dueDates: FactDueDate[] } {
  const waiting = new Map<string, LegacyLearner["followUps"][number]>();
  for (const f of legacy.followUps) {
    if (f.status !== "scheduled" || !conceptFor.has(f.nodeId)) continue;
    const prev = waiting.get(f.nodeId);
    if (!prev || f.dueAt < prev.dueAt) waiting.set(f.nodeId, f);
  }
  const factIds = new Map(Object.entries(existing.factIdsByKey));
  const due = new Set(existing.dueFactIds);
  const facts: MapFact[] = [];
  const out: FactDueDate[] = [];
  for (const [key, f] of waiting) {
    const concept = conceptFor.get(key)!;
    const factKey = statementFactKey(key);
    let factId = factIds.get(factKey);
    if (!factId) {
      const wording = snapshot.links.find((l) => l.conceptId === concept.id && l.outcomeId === f.outcomeId)?.wording;
      const fact: MapFact = {
        id: newId("fct"),
        conceptId: concept.id,
        key: factKey,
        statement: concept.definition ?? wording ?? concept.label,
        source: { kind: "migration", outcomeId: f.outcomeId, nodeId: key },
      };
      facts.push(fact);
      log({ type: "FactAdded", factId: fact.id, conceptId: fact.conceptId, key: fact.key, source: fact.source });
      factId = fact.id;
    }
    if (due.has(factId)) continue;
    out.push({ id: newId("due"), factId, round: f.round, dueAt: f.dueAt, source: { kind: "migration", followUpId: f.id } });
  }
  return { facts, dueDates: out };
}

/** The share of a segment that counts as watched: the old engaged rule's 60%. */
export const WATCHED_AT = 0.6;

export const watchedKey = (m: Pick<WatchedMark, "conceptId" | "resourceId" | "segmentIndex">) => `${m.conceptId} ${m.resourceId} ${m.segmentIndex}`;

/** Every segment watched past the old engaged rule's share marks its concepts watched. */
function watchedMarks(legacy: LegacyLearner, conceptFor: Map<string, MapConcept>, done: Set<string>, newId: (prefix: string) => string): WatchedMark[] {
  const resources = new Map(legacy.resources.map((r) => [r.id, r]));
  const out: WatchedMark[] = [];
  for (const a of legacy.attachments) {
    const segments = resources.get(a.resourceId)?.understanding?.segments ?? [];
    segments.forEach((seg, segmentIndex) => {
      if (coveredFraction(a.coverage, seg.start, seg.end) < WATCHED_AT) return;
      for (const slug of seg.conceptIds) {
        const concept = conceptFor.get(slug);
        if (!concept) continue;
        const mark = { id: newId("wch"), conceptId: concept.id, resourceId: a.resourceId, segmentIndex, watchedAt: a.updatedAt };
        if (done.has(watchedKey(mark))) continue;
        done.add(watchedKey(mark));
        out.push(mark);
      }
    });
  }
  return out;
}

const RANK: Record<ProgressState, number> = { "not-yet": 0, "in-view": 1, engaged: 2, demonstrated: 3 };

type Accepted = { state: ProgressState; evidenceIds: string[]; outcomeId: string; at: string; carried: boolean };

/**
 * One Progress State per concept: the latest state the learner accepted, in
 * the outcome where it was accepted. Carried-over copies count only when
 * nothing else does. A concept the ledger holds never drops below engaged.
 */
function progressStates(legacy: LegacyLearner, conceptFor: Map<string, MapConcept>, done: Set<string>, newId: (prefix: string) => string): ProgressRecord[] {
  const byKey = new Map<string, Accepted[]>();
  const add = (key: string, a: Accepted) => byKey.set(key, [...(byKey.get(key) ?? []), a]);
  for (const o of legacy.outcomes) {
    for (const node of o.nodes) {
      const p = o.progress[node.id];
      if (node.role === "goal" || !p || p.state === "not-yet") continue;
      add(node.id, { state: p.state, evidenceIds: p.evidenceIds, outcomeId: p.carriedFrom?.outcomeId ?? o.id, at: p.updatedAt, carried: Boolean(p.carriedFrom) });
    }
  }
  const held = new Map(legacy.ledger.map((e) => [e.conceptId, e]));
  for (const e of legacy.ledger) add(e.conceptId, { state: e.state, evidenceIds: e.evidenceIds, outcomeId: e.outcomeId, at: e.reachedAt, carried: false });

  const out: ProgressRecord[] = [];
  for (const [key, all] of byKey) {
    const concept = conceptFor.get(key);
    if (!concept || done.has(concept.id)) continue;
    const own = all.filter((a) => !a.carried);
    const pool = own.length ? own : all;
    const latest = pool.reduce((best, a) => (a.at > best.at || (a.at === best.at && RANK[a.state] > RANK[best.state]) ? a : best));
    const state = held.has(key) && RANK[latest.state] < RANK.engaged ? "engaged" : latest.state;
    out.push({ id: newId("pst"), conceptId: concept.id, state, evidenceIds: [...new Set(all.flatMap((a) => a.evidenceIds))], outcomeId: latest.outcomeId });
  }
  return out;
}

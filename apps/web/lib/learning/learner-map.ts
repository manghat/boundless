/**
 * The learner map module: one learner's Learning Map, across every outcome.
 * Pure — no IO. This file holds the write side, the one writer: each source's
 * input becomes the records to store, with provenance and a domain log.
 *
 * Concepts and Facts hold only what is true everywhere (label, neutral
 * definition). How a concept matters to an outcome — role, coverage, wording —
 * lives on the outcome↔concept link. No source ever links two concepts that
 * were already on the map; the planner writes only links.
 *
 * Until identity runs (same-idea checks), a concept's arrival key is the slug
 * it arrived with, scoped to the learner: the same slug from a video and a plan
 * is the same concept, as the old per-outcome maps and the ledger assumed.
 */
import { canonicalOf, type ConceptAlias } from "./learner-map-read";
import type { Grounding, MapNodeRole, MapNode, OutcomePlan, ProgressState, ResourceUnderstanding, RouteFact, RouteStop } from "./schemas";

export type SameIdeaVerdict = "same" | "different" | "unsure";
export type SameIdeaJudge = "model" | "learner";

/** One logged Same Idea judgement between two concepts. `aId` is the newcomer when the model judged. */
export type SameIdeaJudgement = { aId: string; bId: string; verdict: SameIdeaVerdict; by: SameIdeaJudge; at: string };

/** What a Same Idea verdict needs to know: each concept's Progress State (absent = not yet), the aliases and the verdict log. */
export type IdentityState = {
  states: Readonly<Record<string, ProgressState>>;
  aliases: readonly ConceptAlias[];
  judgements: readonly SameIdeaJudgement[];
};

/** Whether two ideas sit at the same grain, or which one is narrower than the other. */
export type SameIdeaGrain = "same" | "a-narrower" | "b-narrower";

/**
 * An incoming verdict. A model's pair at a different grain (one idea narrower
 * or broader than the other) is never the Same Idea: it is linked part-of. A
 * learner says same or different, or unsure when they undo either: the pair
 * goes back to a Stack.
 */
export type SameIdeaInput =
  | { aId: string; bId: string; by: "model"; verdict: SameIdeaVerdict; grain: SameIdeaGrain }
  | { aId: string; bId: string; by: "learner"; verdict: SameIdeaVerdict };

/**
 * What verdicts change: aliases to add and remove (by alias id), part-of
 * links between a narrower idea and a broader one, and the append-only
 * verdict log. Never Progress State.
 */
export type IdentityWrite = {
  addAliases: ConceptAlias[];
  removeAliases: string[];
  addPartOf: { narrowerId: string; broaderId: string }[];
  judgements: SameIdeaJudgement[];
  log: MapLogEntry[];
};

export type ConceptSource =
  | { kind: "video-understanding"; resourceId: string; externalId: string; conceptSlug: string }
  | { kind: "planner-link"; outcomeId: string; attachmentId: string; nodeId: string }
  | { kind: "migration"; outcomeId: string; nodeId: string }
  /** A stop on a Route the learner confirmed; `detour`: a foundation stop a detour put in. */
  | { kind: "untangle-route"; outcomeId: string; untangleId: string; conceptSlug: string; detour?: true }
  /** A stop on the Route Straight to practice planned before its first problem. */
  | { kind: "straight-to-practice"; outcomeId: string; practiceId: string; conceptSlug: string };

/** A Fact or chain from a video names the segment it came from and the Fact's slug in the shared understanding. */
export type FactSource =
  | { kind: "video-understanding"; resourceId: string; externalId: string; segmentIndex: number; factSlug: string }
  /** The cutover: a concept's statement, written to carry its Follow-up due date. */
  | { kind: "migration"; outcomeId: string; nodeId: string }
  /** A Fact taught by an Untangle step; `detour`: on a detour's foundation stop. `grounding`: its Route Fact's, as it was taught. */
  | { kind: "untangle-step"; untangleId: string; stopKey: string; factSlug: string; detour?: true; grounding?: Grounding | null }
  /** A Fact Straight to practice planned: met by being planned for practice, never taught. */
  | { kind: "straight-to-practice"; practiceId: string; stopKey: string; factSlug: string; grounding?: Grounding | null };

/**
 * Where a stored map record came from, at the finest grain known. A due date
 * names what last set it: a migrated Follow-up round, the practice session
 * whose answer moved it, or the read that newly Demonstrated its concept.
 */
export type MapRecordSource =
  | EdgeSource
  | FactSource
  | { kind: "migration"; followUpId: string }
  | { kind: "practice"; sessionId: string }
  | { kind: "demonstrated"; evidenceId: string }
  /** An Untangle left the Fact shaky. */
  | { kind: "untangle"; untangleId: string };

export type MapConcept = {
  id: string;
  /** The learner-scoped arrival key (the slug it arrived with). */
  key: string;
  label: string;
  /** A neutral statement that holds across outcomes; null when only outcome-framed wording was known. */
  definition: string | null;
  source: ConceptSource;
};

/** Concept edges the map stores. `supports` is dropped; next-level and adjacency are outcome-relative. */
export type ConceptEdgeType = "prerequisite" | "part-of";
export type MapConceptEdge = {
  id: string;
  fromConceptId: string;
  toConceptId: string;
  type: ConceptEdgeType;
  source: EdgeSource;
};

/** Where an edge came from: what brought its concept, or a Same Idea check that found one idea narrower than another. */
export type EdgeSource = ConceptSource | { kind: "same-idea"; by: "model" };

/**
 * A Fact: one true statement under a concept. A video's Facts are keyed by
 * the video and their slug in its shared understanding, so every learner on
 * the same video holds the same ids, and two videos never collide by slug.
 */
export type MapFact = {
  id: string;
  /** `${externalId}/${factSlug}` for a video's Facts. */
  key: string;
  conceptId: string;
  statement: string;
  source: FactSource;
};

/** A reasoning chain: premises ⇒ conclusion, over Facts. */
export type MapChain = {
  id: string;
  premiseFactIds: string[];
  conclusionFactId: string;
  /** Names the conclusion's slug. */
  source: FactSource;
};

export type LinkRole =Exclude<MapNodeRole, "goal">;
export type LinkCoverage = MapNode["coverage"];
export type OutcomeConceptLink = {
  id: string;
  outcomeId: string;
  conceptId: string;
  role: LinkRole;
  coverage: LinkCoverage;
  /** How this concept is framed for this outcome. */
  wording: string;
  bloom: MapNode["bloom"];
  /** The attachment whose plan last shaped this link; null once that attachment is gone. */
  attachmentId: string | null;
};

export type MapLogEntry =
  | { type: "ConceptAdded"; conceptId: string; key: string; source: ConceptSource }
  | { type: "ConceptEdgeAdded"; edgeId: string; fromConceptId: string; toConceptId: string; edgeType: ConceptEdgeType }
  | { type: "ConceptLinked"; outcomeId: string; conceptId: string; role: LinkRole; attachmentId: string | null }
  | { type: "FactAdded"; factId: string; key: string; conceptId: string; source: FactSource }
  | { type: "ChainAdded"; chainId: string; premiseFactIds: string[]; conclusionFactId: string }
  | { type: "SameIdeaJudged"; aId: string; bId: string; verdict: SameIdeaVerdict; by: SameIdeaJudge }
  | { type: "SameIdeaMerged"; aliasId: string; canonicalId: string; by: SameIdeaJudge }
  | { type: "SameIdeaUndone"; aliasId: string; canonicalId: string };

export type LearnerMapSnapshot = {
  concepts: MapConcept[];
  edges: MapConceptEdge[];
  facts: MapFact[];
  chains: MapChain[];
  links: OutcomeConceptLink[];
};

export type MapSource =
  | { kind: "video-understanding"; resourceId: string; externalId: string; understanding: ResourceUnderstanding }
  | { kind: "planner-link"; outcomeId: string; attachmentId: string; plan: OutcomePlan }
  /** The cutover: an old per-outcome map's merged nodes. Like a planner link, it writes only links. */
  | { kind: "migration"; outcomeId: string; nodes: MapNode[] }
  /**
   * A Route the learner confirmed: its stops join the outcome's region. Writes links, and concepts new to the map.
   * `detour`: a foundation stop a detour put in, tagged so. `under`: the stop it stepped down from; the stop is linked as its prerequisite.
   */
  | { kind: "untangle-route"; outcomeId: string; untangleId: string; stops: RouteStop[]; detour?: true; under?: string }
  /** A check in an Untangle: the Fact taught joins the map under its stop, chained to the Facts it rests on. */
  | { kind: "untangle-step"; untangleId: string; stopKey: string; fact: RouteFact; detour?: true }
  /**
   * Straight to practice: the Route planned before the first problem. Its
   * stops join the region and every Fact is kept at once, since practising
   * them is how the learner meets them.
   */
  | { kind: "straight-to-practice"; outcomeId: string; practiceId: string; stops: RouteStop[] };

/**
 * The page a map Fact's Route Fact rested on, for Field Notes (#281). Null when
 * it has none: a video's Fact, one planned before Grounding, or an ungrounded
 * one. Those show no tap there.
 */
export function factGrounding(fact: { source: MapRecordSource }): Grounding | null {
  const { source } = fact;
  return "grounding" in source ? (source.grounding ?? null) : null;
}

/** The key of a Fact an Untangle taught: scoped to the Untangle, as a video's are to the video. */
export function taughtFactKey(untangleId: string, slug: string) {
  return `untangle/${untangleId}/${slug}`;
}

/** The key of a Fact Straight to practice planned: scoped to the session. */
export function plannedFactKey(practiceId: string, slug: string) {
  return `practice/${practiceId}/${slug}`;
}

/** What one source adds or changes. `links` are upserts keyed by (outcome, concept). */
export type LearnerMapWrite = {
  concepts: MapConcept[];
  edges: MapConceptEdge[];
  facts: MapFact[];
  chains: MapChain[];
  links: OutcomeConceptLink[];
  log: MapLogEntry[];
};

const COVERAGE_RANK: Record<LinkCoverage, number> = { "not-covered": 0, partial: 1, covered: 2 };

function isStoredEdgeType(type: string): type is ConceptEdgeType {
  return type === "prerequisite" || type === "part-of";
}

export function emptyLearnerMap(): LearnerMapSnapshot {
  return { concepts: [], edges: [], facts: [], chains: [], links: [] };
}

export function writeLearnerMap(snapshot: LearnerMapSnapshot, source: MapSource, newId: (prefix: string) => string): LearnerMapWrite {
  const write: LearnerMapWrite = { concepts: [], edges: [], facts: [], chains: [], links: [], log: [] };
  const byKey = new Map(snapshot.concepts.map((c) => [c.key, c]));
  const addConcept = (concept: Omit<MapConcept, "id">) => {
    const added = { id: newId("con"), ...concept };
    byKey.set(added.key, added);
    write.concepts.push(added);
    write.log.push({ type: "ConceptAdded", conceptId: added.id, key: added.key, source: added.source });
    return added;
  };

  if (source.kind === "video-understanding") {
    for (const c of source.understanding.concepts) {
      if (byKey.has(c.id)) continue;
      addConcept({
        key: c.id,
        label: c.label,
        definition: c.description,
        source: { kind: "video-understanding", resourceId: source.resourceId, externalId: source.externalId, conceptSlug: c.id },
      });
    }
    const added = new Set(write.concepts.map((c) => c.id));
    const seen = new Set<string>();
    for (const r of source.understanding.relations) {
      if (!isStoredEdgeType(r.type)) continue;
      const from = byKey.get(r.from);
      const to = byKey.get(r.to);
      if (!from || !to || from.id === to.id) continue;
      if (!added.has(from.id) && !added.has(to.id)) continue;
      const k = `${from.id} ${r.type} ${to.id}`;
      if (seen.has(k)) continue;
      seen.add(k);
      const edge: MapConceptEdge = {
        id: newId("edg"),
        fromConceptId: from.id,
        toConceptId: to.id,
        type: r.type,
        source: { kind: "video-understanding", resourceId: source.resourceId, externalId: source.externalId, conceptSlug: r.from },
      };
      write.edges.push(edge);
      write.log.push({ type: "ConceptEdgeAdded", edgeId: edge.id, fromConceptId: from.id, toConceptId: to.id, edgeType: r.type });
    }
    writeVideoFacts(snapshot, source, byKey, write, newId);
  }

  if (source.kind === "planner-link" || source.kind === "migration") {
    const attachmentId = source.kind === "planner-link" ? source.attachmentId : null;
    const nodes = source.kind === "planner-link" ? source.plan.map.nodes : source.nodes;
    const sourceFor = (nodeId: string): ConceptSource =>
      source.kind === "planner-link"
        ? { kind: "planner-link", outcomeId: source.outcomeId, attachmentId: source.attachmentId, nodeId }
        : { kind: "migration", outcomeId: source.outcomeId, nodeId };
    const links = new Map(snapshot.links.filter((l) => l.outcomeId === source.outcomeId).map((l) => [l.conceptId, l]));
    for (const node of nodes) {
      if (node.role === "goal") continue;
      const concept = byKey.get(node.id) ?? addConcept({ key: node.id, label: node.label, definition: null, source: sourceFor(node.id) });
      const prev = links.get(concept.id);
      if (prev) {
        if (COVERAGE_RANK[node.coverage] <= COVERAGE_RANK[prev.coverage]) continue;
        const next = { ...prev, coverage: node.coverage, attachmentId: attachmentId ?? prev.attachmentId };
        links.set(concept.id, next);
        write.links.push(next);
        continue;
      }
      const link: OutcomeConceptLink = {
        id: newId("lnk"),
        outcomeId: source.outcomeId,
        conceptId: concept.id,
        role: node.role,
        coverage: node.coverage,
        wording: node.description,
        bloom: node.bloom,
        attachmentId,
      };
      links.set(concept.id, link);
      write.links.push(link);
      write.log.push({ type: "ConceptLinked", outcomeId: source.outcomeId, conceptId: concept.id, role: link.role, attachmentId });
    }
  }
  if (source.kind === "untangle-route") {
    const at = (conceptSlug: string): ConceptSource => ({
      kind: "untangle-route",
      outcomeId: source.outcomeId,
      untangleId: source.untangleId,
      conceptSlug,
      ...(source.detour ? { detour: true as const } : {}),
    });
    writeRoute(snapshot, source, at, byKey, addConcept, write, newId);
    if (source.under) linkBeneath(snapshot, source.stops, source.under, at, byKey, write, newId);
  }
  if (source.kind === "untangle-step") writeTaughtFact(snapshot, source, byKey, write, newId);
  if (source.kind === "straight-to-practice") {
    const at = (conceptSlug: string): ConceptSource => ({ kind: "straight-to-practice", outcomeId: source.outcomeId, practiceId: source.practiceId, conceptSlug });
    writeRoute(snapshot, source, at, byKey, addConcept, write, newId);
    const kept: MapFact[] = [];
    for (const stop of source.stops) {
      for (const fact of stop.facts) {
        const at: FactSource = { kind: "straight-to-practice", practiceId: source.practiceId, stopKey: stop.key, factSlug: fact.slug };
        kept.push(...keepFact({ ...snapshot, facts: [...snapshot.facts, ...kept] }, byKey.get(stop.key), fact, at, (slug) => plannedFactKey(source.practiceId, slug), write, newId));
      }
    }
  }
  return write;
}

/** A Route's stops are linked to the outcome (an existing link stays as it was). */
function writeRoute(
  snapshot: LearnerMapSnapshot,
  source: { outcomeId: string; stops: RouteStop[] },
  conceptSource: (conceptSlug: string) => ConceptSource,
  byKey: Map<string, MapConcept>,
  addConcept: (c: Omit<MapConcept, "id">) => MapConcept,
  write: LearnerMapWrite,
  newId: (prefix: string) => string,
) {
  const linked = new Set(snapshot.links.filter((l) => l.outcomeId === source.outcomeId).map((l) => l.conceptId));
  for (const stop of source.stops) {
    const concept =
      byKey.get(stop.key) ??
      addConcept({
        key: stop.key,
        label: stop.label,
        definition: stop.definition,
        source: conceptSource(stop.key),
      });
    if (linked.has(concept.id)) continue;
    linked.add(concept.id);
    const link: OutcomeConceptLink = {
      id: newId("lnk"),
      outcomeId: source.outcomeId,
      conceptId: concept.id,
      role: stop.role,
      coverage: "not-covered",
      wording: stop.why,
      bloom: "understand",
      attachmentId: null,
    };
    write.links.push(link);
    write.log.push({ type: "ConceptLinked", outcomeId: source.outcomeId, conceptId: concept.id, role: link.role, attachmentId: null });
  }
}

/** A detour's stops sit beneath the stop they stepped down from: a prerequisite edge each, unless one already joins them. */
function linkBeneath(
  snapshot: LearnerMapSnapshot,
  stops: RouteStop[],
  under: string,
  conceptSource: (conceptSlug: string) => ConceptSource,
  byKey: Map<string, MapConcept>,
  write: LearnerMapWrite,
  newId: (prefix: string) => string,
) {
  const above = byKey.get(under);
  if (!above) return;
  const joins = (a: string, b: string) => [...snapshot.edges, ...write.edges].some((e) => (e.fromConceptId === a && e.toConceptId === b) || (e.fromConceptId === b && e.toConceptId === a));
  for (const stop of stops) {
    const concept = byKey.get(stop.key);
    if (!concept || concept.id === above.id || joins(concept.id, above.id)) continue;
    const edge: MapConceptEdge = { id: newId("edg"), fromConceptId: concept.id, toConceptId: above.id, type: "prerequisite", source: conceptSource(stop.key) };
    write.edges.push(edge);
    write.log.push({ type: "ConceptEdgeAdded", edgeId: edge.id, fromConceptId: concept.id, toConceptId: above.id, edgeType: "prerequisite" });
  }
}

/** The Fact a check taught, under its stop's concept, chained to the earlier Facts of the same Untangle it rests on. */
function writeTaughtFact(
  snapshot: LearnerMapSnapshot,
  source: Extract<MapSource, { kind: "untangle-step" }>,
  byKey: Map<string, MapConcept>,
  write: LearnerMapWrite,
  newId: (prefix: string) => string,
) {
  const at: FactSource = {
    kind: "untangle-step",
    untangleId: source.untangleId,
    stopKey: source.stopKey,
    factSlug: source.fact.slug,
    ...(source.detour ? { detour: true as const } : {}),
  };
  keepFact(snapshot, byKey.get(source.stopKey), source.fact, at, (slug) => taughtFactKey(source.untangleId, slug), write, newId);
}

/** Keep one Route Fact under its stop's concept, chained to the earlier Facts (same key scope) it rests on. Returns what it kept. */
function keepFact(
  snapshot: Pick<LearnerMapSnapshot, "facts">,
  concept: MapConcept | undefined,
  routeFact: RouteFact,
  at: FactSource,
  keyOf: (slug: string) => string,
  write: LearnerMapWrite,
  newId: (prefix: string) => string,
): MapFact[] {
  const facts = new Map(snapshot.facts.map((f) => [f.key, f]));
  const key = keyOf(routeFact.slug);
  if (!concept || facts.has(key)) return [];
  const carried = routeFact.grounding !== undefined && (at.kind === "untangle-step" || at.kind === "straight-to-practice") ? { ...at, grounding: routeFact.grounding } : at;
  const fact: MapFact = { id: newId("fct"), key, conceptId: concept.id, statement: routeFact.statement, source: carried };
  write.facts.push(fact);
  write.log.push({ type: "FactAdded", factId: fact.id, key, conceptId: concept.id, source: at });
  const premiseFactIds = [...new Set(routeFact.premises)].flatMap((p) => {
    const f = facts.get(keyOf(p));
    return f ? [f.id] : [];
  });
  if (!premiseFactIds.length) return [fact];
  const chain: MapChain = { id: newId("chn"), premiseFactIds, conclusionFactId: fact.id, source: at };
  write.chains.push(chain);
  write.log.push({ type: "ChainAdded", chainId: chain.id, premiseFactIds, conclusionFactId: fact.id });
  return [fact];
}

const pairKey = (a: string, b: string) => (a < b ? `${a} ${b}` : `${b} ${a}`);
const STATE_RANK: Record<ProgressState, number> = { "not-yet": 0, "in-view": 1, engaged: 2, demonstrated: 3 };

/**
 * The identity verdict source of the one writer. Every verdict is logged; a
 * merge is an alias (newcomer → the concept it matched), so undoing it only
 * removes the alias. Broadly leans towards keeping duplicates: the model's
 * Same Idea merges only at the same grain and only when both concepts hold
 * the same Progress State; anything else waits as a Stack for the learner.
 * The learner's verdict always wins, and the model never overrides it. When
 * the learner merges two concepts at different points, the one further along
 * is kept, so a merge never lowers what they hold. A learner's different or
 * unsure removes any alias between the pair: unsure is the undo, back to a Stack.
 */
export function writeSameIdeaVerdicts(state: IdentityState, inputs: readonly SameIdeaInput[], at: string): IdentityWrite {
  const write: IdentityWrite = { addAliases: [], removeAliases: [], addPartOf: [], judgements: [], log: [] };
  const aliases = new Map(state.aliases.map((a) => [a.aliasId, a.canonicalId]));
  const learnerJudged = new Set(state.judgements.filter((j) => j.by === "learner").map((j) => pairKey(j.aId, j.bId)));
  const stateOf = (id: string) => state.states[id] ?? "not-yet";

  for (const input of inputs) {
    const { aId, bId, by } = input;
    if (aId === bId) continue;
    if (by === "model" && learnerJudged.has(pairKey(aId, bId))) continue;
    if (by === "learner") learnerJudged.add(pairKey(aId, bId));
    const grain = input.by === "model" ? input.grain : "same";
    const verdict: SameIdeaVerdict = grain !== "same" && input.verdict === "same" ? "different" : input.verdict;
    write.judgements.push({ aId, bId, verdict, by, at });
    write.log.push({ type: "SameIdeaJudged", aId, bId, verdict, by });
    // Only same-grain ideas merge; a narrower idea is linked as part of the broader one.
    if (grain !== "same" && verdict !== "unsure") {
      write.addPartOf.push(grain === "a-narrower" ? { narrowerId: aId, broaderId: bId } : { narrowerId: bId, broaderId: aId });
    }

    if (verdict === "same") {
      let alias = by === "model" ? aId : canonicalOf(aliases, aId);
      let canonical = canonicalOf(aliases, bId);
      if (by === "learner" && STATE_RANK[stateOf(alias)] > STATE_RANK[stateOf(canonical)]) [alias, canonical] = [canonical, alias];
      if (alias === canonical || canonicalOf(aliases, alias) === canonical) continue;
      if (by === "model" && (aliases.has(alias) || stateOf(alias) !== stateOf(canonical))) continue;
      aliases.set(alias, canonical);
      write.addAliases.push({ aliasId: alias, canonicalId: canonical });
      write.log.push({ type: "SameIdeaMerged", aliasId: alias, canonicalId: canonical, by });
    } else if (by === "learner") {
      for (const [alias, canonical] of [[aId, bId], [bId, aId]] as const) {
        if (aliases.get(alias) !== canonical) continue;
        aliases.delete(alias);
        write.removeAliases.push(alias);
        write.log.push({ type: "SameIdeaUndone", aliasId: alias, canonicalId: canonical });
      }
    }
  }
  return write;
}

/**
 * A video's Facts join the map under their concepts, and its chains join
 * them. A Fact whose concept the understanding doesn't name is dropped, and so
 * is any chain leaning on a Fact that isn't there. A chain is written only
 * alongside a Fact it adds, so no write ever joins Facts already on the map.
 */
function writeVideoFacts(
  snapshot: LearnerMapSnapshot,
  source: Extract<MapSource, { kind: "video-understanding" }>,
  conceptsByKey: Map<string, MapConcept>,
  write: LearnerMapWrite,
  newId: (prefix: string) => string,
) {
  const named = new Set(source.understanding.concepts.map((c) => c.id));
  const factsByKey = new Map(snapshot.facts.map((f) => [f.key, f]));
  const keyOf = (slug: string) => `${source.externalId}/${slug}`;
  const added = new Set<string>();
  const at = (segmentIndex: number, factSlug: string): FactSource => ({
    kind: "video-understanding",
    resourceId: source.resourceId,
    externalId: source.externalId,
    segmentIndex,
    factSlug,
  });

  source.understanding.segments.forEach((segment, segmentIndex) => {
    for (const f of segment.facts ?? []) {
      const concept = named.has(f.conceptId) ? conceptsByKey.get(f.conceptId) : undefined;
      if (!concept || factsByKey.has(keyOf(f.id))) continue;
      const fact: MapFact = { id: newId("fct"), key: keyOf(f.id), conceptId: concept.id, statement: f.statement, source: at(segmentIndex, f.id) };
      factsByKey.set(fact.key, fact);
      added.add(fact.id);
      write.facts.push(fact);
      write.log.push({ type: "FactAdded", factId: fact.id, key: fact.key, conceptId: fact.conceptId, source: fact.source });
    }
  });

  const seen = new Set<string>();
  source.understanding.segments.forEach((segment, segmentIndex) => {
    for (const c of segment.chains ?? []) {
      const conclusion = factsByKey.get(keyOf(c.conclusion));
      const premises = [...new Set(c.premises)].map((p) => factsByKey.get(keyOf(p)));
      if (!conclusion || !premises.length || premises.some((p) => !p || p.id === conclusion.id)) continue;
      const premiseFactIds = premises.map((p) => p!.id);
      if (!added.has(conclusion.id) && !premiseFactIds.some((id) => added.has(id))) continue;
      const signature = `${[...premiseFactIds].sort().join(" ")} ⇒ ${conclusion.id}`;
      if (seen.has(signature)) continue;
      seen.add(signature);
      const chain: MapChain = { id: newId("chn"), premiseFactIds, conclusionFactId: conclusion.id, source: at(segmentIndex, c.conclusion) };
      write.chains.push(chain);
      write.log.push({ type: "ChainAdded", chainId: chain.id, premiseFactIds, conclusionFactId: conclusion.id });
    }
  });
}

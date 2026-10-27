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
import type { MapNodeRole, MapNode, OutcomePlan, ResourceUnderstanding } from "./schemas";

export type ConceptSource =
  | { kind: "video-understanding"; resourceId: string; externalId: string; conceptSlug: string }
  | { kind: "planner-link"; outcomeId: string; attachmentId: string; nodeId: string };

/** Where a stored map record came from, at the finest grain known. */
export type MapRecordSource = ConceptSource;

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
  source: ConceptSource;
};

export type LinkRole = Exclude<MapNodeRole, "goal">;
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
  | { type: "ConceptLinked"; outcomeId: string; conceptId: string; role: LinkRole; attachmentId: string };

export type LearnerMapSnapshot = {
  concepts: MapConcept[];
  edges: MapConceptEdge[];
  links: OutcomeConceptLink[];
};

export type MapSource =
  | { kind: "video-understanding"; resourceId: string; externalId: string; understanding: ResourceUnderstanding }
  | { kind: "planner-link"; outcomeId: string; attachmentId: string; plan: OutcomePlan };

/** What one source adds or changes. `links` are upserts keyed by (outcome, concept). */
export type LearnerMapWrite = {
  concepts: MapConcept[];
  edges: MapConceptEdge[];
  links: OutcomeConceptLink[];
  log: MapLogEntry[];
};

const COVERAGE_RANK: Record<LinkCoverage, number> = { "not-covered": 0, partial: 1, covered: 2 };

function isStoredEdgeType(type: string): type is ConceptEdgeType {
  return type === "prerequisite" || type === "part-of";
}

export function emptyLearnerMap(): LearnerMapSnapshot {
  return { concepts: [], edges: [], links: [] };
}

export function writeLearnerMap(snapshot: LearnerMapSnapshot, source: MapSource, newId: (prefix: string) => string): LearnerMapWrite {
  const write: LearnerMapWrite = { concepts: [], edges: [], links: [], log: [] };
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
  }

  if (source.kind === "planner-link") {
    const links = new Map(snapshot.links.filter((l) => l.outcomeId === source.outcomeId).map((l) => [l.conceptId, l]));
    for (const node of source.plan.map.nodes) {
      if (node.role === "goal") continue;
      const concept =
        byKey.get(node.id) ??
        addConcept({
          key: node.id,
          label: node.label,
          definition: null,
          source: { kind: "planner-link", outcomeId: source.outcomeId, attachmentId: source.attachmentId, nodeId: node.id },
        });
      const prev = links.get(concept.id);
      if (prev) {
        if (COVERAGE_RANK[node.coverage] <= COVERAGE_RANK[prev.coverage]) continue;
        const next = { ...prev, coverage: node.coverage, attachmentId: source.attachmentId };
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
        attachmentId: source.attachmentId,
      };
      links.set(concept.id, link);
      write.links.push(link);
      write.log.push({ type: "ConceptLinked", outcomeId: source.outcomeId, conceptId: concept.id, role: link.role, attachmentId: source.attachmentId });
    }
  }
  return write;
}

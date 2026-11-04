/**
 * Gathers Field Notes from the Learning Map: the region's concepts, the Facts
 * under them and the reasoning between them, read as the learner model reads
 * them. Same Idea merges resolve on read, so ids here are canonical.
 */
import { and, eq, inArray } from "drizzle-orm";
import { factChains, learnerConcepts, learnerFacts, mapAliases } from "@/lib/db/schema";
import { fieldNotes, type FieldNotes } from "./field-notes";
import { canonicalOf, type OutcomeRegion } from "./learner-map-read";
import type { MapDb } from "./learner-map-store";
import { loadFactModels } from "./learner-model-store";

/** Field Notes for a region. Only linked concepts count: a goal that is just the outcome's own words has no Facts. */
export async function readFieldNotes(db: MapDb, learnerId: string, region: Pick<OutcomeRegion, "nodes" | "conceptIds">): Promise<FieldNotes> {
  // The goal comes first; every stored concept has its own node after it.
  const linked = region.nodes.slice(1).flatMap((n) => {
    const conceptId = region.conceptIds[n.id];
    return conceptId ? [{ conceptId, key: n.id, label: n.label, role: n.role }] : [];
  });
  const conceptIds = linked.map((c) => c.conceptId);
  const models = await loadFactModels(db, learnerId, { conceptIds });
  if (!models.some((m) => m.grasp === "landed")) return { concepts: [] };

  const factIds = models.map((m) => m.factId);
  const [definitions, facts, chains, aliases] = await Promise.all([
    db.select({ id: learnerConcepts.id, definition: learnerConcepts.definition }).from(learnerConcepts).where(and(eq(learnerConcepts.learnerId, learnerId), inArray(learnerConcepts.id, conceptIds))),
    db.select({ id: learnerFacts.id, statement: learnerFacts.statement, createdAt: learnerFacts.createdAt }).from(learnerFacts).where(and(eq(learnerFacts.learnerId, learnerId), inArray(learnerFacts.id, factIds))),
    db.select({ premiseFactIds: factChains.premiseFactIds, conclusionFactId: factChains.conclusionFactId }).from(factChains).where(eq(factChains.learnerId, learnerId)),
    db.select({ aliasId: mapAliases.aliasId, canonicalId: mapAliases.canonicalId }).from(mapAliases).where(and(eq(mapAliases.learnerId, learnerId), eq(mapAliases.kind, "fact"))),
  ]);

  const definitionOf = new Map(definitions.map((d) => [d.id, d.definition]));
  const rowOf = new Map(facts.map((f) => [f.id, f]));
  const merges = new Map(aliases.map((a) => [a.aliasId, a.canonicalId]));
  const factOf = (id: string) => canonicalOf(merges, id);

  return fieldNotes({
    concepts: linked.map((c) => ({ ...c, definition: definitionOf.get(c.conceptId) ?? null })),
    facts: models.flatMap((m) => {
      const row = rowOf.get(m.factId);
      return row ? [{ factId: m.factId, conceptId: m.conceptId, statement: row.statement, createdAt: row.createdAt.toISOString() }] : [];
    }),
    chains: chains.map((ch) => ({ premiseFactIds: ch.premiseFactIds.map(factOf), conclusionFactId: factOf(ch.conclusionFactId) })),
    models,
  });
}

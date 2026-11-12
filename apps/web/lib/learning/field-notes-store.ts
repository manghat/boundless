/**
 * Gathers Field Notes from the Learning Map: the region's concepts, the Facts
 * under them and the reasoning between them, read as the learner model reads
 * them. Same Idea merges resolve on read, so ids here are canonical.
 */
import { and, eq, inArray } from "drizzle-orm";
import { factChains, learnerConcepts, learnerFacts, mapAliases } from "@/lib/db/schema";
import { fieldNotes, type FieldNotes } from "./field-notes";
import { factGrounding } from "./learner-map";
import { canonicalOf, type OutcomeRegion } from "./learner-map-read";
import type { MapDb } from "./learner-map-store";
import { loadFactModels, type MapFactModel } from "./learner-model-store";

type Region = Pick<OutcomeRegion, "nodes" | "conceptIds"> & Partial<Pick<OutcomeRegion, "nutshells">>;

/** The region's stored concepts. The goal comes first; every stored concept has its own node after it, so a goal that is just the outcome's own words is left out. */
function linkedConcepts(region: Region) {
  return region.nodes.slice(1).flatMap((n) => {
    const conceptId = region.conceptIds[n.id];
    return conceptId ? [{ conceptId, key: n.id, label: n.label, role: n.role }] : [];
  });
}

const anyLanded = (models: MapFactModel[], conceptIds: string[]) => models.some((m) => m.grasp === "landed" && conceptIds.includes(m.conceptId));

/** Whether the region's Field Notes would have anything on them, without gathering them. */
export async function hasFieldNotes(db: MapDb, learnerId: string, region: Region): Promise<boolean> {
  const conceptIds = linkedConcepts(region).map((c) => c.conceptId);
  return anyLanded(await loadFactModels(db, learnerId, { conceptIds }), conceptIds);
}

export async function readFieldNotes(db: MapDb, learnerId: string, region: Region): Promise<FieldNotes> {
  const linked = linkedConcepts(region);
  const conceptIds = linked.map((c) => c.conceptId);
  const models = await loadFactModels(db, learnerId, { conceptIds });
  if (!anyLanded(models, conceptIds)) return { concepts: [] };

  const factIds = models.map((m) => m.factId);
  const [definitions, facts, chains, aliases] = await Promise.all([
    db.select({ id: learnerConcepts.id, definition: learnerConcepts.definition }).from(learnerConcepts).where(and(eq(learnerConcepts.learnerId, learnerId), inArray(learnerConcepts.id, conceptIds))),
    db.select({ id: learnerFacts.id, statement: learnerFacts.statement, source: learnerFacts.source, createdAt: learnerFacts.createdAt }).from(learnerFacts).where(and(eq(learnerFacts.learnerId, learnerId), inArray(learnerFacts.id, factIds))),
    db.select({ premiseFactIds: factChains.premiseFactIds, conclusionFactId: factChains.conclusionFactId }).from(factChains).where(eq(factChains.learnerId, learnerId)),
    db.select({ aliasId: mapAliases.aliasId, canonicalId: mapAliases.canonicalId }).from(mapAliases).where(and(eq(mapAliases.learnerId, learnerId), eq(mapAliases.kind, "fact"))),
  ]);

  const definitionOf = new Map(definitions.map((d) => [d.id, d.definition]));
  const rowOf = new Map(facts.map((f) => [f.id, f]));
  const merges = new Map(aliases.map((a) => [a.aliasId, a.canonicalId]));
  const factOf = (id: string) => canonicalOf(merges, id);

  return fieldNotes({
    concepts: linked.map((c) => ({ ...c, nutshell: region.nutshells?.[c.key]?.nutshell?.text ?? null, definition: definitionOf.get(c.conceptId) ?? null })),
    facts: models.flatMap((m) => {
      const row = rowOf.get(m.factId);
      return row ? [{ factId: m.factId, conceptId: m.conceptId, statement: row.statement, createdAt: row.createdAt.toISOString(), grounding: factGrounding(row) }] : [];
    }),
    chains: chains.map((ch) => ({ premiseFactIds: ch.premiseFactIds.map(factOf), conclusionFactId: factOf(ch.conclusionFactId) })),
    models,
  });
}

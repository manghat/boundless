/**
 * The learner model, read from the one Learning Map: every outcome's
 * `fact_evidence` for the asked-for Facts, folded by `factModels`. Same Idea
 * merges resolve on read: a Fact merged into another reads as it (its
 * evidence counts there), and asking for a concept reads every Fact under it
 * and under the concepts merged into it. Nothing stored changes.
 */
import { and, asc, eq, inArray } from "drizzle-orm";
import { factEvidence, learnerConcepts, learnerFacts, mapAliases } from "@/lib/db/schema";
import { canonicalOf } from "./learner-map-read";
import type { MapDb } from "./learner-map-store";
import { factModels, type FactEvent, type FactModel } from "./learner-model";

/** One Fact on the map, as the learner model reads it: by its (canonical) id, under its (canonical) concept. */
export type MapFactModel = FactModel & { factId: string; conceptId: string };

/**
 * The learner model for the asked-for Facts (by id) and every Fact under the
 * asked-for concepts. A Fact on the map with nothing answered is met: it's
 * there because the learner met it.
 */
export async function loadFactModels(db: MapDb, learnerId: string, ask: { factIds?: string[]; conceptIds?: string[] }): Promise<MapFactModel[]> {
  const [aliases, facts] = await Promise.all([
    db.select({ kind: mapAliases.kind, aliasId: mapAliases.aliasId, canonicalId: mapAliases.canonicalId }).from(mapAliases).where(eq(mapAliases.learnerId, learnerId)),
    db.select({ id: learnerFacts.id, conceptId: learnerFacts.conceptId }).from(learnerFacts).where(eq(learnerFacts.learnerId, learnerId)),
  ]);
  const of = (kind: "concept" | "fact") => new Map(aliases.filter((a) => a.kind === kind).map((a) => [a.aliasId, a.canonicalId]));
  const conceptAliases = of("concept");
  const factAliases = of("fact");
  const factOf = (id: string) => canonicalOf(factAliases, id);
  const conceptOf = (id: string) => canonicalOf(conceptAliases, id);

  const conceptById = new Map(facts.map((f) => [f.id, f.conceptId]));
  const askedFacts = new Set((ask.factIds ?? []).map(factOf));
  const askedConcepts = new Set((ask.conceptIds ?? []).map(conceptOf));
  const wanted = new Set(facts.filter((f) => askedFacts.has(factOf(f.id)) || askedConcepts.has(conceptOf(f.conceptId))).map((f) => factOf(f.id)));
  // Only Facts this learner holds: a merge pointing elsewhere reads nothing.
  for (const id of wanted) if (!conceptById.has(id)) wanted.delete(id);
  if (!wanted.size) return [];

  const reading = facts.filter((f) => wanted.has(factOf(f.id))).map((f) => f.id);
  const rows = await db
    .select({
      factId: factEvidence.factId,
      verdict: factEvidence.verdict,
      misconception: factEvidence.misconception,
      diagnostic: factEvidence.diagnostic,
      angle: factEvidence.angle,
      movedOn: factEvidence.movedOn,
    })
    .from(factEvidence)
    .where(and(eq(factEvidence.learnerId, learnerId), inArray(factEvidence.factId, reading)))
    .orderBy(asc(factEvidence.createdAt), asc(factEvidence.id));

  const order = [...wanted];
  const events: FactEvent[] = [
    ...order.map((fact): FactEvent => ({ kind: "taught", fact, angle: null })),
    // A row's angle is the teaching just before its check; Move on anyway is no check, only shaky.
    ...rows.flatMap((r): FactEvent[] => {
      const fact = factOf(r.factId);
      const taught: FactEvent[] = r.angle ? [{ kind: "taught", fact, angle: r.angle }] : [];
      if (r.movedOn) return [...taught, { kind: "moved-on", fact }];
      return [...taught, { kind: "checked", fact, verdict: r.verdict, misconception: r.misconception, diagnostic: r.diagnostic }];
    }),
  ];
  const models = factModels(events);
  return order.map((id) => ({ ...models.get(id)!, factId: id, conceptId: conceptOf(conceptById.get(id)!) }));
}

/**
 * The asked-for concept keys whose Facts have landed, in any outcome: at
 * least one landed, and none left shaky. A foundation detour onto one of
 * them is skipped.
 */
export async function landedConceptKeys(db: MapDb, learnerId: string, keys: string[]): Promise<string[]> {
  if (!keys.length) return [];
  const concepts = await db
    .select({ id: learnerConcepts.id, key: learnerConcepts.key })
    .from(learnerConcepts)
    .where(and(eq(learnerConcepts.learnerId, learnerId), inArray(learnerConcepts.key, keys)));
  const landed: string[] = [];
  for (const c of concepts) {
    const models = await loadFactModels(db, learnerId, { conceptIds: [c.id] });
    if (models.some((m) => m.grasp === "landed") && !models.some((m) => m.grasp === "shaky")) landed.push(c.key);
  }
  return keys.filter((k) => landed.includes(k));
}

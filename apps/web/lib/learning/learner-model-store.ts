/**
 * The learner model, read from the one Learning Map: every outcome's
 * `fact_evidence` for the asked-for Facts, folded by `factModels`. Same Idea
 * merges resolve on read: a Fact merged into another reads as it (its
 * evidence counts there), and asking for a concept reads every Fact under it
 * and under the concepts merged into it. Nothing stored changes.
 */
import { and, asc, eq, inArray, isNull, ne, or } from "drizzle-orm";
import { factEvidence, learnerConcepts, learnerFacts, mapAliases } from "@/lib/db/schema";
import { canonicalOf } from "./learner-map-read";
import type { MapDb } from "./learner-map-store";
import { taughtFactKey } from "./learner-map";
import { factModels, type FactEvent, type FactModel, type FactModels } from "./learner-model";
import { distinctWrongIdeas } from "./wrong-idea";

/**
 * One Fact on the map, as the learner model reads it: by its (canonical) id,
 * under its (canonical) concept. `pastWrongIdeas` are every wrong idea its
 * answers recorded, open or not, each once, by when it last showed, oldest
 * first. An Edge Finding pick is no answer's wrong idea: the learner model never
 * opens one, so it can't be said to have been moved past.
 */
export type MapFactModel = FactModel & { factId: string; conceptId: string; pastWrongIdeas: string[] };

/**
 * The learner model for the asked-for Facts (by id) and every Fact under the
 * asked-for concepts. A Fact on the map with nothing answered is met: it's
 * there because the learner met it.
 */
export async function loadFactModels(db: MapDb, learnerId: string, ask: { factIds?: string[]; conceptIds?: string[] }, opts: { exceptSession?: string } = {}): Promise<MapFactModel[]> {
  return (await readFactModels(db, learnerId, ask, opts)).models;
}

/**
 * An Untangle's Route Facts (by slug), as the learner model knew them before
 * this session: every row on the Fact it kept (or the Fact it was merged
 * into) except this session's own, which its state already holds. A slug
 * with no Fact kept yet is left out.
 */
export async function loadUntangleFactModels(db: MapDb, learnerId: string, untangleId: string, slugs: string[]): Promise<FactModels> {
  if (!slugs.length) return new Map();
  const keyOf = (slug: string) => taughtFactKey(untangleId, slug);
  const kept = await db
    .select({ id: learnerFacts.id, key: learnerFacts.key })
    .from(learnerFacts)
    .where(and(eq(learnerFacts.learnerId, learnerId), inArray(learnerFacts.key, slugs.map(keyOf))));
  if (!kept.length) return new Map();
  const { models, factOf } = await readFactModels(db, learnerId, { factIds: kept.map((f) => f.id) }, { exceptSession: untangleId });
  const byId = new Map(models.map((m) => [m.factId, m]));
  const out = new Map<string, FactModel>();
  for (const slug of slugs) {
    const id = kept.find((f) => f.key === keyOf(slug))?.id;
    const m = id && byId.get(factOf(id));
    if (m) out.set(slug, { fact: slug, grasp: m.grasp, openWrongIdeas: m.openWrongIdeas, anglesTried: m.anglesTried, interactiveDropped: m.interactiveDropped, lost: m.lost, missing: m.missing, checks: m.checks });
  }
  return out;
}

async function readFactModels(
  db: MapDb,
  learnerId: string,
  ask: { factIds?: string[]; conceptIds?: string[] },
  opts: { exceptSession?: string },
): Promise<{ models: MapFactModel[]; factOf: (id: string) => string; conceptOf: (id: string) => string }> {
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
  if (!wanted.size) return { models: [], factOf, conceptOf };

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
    .where(
      and(
        eq(factEvidence.learnerId, learnerId),
        inArray(factEvidence.factId, reading),
        opts.exceptSession ? or(isNull(factEvidence.sessionId), ne(factEvidence.sessionId, opts.exceptSession)) : undefined,
      ),
    )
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
  const pastWrongIdeas = (id: string) => distinctWrongIdeas(rows.filter((r) => factOf(r.factId) === id).flatMap((r) => r.misconception ?? []).reverse()).reverse();
  return { models: order.map((id) => ({ ...models.get(id)!, factId: id, conceptId: conceptOf(conceptById.get(id)!), pastWrongIdeas: pastWrongIdeas(id) })), factOf, conceptOf };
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
  if (!concepts.length) return [];
  // One read for every concept; each Fact model carries its canonical concept.
  const { models, conceptOf } = await readFactModels(db, learnerId, { conceptIds: concepts.map((c) => c.id) }, {});
  const landed = concepts
    .filter((c) => {
      const under = models.filter((m) => m.conceptId === conceptOf(c.id));
      return under.some((m) => m.grasp === "landed") && !under.some((m) => m.grasp === "shaky");
    })
    .map((c) => c.key);
  return keys.filter((k) => landed.includes(k));
}

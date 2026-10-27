/**
 * Lazy Facts: an understanding from before Facts existed gains them the first
 * time something needs them, once per video. Every learner's copy of the same
 * understanding (the same-video shared ids) gets the same Facts, and each of
 * those learners' maps gains them through the one writer.
 *
 * Takes the database handle (or a transaction) and the extraction, so tests
 * run it against the dev database with a stand-in for the model.
 */
import { and, eq } from "drizzle-orm";
import { learningEvents, resources, type Resource } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { needsFacts, withFacts, type FactExtraction } from "./facts";
import { writeToLearnerMap, type MapDb } from "./learner-map-store";
import type { ResourceUnderstanding } from "./schemas";

export type ExtractFacts = (
  resource: Pick<Resource, "url" | "title" | "author" | "durationSeconds">,
  understanding: ResourceUnderstanding,
) => Promise<{
  extraction: FactExtraction;
  usage: { inputTokens: number | null; outputTokens: number | null; cachedTokens: number | null };
  model: string;
}>;

/** One backfill per video at a time in this process; a second asker waits for the first. */
const globalForFacts = globalThis as unknown as { __broadlyFactBackfills?: Map<string, Promise<void>> };
const running = (globalForFacts.__broadlyFactBackfills ??= new Map());

/**
 * The learner's understanding of this resource, with Facts. Null when it
 * hasn't been understood yet. Callers decide who may spend an extraction
 * (guests never should); this only ever runs one per video.
 */
export async function ensureFacts(db: MapDb, learnerId: string, resourceId: string, extract: ExtractFacts): Promise<ResourceUnderstanding | null> {
  const resource = await own(db, learnerId, resourceId);
  if (!resource?.understanding) return null;
  if (!needsFacts(resource.understanding)) return resource.understanding;

  const key = `${resource.provider}:${resource.externalId}`;
  let backfill = running.get(key);
  if (!backfill) {
    backfill = fill(db, resource as Resource & { understanding: ResourceUnderstanding }, extract).finally(() => running.delete(key));
    running.set(key, backfill);
  }
  await backfill;
  return (await own(db, learnerId, resourceId))?.understanding ?? null;
}

async function own(db: MapDb, learnerId: string, resourceId: string) {
  const [row] = await db
    .select()
    .from(resources)
    .where(and(eq(resources.id, resourceId), eq(resources.learnerId, learnerId)));
  return row;
}

/** The understanding without Facts: what copies of the same video share. */
function shared(u: ResourceUnderstanding) {
  return JSON.stringify({ ...u, segments: u.segments.map(({ facts: _f, chains: _c, ...s }) => s) });
}

async function fill(db: MapDb, resource: Resource & { understanding: ResourceUnderstanding }, extract: ExtractFacts) {
  const sameVideo = and(eq(resources.provider, resource.provider), eq(resources.externalId, resource.externalId));
  const base = shared(resource.understanding);
  const copies = await db.select().from(resources).where(sameVideo);
  // Another learner's copy may already have them: same shared ids, so the same Facts.
  const donor = copies.find((c) => c.understanding && !needsFacts(c.understanding) && shared(c.understanding) === base);
  const extracted = donor ? null : await extract(resource, resource.understanding);
  const next = donor?.understanding ?? withFacts(resource.understanding, extracted!.extraction);

  await db.transaction(async (tx) => {
    const rows = await tx.select().from(resources).where(sameVideo).for("update");
    const targets = rows.filter((r) => r.understanding && needsFacts(r.understanding) && shared(r.understanding) === base);
    for (const r of targets) {
      await tx.update(resources).set({ understanding: next }).where(eq(resources.id, r.id));
      await writeToLearnerMap(tx, r.learnerId, { kind: "video-understanding", resourceId: r.id, externalId: r.externalId, understanding: next });
    }
    if (extracted) {
      await tx.insert(learningEvents).values({
        id: newId("evt"),
        learnerId: resource.learnerId,
        type: "FactsExtracted",
        payload: {
          resourceId: resource.id,
          externalId: resource.externalId,
          durationSeconds: resource.durationSeconds,
          model: extracted.model,
          segments: next.segments.length,
          facts: next.segments.reduce((n, s) => n + (s.facts?.length ?? 0), 0),
          chains: next.segments.reduce((n, s) => n + (s.chains?.length ?? 0), 0),
          ...extracted.usage,
        },
      });
    }
  });
}

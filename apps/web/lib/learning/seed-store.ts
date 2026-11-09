/**
 * What the launch seed (lib/learning/seed.ts) reads from its database: when
 * the seed started, and the `ai_usage` rows its caps count.
 */
import { and, asc, eq, gte, isNull, or } from "drizzle-orm";
import { aiUsage, learningEvents } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import type { SeedUsageRow } from "./seed";

/** The owner's event marking the seed's start. */
const SEED_STARTED = "CommonGroundSeedStarted";

/**
 * When the seed started: the first run records it, and every rerun reads it
 * back, so the caps count the whole seed's spend across interruptions.
 */
export async function seedStart(db: MapDb, ownerId: string, now: Date = new Date()): Promise<Date> {
  const [first] = await db
    .select({ at: learningEvents.createdAt })
    .from(learningEvents)
    .where(and(eq(learningEvents.learnerId, ownerId), eq(learningEvents.type, SEED_STARTED)))
    .orderBy(asc(learningEvents.createdAt))
    .limit(1);
  if (first) return first.at;
  await db.insert(learningEvents).values({ id: newId("evt"), learnerId: ownerId, type: SEED_STARTED, payload: {}, createdAt: now });
  return now;
}

/**
 * The usage counted against the seed: the owner's calls (its understandings)
 * and Common Ground's (recorded with no learner) since it started. Anything
 * else in that window that is the owner's or a rebuild's counts too, which
 * errs high.
 */
export async function seedUsage(db: MapDb, ownerId: string, since: Date): Promise<SeedUsageRow[]> {
  return db
    .select({
      kind: aiUsage.kind,
      model: aiUsage.model,
      createdAt: aiUsage.createdAt,
      inputTokens: aiUsage.inputTokens,
      cachedInputTokens: aiUsage.cachedInputTokens,
      outputTokens: aiUsage.outputTokens,
      searchQueries: aiUsage.searchQueries,
    })
    .from(aiUsage)
    .where(and(gte(aiUsage.createdAt, since), or(eq(aiUsage.learnerId, ownerId), isNull(aiUsage.learnerId))));
}

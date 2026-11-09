/**
 * The live Common Ground rebuild: one at a time, judging at most 200 new pairs.
 *
 * Both database URLs are pooled, so no session lock can outlive a statement.
 * Instead a short transaction takes a transaction-scoped advisory try-lock and,
 * under it, claims a `running` rebuild row. The row is the lease: the rebuild
 * beats its heartbeat after each judge batch, and a running row with no
 * heartbeat for 15 minutes is dead (marked failed). If the lock or a live
 * lease is held, the trigger is dropped: the running rebuild reads every ready
 * understanding anyway, and a later one picks up anything it missed.
 */
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { commonGroundRebuilds } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { runRebuild, type CommonGroundOps, type RebuildResult } from "./common-ground-store";

/** Most new pairs a live rebuild judges (centre re-checks included); the rest wait for the next. */
export const LIVE_PAIR_LIMIT = 200;
/** A running rebuild with no heartbeat for this long is dead. */
export const LEASE_MS = 15 * 60_000;

/** Claims the rebuild lease: the new running row's id, or null when another rebuild holds it. */
export async function claimRebuild(db: MapDb, now = new Date()): Promise<string | null> {
  return db.transaction(async (tx) => {
    const rows = await tx.execute<{ ok: boolean }>(sql`select pg_try_advisory_xact_lock(hashtext('broadly.common-ground-rebuild')) as ok`);
    if (!(rows as unknown as { ok: boolean }[])[0]?.ok) return null;
    const staleBefore = new Date(now.getTime() - LEASE_MS);
    await tx
      .update(commonGroundRebuilds)
      .set({ status: "failed", finishedAt: now, error: "No heartbeat for 15 minutes." })
      .where(and(eq(commonGroundRebuilds.status, "running"), lt(commonGroundRebuilds.heartbeatAt, staleBefore)));
    const live = await tx
      .select({ id: commonGroundRebuilds.id })
      .from(commonGroundRebuilds)
      .where(and(eq(commonGroundRebuilds.status, "running"), gte(commonGroundRebuilds.heartbeatAt, staleBefore)))
      .limit(1);
    if (live.length) return null;
    const id = newId("cgr");
    await tx.insert(commonGroundRebuilds).values({ id, seed: false, status: "running", startedAt: now, heartbeatAt: now });
    return id;
  });
}

/**
 * Claims the lease and runs a live rebuild under the pair limit. Null when
 * dropped. A failure marks the row failed (freeing the lease) and rethrows.
 */
export async function rebuildLive(db: MapDb, ops: CommonGroundOps, now = new Date()): Promise<RebuildResult | null> {
  const rebuildId = await claimRebuild(db, now);
  if (!rebuildId) return null;
  return runRebuild(db, rebuildId, ops, { pairLimit: LIVE_PAIR_LIMIT, now });
}

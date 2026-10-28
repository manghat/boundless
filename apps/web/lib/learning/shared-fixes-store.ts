/**
 * Shared fixes, stored: recounting the pairs a learner has settled across
 * every learner who settled them, and reading the fixes that apply to a
 * learner's videos. The rules live in `shared-fixes.ts`. Learner ids are read
 * only to count each learner once; the overlay stores counts alone.
 */
import { and, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { learnerConcepts, mapIdentityVerdicts, ownerAlerts, sharedFixes } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { ConceptSource } from "./learner-map";
import type { MapDb } from "./learner-map-store";
import { sharedFixOf, tallyVerdicts, videoPairKey, videoPairOf, type SharedFix, type VideoPair } from "./shared-fixes";

/**
 * Recount every video pair this learner has settled, across all learners'
 * own verdicts, and update the overlay. A pair that newly reaches agreement
 * (or flips) is a fix applied: it alerts the owner, once per pair and side.
 * Returns the fixes applied by this call.
 */
export async function refreshSharedFixes(db: MapDb, learnerId: string, now = new Date()): Promise<SharedFix[]> {
  const own = await db
    .select({ aSource: sql<ConceptSource>`a.source`, bSource: sql<ConceptSource>`b.source` })
    .from(mapIdentityVerdicts)
    .innerJoin(sql`broadly.learner_concepts a`, sql`a.id = ${mapIdentityVerdicts.aId}`)
    .innerJoin(sql`broadly.learner_concepts b`, sql`b.id = ${mapIdentityVerdicts.bId}`)
    .where(and(eq(mapIdentityVerdicts.learnerId, learnerId), eq(mapIdentityVerdicts.kind, "concept"), eq(mapIdentityVerdicts.by, "learner")));
  const pairs = new Map<string, VideoPair>();
  for (const r of own) {
    const p = videoPairOf(r.aSource, r.bSource);
    if (p) pairs.set(videoPairKey(p), p);
  }

  const applied: SharedFix[] = [];
  for (const [key, pair] of pairs) {
    const verdicts = await db
      .select({ voter: mapIdentityVerdicts.learnerId, verdict: mapIdentityVerdicts.verdict, createdAt: mapIdentityVerdicts.createdAt })
      .from(mapIdentityVerdicts)
      .innerJoin(sql`broadly.learner_concepts a`, sql`a.id = ${mapIdentityVerdicts.aId}`)
      .innerJoin(sql`broadly.learner_concepts b`, sql`b.id = ${mapIdentityVerdicts.bId}`)
      .where(
        and(
          eq(mapIdentityVerdicts.kind, "concept"),
          eq(mapIdentityVerdicts.by, "learner"),
          sql`a.source->>'kind' = 'video-understanding' and b.source->>'kind' = 'video-understanding'`,
          sql`a.source->>'externalId' = ${pair.externalId} and b.source->>'externalId' = ${pair.externalId}`,
          sql`((a.source->>'conceptSlug' = ${pair.aSlug} and b.source->>'conceptSlug' = ${pair.bSlug}) or (a.source->>'conceptSlug' = ${pair.bSlug} and b.source->>'conceptSlug' = ${pair.aSlug}))`,
        ),
      );
    const tally = tallyVerdicts(verdicts.map((v) => ({ voter: v.voter, verdict: v.verdict, at: v.createdAt.toISOString() })));
    const fix = sharedFixOf(tally);
    const [before] = await db
      .select({ fix: sharedFixes.fix })
      .from(sharedFixes)
      .where(and(eq(sharedFixes.externalId, pair.externalId), eq(sharedFixes.aSlug, pair.aSlug), eq(sharedFixes.bSlug, pair.bSlug)));
    const newlyFixed = fix !== null && before?.fix !== fix;
    await db
      .insert(sharedFixes)
      .values({ id: newId("shf"), ...pair, ...tally, fix, fixedAt: fix ? now : null, updatedAt: now })
      .onConflictDoUpdate({
        target: [sharedFixes.externalId, sharedFixes.aSlug, sharedFixes.bSlug],
        set: { ...tally, fix, ...(newlyFixed ? { fixedAt: now } : fix ? {} : { fixedAt: null }), updatedAt: now },
      });
    if (!newlyFixed) continue;
    applied.push({ ...pair, fix });
    const side = fix === "same" ? "the same idea" : "different ideas";
    const message = `Shared fix on video ${pair.externalId}: ${tally[fix]} of ${tally.same + tally.different} learners found "${pair.aSlug}" and "${pair.bSlug}" ${side}. Later learners will be offered it to confirm.`;
    const raised = await db
      .insert(ownerAlerts)
      .values({ id: newId("alr"), kind: "shared-fix", key: `${key} ${fix}`, message, payload: { ...pair, fix, ...tally } })
      .onConflictDoNothing()
      .returning({ id: ownerAlerts.id });
    if (raised.length) console.error(`[owner-alert] ${message}`);
  }
  return applied;
}

/** The learner's concepts with where they came from, and the fixes in force on those videos. */
export async function loadSharedFixesFor(db: MapDb, learnerId: string): Promise<{ concepts: { id: string; source: ConceptSource }[]; fixes: SharedFix[] }> {
  const concepts = await db.select({ id: learnerConcepts.id, source: learnerConcepts.source }).from(learnerConcepts).where(eq(learnerConcepts.learnerId, learnerId));
  const videos = [...new Set(concepts.flatMap((c) => (c.source.kind === "video-understanding" ? [c.source.externalId] : [])))];
  if (!videos.length) return { concepts, fixes: [] };
  const rows = await db
    .select({ externalId: sharedFixes.externalId, aSlug: sharedFixes.aSlug, bSlug: sharedFixes.bSlug, fix: sharedFixes.fix })
    .from(sharedFixes)
    .where(and(inArray(sharedFixes.externalId, videos), isNotNull(sharedFixes.fix)));
  return { concepts, fixes: rows.map((r) => ({ ...r, fix: r.fix! })) };
}

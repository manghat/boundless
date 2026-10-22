import "server-only";
import { eq, sql } from "drizzle-orm";
import { db, resources } from "@/lib/db";

/** How many Learning Resources the learner holds — what the import cap is measured against. */
export async function countHeldResources(learnerId: string): Promise<number> {
  const [row] = await db.select({ held: sql<number>`count(*)::int` }).from(resources).where(eq(resources.learnerId, learnerId));
  return row?.held ?? 0;
}

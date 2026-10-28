/**
 * The speaking-minutes ledger (`speaking_usage`): a row when a section starts
 * listening, charged when it's filed. Takes its database so the dev-database
 * check can run it inside a rolled-back transaction.
 */
import { and, eq, gt, isNull } from "drizzle-orm";
import { speakingUsage } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { AI_WINDOW_MS } from "./budget";
import type { MapDb } from "./learner-map-store";
import { chargedSeconds } from "./speaking";

/** Start a section's listening; returns its id. */
export async function beginSpeaking(
  db: MapDb,
  input: { learnerId: string; mode: "live" | "file"; grantSeconds: number; vocabulary?: string[]; now: Date },
): Promise<string> {
  const id = newId("spk");
  await db.insert(speakingUsage).values({ id, learnerId: input.learnerId, mode: input.mode, grantSeconds: input.grantSeconds, vocabulary: input.vocabulary ?? [], createdAt: input.now });
  return id;
}

/** Charge a section once, when the learner moves on. False when it isn't theirs or was already filed. */
export async function fileSpeaking(
  db: MapDb,
  input: { learnerId: string; id: string; reportedSeconds: number | null; now: Date; mode?: "live" | "file" },
): Promise<boolean> {
  const [row] = await db
    .select()
    .from(speakingUsage)
    .where(and(eq(speakingUsage.id, input.id), eq(speakingUsage.learnerId, input.learnerId), isNull(speakingUsage.filedAt)));
  if (!row) return false;
  const seconds = chargedSeconds({ grantSeconds: row.grantSeconds, reportedSeconds: input.reportedSeconds, startedAt: row.createdAt, now: input.now });
  const done = await db
    .update(speakingUsage)
    .set({ seconds, filedAt: input.now, ...(input.mode && { mode: input.mode }) })
    .where(and(eq(speakingUsage.id, row.id), isNull(speakingUsage.filedAt)))
    .returning({ id: speakingUsage.id });
  return done.length > 0;
}

/** A section that's still open, if it's the learner's: its grant and when it started. */
export async function openSpeaking(db: MapDb, learnerId: string, id: string) {
  const [row] = await db
    .select()
    .from(speakingUsage)
    .where(and(eq(speakingUsage.id, id), eq(speakingUsage.learnerId, learnerId), isNull(speakingUsage.filedAt)));
  return row ?? null;
}

/** Speaking seconds in the rolling window: filed sections at their charge, open ones at their time passed (up to their grant). */
export async function speakingSecondsUsed(db: MapDb, learnerId: string, now: Date): Promise<number> {
  const rows = await db
    .select()
    .from(speakingUsage)
    .where(and(eq(speakingUsage.learnerId, learnerId), gt(speakingUsage.createdAt, new Date(now.getTime() - AI_WINDOW_MS))));
  return rows.reduce(
    (sum, r) => sum + (r.seconds ?? chargedSeconds({ grantSeconds: r.grantSeconds, reportedSeconds: null, startedAt: r.createdAt, now })),
    0,
  );
}

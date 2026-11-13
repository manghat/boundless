import "server-only";
import { and, inArray, notInArray, or, sql } from "drizzle-orm";
import { db, factEvidence, untangles, user } from "@/lib/db";
import { isOwnerEmail } from "./allowance";
import { cameBack, heldAtThreeDays, type CameBackReading, type HeldReading } from "./retention";

export type RetentionReadout = { held: HeldReading; cameBack: CameBackReading; learners: number; since: Date | null; owners: boolean };

/**
 * The two learning numbers over everyone's evidence, owners left out unless
 * asked for. Reads only Untangle and practice evidence; guests count while
 * they are guests and follow their account once they sign in.
 */
export async function readRetention(opts: { includeOwners?: boolean; now?: Date } = {}): Promise<RetentionReadout> {
  const now = opts.now ?? new Date();
  const owners = opts.includeOwners
    ? []
    : (await db.select({ id: user.id, email: user.email }).from(user)).filter((u) => isOwnerEmail(u.email, process.env.BROADLY_OWNER_EMAILS)).map((u) => u.id);
  const notOwner = <T extends typeof factEvidence.learnerId | typeof untangles.learnerId>(col: T) => (owners.length ? notInArray(col, owners) : undefined);

  const rows = await db
    .select({
      learnerId: factEvidence.learnerId,
      factId: factEvidence.factId,
      sessionId: factEvidence.sessionId,
      verdict: factEvidence.verdict,
      cameToMindUnprompted: factEvidence.cameToMindUnprompted,
      diagnostic: factEvidence.diagnostic,
      createdAt: factEvidence.createdAt,
    })
    .from(factEvidence)
    .where(and(or(sql`${factEvidence.sessionId} like 'unt\\_%'`, sql`${factEvidence.sessionId} like 'prc\\_%'`), notOwner(factEvidence.learnerId)));
  const closed = await db
    .select({ learnerId: untangles.learnerId, closedAt: untangles.updatedAt })
    .from(untangles)
    .where(and(inArray(untangles.status, ["closed"]), notOwner(untangles.learnerId)));

  const since = rows.reduce<Date | null>((min, r) => (!min || r.createdAt < min ? r.createdAt : min), null);
  return {
    held: heldAtThreeDays(rows, now),
    cameBack: cameBack(closed, rows, now),
    learners: new Set(rows.map((r) => r.learnerId)).size,
    since,
    owners: Boolean(opts.includeOwners),
  };
}


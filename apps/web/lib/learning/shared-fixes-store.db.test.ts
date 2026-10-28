/**
 * Database-backed checks for shared fixes, against the dev database only
 * (`DEV_DATABASE_URL`), in transactions that are rolled back. Skipped when it
 * isn't set; never pointed at `DATABASE_URL`.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { sameIdeaOf } from "./learner-map-read";
import { loadLearnerMapView, type MapDb } from "./learner-map-store";
import { judgeSameIdea } from "./same-idea-store";
import { refreshSharedFixes } from "./shared-fixes-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 2, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function rolledBack<T>(fn: (tx: MapDb) => Promise<T>): Promise<T> {
  const db = drizzle(sql!, { schema });
  let out: T | undefined;
  await db
    .transaction(async (tx) => {
      out = await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
  return out!;
}

/** A learner who watched the video: "Sigmoid" and "Logistic function", both from its shared understanding. */
async function learner(tx: MapDb, externalId: string) {
  const learnerId = newId("usr");
  await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
  const ids = { sigmoid: newId("con"), logistic: newId("con") };
  for (const [id, slug, label] of [
    [ids.sigmoid, "sigmoid", "Sigmoid"],
    [ids.logistic, "logistic-fn", "Logistic function"],
  ] as const) {
    await tx.insert(schema.learnerConcepts).values({ id, learnerId, key: slug, label, definition: null, source: { kind: "video-understanding", resourceId: newId("res"), externalId, conceptSlug: slug } });
  }
  return { learnerId, ...ids };
}

const at = (minute: number) => new Date(Date.UTC(2026, 9, 2, 0, minute));

describe.skipIf(!safe)("Shared fixes on the dev database", { timeout: 60_000 }, () => {
  it("five learners agreeing make a fix: counts only, no learner ids, one owner alert, and a later learner sees a Stack to confirm", async () => {
    const seen = await rolledBack(async (tx) => {
      const externalId = newId("vid");
      const voters = [];
      for (let i = 0; i < 5; i++) {
        const l = await learner(tx, externalId);
        voters.push(l.learnerId);
        await judgeSameIdea(tx, l.learnerId, { aId: l.sigmoid, bId: l.logistic, verdict: "same" }, at(i));
        await refreshSharedFixes(tx, l.learnerId, at(i));
      }
      const rows = await tx.select().from(schema.sharedFixes).where(eq(schema.sharedFixes.externalId, externalId));
      const alerts = await tx.select().from(schema.ownerAlerts).where(eq(schema.ownerAlerts.kind, "shared-fix"));
      const later = await learner(tx, externalId);
      const view = await loadLearnerMapView(tx, later.learnerId);
      return { voters, rows, alerts: alerts.filter((a) => a.key.includes(externalId)), later, offers: sameIdeaOf(view), merged: view.merged ?? [] };
    });
    expect(seen.rows).toHaveLength(1);
    expect(seen.rows[0]).toMatchObject({ aSlug: "logistic-fn", bSlug: "sigmoid", same: 5, different: 0, fix: "same" });
    const stored = JSON.stringify([seen.rows, seen.alerts]);
    for (const id of seen.voters) expect(stored).not.toContain(id);
    expect(seen.alerts).toHaveLength(1);
    expect(seen.merged).toEqual([]);
    expect(seen.offers[seen.later.sigmoid]).toEqual([expect.objectContaining({ kind: "stack", others: "same", pair: [seen.later.sigmoid, seen.later.logistic] })]);
  });

  it("four learners agreeing aren't enough: no fix, no alert, nothing offered", async () => {
    const seen = await rolledBack(async (tx) => {
      const externalId = newId("vid");
      for (let i = 0; i < 4; i++) {
        const l = await learner(tx, externalId);
        await judgeSameIdea(tx, l.learnerId, { aId: l.sigmoid, bId: l.logistic, verdict: "same" }, at(i));
        await refreshSharedFixes(tx, l.learnerId, at(i));
      }
      const rows = await tx.select().from(schema.sharedFixes).where(eq(schema.sharedFixes.externalId, externalId));
      const alerts = await tx.select().from(schema.ownerAlerts).where(eq(schema.ownerAlerts.kind, "shared-fix"));
      const later = await learner(tx, externalId);
      return { rows, alerts: alerts.filter((a) => a.key.includes(externalId)), offers: sameIdeaOf(await loadLearnerMapView(tx, later.learnerId)) };
    });
    expect(seen.rows[0]).toMatchObject({ same: 4, fix: null });
    expect(seen.alerts).toEqual([]);
    expect(seen.offers).toEqual({});
  });
});

/**
 * Database-backed checks for the seed's store: when the seed started, and the
 * usage counted against it. Runs against `DEV_DATABASE_URL` in transactions
 * that are rolled back; skipped when it isn't set or equals `DATABASE_URL`.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { seedStart, seedUsage } from "./seed-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 2, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function rolledBack(fn: (tx: MapDb) => Promise<void>) {
  await drizzle(sql!, { schema })
    .transaction(async (tx) => {
      await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
}

async function someone(tx: MapDb) {
  const id = newId("usr");
  await tx.insert(schema.user).values({ id, name: "Test", email: `${id}@example.test` });
  return id;
}

const usage = (learnerId: string | null, createdAt: Date, kind: "understand" | "common-ground" = "understand") => ({
  id: newId("use"),
  learnerId,
  kind,
  model: "gemini-3.8-flash",
  inputTokens: 1000,
  outputTokens: 100,
  createdAt,
});

describe.skipIf(!safe)("seed store", () => {
  it("remembers when the seed first started, so a rerun's caps count the whole seed", () =>
    rolledBack(async (tx) => {
      const owner = await someone(tx);
      const first = await seedStart(tx, owner, new Date("2026-11-10T10:00:00Z"));
      const again = await seedStart(tx, owner, new Date("2026-11-11T09:00:00Z"));
      expect(first.toISOString()).toBe("2026-11-10T10:00:00.000Z");
      expect(again.toISOString()).toBe("2026-11-10T10:00:00.000Z");
    }));

  it("counts the owner's usage and Common Ground's (no learner) since the seed started, nobody else's and nothing before", () =>
    rolledBack(async (tx) => {
      const owner = await someone(tx);
      const other = await someone(tx);
      const since = new Date("2026-11-10T10:00:00Z");
      await tx.insert(schema.aiUsage).values([
        usage(owner, new Date("2026-11-10T09:59:00Z")),
        usage(owner, new Date("2026-11-10T10:05:00Z")),
        usage(null, new Date("2026-11-10T11:00:00Z"), "common-ground"),
        usage(other, new Date("2026-11-10T10:30:00Z")),
      ]);
      const rows = await seedUsage(tx, owner, since);
      expect(rows.map((r) => r.kind).sort()).toEqual(["common-ground", "understand"]);
      expect(rows.every((r) => r.createdAt >= since)).toBe(true);
      expect(rows[0]).toMatchObject({ model: "gemini-3.8-flash", inputTokens: 1000, outputTokens: 100, cachedInputTokens: 0, searchQueries: 0 });
    }));
});

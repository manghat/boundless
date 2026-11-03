/**
 * The whole-map view preference, remembered per learner. Against the dev
 * database only (`DEV_DATABASE_URL`), rolled back; skipped without it.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { DEFAULT_MAP_VIEW } from "./map-view";
import { loadMapView, storeMapView } from "./map-view-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function learner(tx: MapDb) {
  const id = newId("usr");
  await tx.insert(schema.user).values({ id, name: "T", email: `${id}@example.test` });
  return id;
}

async function rolledBack(fn: (tx: MapDb) => Promise<unknown>) {
  const db = drizzle(sql!, { schema });
  let seen: unknown = null;
  await db
    .transaction(async (tx) => {
      seen = await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
  return seen;
}

describe.skipIf(!safe)("the whole-map view preference", { timeout: 60_000 }, () => {
  it("opens on the default until the learner changes it, then remembers their lens and drawer", async () => {
    const seen = await rolledBack(async (tx) => {
      const me = await learner(tx);
      const first = await loadMapView(tx, me);
      await storeMapView(tx, me, { lens: "petals", settings: { ...DEFAULT_MAP_VIEW.settings, labels: false } });
      await storeMapView(tx, me, { lens: "threads", settings: { ...DEFAULT_MAP_VIEW.settings, hiddenStates: ["not-yet"] } });
      const other = await learner(tx);
      return { first, now: await loadMapView(tx, me), other: await loadMapView(tx, other) };
    });
    expect(seen).toEqual({
      first: DEFAULT_MAP_VIEW,
      now: { lens: "threads", settings: { ...DEFAULT_MAP_VIEW.settings, hiddenStates: ["not-yet"] } },
      other: DEFAULT_MAP_VIEW,
    });
  });
});

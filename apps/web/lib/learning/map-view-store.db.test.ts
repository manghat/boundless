/**
 * The whole-map view preference, remembered per learner, and kept when a
 * guest signs in. Against the dev database only (`DEV_DATABASE_URL`), rolled
 * back; skipped without it.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { DEFAULT_MAP_VIEW } from "./map-view";
import { loadMapView, storeMapView } from "./map-view-store";
import { reparentGuest } from "./reparent";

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

  it("follows a guest to their account, unless the account already chose", async () => {
    const seen = await rolledBack(async (tx) => {
      const guest = await learner(tx);
      const fresh = await learner(tx);
      await storeMapView(tx, guest, { lens: "petals", settings: DEFAULT_MAP_VIEW.settings });
      await reparentGuest(tx, guest, fresh);
      await tx.delete(schema.user).where(eq(schema.user.id, guest));

      const guest2 = await learner(tx);
      const chose = await learner(tx);
      await storeMapView(tx, guest2, { lens: "petals", settings: DEFAULT_MAP_VIEW.settings });
      await storeMapView(tx, chose, { lens: "threads", settings: DEFAULT_MAP_VIEW.settings });
      await reparentGuest(tx, guest2, chose);
      await tx.delete(schema.user).where(eq(schema.user.id, guest2));
      return [(await loadMapView(tx, fresh)).lens, (await loadMapView(tx, chose)).lens];
    });
    expect(seen).toEqual(["petals", "threads"]);
  });
});

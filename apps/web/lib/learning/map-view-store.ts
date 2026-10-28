/** The whole-map view preference in the database: one row per learner. */
import { eq } from "drizzle-orm";
import { mapViewPreferences } from "@/lib/db/schema";
import type { MapDb } from "./learner-map-store";
import { readMapView } from "./map-view";
import type { MapView } from "./schemas";

export async function loadMapView(db: MapDb, learnerId: string): Promise<MapView> {
  const [row] = await db.select().from(mapViewPreferences).where(eq(mapViewPreferences.learnerId, learnerId));
  return readMapView(row ? { lens: row.lens, settings: row.settings } : null);
}

export async function storeMapView(db: MapDb, learnerId: string, view: MapView): Promise<MapView> {
  const clean = readMapView(view);
  await db
    .insert(mapViewPreferences)
    .values({ learnerId, lens: clean.lens, settings: clean.settings })
    .onConflictDoUpdate({ target: mapViewPreferences.learnerId, set: { lens: clean.lens, settings: clean.settings, updatedAt: new Date() } });
  return clean;
}

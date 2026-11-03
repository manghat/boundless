/**
 * Retiring guest mode: every guest and their data go, but a video only guests
 * had watched stays watched, held by the video library. Against the dev
 * database only (`DEV_DATABASE_URL`), rolled back; skipped without it.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { and, eq, inArray } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { guestCensus, retireGuests, VIDEO_LIBRARY_ID } from "./retire-guests";
import type { ResourceUnderstanding } from "./schemas";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function person(tx: MapDb, isAnonymous: boolean) {
  const id = newId("usr");
  await tx.insert(schema.user).values({ id, name: isAnonymous ? "Anonymous" : "Ada", email: `${id}@example.test`, isAnonymous });
  await tx.insert(schema.session).values({ id: newId("ses"), userId: id, token: newId("tok"), expiresAt: new Date(Date.now() + 86_400_000) });
  return id;
}

const understanding = (videoId: string) => ({ summary: `about ${videoId}`, segments: [] }) as unknown as ResourceUnderstanding;

async function video(tx: MapDb, learnerId: string, videoId: string, status: schema.ResourceStatus = "ready") {
  const id = newId("res");
  await tx.insert(schema.resources).values({
    id,
    learnerId,
    provider: "youtube",
    externalId: videoId,
    url: `https://youtu.be/${videoId}`,
    title: videoId,
    status,
    understanding: status === "ready" ? understanding(videoId) : null,
  });
  return id;
}

describe.skipIf(!safe)("retiring guest mode", () => {
  it("deletes every guest with their data, keeping one copy of each video only guests had watched", { timeout: 60_000 }, async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const [onlyGuests, alsoSignedIn, unwatched] = [newId("vid"), newId("vid"), newId("vid")];
        const g1 = await person(tx, true);
        const g2 = await person(tx, true);
        const ada = await person(tx, false);
        const g1Video = await video(tx, g1, onlyGuests);
        await video(tx, g2, onlyGuests);
        await video(tx, g2, alsoSignedIn);
        await video(tx, g2, unwatched, "new");
        await video(tx, ada, alsoSignedIn);
        const outcome = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcome, learnerId: g1, label: "x", calibration: {} as schema.Outcome["calibration"] });
        await tx.insert(schema.attachments).values({ id: newId("att"), outcomeId: outcome, resourceId: g1Video });

        const scope = { only: [g1, g2, ada] };
        const before = await guestCensus(tx, scope);
        const result = await retireGuests(tx, scope);
        const after = await guestCensus(tx, scope);
        const again = await retireGuests(tx, scope);

        const ours = [g1, g2, ada];
        const kept = await tx
          .select({ externalId: schema.resources.externalId, understanding: schema.resources.understanding })
          .from(schema.resources)
          .where(and(eq(schema.resources.learnerId, VIDEO_LIBRARY_ID), inArray(schema.resources.externalId, [onlyGuests, alsoSignedIn, unwatched])));
        const [library] = await tx.select().from(schema.user).where(eq(schema.user.id, VIDEO_LIBRARY_ID));
        seen = {
          before,
          result,
          after,
          again,
          onlyAdaLeft: (await tx.select({ id: schema.user.id }).from(schema.user).where(inArray(schema.user.id, ours))).map((u) => u.id).join() === ada,
          sessions: (await tx.select({ id: schema.session.id }).from(schema.session).where(inArray(schema.session.userId, ours))).length,
          guestRows: (await tx.select({ id: schema.resources.id }).from(schema.resources).where(inArray(schema.resources.learnerId, [g1, g2]))).length,
          outcomes: (await tx.select({ id: schema.outcomes.id }).from(schema.outcomes).where(eq(schema.outcomes.id, outcome))).length,
          adaVideos: (await tx.select({ id: schema.resources.id }).from(schema.resources).where(eq(schema.resources.learnerId, ada))).length,
          kept: kept.map((k) => ({ isOnlyGuestsVideo: k.externalId === onlyGuests, understanding: k.understanding })),
          library: library && { isAnonymous: library.isAnonymous, sessions: (await tx.select().from(schema.session).where(eq(schema.session.userId, VIDEO_LIBRARY_ID))).length },
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({
      before: { guests: 2, sessions: 2, resources: 4, videosToKeep: 1 },
      result: { deletedGuests: 2, keptVideos: 1 },
      after: { guests: 0, sessions: 0, resources: 0, videosToKeep: 0 },
      again: { deletedGuests: 0, keptVideos: 0 },
      onlyAdaLeft: true,
      sessions: 1,
      guestRows: 0,
      outcomes: 0,
      adaVideos: 1,
      kept: [{ isOnlyGuestsVideo: true, understanding: expect.objectContaining({ summary: expect.stringMatching(/^about vid/) }) }],
      library: { isAnonymous: false, sessions: 0 },
    });
  });

  it("counts every guest when unscoped (read-only)", { timeout: 60_000 }, async () => {
    const db = drizzle(sql!, { schema });
    const all = await guestCensus(db);
    for (const n of Object.values(all)) expect(Number.isInteger(n) && n >= 0).toBe(true);
    expect(all.videosToKeep).toBeLessThanOrEqual(all.resources);
  });
});

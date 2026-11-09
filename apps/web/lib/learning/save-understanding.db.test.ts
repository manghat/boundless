/**
 * Saving an understanding through the service: only a video's first ready
 * understanding calls the injected `onFirstUnderstood` (which schedules a
 * Common Ground rebuild from a request). Against the dev database only
 * (`DEV_DATABASE_URL`); skipped without it. Each test's learners are deleted
 * (and so everything of theirs) afterwards.
 */
import { inArray } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { sampleUnderstanding } from "./fixtures";

vi.mock("server-only", () => ({}));

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;

const conn = vi.hoisted(() => ({ client: null as null | { end: () => Promise<void> } }));
vi.mock("@/lib/db", async () => {
  const s = await import("@/lib/db/schema");
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const postgres = (await import("postgres")).default;
  const devUrl = process.env.DEV_DATABASE_URL;
  if (!devUrl || devUrl === process.env.DATABASE_URL) return { ...s, db: {} };
  const client = postgres(devUrl, { max: 3, prepare: false, onnotice: () => {} });
  conn.client = client;
  return { ...s, db: drizzle(client, { schema: s }) };
});

const { db } = await import("@/lib/db");
const { saveUnderstanding, reuseUnderstanding } = await import("./service");

const learners: string[] = [];
afterAll(async () => {
  if (safe && learners.length) await db.delete(schema.user).where(inArray(schema.user.id, learners));
  await conn.client?.end();
}, 300_000);

/** A learner holding a pending row for the video. */
async function holding(externalId: string) {
  const learnerId = newId("usr");
  learners.push(learnerId);
  await db.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
  const [row] = await db
    .insert(schema.resources)
    .values({ id: newId("res"), learnerId, provider: "youtube", externalId, url: `https://youtu.be/${externalId}`, title: "t", durationSeconds: 1200 })
    .returning();
  return { learnerId, resource: row! };
}

describe.skipIf(!safe)("saving an understanding", { timeout: 60_000 }, () => {
  it("calls onFirstUnderstood once for a video's first understanding; a copy, a reuse or a ready row calls nothing", async () => {
    const video = `t320-${newId("v")}`;
    const first = await holding(video);
    const racer = await holding(video);
    const later = await holding(video);
    const onFirstUnderstood = vi.fn();

    await saveUnderstanding(first.learnerId, first.resource.id, sampleUnderstanding, "m", { onFirstUnderstood });
    // Another learner's run lost the race: it stores the ready copy instead.
    await saveUnderstanding(racer.learnerId, racer.resource.id, sampleUnderstanding, "m", { onFirstUnderstood });
    // The first learner's row is ready already: nothing is written.
    await saveUnderstanding(first.learnerId, first.resource.id, sampleUnderstanding, "m", { onFirstUnderstood });
    await reuseUnderstanding(later.learnerId, later.resource);

    expect(onFirstUnderstood).toHaveBeenCalledTimes(1);
  });

  it("schedules nothing when no hook is passed (outside a request)", async () => {
    const { learnerId, resource } = await holding(`t320-${newId("v")}`);
    await expect(saveUnderstanding(learnerId, resource.id, sampleUnderstanding, "m")).resolves.toBeUndefined();
  });
});

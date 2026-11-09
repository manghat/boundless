/**
 * Database-backed checks for the Known Video lookup and its evidence, against
 * the dev database only (`DEV_DATABASE_URL`), in transactions that are rolled
 * back. Skipped when it isn't set, never pointed at `DATABASE_URL`, and
 * skipped until the Common Ground migration has been applied there.
 *
 * Inside each transaction the database's own ready videos and Common Ground
 * rows are set aside first; the rollback puts them back.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import type { ResourceSegment, ResourceUnderstanding } from "./schemas";
import { lookupKnownVideos, recordKnownVideoCheck } from "./known-video-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 2, prepare: false, onnotice: () => {} }) : null;
const migrated = sql ? Boolean((await sql`select to_regclass('broadly.common_ground_concepts') is not null as ok`)[0]?.ok) : false;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function rolledBack<T>(fn: (tx: MapDb) => Promise<T>): Promise<T> {
  const db = drizzle(sql!, { schema });
  let out: T | undefined;
  await db
    .transaction(async (tx) => {
      await tx.execute(`update broadly.resources set status = 'failed' where status = 'ready'`);
      await tx.delete(schema.commonGroundConcepts);
      out = await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
  return out!;
}

const MODEL = "embed-now";

/** A unit vector at `cos` to the gap's direction (the first axis), in 768 dimensions. */
function at(cos: number, axis = 1): number[] {
  const v = new Array(768).fill(0);
  v[0] = cos;
  v[axis] = Math.sqrt(1 - cos * cos);
  return v;
}
const GAP = at(1);

type Concept = {
  slug: string;
  role?: "core" | "supporting" | "assumed";
  cos?: number;
  commonIdea?: string;
  model?: string;
  /** Teaching segments covering it, in seconds; defaults to one 60s concept segment. */
  teaching?: { kind: ResourceSegment["kind"]; seconds: number }[];
};
type Video = { externalId: string; level?: ResourceUnderstanding["level"]; durationSeconds?: number; concepts: Concept[] };

/** Ready copies of each video, and a Common Ground row per concept. */
async function seed(tx: MapDb, list: Video[]) {
  const learnerId = newId("usr");
  await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
  for (const v of list) {
    let t = 0;
    const segments: ResourceSegment[] = v.concepts.flatMap((c) =>
      (c.teaching ?? [{ kind: "concept" as const, seconds: 60 }]).map((s) => {
        const seg = { start: t, end: t + s.seconds, title: "x", summary: "x", kind: s.kind, conceptIds: [c.slug], onScreen: null };
        t += s.seconds;
        return seg;
      }),
    );
    const understanding: ResourceUnderstanding = {
      oneLiner: "x",
      summary: "x",
      level: v.level ?? "introductory",
      style: "x",
      concepts: v.concepts.map((c) => ({ id: c.slug, label: c.slug, description: `${c.slug}.`, role: c.role ?? "core" })),
      relations: [],
      segments,
      outcomeCandidates: [],
    };
    await tx.insert(schema.resources).values({
      id: newId("res"),
      learnerId,
      provider: "youtube",
      externalId: v.externalId,
      url: `https://www.youtube.com/watch?v=${v.externalId}`,
      title: `Video ${v.externalId}`,
      durationSeconds: v.durationSeconds ?? 600,
      status: "ready",
      understanding,
      model: "test",
    });
    for (const c of v.concepts) {
      await tx.insert(schema.commonGroundConcepts).values({
        id: newId("cgc"),
        externalId: v.externalId,
        slug: c.slug,
        label: c.slug,
        description: `${c.slug}.`,
        role: c.role ?? "core",
        textHash: "h",
        embedding: at(c.cos ?? 0.1, 2),
        embeddingModel: c.model ?? MODEL,
        commonIdea: c.commonIdea ?? null,
      });
    }
  }
}

const look = (tx: MapDb, over: Partial<Parameters<typeof lookupKnownVideos>[1]> = {}) =>
  lookupKnownVideos(tx, { embedding: GAP, embeddingModel: MODEL, avoid: [], familiarity: "new", ...over });

describe.skipIf(!safe || !migrated)("the Known Video lookup", () => {
  it("finds concepts at or above the floor, and expands each match through its Common Idea", async () => {
    const found = await rolledBack(async (tx) => {
      await seed(tx, [
        { externalId: "hit", concepts: [{ slug: "chain-rule", cos: 0.9, commonIdea: "hit/chain-rule" }] },
        { externalId: "member", concepts: [{ slug: "chain", cos: 0.2, commonIdea: "hit/chain-rule" }] },
        { externalId: "below", concepts: [{ slug: "other", cos: 0.7 }] },
        { externalId: "loner", concepts: [{ slug: "alone", cos: 0.8 }] },
      ]);
      return look(tx);
    });
    expect(found.map((v) => [v.externalId, v.match])).toEqual([
      ["hit", { concept: "hit/chain-rule", commonIdea: "hit/chain-rule" }],
      ["member", { concept: "member/chain", commonIdea: "hit/chain-rule" }],
      ["loner", { concept: "loner/alone", commonIdea: null }],
    ]);
    expect(found[0]).toMatchObject({ provider: "youtube", title: "Video hit", durationSeconds: 600, url: "https://www.youtube.com/watch?v=hit" });
  });

  it("ignores rows embedded by another model", async () => {
    const found = await rolledBack(async (tx) => {
      await seed(tx, [{ externalId: "stale", concepts: [{ slug: "chain-rule", cos: 0.95, model: "embed-old" }] }]);
      return look(tx);
    });
    expect(found).toEqual([]);
  });

  it("keeps only core or supporting concepts that a teaching segment covers, in videos of 75 minutes or less, not avoided", async () => {
    const found = await rolledBack(async (tx) => {
      await seed(tx, [
        { externalId: "assumed", concepts: [{ slug: "a", cos: 0.9, role: "assumed" }] },
        { externalId: "untaught", concepts: [{ slug: "a", cos: 0.9, teaching: [{ kind: "intro", seconds: 60 }] }] },
        { externalId: "long", durationSeconds: 76 * 60, concepts: [{ slug: "a", cos: 0.9 }] },
        { externalId: "attached", concepts: [{ slug: "a", cos: 0.9 }] },
        { externalId: "example", concepts: [{ slug: "a", cos: 0.9, role: "supporting", teaching: [{ kind: "worked-example", seconds: 60 }] }] },
      ]);
      return look(tx, { avoid: ["attached"] });
    });
    expect(found.map((v) => v.externalId)).toEqual(["example"]);
  });

  it("ranks by match strength, then core before supporting, then level fit, then a shorter teaching stretch; one entry per video", async () => {
    const idea = "strong/a";
    const found = await rolledBack(async (tx) => {
      await seed(tx, [
        // Reached through the strong hit's Common Idea, so all share its strength.
        { externalId: "strong", level: "advanced", concepts: [{ slug: "a", cos: 0.95, commonIdea: idea, teaching: [{ kind: "concept", seconds: 300 }] }] },
        { externalId: "supporting", concepts: [{ slug: "a", role: "supporting", commonIdea: idea }] },
        { externalId: "advanced", level: "advanced", concepts: [{ slug: "a", commonIdea: idea, teaching: [{ kind: "concept", seconds: 30 }] }] },
        { externalId: "long-intro", concepts: [{ slug: "a", commonIdea: idea, teaching: [{ kind: "concept", seconds: 400 }] }] },
        { externalId: "short-intro", concepts: [{ slug: "a", commonIdea: idea, teaching: [{ kind: "demonstration", seconds: 90 }] }] },
        // Two matching concepts in one video: one entry, the better one.
        { externalId: "weaker", concepts: [{ slug: "x", cos: 0.8 }, { slug: "y", cos: 0.85 }] },
      ]);
      return look(tx, { familiarity: "heard-of-it" });
    });
    expect(found.map((v) => v.match.concept)).toEqual(["short-intro/a", "long-intro/a", "advanced/a", "strong/a", "supporting/a", "weaker/y"]);
  });
});

describe.skipIf(!safe || !migrated)("Known Video evidence", () => {
  it("adds to the matched concept's tried counter on every check, and to passed when it passes", async () => {
    const row = await rolledBack(async (tx) => {
      await seed(tx, [{ externalId: "vid", concepts: [{ slug: "a", cos: 0.9 }] }]);
      await recordKnownVideoCheck(tx, { externalId: "vid", concept: "vid/a", commonIdea: null, passed: true });
      await recordKnownVideoCheck(tx, { externalId: "vid", concept: "vid/a", commonIdea: null, passed: false });
      const [r] = await tx.select().from(schema.commonGroundConcepts).where(eq(schema.commonGroundConcepts.externalId, "vid"));
      return r;
    });
    expect({ tried: row?.tried, passed: row?.passed }).toEqual({ tried: 2, passed: 1 });
  });
});

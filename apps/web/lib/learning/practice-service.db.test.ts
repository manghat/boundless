/**
 * Practice Sessions through the service, against the dev database only
 * (`DEV_DATABASE_URL`); skipped without it. Each test makes its own learner
 * and deletes it (and so everything of theirs) afterwards.
 */
import { eq } from "drizzle-orm";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { planned, structuredTutor, useTestTutor } from "@/lib/ai/testing";
import type { MapDb } from "./learner-map-store";
import { startPractice } from "./practice";
import { startUntangle } from "./untangle";
import { storeUntangleWrites } from "./untangle-store";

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
  const client = postgres(devUrl, { max: 2, prepare: false, onnotice: () => {} });
  conn.client = client;
  return { ...s, db: drizzle(client, { schema: s }) };
});

const { db } = await import("@/lib/db");
const { getPractice, createStraightPractice } = await import("./practice-service");

const learners: string[] = [];
afterEach(() => useTestTutor(null));
afterAll(async () => {
  if (safe && learners.length) for (const id of learners) await db.delete(schema.user).where(eq(schema.user.id, id));
  await conn.client?.end();
});

const fact = { slug: "positive", statement: "Softmax makes every weight positive.", premises: [], hunch: "?" };
const stop = { key: "softmax", label: "Softmax", definition: "d", why: "It shares attention out.", role: "core" as const, facts: [fact] };

/** A learner with one outcome whose region holds Softmax, taught by an Untangle. */
async function seed() {
  const learnerId = newId("usr");
  learners.push(learnerId);
  await db.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
  const outcomeId = newId("out");
  await db.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
  return { learnerId, outcomeId };
}

describe.skipIf(!safe)("Practice Sessions through the service", { timeout: 60_000 }, () => {
  it("a session idle-closed on its next read still makes the close's offer", async () => {
    const { learnerId, outcomeId } = await seed();
    const untangle = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
    await storeUntangleWrites(db as MapDb, learnerId, untangle, [
      { kind: "join-region", stops: [stop] },
      { kind: "keep-fact", stopKey: "softmax", fact },
    ]);
    const [met] = await db.select({ id: schema.learnerFacts.id }).from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, learnerId));
    const state = startPractice({
      id: newId("prc"),
      outcomeId,
      outcomeLabel: "Explain attention",
      facts: [{ id: met!.id, conceptKey: "softmax", conceptLabel: "Softmax", statement: fact.statement, recent: false }],
    });
    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);
    await db.insert(schema.practiceSessions).values({ id: state.id, learnerId, outcomeId, state, status: state.status, lastActivityAt: threeHoursAgo });
    // Told apart, unaided and sure, a while after it was met: ready for Demonstrated.
    await db.insert(schema.factEvidence).values({
      id: newId("fev"),
      learnerId,
      factId: met!.id,
      outcomeId,
      sessionId: state.id,
      mode: "discrimination",
      verdict: "it",
      gut: "sure",
      hintRung: 0,
      recent: false,
      cameToMindUnprompted: true,
      createdAt: threeHoursAgo,
    });

    const row = await getPractice(learnerId, state.id);

    expect(row.status).toBe("closed");
    expect(row.state.closedIdle).toBe(true);
    expect(row.state.offer).toEqual({ demonstrated: [{ key: "softmax", label: "Softmax", path: "discrimination" }], heldBack: [], anotherPass: [] });
    const events = await db
      .select({ type: schema.learningEvents.type })
      .from(schema.learningEvents)
      .where(eq(schema.learningEvents.learnerId, learnerId));
    expect(events.map((e) => e.type).filter((t) => t.startsWith("Practice")).sort()).toEqual(["PracticeClosedIdle", "PracticeOfferMade"]);
  });

  it("Straight to practice meters its planning against the session it starts", async () => {
    const { learnerId, outcomeId } = await seed();
    structuredTutor({ route: () => ({ stops: planned([stop]) }) });

    const row = await createStraightPractice({ id: learnerId, isOwner: false }, outcomeId);

    const usage = await db.select({ kind: schema.aiUsage.kind, sessionId: schema.aiUsage.sessionId }).from(schema.aiUsage).where(eq(schema.aiUsage.learnerId, learnerId));
    const planning = usage.filter((u) => u.sessionId);
    expect(planning.length).toBeGreaterThan(0);
    expect(planning).toEqual(planning.map(() => ({ kind: "practice", sessionId: row.id })));
    expect(row.state.plan?.map((s) => s.key)).toEqual(["softmax"]);
  });
});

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
import { startPractice, type PracticeState } from "./practice";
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
const { getPractice, createPractice, createStraightPractice, keepPracticeNutshell } = await import("./practice-service");
const { getWholeMap } = await import("./map-service");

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

/** The session with its Nutshell answered and called. */
function readyToKeep(state: PracticeState, verdict: "it" | "notquite"): PracticeState {
  const at = state.facts.length - 1;
  const items = state.facts.map((f, i): PracticeState["items"][number] => ({
    factIds: i === at ? [f.id, ...(f.with ?? []).map((g) => g.id)] : [f.id],
    mode: f.mode ?? "recall",
    problem: { question: "Q?", hints: [] },
    rung: 0,
    answer: { answer: "Shares that add to one.", thinking: "", gut: null, dontKnow: false },
    judgement: { verdict, held: [], missing: [], creditedMove: null, misconception: null, reply: "r" },
  }));
  return { ...state, status: "closed", items };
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

  it("sets a Nutshell last on a concept whose met Facts have landed, once, and keeps only one that landed", async () => {
    const { learnerId, outcomeId } = await seed();
    const second = { ...fact, slug: "sum", statement: "Softmax weights add up to one." };
    const untangle = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
    await storeUntangleWrites(db as MapDb, learnerId, untangle, [
      { kind: "join-region", stops: [{ ...stop, facts: [fact, second] }] },
      { kind: "keep-fact", stopKey: "softmax", fact },
      { kind: "keep-fact", stopKey: "softmax", fact: second },
    ]);
    const facts = await db.select({ id: schema.learnerFacts.id }).from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, learnerId));
    expect(facts).toHaveLength(2);
    const evidence = (factId: string) => ({ id: newId("fev"), learnerId, factId, outcomeId, sessionId: "earlier", mode: "recall" as const, verdict: "it" as const, gut: "sure" as const, hintRung: 0, recent: false, cameToMindUnprompted: true });
    await db.insert(schema.factEvidence).values(facts.map((f) => evidence(f.id)));

    const row = await createPractice(learnerId, outcomeId, []);
    const slot = row.state.facts.at(-1)!;
    expect(slot.mode).toBe("nutshell");
    expect(row.state.facts.filter((f) => f.mode === "nutshell")).toHaveLength(1);
    expect([slot.id, ...(slot.with ?? []).map((f) => f.id)].sort()).toEqual(facts.map((f) => f.id).sort());

    await db.update(schema.practiceSessions).set({ state: readyToKeep(row.state, "notquite") }).where(eq(schema.practiceSessions.id, row.id));
    await expect(keepPracticeNutshell(learnerId, row.id)).rejects.toMatchObject({ status: 400 });

    await db.update(schema.practiceSessions).set({ state: readyToKeep(row.state, "it") }).where(eq(schema.practiceSessions.id, row.id));
    await expect(keepPracticeNutshell(newId("usr"), row.id)).rejects.toMatchObject({ status: 404 });
    await keepPracticeNutshell(learnerId, row.id, "Words the client sent");
    await keepPracticeNutshell(learnerId, row.id);
    const whole = await getWholeMap(learnerId);
    expect(whole.concepts.find((c) => c.key === "softmax")?.nutshell).toEqual({ text: "Shares that add to one.", worthAnotherLook: false });
    const kept = await db.select({ type: schema.learningEvents.type }).from(schema.learningEvents).where(eq(schema.learningEvents.learnerId, learnerId));
    expect(kept.filter((e) => e.type === "NutshellKept")).toHaveLength(1);

    // Kept: the concept isn't asked again.
    const next = await createPractice(learnerId, outcomeId, []);
    expect(next.state.facts.some((f) => f.mode === "nutshell")).toBe(false);
  });

  it("plants a wrong idea the learner has moved past on the Fact, once a session, and never one still open", async () => {
    const { learnerId, outcomeId } = await seed();
    const second = { ...fact, slug: "sum", statement: "Softmax weights add up to one." };
    const untangle = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
    await storeUntangleWrites(db as MapDb, learnerId, untangle, [
      { kind: "join-region", stops: [{ ...stop, facts: [fact, second] }] },
      { kind: "keep-fact", stopKey: "softmax", fact },
      { kind: "keep-fact", stopKey: "softmax", fact: second },
    ]);
    const facts = await db.select({ id: schema.learnerFacts.id }).from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, learnerId));
    const answer = (factId: string, minutes: number, patch: { verdict: "it" | "notquite"; misconception?: string; cameToMindUnprompted?: boolean }) => ({
      id: newId("fev"),
      learnerId,
      outcomeId,
      sessionId: "earlier",
      hintRung: 0,
      recent: false,
      factId,
      mode: "recall" as const,
      cameToMindUnprompted: false,
      createdAt: new Date(Date.now() - (100 - minutes) * 60_000),
      ...patch,
    });
    const idea = (id: string) => `old idea ${facts.findIndex((f) => f.id === id)}`;
    // An Edge Finding pick is recorded apart, and is never planted.
    const edgePick = (f: { id: string }) => ({ ...answer(f.id, 20, { verdict: "notquite" }), diagnostic: true, wrongIdea: "an edge pick" });
    await db.insert(schema.factEvidence).values(facts.flatMap((f, i) => [answer(f.id, i, { verdict: "notquite", misconception: idea(f.id) }), answer(f.id, 10 + i, { verdict: "it", cameToMindUnprompted: true }), edgePick(f)]));

    const moved = await createPractice(learnerId, outcomeId, []);
    const planted = moved.state.facts.filter((f) => f.mode === "mistake");
    expect(planted).toHaveLength(1);
    expect(planted[0]!.plant).toBe(idea(planted[0]!.id));

    // Its idea comes back and stays open: that Fact can't take the problem, and the other Fact does.
    await db.insert(schema.factEvidence).values(answer(planted[0]!.id, 50, { verdict: "it", misconception: idea(planted[0]!.id), cameToMindUnprompted: true }));
    const reopened = await createPractice(learnerId, outcomeId, []);
    expect(reopened.state.facts.filter((f) => f.mode === "mistake").map((f) => f.id)).toEqual(facts.map((f) => f.id).filter((id) => id !== planted[0]!.id));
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

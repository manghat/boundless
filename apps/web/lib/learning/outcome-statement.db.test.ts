/**
 * Outcome Statement versions through the service, against the dev database
 * only (`DEV_DATABASE_URL`); skipped without it. Each test makes its own
 * learner and deletes it (and so everything of theirs) afterwards.
 */
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { samplePlan, sampleUnderstanding, sampleVideoId } from "./fixtures";
import { capabilityOf, planIsStale, type StatementParts } from "./outcome-statement";
import { confirmPayload, reduce, startArticulation, type ArticulationEvent } from "./articulation";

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
const { getOutcome, getOutcomeWorkspace, openOutcome, refineOutcome, savePlan } = await import("./service");

const learners: string[] = [];
afterAll(async () => {
  if (safe && learners.length) for (const id of learners) await db.delete(schema.user).where(eq(schema.user.id, id));
  await conn.client?.end();
});

const parts: StatementParts = {
  capability: "Explain how a neural network turns pixels into a digit guess",
  shownBy: "I walk a friend through one digit, layer by layer",
  kind: "understand",
  kindSource: "inferred",
  entry: "candidate",
};

async function learnerWithVideo() {
  const learnerId = newId("usr");
  learners.push(learnerId);
  await db.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
  const resourceId = newId("res");
  await db.insert(schema.resources).values({
    id: resourceId,
    learnerId,
    provider: "youtube",
    externalId: sampleVideoId,
    url: `https://www.youtube.com/watch?v=${sampleVideoId}`,
    title: "But what is a neural network?",
    status: "ready",
    understanding: sampleUnderstanding,
  });
  return { learnerId, resourceId };
}

const stale = async (learnerId: string, outcomeId: string) => {
  const ws = await getOutcomeWorkspace(learnerId, outcomeId);
  return planIsStale(ws.attachments[0]!, ws.outcome);
};

describe.skipIf(!safe)("Outcome Statement versions", { timeout: 240_000 }, () => {
  it("opening an outcome with parts saves version 1, with its purpose, and readers take the capability", async () => {
    const { learnerId, resourceId } = await learnerWithVideo();
    const { outcomeId } = await openOutcome(learnerId, {
      resourceId,
      label: "get neural nets",
      origin: null,
      calibration: { familiarity: "new" },
      statement: parts,
      purpose: { option: "curiosity" },
    });
    const outcome = await getOutcome(learnerId, outcomeId);
    expect(outcome.statement).toMatchObject({ version: 1, capability: parts.capability, shownBy: parts.shownBy, kind: "understand", kindSource: "inferred", entry: "candidate" });
    expect(outcome.purpose).toEqual({ option: "curiosity" });
    expect(capabilityOf(outcome)).toBe(parts.capability);
  });

  it("a goal-first confirm opens the outcome with its parts and records OutcomeStatementConfirmed, flags only", async () => {
    const { learnerId } = await learnerWithVideo();
    const confirm = { entry: "goal" as const, purpose: "own-words" as const, shownBy: "draft" as const, levelSource: "inferred" as const, reflection: "not-quite" as const, notQuitePart: "shownBy" as const, kindTension: "none" as const, headlineEdited: false, secondsToConfirm: 18 };
    const { outcomeId, attachmentId } = await openOutcome(learnerId, {
      resourceId: null,
      label: "learn React",
      origin: null,
      calibration: { familiarity: "heard-of-it" },
      statement: { capability: "Build a small React app that fetches live data", shownBy: "building one that fetches live data, no tutorial", kind: "create", kindSource: "inferred", entry: "goal" },
      purpose: { words: "I'm switching teams" },
      confirm,
    });
    expect(attachmentId).toBeNull();
    const outcome = await getOutcome(learnerId, outcomeId);
    expect(outcome.label).toBe("learn React");
    expect(outcome.statement).toMatchObject({ version: 1, entry: "goal", kind: "create" });
    const events = await db.select().from(schema.learningEvents).where(eq(schema.learningEvents.outcomeId, outcomeId));
    const confirmed = events.filter((e) => e.type === "OutcomeStatementConfirmed");
    expect(confirmed).toHaveLength(1);
    expect(confirmed[0]!.payload).toEqual({ ...confirm, class: "engaged" });
    expect(JSON.stringify(confirmed[0]!.payload)).not.toMatch(/React|switching/);
  });

  it("a kind-first confirm stores the kind as chosen, and the confirm event's entry is kind-first", async () => {
    const { learnerId } = await learnerWithVideo();
    let state = startArticulation({ at: 0, startingPoint: "new" });
    const events: ArticulationEvent[] = [
      { type: "kind-chosen", kind: "create", words: "learn React" },
      { type: "purpose", purpose: { option: "for-work" } },
      { type: "drafted", request: 1, reply: { drafts: [{ shownBy: "building a small app that fetches live data", capability: "Build a small React app that fetches live data", bloom: "create" }, { shownBy: "explaining re-renders to a teammate", capability: "Explain when a component re-renders", bloom: "understand" }], oneKind: null } },
      { type: "shown-by-picked", index: 1 },
      { type: "thats-it", at: 9_000 },
    ];
    for (const e of events) state = reduce(state, e).state;
    const { outcomeId } = await openOutcome(learnerId, confirmPayload(state));
    const outcome = await getOutcome(learnerId, outcomeId);
    expect(outcome.statement).toMatchObject({ version: 1, entry: "kind-first", kind: "create", kindSource: "chosen", capability: "Build a small React app that fetches live data" });
    const rows = await db.select().from(schema.learningEvents).where(eq(schema.learningEvents.outcomeId, outcomeId));
    const confirmed = rows.filter((e) => e.type === "OutcomeStatementConfirmed");
    expect(confirmed).toHaveLength(1);
    expect(confirmed[0]!.payload).toMatchObject({ entry: "kind-first", levelSource: "chosen" });
  });

  it("opening without parts is a legacy outcome, read by its label", async () => {
    const { learnerId } = await learnerWithVideo();
    const { outcomeId } = await openOutcome(learnerId, { resourceId: null, label: "Explain attention", origin: null, calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
    const outcome = await getOutcome(learnerId, outcomeId);
    expect(outcome.statement).toBeNull();
    expect(capabilityOf(outcome)).toBe("Explain attention");
  });

  it("a plan records its version; rewording and purpose never stale it, new parts do", async () => {
    const { learnerId, resourceId } = await learnerWithVideo();
    const { outcomeId, attachmentId } = await openOutcome(learnerId, { resourceId, label: "get neural nets", origin: null, calibration: { familiarity: "new" }, statement: parts });
    await savePlan(learnerId, attachmentId!, samplePlan);
    const [att] = await db.select().from(schema.attachments).where(eq(schema.attachments.id, attachmentId!));
    expect(att!.planStatementId).toBe((await getOutcome(learnerId, outcomeId)).statement!.id);
    expect(await stale(learnerId, outcomeId)).toBe(false);

    await refineOutcome(learnerId, outcomeId, { label: "properly get neural nets" });
    await refineOutcome(learnerId, outcomeId, { purpose: { words: "I'm switching teams" } });
    expect(await stale(learnerId, outcomeId)).toBe(false);
    const reworded = await getOutcome(learnerId, outcomeId);
    expect(reworded.label).toBe("properly get neural nets");
    expect(reworded.statement!.version).toBe(1);

    await refineOutcome(learnerId, outcomeId, { statement: { ...parts, shownBy: "I build a tiny one that reads my own handwriting", kind: "create" } });
    const refined = await getOutcome(learnerId, outcomeId);
    expect(refined.statement).toMatchObject({ version: 2, entry: "refinement", kind: "create" });
    expect(await stale(learnerId, outcomeId)).toBe(true);
  });

  it("a legacy outcome's plan still goes stale on new wording", async () => {
    const { learnerId, resourceId } = await learnerWithVideo();
    const { outcomeId, attachmentId } = await openOutcome(learnerId, { resourceId, label: "Explain a forward pass", origin: null, calibration: { familiarity: "new" } });
    await savePlan(learnerId, attachmentId!, samplePlan);
    expect(await stale(learnerId, outcomeId)).toBe(false);
    await refineOutcome(learnerId, outcomeId, { label: "Explain backprop instead" });
    expect(await stale(learnerId, outcomeId)).toBe(true);
  });
});

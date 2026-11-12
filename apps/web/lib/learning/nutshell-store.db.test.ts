/**
 * Nutshells stored, against the dev database only (`DEV_DATABASE_URL`);
 * skipped without it. Each test makes its own learner and deletes it (and so
 * everything of theirs) afterwards.
 */
import { and, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { judgeSameIdea } from "./same-idea-store";
import { loadLearnerMapView, storeLearnerMapWrite, type MapDb } from "./learner-map-store";
import { loadConceptNutshells, storeKeptNutshell, storeNutshellBroughtBack, storeNutshellEdit, storeNutshellRemoved } from "./nutshell-store";
import { regionOf } from "./learner-map-read";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const client = safe ? postgres(url!, { max: 2, prepare: false, onnotice: () => {} }) : null;
const db = (client ? drizzle(client, { schema }) : {}) as unknown as MapDb;

const learners: string[] = [];
afterAll(async () => {
  if (safe) for (const id of learners) await db.delete(schema.user).where(eq(schema.user.id, id));
  await client?.end();
}, 60_000);

async function seed() {
  const learnerId = newId("usr");
  learners.push(learnerId);
  await db.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
  const concept = async (key: string) => {
    const id = newId("con");
    await db.insert(schema.learnerConcepts).values({ id, learnerId, key, label: key, definition: "Broadly's wording.", source: { kind: "migration", outcomeId: "o", nodeId: key } });
    return id;
  };
  const practiceId = newId("prc");
  await db.insert(schema.practiceSessions).values({ id: practiceId, learnerId, outcomeId: null, status: "closed", state: { id: practiceId, outcomeId: null, outcomeLabel: "x", status: "closed", facts: [], items: [], moment: null, stoppedFor: null } });
  return { learnerId, concept, practiceId };
}

const events = async (learnerId: string) =>
  (await db.select({ type: schema.learningEvents.type }).from(schema.learningEvents).where(and(eq(schema.learningEvents.learnerId, learnerId), inArray(schema.learningEvents.type, ["NutshellKept", "NutshellEdited", "NutshellRemoved", "NutshellBroughtBack"])))).map((e) => e.type).sort();

const rowsOf = (learnerId: string) => db.select().from(schema.conceptNutshells).where(eq(schema.conceptNutshells.learnerId, learnerId));

describe.skipIf(!safe)("Nutshells, stored", { timeout: 60_000 }, () => {
  it("keeps, edits as written, removes softly and brings back, logging each", async () => {
    const { learnerId, concept, practiceId } = await seed();
    const c = await concept("attention");
    await storeKeptNutshell(db, learnerId, { conceptId: c, text: "First words.", practiceId });
    expect(await storeNutshellEdit(db, learnerId, c, "My better words.")).toBe(true);
    expect((await loadConceptNutshells(db, learnerId))[c]).toEqual({ nutshell: { text: "My better words.", worthAnotherLook: false }, canBringBack: false });
    expect((await rowsOf(learnerId))[0]?.practiceSessionId).toBe(practiceId);

    expect(await storeNutshellRemoved(db, learnerId, c)).toBe(true);
    expect((await loadConceptNutshells(db, learnerId))[c]).toEqual({ nutshell: null, canBringBack: true });
    expect(await storeNutshellEdit(db, learnerId, c, "Not while removed.")).toBe(false);

    expect(await storeNutshellBroughtBack(db, learnerId, c)).toBe(true);
    expect((await loadConceptNutshells(db, learnerId))[c]?.nutshell?.text).toBe("My better words.");
    expect(await events(learnerId)).toEqual(["NutshellBroughtBack", "NutshellEdited", "NutshellKept", "NutshellRemoved"]);
  });

  it("replaces a removed one when a new one is kept, and the way back goes", async () => {
    const { learnerId, concept, practiceId } = await seed();
    const c = await concept("attention");
    await storeKeptNutshell(db, learnerId, { conceptId: c, text: "Old.", practiceId });
    await storeNutshellRemoved(db, learnerId, c);
    await storeKeptNutshell(db, learnerId, { conceptId: c, text: "New.", practiceId });
    expect((await loadConceptNutshells(db, learnerId))[c]).toEqual({ nutshell: { text: "New.", worthAnotherLook: false }, canBringBack: false });
    expect(await rowsOf(learnerId)).toHaveLength(1);
  });

  it("is scoped to the learner", async () => {
    const mine = await seed();
    const theirs = await seed();
    const c = await mine.concept("attention");
    await storeKeptNutshell(db, mine.learnerId, { conceptId: c, text: "Mine.", practiceId: mine.practiceId });
    expect(await storeNutshellEdit(db, theirs.learnerId, c, "Theirs.")).toBe(false);
    expect(await storeNutshellRemoved(db, theirs.learnerId, c)).toBe(false);
    expect((await loadConceptNutshells(db, mine.learnerId))[c]?.nutshell?.text).toBe("Mine.");
  });

  it("keeps both rows through a Same Idea merge and its undo", async () => {
    const { learnerId, concept, practiceId } = await seed();
    const a = await concept("attention");
    const b = await concept("attention-mechanism");
    await storeKeptNutshell(db, learnerId, { conceptId: a, text: "A's words.", practiceId });
    await storeKeptNutshell(db, learnerId, { conceptId: b, text: "B's words.", practiceId });

    await judgeSameIdea(db, learnerId, { aId: a, bId: b, verdict: "same" });
    const merged = await loadLearnerMapView(db, learnerId);
    const canonical = merged.concepts.find((c) => c.id === a || c.id === b)!.id;
    expect(Object.keys(merged.nutshells ?? {})).toEqual([canonical]);
    expect(merged.nutshells?.[canonical]?.nutshell?.text).toBe(canonical === a ? "A's words." : "B's words.");
    expect(await rowsOf(learnerId)).toHaveLength(2);

    await judgeSameIdea(db, learnerId, { aId: a, bId: b, verdict: "unsure" });
    const undone = await loadLearnerMapView(db, learnerId);
    expect(undone.nutshells?.[a]?.nutshell?.text).toBe("A's words.");
    expect(undone.nutshells?.[b]?.nutshell?.text).toBe("B's words.");
  });

  it("isn't touched by regenerating the map, and reads through a region", async () => {
    const { learnerId, concept, practiceId } = await seed();
    const c = await concept("attention");
    const outcomeId = newId("out");
    await db.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
    await storeKeptNutshell(db, learnerId, { conceptId: c, text: "Mine.", practiceId });
    const link = { id: newId("lnk"), outcomeId, conceptId: c, role: "core" as const, coverage: "covered" as const, wording: "w", bloom: "understand" as const, attachmentId: null };
    // The same write a new plan makes: the key already stored keeps its row.
    const again = { id: newId("con"), key: "attention", label: "Attention again", definition: "New wording.", source: { kind: "migration" as const, outcomeId, nodeId: "attention" } };
    for (let i = 0; i < 2; i++) await storeLearnerMapWrite(db, learnerId, { concepts: [again], edges: [], facts: [], chains: [], links: [{ ...link, id: newId("lnk") }], log: [] }, outcomeId);
    const region = regionOf(await loadLearnerMapView(db, learnerId), { id: outcomeId, label: "Explain attention", plans: [] });
    expect(region.nutshells.attention).toEqual({ conceptId: c, nutshell: { text: "Mine.", worthAnotherLook: false }, canBringBack: false });
  });
});

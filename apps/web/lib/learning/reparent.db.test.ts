/**
 * A guest who signs in with Google keeps their Learning Map. Against the dev
 * database only (`DEV_DATABASE_URL`), rolled back; skipped without it.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { reparentGuest } from "./reparent";
import { startUntangle } from "./untangle";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

const source = { kind: "migration" as const, outcomeId: "x", nodeId: "x" };

async function learner(tx: MapDb) {
  const id = newId("usr");
  await tx.insert(schema.user).values({ id, name: "T", email: `${id}@example.test` });
  return id;
}

async function concept(tx: MapDb, learnerId: string, key: string) {
  const id = newId("con");
  await tx.insert(schema.learnerConcepts).values({ id, learnerId, key, label: key, definition: null, source });
  return id;
}

describe.skipIf(!safe)("guest's Learning Map on signing in", () => {
  it("moves to the account; concepts the account already holds keep the account's copy and its Progress State", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const guest = await learner(tx);
        const acct = await learner(tx);
        const shared = { guest: await concept(tx, guest, "chain-rule"), acct: await concept(tx, acct, "chain-rule") };
        const own = await concept(tx, guest, "derivative");
        await tx.insert(schema.progressStates).values([
          { id: newId("pst"), learnerId: guest, conceptId: shared.guest, state: "engaged" },
          { id: newId("pst"), learnerId: acct, conceptId: shared.acct, state: "demonstrated" },
          { id: newId("pst"), learnerId: guest, conceptId: own, state: "engaged" },
        ]);
        await tx.insert(schema.conceptEdges).values({ id: newId("edg"), learnerId: guest, fromConceptId: own, toConceptId: shared.guest, type: "prerequisite", source });
        const resourceId = newId("res");
        await tx.insert(schema.resources).values({ id: resourceId, learnerId: guest, provider: "youtube", externalId: newId("yt"), url: "u", title: "t" });
        await tx.insert(schema.watchedMarks).values({ id: newId("wch"), learnerId: guest, conceptId: shared.guest, resourceId, segmentIndex: 0 });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId: guest, label: "o", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        await tx.insert(schema.outcomeConcepts).values({ id: newId("lnk"), outcomeId, conceptId: shared.guest, role: "core", coverage: "covered", wording: "w", bloom: "understand" });
        const fact = newId("fct");
        await tx.insert(schema.learnerFacts).values({ id: fact, learnerId: guest, conceptId: shared.guest, key: "chain-rule#statement", statement: "s", source });
        await tx.insert(schema.factDueDates).values({ id: newId("due"), learnerId: guest, factId: fact, round: 1, dueAt: new Date(), source });
        const followUp = newId("fup");
        await tx.insert(schema.followUps).values({ id: followUp, learnerId: guest, outcomeId, nodeId: "chain-rule", round: 1, dueAt: new Date() });
        const untangleId = newId("unt");
        const state = startUntangle({ id: untangleId, outcomeId, outcomeLabel: "o", held: {}, known: [] });
        await tx.insert(schema.untangles).values({ id: untangleId, learnerId: guest, outcomeId, state, status: state.status });
        await tx.insert(schema.factEvidence).values({ id: newId("fev"), learnerId: guest, factId: fact, outcomeId, sessionId: untangleId, mode: "recall", verdict: "it", recent: true, cameToMindUnprompted: false });

        // What onLinkAccount does, then Better Auth deletes the guest.
        await reparentGuest(tx, guest, acct);
        await tx.delete(schema.user).where(eq(schema.user.id, guest));

        const concepts = await tx.select().from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, acct));
        const progress = await tx.select().from(schema.progressStates).where(eq(schema.progressStates.learnerId, acct));
        const keyOf = (id: string) => concepts.find((c) => c.id === id)?.key;
        seen = {
          concepts: concepts.map((c) => c.key).sort(),
          progress: progress.map((p) => [keyOf(p.conceptId), p.state]).sort(),
          edges: (await tx.select().from(schema.conceptEdges).where(eq(schema.conceptEdges.learnerId, acct))).map((e) => [keyOf(e.fromConceptId), keyOf(e.toConceptId)]),
          watched: (await tx.select().from(schema.watchedMarks).where(eq(schema.watchedMarks.learnerId, acct))).map((m) => keyOf(m.conceptId)),
          links: (await tx.select().from(schema.outcomeConcepts).where(eq(schema.outcomeConcepts.outcomeId, outcomeId))).map((l) => keyOf(l.conceptId)),
          facts: (await tx.select().from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, acct))).map((f) => [f.key, keyOf(f.conceptId)]),
          due: (await tx.select().from(schema.factDueDates).where(eq(schema.factDueDates.learnerId, acct))).length,
          followUps: (await tx.select().from(schema.followUps).where(eq(schema.followUps.id, followUp))).map((f) => f.learnerId === acct),
          untangles: (await tx.select().from(schema.untangles).where(eq(schema.untangles.learnerId, acct))).length,
          evidence: (await tx.select({ key: schema.learnerFacts.key }).from(schema.factEvidence).innerJoin(schema.learnerFacts, eq(schema.learnerFacts.id, schema.factEvidence.factId)).where(eq(schema.factEvidence.learnerId, acct))).map((e) => e.key),
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({
      concepts: ["chain-rule", "derivative"],
      // The account's own state for a concept it already held wins.
      progress: [
        ["chain-rule", "demonstrated"],
        ["derivative", "engaged"],
      ],
      edges: [["derivative", "chain-rule"]],
      watched: ["chain-rule"],
      links: ["chain-rule"],
      facts: [["chain-rule#statement", "chain-rule"]],
      due: 1,
      followUps: [true],
      untangles: 1,
      evidence: ["chain-rule#statement"],
    });
  }, 60_000);

  it("brings the guest's spent allowance along, and a Same Idea verdict the account already gave isn't doubled", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const guest = await learner(tx);
        const acct = await learner(tx);
        const a = { guest: await concept(tx, guest, "softmax"), acct: await concept(tx, acct, "softmax") };
        const b = { guest: await concept(tx, guest, "argmax"), acct: await concept(tx, acct, "argmax") };
        const c = await concept(tx, guest, "temperature");
        await tx.insert(schema.aiUsage).values({ id: newId("aiu"), learnerId: guest, kind: "untangle", inputTokens: 100, outputTokens: 50 });
        await tx.insert(schema.mapIdentityVerdicts).values([
          { id: newId("idv"), learnerId: acct, kind: "concept", aId: a.acct, bId: b.acct, verdict: "different", by: "learner" },
          { id: newId("idv"), learnerId: guest, kind: "concept", aId: a.guest, bId: b.guest, verdict: "different", by: "learner" },
          { id: newId("idv"), learnerId: guest, kind: "concept", aId: a.guest, bId: c, verdict: "different", by: "model" },
        ]);

        await reparentGuest(tx, guest, acct);
        await tx.delete(schema.user).where(eq(schema.user.id, guest));

        const verdicts = await tx.select().from(schema.mapIdentityVerdicts).where(eq(schema.mapIdentityVerdicts.learnerId, acct));
        seen = {
          usage: (await tx.select().from(schema.aiUsage).where(eq(schema.aiUsage.learnerId, acct))).map((u) => [u.kind, u.inputTokens]),
          verdicts: verdicts.map((v) => [v.aId === a.acct, v.bId === b.acct || v.bId === c, v.by]).sort(),
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({
      usage: [["untangle", 100]],
      verdicts: [
        [true, true, "learner"],
        [true, true, "model"],
      ],
    });
  }, 60_000);

  it("keeps the account's copy of a video both hold, its Nutshell and its Learner Context, and moves the guest's outcome onto that video", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const guest = await learner(tx);
        const acct = await learner(tx);
        const video = newId("yt");
        const res = { guest: newId("res"), acct: newId("res") };
        await tx.insert(schema.resources).values([
          { id: res.guest, learnerId: guest, provider: "youtube", externalId: video, url: "u", title: "t" },
          { id: res.acct, learnerId: acct, provider: "youtube", externalId: video, url: "u", title: "t" },
        ]);
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId: guest, label: "o", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        await tx.insert(schema.attachments).values({ id: newId("att"), outcomeId, resourceId: res.guest });
        const shared = { guest: await concept(tx, guest, "entropy"), acct: await concept(tx, acct, "entropy") };
        const own = await concept(tx, guest, "microstate");
        await tx.insert(schema.watchedMarks).values({ id: newId("wch"), learnerId: guest, conceptId: shared.guest, resourceId: res.guest, segmentIndex: 2 });
        await tx.insert(schema.conceptNutshells).values([
          { id: newId("nut"), learnerId: guest, conceptId: shared.guest, text: "guest words" },
          { id: newId("nut"), learnerId: acct, conceptId: shared.acct, text: "account words" },
          { id: newId("nut"), learnerId: guest, conceptId: own, text: "only the guest's" },
        ]);
        await tx.insert(schema.learnerContext).values([
          { learnerId: guest, text: "guest context" },
          { learnerId: acct, text: "account context" },
        ]);

        await reparentGuest(tx, guest, acct);
        await tx.delete(schema.user).where(eq(schema.user.id, guest));

        seen = {
          videos: (await tx.select().from(schema.resources).where(eq(schema.resources.learnerId, acct))).map((r) => r.id === res.acct),
          attachedTo: (await tx.select().from(schema.attachments).where(eq(schema.attachments.outcomeId, outcomeId))).map((a) => a.resourceId === res.acct),
          watched: (await tx.select().from(schema.watchedMarks).where(eq(schema.watchedMarks.learnerId, acct))).map((m) => [m.resourceId === res.acct, m.conceptId === shared.acct]),
          nutshells: (await tx.select().from(schema.conceptNutshells).where(eq(schema.conceptNutshells.learnerId, acct))).map((n) => n.text).sort(),
          context: (await tx.select().from(schema.learnerContext).where(eq(schema.learnerContext.learnerId, acct))).map((c) => c.text),
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({
      videos: [true],
      attachedTo: [true],
      watched: [[true, true]],
      nutshells: ["account words", "only the guest's"],
      context: ["account context"],
    });
  }, 60_000);
});

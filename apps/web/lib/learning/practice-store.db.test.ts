/**
 * What a Practice Session reads and stores. Against the dev database only
 * (`DEV_DATABASE_URL`), rolled back; skipped without it.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { practiceEligible } from "./learner-map-practice";
import type { MapDb } from "./learner-map-store";
import { pickFacts, startPractice } from "./practice";
import { loadBarEvidence, loadPracticeCandidates, savePracticeState, storeConversationEvidence, storePracticeWrites } from "./practice-store";
import { startUntangle } from "./untangle";
import { storeUntangleWrites } from "./untangle-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

const fact = { slug: "positive", statement: "Softmax makes every weight positive.", premises: [], hunch: "?" };
const stop = { key: "softmax", label: "Softmax", definition: "d", why: "It shares attention out.", role: "core" as const, facts: [fact] };

describe.skipIf(!safe)("storing a Practice Session", () => {
  it("sets a Fact an Untangle taught, writes evidence on it, and saves only on the revision it read", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const untangle = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        await storeUntangleWrites(tx as MapDb, learnerId, untangle, [
          { kind: "join-region", stops: [stop] },
          { kind: "keep-fact", stopKey: "softmax", fact },
        ]);
        const [concept] = await tx.select({ id: schema.learnerConcepts.id }).from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, learnerId));

        const candidates = await loadPracticeCandidates(tx as MapDb, learnerId);
        const region = { nodes: [{ id: "softmax", label: "Softmax", description: "", role: "core" as const, bloom: "understand" as const, coverage: "covered" as const }], conceptIds: { softmax: concept!.id } };
        const facts = pickFacts(practiceEligible(region, [], candidates.facts, candidates.marks), candidates.evidence, new Date());
        const state = startPractice({ id: newId("prc"), outcomeId, outcomeLabel: "Explain attention", facts });
        await tx.insert(schema.practiceSessions).values({ id: state.id, learnerId, outcomeId, state, status: state.status });

        await storePracticeWrites(tx as MapDb, learnerId, state, [
          {
            kind: "write-evidence",
            evidence: { factId: facts[0]!.id, outcomeId, mode: "recall", verdict: "it", gut: "sure", hintRung: 1, recent: true, cameToMindUnprompted: false, coldStart: false, misconception: null },
          },
        ]);
        const first = await savePracticeState(tx as MapDb, learnerId, { id: state.id, rev: 0 }, state);
        const stale = await savePracticeState(tx as MapDb, learnerId, { id: state.id, rev: 0 }, state);
        const evidence = await tx
          .select({ statement: schema.learnerFacts.statement, verdict: schema.factEvidence.verdict, hintRung: schema.factEvidence.hintRung, sessionId: schema.factEvidence.sessionId })
          .from(schema.factEvidence)
          .innerJoin(schema.learnerFacts, eq(schema.learnerFacts.id, schema.factEvidence.factId))
          .where(eq(schema.factEvidence.learnerId, learnerId));
        const progress = await tx.select().from(schema.progressStates).where(eq(schema.progressStates.learnerId, learnerId));
        seen = { picked: facts.map((f) => ({ statement: f.statement, recent: f.recent })), evidence: evidence.map((e) => ({ ...e, sessionId: e.sessionId === state.id })), progress: progress.length, first, stale };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({
      // Taught just now: met, and recent.
      picked: [{ statement: "Softmax makes every weight positive.", recent: true }],
      evidence: [{ statement: "Softmax makes every weight positive.", verdict: "it", hintRung: 1, sessionId: true }],
      // Practice writes evidence; it never moves Progress State.
      progress: 0,
      first: true,
      stale: false,
    });
  }, 60_000);

  it("reads back practice and conversation answers alike, with their concept, for the Demonstrated bar", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const untangle = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        await storeUntangleWrites(tx as MapDb, learnerId, untangle, [
          { kind: "join-region", stops: [stop] },
          { kind: "keep-fact", stopKey: "softmax", fact },
        ]);
        const [concept] = await tx.select({ id: schema.learnerConcepts.id }).from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, learnerId));
        const [f] = await tx.select({ id: schema.learnerFacts.id }).from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, learnerId));
        const state = startPractice({ id: newId("prc"), outcomeId, outcomeLabel: "Explain attention", facts: [] });
        await storePracticeWrites(tx as MapDb, learnerId, state, [
          { kind: "write-evidence", evidence: { factId: f!.id, outcomeId, mode: "composition", verdict: "it", gut: "think-so", hintRung: 2, recent: false, cameToMindUnprompted: false, coldStart: false, misconception: null } },
        ]);
        await storeConversationEvidence(tx as MapDb, learnerId, {
          outcomeId,
          evidenceId: "evd_1",
          answers: [{ factId: f!.id, mode: "recall", verdict: "notquite", gut: null, hintRung: 0, recent: false, misconception: "Weights can go negative" }],
        });
        const rows = await loadBarEvidence(tx as MapDb, learnerId);
        seen = rows
          .map(({ at, conceptId, factId, ...r }) => ({ ...r, ownConcept: conceptId === concept!.id, ownFact: factId === f!.id, dated: typeof at === "string" }))
          .sort((a, b) => a.mode.localeCompare(b.mode));
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual([
      { mode: "composition", verdict: "it", gut: "think-so", hintRung: 2, recent: false, misconception: null, sessionId: expect.stringMatching(/^prc_/), ownConcept: true, ownFact: true, dated: true, diagnostic: false },
      { mode: "recall", verdict: "notquite", gut: null, hintRung: 0, recent: false, misconception: "Weights can go negative", sessionId: "evd_1", ownConcept: true, ownFact: true, dated: true, diagnostic: false },
    ]);
  }, 60_000);

  it("never reads Move on anyway as an answer: not for practice's candidates, nor for the Demonstrated bar", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const untangle = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        const evidence = { factSlug: "positive", stopKey: "softmax", outcomeId, mode: "recall" as const, gut: null, hintRung: 0 as const, recent: true, cameToMindUnprompted: false, misconception: null };
        await storeUntangleWrites(tx as MapDb, learnerId, untangle, [
          { kind: "join-region", stops: [stop] },
          { kind: "keep-fact", stopKey: "softmax", fact },
          { kind: "write-evidence", evidence: { ...evidence, verdict: "partly" } },
          { kind: "write-evidence", evidence: { ...evidence, verdict: "edge", movedOn: true } },
        ]);
        const candidates = await loadPracticeCandidates(tx as MapDb, learnerId);
        const bar = await loadBarEvidence(tx as MapDb, learnerId);
        seen = { candidates: candidates.evidence.map((e) => e.verdict), bar: bar.map((e) => e.verdict) };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({ candidates: ["partly"], bar: ["partly"] });
  }, 60_000);
});

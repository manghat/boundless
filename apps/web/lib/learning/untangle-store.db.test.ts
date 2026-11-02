/**
 * What an Untangle step stores. Against the dev database only
 * (`DEV_DATABASE_URL`), rolled back; skipped without it.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { startUntangle } from "./untangle";
import { saveUntangleDraft, saveUntangleState, storeUntangleHtmlBuild, storeUntangleWrites } from "./untangle-store";
import { loadBarEvidence } from "./practice-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

const fact = { slug: "positive", statement: "Softmax makes every weight positive.", premises: [], hunch: "?" };
const stop = { key: "softmax", label: "Softmax", definition: "d", why: "It shares attention out.", role: "core" as const, facts: [fact] };

describe.skipIf(!safe)("storing an Untangle step", () => {
  it("joins the confirmed stops to the region, keeps the Fact with its evidence, and saves only on the revision it read", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const state = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        await tx.insert(schema.untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status });

        await storeUntangleWrites(tx as MapDb, learnerId, state, [
          { kind: "join-region", stops: [stop] },
          { kind: "keep-fact", stopKey: "softmax", fact },
          {
            kind: "write-evidence",
            evidence: { factSlug: "positive", stopKey: "softmax", outcomeId, mode: "recall", verdict: "partly", gut: "sure", hintRung: 0, recent: true, cameToMindUnprompted: false, misconception: null },
          },
        ]);
        const next = { ...state, status: "lesson" as const };
        const first = await saveUntangleState(tx as MapDb, learnerId, { id: state.id, rev: 0 }, next);
        const stale = await saveUntangleState(tx as MapDb, learnerId, { id: state.id, rev: 0 }, next);

        const links = await tx
          .select({ key: schema.learnerConcepts.key, role: schema.outcomeConcepts.role })
          .from(schema.outcomeConcepts)
          .innerJoin(schema.learnerConcepts, eq(schema.learnerConcepts.id, schema.outcomeConcepts.conceptId))
          .where(eq(schema.outcomeConcepts.outcomeId, outcomeId));
        const evidence = await tx
          .select({ statement: schema.learnerFacts.statement, verdict: schema.factEvidence.verdict, gut: schema.factEvidence.gut, sessionId: schema.factEvidence.sessionId })
          .from(schema.factEvidence)
          .innerJoin(schema.learnerFacts, eq(schema.learnerFacts.id, schema.factEvidence.factId))
          .where(eq(schema.factEvidence.learnerId, learnerId));
        const progress = await tx.select().from(schema.progressStates).where(eq(schema.progressStates.learnerId, learnerId));
        const [row] = await tx.select().from(schema.untangles).where(eq(schema.untangles.id, state.id));
        seen = { links, evidence: evidence.map((e) => ({ ...e, sessionId: e.sessionId === state.id })), progress: progress.length, first: first?.status ?? null, stale, rev: row!.rev, status: row!.status };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({
      links: [{ key: "softmax", role: "core" }],
      evidence: [{ statement: "Softmax makes every weight positive.", verdict: "partly", gut: "sure", sessionId: true }],
      // A check writes evidence; it never moves Progress State.
      progress: 0,
      first: "lesson",
      stale: null,
      rev: 1,
      status: "lesson",
    });
  }, 60_000);

  it("opens a Repair Activity for a repeated wrong idea, one per concept while it stays open", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const state = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        const repair = { kind: "open-repair" as const, stopKey: "softmax", belief: "softmax picks a winner", activity: "Work three score sets by hand." };
        await storeUntangleWrites(tx as MapDb, learnerId, state, [repair]);
        await storeUntangleWrites(tx as MapDb, learnerId, state, [{ ...repair, belief: "softmax picks one" }]);
        seen = await tx
          .select({ nodeId: schema.repairs.nodeId, belief: schema.repairs.belief, activity: schema.repairs.activity, status: schema.repairs.status })
          .from(schema.repairs)
          .where(eq(schema.repairs.outcomeId, outcomeId));
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    expect(seen).toEqual([{ nodeId: "softmax", belief: "softmax picks a winner", activity: "Work three score sets by hand.", status: "open" }]);
  }, 60_000);

  it("keeps typed drafts for the step in hand server-side, without moving the session", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const step = { stopKey: "softmax", factSlug: "positive", hunch: { prompt: "?", answer: "" }, teaching: null, check: null, judgement: null };
        const state = { ...startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] }), status: "lesson" as const, steps: [step, step] };
        await tx.insert(schema.untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status });

        const saved = [
          await saveUntangleDraft(tx as MapDb, learnerId, state.id, { step: 1, field: "answer", text: "They become shares" }),
          await saveUntangleDraft(tx as MapDb, learnerId, state.id, { step: 1, field: "thinking", text: "I tried 2, 1, 0" }),
          // A step that isn't the one in hand keeps nothing.
          await saveUntangleDraft(tx as MapDb, learnerId, state.id, { step: 0, field: "answer", text: "old" }),
          // Nor does someone else's session.
          await saveUntangleDraft(tx as MapDb, newId("usr"), state.id, { step: 1, field: "answer", text: "theirs" }),
        ];
        const [row] = await tx.select().from(schema.untangles).where(eq(schema.untangles.id, state.id));
        seen = { saved, drafts: row!.drafts, rev: row!.rev };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    expect(seen).toEqual({
      saved: [true, true, false, false],
      drafts: { step: 1, fields: { answer: "They become shares", thinking: "I tried 2, 1, 0" } },
      rev: 0,
    });
  }, 60_000);

  it("keeps an Edge Finding answer marked as such, so the Demonstrated bar can leave it out", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const state = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        await tx.insert(schema.untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status });
        const evidence = { factSlug: "positive", stopKey: "softmax", outcomeId, mode: "discrimination" as const, verdict: "it" as const, gut: null, hintRung: 0 as const, recent: false, cameToMindUnprompted: false, misconception: null };
        await storeUntangleWrites(tx as MapDb, learnerId, state, [
          { kind: "join-region", stops: [stop] },
          { kind: "keep-fact", stopKey: "softmax", fact },
          { kind: "write-evidence", evidence: { ...evidence, diagnostic: true } },
          { kind: "write-evidence", evidence: { ...evidence, mode: "recall" } },
        ]);
        seen = (await loadBarEvidence(tx as MapDb, learnerId)).map((e) => [e.mode, !!e.diagnostic]).sort();
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual([
      ["discrimination", true],
      ["recall", false],
    ]);
  }, 60_000);

  it("keeps the picked option, the recorded wrong idea and how the check was answered, and leaves them empty on older evidence", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const state = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        await tx.insert(schema.untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status });
        const evidence = { factSlug: "positive", stopKey: "softmax", outcomeId, mode: "recall" as const, verdict: "notquite" as const, gut: "sure" as const, hintRung: 0 as const, recent: true, cameToMindUnprompted: false, misconception: null };
        await storeUntangleWrites(tx as MapDb, learnerId, state, [
          { kind: "join-region", stops: [stop] },
          { kind: "keep-fact", stopKey: "softmax", fact },
          { kind: "write-evidence", evidence: { ...evidence, pickedOption: "Negative, like the score", wrongIdea: "the weight keeps the score's sign", answered: "options" } },
          { kind: "write-evidence", evidence: { ...evidence, verdict: "it", answered: "own-words" } },
          { kind: "write-evidence", evidence: { ...evidence, verdict: "partly" } },
        ]);
        seen = (
          await tx
            .select({ verdict: schema.factEvidence.verdict, pickedOption: schema.factEvidence.pickedOption, wrongIdea: schema.factEvidence.wrongIdea, answered: schema.factEvidence.answered })
            .from(schema.factEvidence)
            .where(eq(schema.factEvidence.learnerId, learnerId))
        ).sort((a, b) => a.verdict.localeCompare(b.verdict));
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual([
      { verdict: "it", pickedOption: null, wrongIdea: null, answered: "own-words" },
      { verdict: "notquite", pickedOption: "Negative, like the score", wrongIdea: "the weight keeps the score's sign", answered: "options" },
      { verdict: "partly", pickedOption: null, wrongIdea: null, answered: null },
    ]);
  }, 60_000);
});

describe.skipIf(!safe)("a detour joining the map", () => {
  it("links its stop beneath the stop it stepped down from", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const state = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        const ratios = { key: "ratios", label: "Ratios", definition: "d", why: "w", role: "prerequisite" as const, facts: [] };
        await storeUntangleWrites(tx as MapDb, learnerId, state, [
          { kind: "join-region", stops: [stop] },
          { kind: "join-region", stops: [ratios], detour: true, under: "softmax" },
        ]);
        const concepts = await tx.select({ id: schema.learnerConcepts.id, key: schema.learnerConcepts.key }).from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, learnerId));
        const keyOf = (id: string) => concepts.find((c) => c.id === id)?.key;
        const edges = await tx.select().from(schema.conceptEdges).where(eq(schema.conceptEdges.learnerId, learnerId));
        seen = edges.map((e) => [keyOf(e.fromConceptId), e.type, keyOf(e.toConceptId)]);
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    expect(seen).toEqual([["ratios", "prerequisite", "softmax"]]);
  }, 60_000);
});

describe.skipIf(!safe)("a problem report", () => {
  it("is saved with the learner, the Untangle, the step and a snapshot of the check as shown", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const state = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        await tx.insert(schema.untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status });
        await storeUntangleWrites(tx as MapDb, learnerId, state, [
          {
            kind: "report-problem",
            report: { stepIndex: 2, about: "check", reason: "unclear", note: "Which weights?", question: "Which is true?", options: ["Every weight is positive", "Only the biggest keeps weight"] },
          },
        ]);
        seen = await tx
          .select({
            learnerId: schema.problemReports.learnerId,
            untangleId: schema.problemReports.untangleId,
            stepIndex: schema.problemReports.stepIndex,
            about: schema.problemReports.about,
            reason: schema.problemReports.reason,
            note: schema.problemReports.note,
            snapshot: schema.problemReports.snapshot,
          })
          .from(schema.problemReports)
          .where(eq(schema.problemReports.learnerId, learnerId));
        seen = (seen as object[]).map((r) => ({ ...r, mine: (r as { learnerId: string }).learnerId === learnerId && (r as { untangleId: string }).untangleId === state.id }));
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    expect(seen).toEqual([
      expect.objectContaining({
        mine: true,
        stepIndex: 2,
        about: "check",
        reason: "unclear",
        note: "Which weights?",
        snapshot: { question: "Which is true?", options: ["Every weight is positive", "Only the biggest keeps weight"] },
      }),
    ]);
  }, 60_000);

  it("stores a background HTML build without moving the session, and a step saved from an older read keeps it", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const step = { stopKey: "softmax", factSlug: "positive", hunch: { prompt: "?", answer: "" }, teaching: null, check: null, judgement: null, htmlPending: true as const };
        const state = { ...startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] }), status: "lesson" as const, steps: [step] };
        await tx.insert(schema.untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status });

        const stored = await storeUntangleHtmlBuild(tx as MapDb, learnerId, state.id, 0, { html: "<html></html>" });
        const again = await storeUntangleHtmlBuild(tx as MapDb, learnerId, state.id, 0, { dropped: "run", detail: "late" });
        // The learner's step, read before the build landed, still marks it pending.
        const saved = await saveUntangleState(tx as MapDb, learnerId, { id: state.id, rev: 0 }, { ...state, steps: [{ ...step, check: { answer: "a", thinking: "", gut: null, dontKnow: false } }] });
        const [row] = await tx.select().from(schema.untangles).where(eq(schema.untangles.id, state.id));
        const s = row!.state.steps[0]!;
        seen = { stored, again, saved: saved?.steps[0]?.htmlInteractive ?? null, rev: row!.rev, html: s.htmlInteractive, pending: s.htmlPending ?? null, answer: s.check?.answer };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    // The state as stored, build carried over, comes back.
    expect(seen).toEqual({ stored: true, again: false, saved: "<html></html>", rev: 1, html: "<html></html>", pending: null, answer: "a" });
  }, 60_000);
});

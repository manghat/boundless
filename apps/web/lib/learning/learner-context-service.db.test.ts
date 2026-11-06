/**
 * Learner Context through the service, against the dev database only
 * (`DEV_DATABASE_URL`); skipped without it. Each test makes its own learner and
 * deletes it (and so everything of theirs) afterwards.
 */
import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { CONTEXT_EVENT, CONTEXT_INVITATION_EVENT, TYPED_LIMIT, CEILING, type AdditionFrom } from "./learner-context";
import { startUntangle, type StepJudgement, type UntangleState } from "./untangle";
import { startPractice, type PracticeState } from "./practice";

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
const ctxService = await import("./learner-context-service");
const { answerInvitation, clearLearnerContext, contextInvitation, declineAddition, keepAddition, loadLearnerContext, placeAdditions, readLearnerContext, saveLearnerContext, setAutoAdd, undoAddition, withdrawAdditions } = ctxService;
const { readUntangleRow, saveUntangleState } = await import("./untangle-store");
const { savePracticeState, readPracticeRow } = await import("./practice-store");

const learners: string[] = [];
afterAll(async () => {
  if (safe && learners.length) await db.delete(schema.user).where(inArray(schema.user.id, learners));
  await conn.client?.end();
}, 300_000);

async function learner() {
  const learnerId = newId("usr");
  learners.push(learnerId);
  await db.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
  return learnerId;
}

const events = async (learnerId: string) => {
  const rows = await db.select().from(schema.learningEvents).where(eq(schema.learningEvents.learnerId, learnerId));
  return rows.filter((e) => e.type === CONTEXT_EVENT);
};

const save = async (learnerId: string, text: string) => saveLearnerContext(learnerId, { text, version: (await readLearnerContext(learnerId)).version });

const verdict = { verdict: "it" as const, held: [], missing: [], creditedMove: null, misconception: null, reply: "r" };

/** An outcome with an Untangle whose only step has a judgement, and that judgement's proposal placed. */
async function session(learnerId: string, line = "I'm a nurse.") {
  const outcomeId = newId("out");
  await db.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new" } });
  const start = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
  const raw: { judgement: StepJudgement } = { judgement: { ...verdict, contextAddition: line } };
  const [step] = await placeAdditions(learnerId, { kind: "untangle", id: start.id }, [raw]);
  const state: UntangleState = { ...start, steps: [{ stopKey: "softmax", factSlug: "f", hunch: { prompt: "h", answer: null }, teaching: null, check: null, ...step! }] };
  await db.insert(schema.untangles).values({ id: state.id, learnerId, outcomeId, state, status: state.status });
  const from: AdditionFrom = { kind: "untangle", id: state.id, index: 0 };
  return { from, id: state.id, judgement: step!.judgement };
}

const storedStep = async (id: string) => {
  const [row] = await db.select().from(schema.untangles).where(eq(schema.untangles.id, id));
  return { row: readUntangleRow(row!), judgement: readUntangleRow(row!).state.steps[0]!.judgement! };
};

describe.skipIf(!safe)("Learner Context through the service", { timeout: 60_000 }, () => {
  it("stores the text raw, one row per learner, and clearing the text deletes the row", async () => {
    const learnerId = await learner();
    const text = "  I'm a nurse.\r\n\r\nNight shifts.  \n";
    await save(learnerId, text);
    expect(await loadLearnerContext(learnerId)).toBe(text);
    await save(learnerId, "changed");
    expect(await db.select().from(schema.learnerContext).where(eq(schema.learnerContext.learnerId, learnerId))).toHaveLength(1);
    expect((await save(learnerId, "   \n")).version).toBeNull();
    expect(await db.select().from(schema.learnerContext).where(eq(schema.learnerContext.learnerId, learnerId))).toHaveLength(0);
    expect(await loadLearnerContext(learnerId)).toBeNull();
  });

  it("holds the limits on the server", async () => {
    const learnerId = await learner();
    await expect(save(learnerId, "x".repeat(TYPED_LIMIT + 1))).rejects.toMatchObject({ status: 422 });
    await save(learnerId, "x".repeat(TYPED_LIMIT));
    await expect(save(learnerId, "x".repeat(CEILING + 1))).rejects.toMatchObject({ status: 422 });
    expect((await loadLearnerContext(learnerId))?.length).toBe(TYPED_LIMIT);
  });

  it("a save from a stale page never overwrites a line added since", async () => {
    const learnerId = await learner();
    const { version } = await save(learnerId, "I'm a nurse.");
    const { from } = await session(learnerId, "Use Python.");
    await keepAddition(learnerId, from, { text: "Use Python.", always: false });
    await expect(saveLearnerContext(learnerId, { text: "I'm a nurse. And more.", version })).rejects.toMatchObject({ status: 409 });
    expect(await loadLearnerContext(learnerId)).toBe("I'm a nurse.\nUse Python.");
  });

  it("nothing is stored until the learner keeps it, and Keep only appends", async () => {
    const learnerId = await learner();
    await save(learnerId, "Night shifts.\n");
    const { from, id, judgement } = await session(learnerId, "I'm a nurse.");
    expect(judgement).toMatchObject({ contextAddition: "I'm a nurse.", additionStatus: "proposed" });
    expect(await loadLearnerContext(learnerId)).toBe("Night shifts.\n");
    const kept = await keepAddition(learnerId, from, { text: "I'm a nurse in Leeds.", always: false });
    expect(await loadLearnerContext(learnerId)).toBe("Night shifts.\n\nI'm a nurse in Leeds.");
    expect((await storedStep(id)).judgement).toMatchObject({ contextAddition: "I'm a nurse in Leeds.", additionStatus: "kept", additionId: kept.id });
    await expect(keepAddition(learnerId, from, { text: "again", always: false })).rejects.toMatchObject({ status: 409 });
  });

  it("No thanks keeps nothing, and the step remembers", async () => {
    const learnerId = await learner();
    const { from, id } = await session(learnerId);
    await declineAddition(learnerId, from);
    expect(await loadLearnerContext(learnerId)).toBeNull();
    expect((await storedStep(id)).judgement.additionStatus).toBe("declined");
  });

  it("Keep, and add these without asking sets autoAdd; then additions land at once, each with an id to undo", async () => {
    const learnerId = await learner();
    const first = await session(learnerId, "I'm a nurse.");
    await keepAddition(learnerId, first.from, { text: "I'm a nurse.", always: true });
    expect((await readLearnerContext(learnerId)).autoAdd).toBe(true);
    const next = await session(learnerId, "Use Python.");
    expect(next.judgement).toMatchObject({ additionStatus: "added" });
    expect(next.judgement.additionId).toBeTruthy();
    expect(await loadLearnerContext(learnerId)).toBe("I'm a nurse.\nUse Python.");
  });

  it("isn't offered when the text already says it, or when the context is full", async () => {
    const learnerId = await learner();
    await save(learnerId, "I'm a nurse in Leeds.");
    expect((await session(learnerId, "I'm a nurse.")).judgement).toMatchObject({ contextAddition: null });
    expect((await session(learnerId, "I'm a nurse.")).judgement.additionStatus).toBeUndefined();

    const full = await learner();
    await db.insert(schema.learnerContext).values({ learnerId: full, text: "x".repeat(CEILING) });
    expect((await session(full, "Use Python.")).judgement).toMatchObject({ contextAddition: null });
  });

  it("additions may pass 6,000, and the ceiling still holds them", async () => {
    const learnerId = await learner();
    await save(learnerId, "x".repeat(TYPED_LIMIT));
    await setAutoAdd(learnerId, true);
    await session(learnerId, "Use Python.");
    expect((await loadLearnerContext(learnerId))?.length).toBe(TYPED_LIMIT + "\nUse Python.".length);
    await db.update(schema.learnerContext).set({ text: "x".repeat(CEILING - 3) }).where(eq(schema.learnerContext.learnerId, learnerId));
    expect((await session(learnerId, "Use Java.")).judgement).toMatchObject({ contextAddition: null });
    expect((await loadLearnerContext(learnerId))?.length).toBe(CEILING - 3);
  });

  it("Undo removes exactly that line, after the learner edited around it, and the step follows", async () => {
    const learnerId = await learner();
    await save(learnerId, "I'm a nurse.");
    await setAutoAdd(learnerId, true);
    const { id, judgement } = await session(learnerId, "Use Python.");
    await save(learnerId, "Night shifts first.\nI'm a nurse.\nUse Python.\nAnd cycling.");
    const { undone, view } = await undoAddition(learnerId, judgement.additionId!);
    expect(undone).toBe(true);
    expect(view.text).toBe("Night shifts first.\nI'm a nurse.\nAnd cycling.");
    expect(view.additions).toEqual([]);
    expect((await storedStep(id)).judgement.additionStatus).toBe("undone");
  });

  it("Undo leaves a line the learner reworded: it's theirs now", async () => {
    const learnerId = await learner();
    await save(learnerId, "I'm a nurse.");
    await setAutoAdd(learnerId, true);
    const { judgement } = await session(learnerId, "Use Python.");
    await save(learnerId, "I'm a nurse.\nUse Python, or Ruby.");
    expect((await readLearnerContext(learnerId)).additions).toEqual([]);
    const { undone } = await undoAddition(learnerId, judgement.additionId!);
    expect(undone).toBe(false);
    expect(await loadLearnerContext(learnerId)).toBe("I'm a nurse.\nUse Python, or Ruby.");
  });

  it("undoing the only line clears the row", async () => {
    const learnerId = await learner();
    const { from } = await session(learnerId, "Use Python.");
    const { id: additionId } = await keepAddition(learnerId, from, { text: "Use Python.", always: false });
    await undoAddition(learnerId, additionId!);
    expect(await db.select().from(schema.learnerContext).where(eq(schema.learnerContext.learnerId, learnerId))).toHaveLength(0);
  });

  it("undoing the only line keeps a switch the learner turned on", async () => {
    const learnerId = await learner();
    const { from } = await session(learnerId, "Use Python.");
    const { id: additionId } = await keepAddition(learnerId, from, { text: "Use Python.", always: true });
    const { view } = await undoAddition(learnerId, additionId!);
    expect(view).toMatchObject({ text: "", autoAdd: true });
    expect(await loadLearnerContext(learnerId)).toBe("");
  });

  it("a proposal turned down isn't made again in that session", async () => {
    const learnerId = await learner();
    const said: StepJudgement = { contextAddition: "I'm on my phone.", ...verdict };
    const steps = await placeAdditions(learnerId, { kind: "untangle", id: "unt_x" }, [{ judgement: { ...said, additionStatus: "declined" } }, { judgement: said }]);
    expect(steps[1]!.judgement).toMatchObject({ contextAddition: null });
    expect(steps[1]!.judgement?.additionStatus).toBeUndefined();
  });

  it("a line added to a step that then didn't save is taken back out", async () => {
    const learnerId = await learner();
    await save(learnerId, "I'm a nurse.");
    await setAutoAdd(learnerId, true);
    const before = [{ judgement: { ...verdict, contextAddition: "Use Python." } as StepJudgement }];
    const placed = await placeAdditions(learnerId, { kind: "untangle", id: "unt_x" }, before);
    expect(await loadLearnerContext(learnerId)).toBe("I'm a nurse.\nUse Python.");
    await withdrawAdditions(learnerId, before, placed);
    expect(await loadLearnerContext(learnerId)).toBe("I'm a nurse.");
  });

  it("each change is recorded without the text", async () => {
    const learnerId = await learner();
    await save(learnerId, "My secret job.");
    await setAutoAdd(learnerId, true);
    const { judgement } = await session(learnerId, "My secret hobby.");
    await undoAddition(learnerId, judgement.additionId!);
    await clearLearnerContext(learnerId);
    const log = await events(learnerId);
    const payloads = log.map((e) => e.payload);
    expect(payloads).toEqual(
      expect.arrayContaining([
        { kind: "save", chars: 14, source: "typed" },
        { kind: "auto-add", chars: 14, source: "typed" },
        { kind: "addition", chars: 31, source: "auto" },
        { kind: "undo", chars: 14, source: "auto" },
        { kind: "clear", chars: 0, source: "typed" },
      ]),
    );
    expect(JSON.stringify(payloads)).not.toMatch(/secret/);
  });

  it("is scoped to the learner: another's context, additions and sessions are out of reach", async () => {
    const [owner, other] = [await learner(), await learner()];
    await save(owner, "I'm a nurse.");
    await setAutoAdd(owner, true);
    const added = await session(owner, "Use Python.");
    const proposedTo = await learner();
    const proposal = await session(proposedTo, "Use Java.");

    expect((await readLearnerContext(other)).text).toBe("");
    expect(await undoAddition(other, added.judgement.additionId!)).toMatchObject({ undone: false });
    expect(await loadLearnerContext(owner)).toBe("I'm a nurse.\nUse Python.");
    await expect(keepAddition(other, proposal.from, { text: "Use Java.", always: false })).rejects.toMatchObject({ status: 409 });
    await expect(declineAddition(other, proposal.from)).rejects.toMatchObject({ status: 409 });
    expect(await loadLearnerContext(other)).toBeNull();
    expect((await storedStep(proposal.id)).judgement.additionStatus).toBe("proposed");
  });

  it("Keep tapped while the next step is being worked out survives that step's save", async () => {
    const learnerId = await learner();
    const { from, id } = await session(learnerId, "Use Python.");
    const before = await storedStep(id);
    await keepAddition(learnerId, from, { text: "Use Python.", always: false });
    await saveUntangleState(db as never, learnerId, { id, rev: before.row.rev }, before.row.state);
    expect((await storedStep(id)).judgement.additionStatus).toBe("kept");
  });

  it("works the same on a Practice Session, and survives its save too", async () => {
    const learnerId = await learner();
    const outcomeId = newId("out");
    await db.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new" } });
    const start = startPractice({ id: newId("prc"), outcomeId, outcomeLabel: "Explain attention", facts: [{ id: "f1", conceptKey: "k", conceptLabel: "K", statement: "S", recent: false }] });
    const item: PracticeState["items"][number] = { factIds: ["f1"], mode: "recall", problem: null, rung: 0, answer: null, judgement: { ...verdict, contextAddition: "Keep it short." } };
    const items = await placeAdditions(learnerId, { kind: "practice", id: start.id }, [item]);
    const state: PracticeState = { ...start, items };
    await db.insert(schema.practiceSessions).values({ id: state.id, learnerId, outcomeId, state, status: state.status });
    await keepAddition(learnerId, { kind: "practice", id: state.id, index: 0 }, { text: "Keep it short.", always: false });
    expect(await loadLearnerContext(learnerId)).toBe("Keep it short.");
    await savePracticeState(db as never, learnerId, { id: state.id, rev: 0 }, state);
    const [row] = await db.select().from(schema.practiceSessions).where(eq(schema.practiceSessions.id, state.id));
    expect(readPracticeRow(row!).state.items[0]!.judgement).toMatchObject({ additionStatus: "kept", contextAddition: "Keep it short." });
  });
});

describe.skipIf(!safe)("Bringing what your AI knows (#292)", { timeout: 60_000 }, () => {
  const BRIEF = "You work as a nurse on night shifts.";

  /** A finished (or not) session, last active just after the learner's skip. */
  async function closed(learnerId: string, kind: "untangle" | "practice", opts: { moment: boolean; ago?: number }) {
    const outcomeId = newId("out");
    await db.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new" } });
    const lastActivityAt = new Date(Date.now() + 60_000 - (opts.ago ?? 0));
    const moment = opts.moment ? { kind: "moment" } : null;
    if (kind === "untangle") {
      const start = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
      const state = { ...start, status: "closed", moment } as never as UntangleState;
      await db.insert(schema.untangles).values({ id: start.id, learnerId, outcomeId, state, status: "closed", lastActivityAt });
    } else {
      const start = startPractice({ id: newId("prc"), outcomeId, outcomeLabel: "Explain attention", facts: [{ id: "f1", conceptKey: "k", conceptLabel: "K", statement: "S", recent: false }] });
      const state = { ...start, status: "closed", moment } as never as PracticeState;
      await db.insert(schema.practiceSessions).values({ id: start.id, learnerId, outcomeId, state, status: "closed", lastActivityAt });
    }
  }

  it("a new learner is invited", async () => {
    expect(await contextInvitation(await learner())).toBe("invite");
  });

  it("an existing learner with a context isn't, and nor is one who cleared theirs", async () => {
    const learnerId = await learner();
    await save(learnerId, BRIEF);
    expect(await contextInvitation(learnerId)).toBeNull();
    await clearLearnerContext(learnerId);
    expect(await contextInvitation(learnerId)).toBeNull();
  });

  it("skipped, it's quiet until a session finishes, then reminds once, for an Untangle or a Practice", async () => {
    for (const kind of ["untangle", "practice"] as const) {
      const learnerId = await learner();
      await answerInvitation(learnerId, "skip");
      expect(await contextInvitation(learnerId)).toBeNull();
      await closed(learnerId, kind, { moment: true });
      expect(await contextInvitation(learnerId)).toBe("remind");
      await answerInvitation(learnerId, "reminded");
      expect(await contextInvitation(learnerId)).toBeNull();
    }
  });

  it("only a session finished since the skip counts, and one left idle doesn't", async () => {
    const learnerId = await learner();
    await closed(learnerId, "untangle", { moment: true, ago: 3_600_000 });
    await closed(learnerId, "practice", { moment: false });
    await answerInvitation(learnerId, "skip");
    expect(await contextInvitation(learnerId)).toBeNull();
  });

  it("saving a context after skipping ends the reminder", async () => {
    const learnerId = await learner();
    await answerInvitation(learnerId, "skip");
    await closed(learnerId, "practice", { moment: true });
    await save(learnerId, BRIEF);
    expect(await contextInvitation(learnerId)).toBeNull();
  });

  it("no learner's answers reach another", async () => {
    const [a, b] = [await learner(), await learner()];
    await answerInvitation(a, "skip");
    expect(await contextInvitation(b)).toBe("invite");
  });

  it("a paste-back is stored raw, and the events hold its length, never its words", async () => {
    const learnerId = await learner();
    const raw = `  ${BRIEF}\n\n  Odd spacing stays.  `;
    await saveLearnerContext(learnerId, { text: raw, version: null, pasted: true });
    expect(await loadLearnerContext(learnerId)).toBe(raw);
    const rows = await db.select().from(schema.learningEvents).where(eq(schema.learningEvents.learnerId, learnerId));
    expect(rows.map((e) => e.payload)).toEqual([{ kind: "save", chars: raw.length, source: "pasted" }]);
    expect(JSON.stringify(rows)).not.toContain("night shifts");
  });

  it("the invitation's event holds the answer and nothing else", async () => {
    const learnerId = await learner();
    await answerInvitation(learnerId, "skip");
    const rows = await db.select().from(schema.learningEvents).where(eq(schema.learningEvents.learnerId, learnerId));
    expect(rows.map((e) => [e.type, e.payload])).toEqual([[CONTEXT_INVITATION_EVENT, { answer: "skip" }]]);
  });

  it("the server refuses a paste over 6,000 and stores nothing", async () => {
    const learnerId = await learner();
    await expect(saveLearnerContext(learnerId, { text: "x".repeat(TYPED_LIMIT + 1), version: null, pasted: true })).rejects.toMatchObject({ status: 422 });
    expect(await loadLearnerContext(learnerId)).toBeNull();
    expect(await events(learnerId)).toHaveLength(0);
  });

  it("a paste-back meets the 6,000 even when it's shorter than what's stored; an edit there doesn't", async () => {
    const learnerId = await learner();
    await save(learnerId, "x".repeat(TYPED_LIMIT));
    for (let i = 0; i < 3; i++) {
      const { text, version } = await readLearnerContext(learnerId);
      const line = `${String(i).repeat(250)}`;
      await db.update(schema.learnerContext).set({ text: `${text}\n${line}`, additions: [] }).where(eq(schema.learnerContext.learnerId, learnerId));
      expect(version).not.toBeNull();
    }
    const { text, version } = await readLearnerContext(learnerId);
    const shorter = text.slice(0, TYPED_LIMIT + 10);
    expect(shorter.length).toBeLessThan(text.length);
    await expect(saveLearnerContext(learnerId, { text: shorter, version, pasted: true })).rejects.toMatchObject({ status: 422 });
    await expect(saveLearnerContext(learnerId, { text: shorter, version })).resolves.toMatchObject({ text: shorter });
  });
});

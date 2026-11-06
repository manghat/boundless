import "server-only";
import { and, asc, eq, gt, sql } from "drizzle-orm";
import { db, learnerContext, learningEvents, practiceSessions, untangles } from "@/lib/db";
import { newId } from "@/lib/id";
import {
  alreadySaid,
  appendLine,
  cleanAddition,
  CONTEXT_EVENT,
  CONTEXT_INVITATION_EVENT,
  fitsCeiling,
  invitationStage,
  liveAdditions,
  removeLine,
  saveFault,
  type AdditionFrom,
  type AdditionStatus,
  type ContextAddition,
  type ContextEvent,
  type InvitationAnswer,
  type InvitationStage,
} from "./learner-context";
import { readPracticeState } from "./practice-store";
import type { StepJudgement } from "./untangle";
import { readUntangleState } from "./untangle-store";
import { LearningError } from "./service";

/**
 * Learner Context, stored: always scoped by learnerId. Every write takes the
 * learner's lock, then (for an addition from a session) the session's row, so
 * two writes can't lose each other's line. Each records that it changed in
 * `learning_events`, never the text.
 */

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Row = typeof learnerContext.$inferSelect;

/** What `/you` works from. `version` is what the next save must have been based on. */
export type ContextView = { text: string; autoAdd: boolean; additions: Pick<ContextAddition, "id" | "text" | "at">[]; version: string | null };

const EMPTY: ContextView = { text: "", autoAdd: false, additions: [], version: null };

function viewOf(row: Row | null | undefined): ContextView {
  if (!row) return EMPTY;
  return { text: row.text, autoAdd: row.autoAdd, additions: row.additions.map(({ id, text, at }) => ({ id, text, at })), version: row.updatedAt.toISOString() };
}

const event = (tx: Tx, learnerId: string, payload: ContextEvent) => tx.insert(learningEvents).values({ id: newId("evt"), learnerId, type: CONTEXT_EVENT, payload });

/** Holds the learner's writes in line, row or no row, and reads what's there. */
async function lockedRow(tx: Tx, learnerId: string): Promise<Row | undefined> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`learner_context:${learnerId}`}, 0))`);
  const [row] = await tx.select().from(learnerContext).where(eq(learnerContext.learnerId, learnerId));
  return row;
}

async function store(tx: Tx, learnerId: string, values: Pick<Row, "text" | "additions"> & Partial<Pick<Row, "autoAdd">>): Promise<Row> {
  const updatedAt = new Date();
  const [row] = await tx
    .insert(learnerContext)
    .values({ learnerId, ...values, updatedAt })
    .onConflictDoUpdate({ target: learnerContext.learnerId, set: { ...values, updatedAt } })
    .returning();
  return row!;
}

const drop = (tx: Tx, learnerId: string) => tx.delete(learnerContext).where(eq(learnerContext.learnerId, learnerId));

export async function readLearnerContext(learnerId: string): Promise<ContextView> {
  return viewOf(await db.query.learnerContext.findFirst({ where: eq(learnerContext.learnerId, learnerId) }));
}

/** The text for a prompt, or null. Read fresh for each call, so a line kept mid-session shapes the very next teaching. */
export async function loadLearnerContext(learnerId: string): Promise<string | null> {
  const [row] = await db.select({ text: learnerContext.text }).from(learnerContext).where(eq(learnerContext.learnerId, learnerId));
  return row?.text ?? null;
}

/**
 * The page's autosave, stored raw. `version` is the one the learner's edit
 * started from: a line added elsewhere since is never overwritten. Blank text
 * clears the context. The 6,000 caps what's typed and the 10,000 caps the
 * whole; a save that doesn't grow the text is only ever held to the ceiling.
 * A paste-back is new text however long the old one was, so `pasted` always
 * meets the 6,000.
 */
export async function saveLearnerContext(learnerId: string, input: { text: string; version: string | null; pasted?: boolean }): Promise<ContextView> {
  return db.transaction(async (tx) => {
    const row = await lockedRow(tx, learnerId);
    if ((row?.updatedAt.toISOString() ?? null) !== input.version) throw new LearningError("This changed somewhere else. Reload to pick it up.", 409);
    if (!input.text.trim()) {
      if (row) await clearRow(tx, learnerId);
      return EMPTY;
    }
    if (row?.text === input.text) return viewOf(row);
    const fault = saveFault(input.text, row?.additions ?? [], input.pasted ? 0 : (row?.text.length ?? 0));
    if (fault) throw new LearningError(fault === "over-ceiling" ? "That's more than I can hold in mind. Trim it a little and I'll keep it." : "That's more than I can take in one go. Trim it a little and I'll keep it.", 422);
    const saved = await store(tx, learnerId, { text: input.text, additions: liveAdditions(input.text, row?.additions ?? []) });
    await event(tx, learnerId, { kind: "save", chars: input.text.length, source: input.pasted ? "pasted" : "typed" });
    return viewOf(saved);
  });
}

async function clearRow(tx: Tx, learnerId: string) {
  await drop(tx, learnerId);
  await event(tx, learnerId, { kind: "clear", chars: 0, source: "typed" });
}

/** Clear everything: the row goes, the switch with it. */
export async function clearLearnerContext(learnerId: string): Promise<ContextView> {
  return db.transaction(async (tx) => {
    if (await lockedRow(tx, learnerId)) await clearRow(tx, learnerId);
    return EMPTY;
  });
}

/** The "Add these without asking" switch. There's nothing to switch until there is a context. */
export async function setAutoAdd(learnerId: string, autoAdd: boolean): Promise<ContextView> {
  return db.transaction(async (tx) => {
    const row = await lockedRow(tx, learnerId);
    if (!row) throw new LearningError("Write a few lines first, then this can be switched on.", 409);
    if (row.autoAdd === autoAdd) return viewOf(row);
    const saved = await store(tx, learnerId, { text: row.text, additions: row.additions, autoAdd });
    await event(tx, learnerId, { kind: "auto-add", chars: row.text.length, source: "typed" });
    return viewOf(saved);
  });
}

/** A session the learner saw through to its close since then. One left idle or stopped by the ceiling has no moment. */
async function finishedSince(learnerId: string, since: Date): Promise<boolean> {
  const finished = (t: typeof untangles | typeof practiceSessions) =>
    db
      .select({ id: t.id })
      .from(t)
      .where(and(eq(t.learnerId, learnerId), eq(t.status, "closed"), gt(t.lastActivityAt, since), sql`${t.state}->>'moment' is not null`))
      .limit(1);
  const [untangle, practice] = await Promise.all([finished(untangles), finished(practiceSessions)]);
  return untangle.length + practice.length > 0;
}

/** What the Desk offers this learner, worked out from `learning_events`: every change to a context records one, so one kept or cleared shows here. */
export async function contextInvitation(learnerId: string): Promise<InvitationStage | null> {
  const ofType = (type: string) => and(eq(learningEvents.learnerId, learnerId), eq(learningEvents.type, type));
  const [changed, answers] = await Promise.all([
    db.select({ id: learningEvents.id }).from(learningEvents).where(ofType(CONTEXT_EVENT)).limit(1),
    db.select({ payload: learningEvents.payload, createdAt: learningEvents.createdAt }).from(learningEvents).where(ofType(CONTEXT_INVITATION_EVENT)).orderBy(asc(learningEvents.createdAt)),
  ]);
  const skippedAt = answers.find((a) => a.payload.answer === "skip")?.createdAt;
  const dismissed = answers.some((a) => a.payload.answer === "dismiss");
  const hadContext = changed.length > 0;
  const finishedSinceSkip = !!skippedAt && !dismissed && !hadContext && (await finishedSince(learnerId, skippedAt));
  return invitationStage({ hadContext, skipped: !!skippedAt, dismissed, finishedSinceSkip });
}

export async function answerInvitation(learnerId: string, answer: InvitationAnswer): Promise<void> {
  await db.insert(learningEvents).values({ id: newId("evt"), learnerId, type: CONTEXT_INVITATION_EVENT, payload: { answer } });
}

type StepFate = { contextAddition: string | null; additionStatus?: AdditionStatus; additionId?: string };

/**
 * What a judge heard the learner say of themselves. Not a line to offer if it
 * adds nothing or the context is full; offered if the learner hasn't allowed
 * more; appended if they have.
 */
async function offerAddition(learnerId: string, raw: string, from: AdditionFrom): Promise<StepFate> {
  return db.transaction(async (tx) => {
    const row = await lockedRow(tx, learnerId);
    const text = row?.text ?? "";
    const line = cleanAddition(raw);
    if (!line || alreadySaid(text, line) || !fitsCeiling(text, line)) return { contextAddition: null };
    if (!row?.autoAdd) return { contextAddition: line, additionStatus: "proposed" };
    const addition: ContextAddition = { id: newId("add"), text: line, source: "auto", at: new Date().toISOString(), from };
    const next = appendLine(text, line);
    await store(tx, learnerId, { text: next, additions: [...row.additions, addition] });
    await event(tx, learnerId, { kind: "addition", chars: next.length, source: "auto" });
    return { contextAddition: line, additionStatus: "added", additionId: addition.id };
  });
}

/**
 * The additions the judges just proposed, each offered once: `steps` is an
 * Untangle's steps or a Practice Session's items. An addition that can't be
 * placed is dropped: it never costs the learner their step.
 */
export async function placeAdditions<S extends { judgement: StepJudgement | null }>(learnerId: string, session: Omit<AdditionFrom, "index">, steps: S[]): Promise<S[]> {
  let out = steps;
  for (const [index, step] of steps.entries()) {
    const j = step.judgement;
    if (!j?.contextAddition || j.additionStatus) continue;
    // Heard already this session, answered or not: asked once is enough.
    const heard = out.some((s) => s.judgement?.additionStatus && s.judgement.contextAddition && alreadySaid(s.judgement.contextAddition, j.contextAddition!));
    const fate = heard
      ? { contextAddition: null }
      : await offerAddition(learnerId, j.contextAddition, { ...session, index }).catch((err): StepFate => {
          console.error("Couldn't place a Learner Context addition", err);
          return { contextAddition: null };
        });
    if (out === steps) out = [...steps];
    out[index] = { ...step, judgement: { ...j, ...fate } };
  }
  return out;
}

/** Lines `placeAdditions` added to steps that then didn't save (another tab moved the session): taken back out, so none stays unsaid. */
export async function withdrawAdditions<S extends { judgement: StepJudgement | null }>(learnerId: string, before: S[], placed: S[]): Promise<void> {
  const added = placed.flatMap((s, i) => (s.judgement?.additionId && before[i]?.judgement?.additionId !== s.judgement.additionId ? [s.judgement.additionId] : []));
  for (const id of added) await undoAddition(learnerId, id, { followStep: false }).catch((err) => console.error("Couldn't withdraw a Learner Context addition", err));
}

/** The session step, read under its row's lock, with how to write its judgement back. Never moves `rev`: a save in flight carries this over. */
async function lockedStep(tx: Tx, learnerId: string, from: AdditionFrom) {
  const scoped = (t: typeof untangles | typeof practiceSessions) => and(eq(t.id, from.id), eq(t.learnerId, learnerId));
  if (from.kind === "untangle") {
    const [row] = await tx.select({ state: untangles.state }).from(untangles).where(scoped(untangles)).for("update");
    const state = row && readUntangleState(row.state);
    const judgement = state?.steps[from.index]?.judgement;
    if (!state || !judgement) return null;
    const write = async (next: StepJudgement) => {
      const steps = state.steps.map((s, i) => (i === from.index ? { ...s, judgement: next } : s));
      await tx.update(untangles).set({ state: { ...state, steps }, updatedAt: new Date() }).where(scoped(untangles));
    };
    return { judgement, write };
  }
  const [row] = await tx.select({ state: practiceSessions.state }).from(practiceSessions).where(scoped(practiceSessions)).for("update");
  const state = row && readPracticeState(row.state);
  const judgement = state?.items[from.index]?.judgement;
  if (!state || !judgement) return null;
  const write = async (next: StepJudgement) => {
    const items = state.items.map((s, i) => (i === from.index ? { ...s, judgement: next } : s));
    await tx.update(practiceSessions).set({ state: { ...state, items }, updatedAt: new Date() }).where(scoped(practiceSessions));
  };
  return { judgement, write };
}

/** The proposal on that step, still waiting on the learner. Nothing is kept that wasn't proposed to them. */
async function proposalAt(tx: Tx, learnerId: string, from: AdditionFrom) {
  const step = await lockedStep(tx, learnerId, from);
  if (!step || step.judgement.additionStatus !== "proposed") throw new LearningError("That isn't waiting on you anymore.", 409);
  return step;
}

/** Keep, or Edit then Keep: appended to the end, as the learner left it. `always` also allows additions from now on. */
export async function keepAddition(learnerId: string, from: AdditionFrom, input: { text: string; always: boolean }): Promise<{ id: string | null; text: string }> {
  return db.transaction(async (tx) => {
    const row = await lockedRow(tx, learnerId);
    const step = await proposalAt(tx, learnerId, from);
    const line = cleanAddition(input.text);
    if (!line) throw new LearningError("Keep it to one sentence.", 400);
    const text = row?.text ?? "";
    const autoAdd = input.always || !!row?.autoAdd;
    const allowed = autoAdd !== !!row?.autoAdd;
    if (row && alreadySaid(text, line)) {
      if (allowed) {
        await store(tx, learnerId, { text, additions: row.additions, autoAdd });
        await event(tx, learnerId, { kind: "auto-add", chars: text.length, source: "typed" });
      }
      await step.write({ ...step.judgement, contextAddition: line, additionStatus: "kept" });
      return { id: null, text: line };
    }
    if (!fitsCeiling(text, line)) throw new LearningError("What I keep in mind is full. Trim a little there and this will fit.", 409);
    const addition: ContextAddition = { id: newId("add"), text: line, source: "proposal", at: new Date().toISOString(), from };
    const next = appendLine(text, line);
    await store(tx, learnerId, { text: next, additions: [...(row?.additions ?? []), addition], autoAdd });
    await event(tx, learnerId, { kind: "addition", chars: next.length, source: "proposal" });
    if (allowed) await event(tx, learnerId, { kind: "auto-add", chars: next.length, source: "typed" });
    await step.write({ ...step.judgement, contextAddition: line, additionStatus: "kept", additionId: addition.id });
    return { id: addition.id, text: line };
  });
}

/** No thanks. Nothing is kept, and it isn't offered again. */
export async function declineAddition(learnerId: string, from: AdditionFrom): Promise<void> {
  await db.transaction(async (tx) => {
    const step = await proposalAt(tx, learnerId, from);
    await step.write({ ...step.judgement, additionStatus: "declined" });
  });
}

/**
 * Undo: takes out exactly the line added, wherever edits have left it. One the
 * learner has since reworded is theirs, and stays. Their step's reply follows.
 */
export async function undoAddition(learnerId: string, additionId: string, opts: { followStep: boolean } = { followStep: true }): Promise<{ undone: boolean; view: ContextView }> {
  return db.transaction(async (tx) => {
    const row = await lockedRow(tx, learnerId);
    const addition = row?.additions.find((a) => a.id === additionId);
    if (!row || !addition) return { undone: false, view: viewOf(row) };
    const additions = row.additions.filter((a) => a.id !== additionId);
    const next = removeLine(row.text, addition.text);
    let saved: Row | null = null;
    if (next === null) saved = await store(tx, learnerId, { text: row.text, additions });
    // Emptied by an undo, the row stays only to hold a switch the learner turned on.
    else if (next.trim() || row.autoAdd) saved = await store(tx, learnerId, { text: next, additions });
    else await drop(tx, learnerId);
    if (next !== null) await event(tx, learnerId, { kind: "undo", chars: next.length, source: addition.source });
    const step = opts.followStep && addition.from && (await lockedStep(tx, learnerId, addition.from));
    if (step) await step.write({ ...step.judgement, additionStatus: "undone" });
    return { undone: next !== null, view: viewOf(saved) };
  });
}

/**
 * Nutshells, stored: what the map reads, and the learner's keep, edit, remove
 * and bring back, each logged to `learning_events`. Takes the database handle
 * (or a transaction). Learner-scoped throughout; a concept id arrives as it
 * reads now, and each write lands on the row that shows for it.
 */
import { and, eq } from "drizzle-orm";
import { conceptNutshells as nutshells, learningEvents } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { canonicalOf } from "./learner-map-read";
import type { MapDb } from "./learner-map-store";
import { loadFactModels } from "./learner-model-store";
import { conceptNutshells, resolveNutshells, type ConceptNutshell, type NutshellRow, type ResolvedNutshell } from "./nutshell";
import { loadIdentityState } from "./same-idea-store";

const ROW = { id: nutshells.id, conceptId: nutshells.conceptId, text: nutshells.text, removedAt: nutshells.removedAt, updatedAt: nutshells.updatedAt };

const loadRows = (db: MapDb, learnerId: string): Promise<NutshellRow[]> => db.select(ROW).from(nutshells).where(eq(nutshells.learnerId, learnerId));

/** Every concept's Nutshell, by concept id as it reads now. `aliasOf`: Same Idea's merges in force. */
export async function loadConceptNutshells(db: MapDb, learnerId: string, aliasOf: Record<string, string> = {}): Promise<Record<string, ConceptNutshell>> {
  const rows = await loadRows(db, learnerId);
  if (!rows.length) return {};
  const canonical = (id: string) => aliasOf[id] ?? id;
  const kept = [...new Set(rows.filter((r) => !r.removedAt).map((r) => canonical(r.conceptId)))];
  const models = kept.length ? await loadFactModels(db, learnerId, { conceptIds: kept }) : [];
  return conceptNutshells(rows, canonical, (id) => models.filter((m) => m.conceptId === id).map((m) => m.grasp));
}

type Change = { type: "NutshellKept" | "NutshellEdited" | "NutshellRemoved" | "NutshellBroughtBack"; row: { id: string; conceptId: string; text: string }; practiceId?: string };

const logChange = (db: MapDb, learnerId: string, { type, row, practiceId }: Change) =>
  db.insert(learningEvents).values({ id: newId("evt"), learnerId, type, payload: { nutshellId: row.id, conceptId: row.conceptId, text: row.text, ...(practiceId ? { practiceId } : {}) } });

async function canonicalIds(db: MapDb, learnerId: string) {
  const { aliases } = await loadIdentityState(db, learnerId);
  const merges = new Map(aliases.map((a) => [a.aliasId, a.canonicalId]));
  return (id: string) => canonicalOf(merges, id);
}

/** The row showing for a concept, if the learner has one, wherever a merge has put it. */
async function shownFor(db: MapDb, learnerId: string, conceptId: string): Promise<ResolvedNutshell> {
  const [rows, canonical] = await Promise.all([loadRows(db, learnerId), canonicalIds(db, learnerId)]);
  return resolveNutshells(rows, canonical).get(canonical(conceptId)) ?? { kept: null, removed: null };
}

const update = (db: MapDb, learnerId: string, id: string, set: Partial<typeof nutshells.$inferInsert>) =>
  db.update(nutshells).set({ ...set, updatedAt: new Date() }).where(and(eq(nutshells.id, id), eq(nutshells.learnerId, learnerId)));

/** Keep a sentence as the concept's Nutshell. A new one replaces whatever row the concept had. */
export async function storeKeptNutshell(db: MapDb, learnerId: string, input: { conceptId: string; text: string; practiceId: string }) {
  const conceptId = (await canonicalIds(db, learnerId))(input.conceptId);
  const now = new Date();
  const fresh = { text: input.text, practiceSessionId: input.practiceId, removedAt: null, createdAt: now, updatedAt: now };
  const [row] = await db
    .insert(nutshells)
    .values({ id: newId("nut"), learnerId, conceptId, ...fresh })
    .onConflictDoUpdate({ target: [nutshells.learnerId, nutshells.conceptId], set: fresh })
    .returning(ROW);
  await logChange(db, learnerId, { type: "NutshellKept", row: row!, practiceId: input.practiceId });
}

/** Save the learner's edit as written, with no re-judging. False when the concept has no kept Nutshell. */
export async function storeNutshellEdit(db: MapDb, learnerId: string, conceptId: string, text: string): Promise<boolean> {
  const { kept } = await shownFor(db, learnerId, conceptId);
  if (!kept) return false;
  if (kept.text === text) return true;
  await update(db, learnerId, kept.id, { text });
  await logChange(db, learnerId, { type: "NutshellEdited", row: { ...kept, text } });
  return true;
}

/** Soft: the row stays, so it can be brought back. False when the concept has no kept Nutshell. */
export async function storeNutshellRemoved(db: MapDb, learnerId: string, conceptId: string): Promise<boolean> {
  const { kept } = await shownFor(db, learnerId, conceptId);
  if (!kept) return false;
  await update(db, learnerId, kept.id, { removedAt: new Date() });
  await logChange(db, learnerId, { type: "NutshellRemoved", row: kept });
  return true;
}

/** False when the concept has nothing removed to bring back. */
export async function storeNutshellBroughtBack(db: MapDb, learnerId: string, conceptId: string): Promise<boolean> {
  const { removed } = await shownFor(db, learnerId, conceptId);
  if (!removed) return false;
  await update(db, learnerId, removed.id, { removedAt: null });
  await logChange(db, learnerId, { type: "NutshellBroughtBack", row: removed });
  return true;
}

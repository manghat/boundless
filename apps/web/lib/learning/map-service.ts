import "server-only";
import { eq } from "drizzle-orm";
import { db, learnerConcepts } from "@/lib/db";
import { loadWholeMapSnapshot } from "./learner-map-store";
import { wholeMapOf, type OutcomeRegion, type WholeMap } from "./learner-map-read";
import { plannerHeldConcepts as nearestHeldForPlanner } from "./same-idea";
import { judgeSameIdea, type LearnerSameIdea } from "./same-idea-store";
import { hasFieldNotes, readFieldNotes } from "./field-notes-store";
import type { FieldNotes } from "./field-notes";
import { loadMapView, storeMapView } from "./map-view-store";
import { storeNutshellBroughtBack, storeNutshellEdit, storeNutshellRemoved } from "./nutshell-store";
import type { MapView } from "./schemas";
import { getOutcome, LearningError, listHeldConcepts, type RegionalOutcome } from "./service";

/** The learner's whole Learning Map, its view preference, and Same Idea, server side. Always scoped by learnerId. */

/** Every region of the learner's one Learning Map at once, for the whole-map view and the Desk glimpse. */
export async function getWholeMap(learnerId: string): Promise<WholeMap> {
  return wholeMapOf(await loadWholeMapSnapshot(db, learnerId));
}

/** Whether anything has landed in an outcome's region, for the workspace's link to its Field Notes. */
export async function regionHasFieldNotes(learnerId: string, region: OutcomeRegion): Promise<boolean> {
  return hasFieldNotes(db, learnerId, region);
}

/** An outcome and its Field Notes, for the page. 404 unless the outcome is the learner's. */
export async function loadFieldNotes(learnerId: string, outcomeId: string): Promise<{ outcome: RegionalOutcome; notes: FieldNotes }> {
  const outcome = await getOutcome(learnerId, outcomeId);
  return { outcome, notes: await readFieldNotes(db, learnerId, outcome.region) };
}

/** The learner's own hand on a kept Nutshell: edited as written, removed, or brought back. */
export type NutshellChange = { action: "edit"; conceptId: string; text: string } | { action: "remove"; conceptId: string } | { action: "bring-back"; conceptId: string };

/** 404 when the concept has no such Nutshell of this learner's. Each change logs itself, in one transaction with its write. */
export async function changeNutshell(learnerId: string, change: NutshellChange): Promise<void> {
  const done = await db.transaction((tx) => {
    if (change.action === "edit") return storeNutshellEdit(tx, learnerId, change.conceptId, change.text);
    return change.action === "remove" ? storeNutshellRemoved(tx, learnerId, change.conceptId) : storeNutshellBroughtBack(tx, learnerId, change.conceptId);
  });
  if (!done) throw new LearningError("That nutshell isn't here any more.", 404);
}

/** How the learner likes to look at their whole map: lens and tuning drawer. Defaults until they change it. */
export async function getMapView(learnerId: string): Promise<MapView> {
  return loadMapView(db, learnerId);
}

/** Remember the learner's lens and drawer. Only the view preference is written; the map itself is untouched. */
export async function saveMapView(learnerId: string, view: MapView): Promise<MapView> {
  return storeMapView(db, learnerId, view);
}

/** The learner's Same idea / Not the same on a Stack, or undoing a merge (unsure). Their word overrides the model's. */
export async function settleSameIdea(learnerId: string, input: LearnerSameIdea): Promise<void> {
  const write = await judgeSameIdea(db, learnerId, input);
  if (!write) throw new LearningError("Those ideas aren't on your map any more.", 404);
}

/**
 * What the planner is told the learner holds: the held concepts nearest the
 * video's ideas, by embedding, instead of the 40 most recent (which stand in
 * until the video's ideas are embedded at a checkpoint).
 */
export async function plannerHeldConcepts(learnerId: string, incomingKeys: string[], existingNodeIds: string[], embeddingModel: string) {
  const [held, rows] = await Promise.all([
    listHeldConcepts(learnerId),
    db
      .select({ id: learnerConcepts.id, key: learnerConcepts.key, label: learnerConcepts.label, definition: learnerConcepts.definition, embedding: learnerConcepts.embedding, embeddingModel: learnerConcepts.embeddingModel, createdAt: learnerConcepts.createdAt })
      .from(learnerConcepts)
      .where(eq(learnerConcepts.learnerId, learnerId)),
  ]);
  const concepts = rows.map((r) => ({
    id: r.id,
    key: r.key,
    label: r.label,
    definition: r.definition,
    embedding: r.embedding?.length && r.embeddingModel === embeddingModel ? { model: embeddingModel, vector: r.embedding } : null,
    checked: true,
    createdAt: r.createdAt.toISOString(),
  }));
  return nearestHeldForPlanner(held, concepts, incomingKeys, existingNodeIds);
}

/**
 * The owner's review of Common Ground (#300, #323): what /owner/common-ground
 * shows, and the owner's Promote and Retire. Reads and writes through the
 * Common Ground store; makes no model calls.
 */
import { and, asc, eq, inArray, isNotNull, or, sql } from "drizzle-orm";
import { commonGroundConcepts, commonGroundVerdicts, resources } from "@/lib/db/schema";
import type { MapDb } from "./learner-map-store";
import { cosine } from "./same-idea";
import { conceptKey, effectiveVerdicts, pairKey, type CommonGroundFlag, type PairVerdict } from "./common-ground";
import { pairHashOf, reclusterCommonGround, recordOwnerVerdict, type ClusterCounts, type CommonGroundModels } from "./common-ground-store";

/** Each flag, in the words the owner reads. */
export const FLAG_WORDS: Record<CommonGroundFlag, string> = {
  "far-from-centre": "far from its centre",
  "two-centres": "judged the same as two different centres",
  grew: "grew by 10 or more in one rebuild",
};

/** How many of the largest Common Ideas the page lists. */
export const LARGEST = 20;
/** Almost rows under each Common Idea. */
export const ALMOST = 3;

type Concept = { key: string; label: string; videoTitle: string };
/** Cosine to the centre, or null while either has no current-model embedding. */
type Closeness = { closeness: number | null };

export type ReviewMember = Concept &
  Closeness & {
    role: "core" | "supporting" | "assumed";
    tried: number;
    passed: number;
    /** The member's flag, in words. */
    flag: string | null;
    /** Joined by the owner's Promote. */
    byYou: boolean;
  };

/** A pair with the centre that isn't a member: a near miss, or one the owner decided. */
export type ReviewPair = Concept & Closeness & { verdict: "same" | "different" | "unsure" };

export type ReviewIdea = {
  centre: Concept;
  /** Why it is flagged, in words; empty when it isn't. */
  reasons: string[];
  /** Everyone but the centre, closest first. */
  members: ReviewMember[];
  /** Up to 3 pairs the judge called unsure or a different grain, strongest first. */
  almost: ReviewPair[];
  /** Pairs the owner decided that aren't members: retired, or promoted but not joined. */
  yours: ReviewPair[];
};

/** An owner verdict whose pair isn't shown under a listed centre (say the centre moved): kept in view so it can always be undone. */
export type OwnerOverride = { a: Concept; b: Concept; verdict: "same" | "different"; reason: string; at: Date };

export type CommonGroundReview = { flagged: ReviewIdea[]; largest: ReviewIdea[]; overrides: OwnerOverride[] };

export async function loadCommonGroundReview(db: MapDb, models: CommonGroundModels): Promise<CommonGroundReview> {
  const rows = await db
    .select({
      externalId: commonGroundConcepts.externalId,
      slug: commonGroundConcepts.slug,
      label: commonGroundConcepts.label,
      role: commonGroundConcepts.role,
      textHash: commonGroundConcepts.textHash,
      commonIdea: commonGroundConcepts.commonIdea,
      flag: commonGroundConcepts.flag,
      tried: commonGroundConcepts.tried,
      passed: commonGroundConcepts.passed,
    })
    .from(commonGroundConcepts);
  const byKey = new Map(rows.map((r) => [conceptKey(r.externalId, r.slug), r]));

  const membersOf = new Map<string, string[]>();
  for (const [key, r] of byKey) if (r.commonIdea) membersOf.set(r.commonIdea, [...(membersOf.get(r.commonIdea) ?? []), key]);
  const size = (centre: string) => membersOf.get(centre)?.length ?? 1;
  const bySize = (a: string, b: string) => size(b) - size(a) || a.localeCompare(b);
  // A flagged concept outside every Common Idea is listed on its own.
  const flaggedCentres = [...new Set([...byKey].filter(([, r]) => r.flag).map(([key, r]) => r.commonIdea ?? key))].sort(bySize);
  const largestCentres = [...membersOf.keys()].sort(bySize).slice(0, LARGEST);
  const centres = [...new Set([...flaggedCentres, ...largestCentres])];

  // The verdicts that count, for pairs with a centre, and every owner verdict.
  const stored = await db
    .select()
    .from(commonGroundVerdicts)
    .where(or(eq(commonGroundVerdicts.by, "owner"), ...(centres.length ? [inArray(commonGroundVerdicts.aKey, centres), inArray(commonGroundVerdicts.bKey, centres)] : [])));
  // The owner's newest word on each pair.
  const owned = new Map<string, (typeof stored)[number]>();
  for (const v of stored) {
    const held = owned.get(pairKey(v.aKey, v.bKey));
    if (v.by === "owner" && (!held || v.createdAt >= held.createdAt)) owned.set(pairKey(v.aKey, v.bKey), v);
  }
  const hashes = new Map([...byKey].map(([key, r]) => [key, r.textHash]));
  const verdicts = effectiveVerdicts(
    stored.map((v) => ({ ...v, at: v.createdAt.toISOString() })),
    { pairHash: (a, b) => pairHashOf(hashes, a, b), judgeModel: models.judgeModel, promptVersion: models.promptVersion },
  );
  const centreSet = new Set(centres);
  const withCentre = new Map<string, PairVerdict[]>();
  for (const v of verdicts.values()) for (const c of [v.aKey, v.bKey]) if (centreSet.has(c)) withCentre.set(c, [...(withCentre.get(c) ?? []), v]);

  const involved = [
    ...centres.flatMap((c) => [c, ...(membersOf.get(c) ?? []), ...(withCentre.get(c) ?? []).flatMap((v) => [v.aKey, v.bKey])]),
    ...[...owned.values()].flatMap((v) => [v.aKey, v.bKey]),
  ];
  const videoIds = [...new Set(involved.flatMap((k) => (byKey.has(k) ? [byKey.get(k)!.externalId] : [])))];
  const [titled, embedded] = await Promise.all([videoTitles(db, videoIds), embeddings(db, videoIds, models.embeddingModel)]);
  // Only concepts of videos still understood somewhere are shown.
  const concept = (key: string): Concept | null => {
    const r = byKey.get(key);
    const videoTitle = r ? titled.get(r.externalId) : undefined;
    return r && videoTitle !== undefined ? { key, label: r.label, videoTitle } : null;
  };
  const closeness = (a: string, b: string) => {
    const x = embedded.get(a);
    const y = embedded.get(b);
    return x && y ? cosine({ model: models.embeddingModel, vector: x }, { model: models.embeddingModel, vector: y }) : null;
  };
  const strongest = (a: Closeness & { key: string }, b: Closeness & { key: string }) => (b.closeness ?? -1) - (a.closeness ?? -1) || a.key.localeCompare(b.key);

  const ideaOf = (centreKey: string): ReviewIdea | null => {
    const centre = concept(centreKey);
    if (!centre) return null;
    const memberKeys = (membersOf.get(centreKey) ?? []).filter((k) => k !== centreKey);
    const members = memberKeys
      .flatMap((k): ReviewMember[] => {
        const c = concept(k);
        const r = byKey.get(k)!;
        const byYou = verdicts.get(pairKey(centreKey, k))?.by === "owner";
        return c ? [{ ...c, role: r.role, closeness: closeness(centreKey, k), tried: r.tried, passed: r.passed, flag: r.flag ? FLAG_WORDS[r.flag] : null, byYou }] : [];
      })
      .sort(strongest);
    const pairs = (withCentre.get(centreKey) ?? []).flatMap((v) => {
      const other = v.aKey === centreKey ? v.bKey : v.aKey;
      const c = memberKeys.includes(other) ? null : concept(other);
      return c ? [{ pair: { ...c, closeness: closeness(centreKey, other), verdict: v.verdict }, v }] : [];
    });
    const almost = pairs
      .filter(({ v }) => v.by === "model" && (v.verdict === "unsure" || (v.verdict === "same" && v.grain !== "same")))
      .map((p) => p.pair)
      .sort(strongest)
      .slice(0, ALMOST);
    const yours = pairs
      .filter(({ v }) => v.by === "owner")
      .map((p) => p.pair)
      .sort(strongest);
    const reasons = [...new Set([centreKey, ...memberKeys].flatMap((k) => {
      const flag = byKey.get(k)?.flag;
      return flag ? [FLAG_WORDS[flag]] : [];
    }))];
    return { centre, reasons, members, almost, yours };
  };

  const ideas = new Map<string, ReviewIdea>();
  for (const c of centres) {
    const idea = ideaOf(c);
    if (idea) ideas.set(c, idea);
  }
  const pick = (list: string[]) => list.flatMap((c) => (ideas.has(c) ? [ideas.get(c)!] : []));
  const flagged = pick(flaggedCentres);
  const largest = pick(largestCentres);

  // Owner pairs shown under a listed centre, as a member by you or in `yours`.
  const shown = new Set(
    [...flagged, ...largest].flatMap((i) => [...i.members.filter((m) => m.byYou), ...i.yours].map((p) => pairKey(i.centre.key, p.key))),
  );
  const named = (key: string): Concept => {
    const r = byKey.get(key);
    return concept(key) ?? { key, label: r?.label ?? key, videoTitle: r ? (titled.get(r.externalId) ?? "no longer understood") : "no longer understood" };
  };
  const overrides = [...owned]
    .filter(([key, v]) => !shown.has(key) && v.verdict !== "unsure")
    .map(([, v]): OwnerOverride => ({ a: named(v.aKey), b: named(v.bKey), verdict: v.verdict as "same" | "different", reason: v.reason ?? "", at: v.createdAt }))
    .sort((x, y) => y.at.getTime() - x.at.getTime());
  return { flagged, largest, overrides };
}

/**
 * Promote (`same`) or Retire (`different`) a pair with a one-line reason:
 * appended as the owner's verdict, then Common Ground is re-clustered at once
 * with no model calls. A save without a reason is refused.
 */
export async function saveOwnerVerdict(
  db: MapDb,
  models: CommonGroundModels,
  input: { aKey: string; bKey: string; verdict: "same" | "different"; reason: string },
): Promise<ClusterCounts> {
  await recordOwnerVerdict(db, input);
  return reclusterCommonGround(db, models);
}

/** Each video's title, from its earliest ready copy; videos with none are absent. */
async function videoTitles(db: MapDb, externalIds: string[]): Promise<Map<string, string>> {
  if (!externalIds.length) return new Map();
  const rows = await db
    .selectDistinctOn([resources.externalId], { externalId: resources.externalId, title: resources.title })
    .from(resources)
    .where(and(inArray(resources.externalId, externalIds), eq(resources.status, "ready"), sql`${resources.understanding} is not null`))
    .orderBy(resources.externalId, asc(resources.createdAt), asc(resources.id));
  return new Map(rows.map((r) => [r.externalId, r.title ?? r.externalId]));
}

/** Current-model embeddings of these videos' concepts, by key. */
async function embeddings(db: MapDb, externalIds: string[], model: string): Promise<Map<string, number[]>> {
  if (!externalIds.length) return new Map();
  const rows = await db
    .select({ externalId: commonGroundConcepts.externalId, slug: commonGroundConcepts.slug, embedding: commonGroundConcepts.embedding })
    .from(commonGroundConcepts)
    .where(and(inArray(commonGroundConcepts.externalId, externalIds), eq(commonGroundConcepts.embeddingModel, model), isNotNull(commonGroundConcepts.embedding)));
  return new Map(rows.map((r) => [conceptKey(r.externalId, r.slug), r.embedding!]));
}

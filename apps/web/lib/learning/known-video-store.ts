/**
 * The Known Video lookup and its evidence, over a database handle: the part of
 * the Common Ground store the Gap-Closing Finder reads.
 *
 * Lookup: the gap's embedding (made by the caller, of the current embedding
 * model) is matched against Common Ground concepts of that model at or above
 * the Known Video floor, with exact pgvector cosine. Each match is expanded
 * through its Common Idea, so one hit reaches every video teaching that idea.
 * Then eligibility and the pre-check ranking (`rankKnownVideos`) pick which
 * videos are worth a check. The ranking only picks; the check decides.
 *
 * Evidence: each check adds to the matched concept's tried counter, and to
 * passed when it passes. No learner ids are stored with it.
 */
import { and, asc, cosineDistance, desc, eq, gte, inArray, isNotNull, sql } from "drizzle-orm";
import { commonGroundConcepts, resources } from "@/lib/db/schema";
import type { MapDb } from "./learner-map-store";
import { conceptKey } from "./common-ground";
import { MAX_CHECK_SECONDS, type KnownCheck, type KnownVideo } from "./finder";
import type { Calibration, ResourceUnderstanding, SegmentKind } from "./schemas";
import { canonicalYouTubeUrl } from "./youtube";

/** Lowest cosine at which a video concept matches a gap. The Same Idea floor until the routing eval (#301) sets it. */
export const KNOWN_VIDEO_FLOOR = 0.79;
/** Nearest concepts read per lookup, before expansion. */
const HIT_LIMIT = 20;

/** Segment kinds that teach a concept, rather than mention it. */
const TEACHING_KINDS: ReadonlySet<SegmentKind> = new Set(["concept", "worked-example", "demonstration"]);
const LEVELS = ["introductory", "intermediate", "advanced"] as const;
const LEVEL_FOR: Record<Calibration["familiarity"], (typeof LEVELS)[number]> = {
  new: "introductory",
  "heard-of-it": "introductory",
  "used-it": "intermediate",
  "teach-it": "advanced",
};

export type KnownVideoLookup = {
  /** The gap's text, embedded by `embeddingModel`. */
  embedding: number[];
  /** The current embedding model: rows of any other model are never compared. */
  embeddingModel: string;
  /** Videos never offered: the gap's own, attached to the outcome, dismissed, or already failed for this target. */
  avoid: Iterable<string>;
  familiarity: Calibration["familiarity"];
  floor?: number;
};

/** Eligible Known Videos, best first, one per video. */
export async function lookupKnownVideos(db: MapDb, input: KnownVideoLookup): Promise<KnownVideo[]> {
  const floor = input.floor ?? KNOWN_VIDEO_FLOOR;
  const current = and(eq(commonGroundConcepts.embeddingModel, input.embeddingModel), isNotNull(commonGroundConcepts.embedding));
  const similarity = sql<number>`1 - (${cosineDistance(commonGroundConcepts.embedding, input.embedding)})`;
  const hits = await db
    .select({ externalId: commonGroundConcepts.externalId, slug: commonGroundConcepts.slug, role: commonGroundConcepts.role, commonIdea: commonGroundConcepts.commonIdea, similarity })
    .from(commonGroundConcepts)
    .where(and(current, gte(similarity, floor)))
    .orderBy(desc(similarity))
    .limit(HIT_LIMIT);
  if (!hits.length) return [];

  const ideas = [...new Set(hits.flatMap((h) => (h.commonIdea ? [h.commonIdea] : [])))];
  const members = ideas.length
    ? await db
        .select({ externalId: commonGroundConcepts.externalId, slug: commonGroundConcepts.slug, role: commonGroundConcepts.role, commonIdea: commonGroundConcepts.commonIdea })
        .from(commonGroundConcepts)
        .where(and(current, inArray(commonGroundConcepts.commonIdea, ideas)))
    : [];

  // Each concept's match strength: its own similarity, or that of the hit whose Common Idea reached it.
  const strengthOfIdea = new Map<string, number>();
  for (const h of hits) if (h.commonIdea) strengthOfIdea.set(h.commonIdea, Math.max(strengthOfIdea.get(h.commonIdea) ?? -1, Number(h.similarity)));
  const matched = new Map<string, MatchedConcept>();
  const add = (c: Omit<MatchedConcept, "strength">, strength: number) => {
    const key = conceptKey(c.externalId, c.slug);
    const held = matched.get(key);
    if (!held || held.strength < strength) matched.set(key, { ...c, strength });
  };
  for (const h of hits) add(h, Number(h.similarity));
  for (const m of members) add(m, strengthOfIdea.get(m.commonIdea!) ?? -1);

  const videos = await earliestReadyCopies(db, [...new Set([...matched.values()].map((c) => c.externalId))]);
  return rankKnownVideos([...matched.values()], videos, { avoid: input.avoid, familiarity: input.familiarity });
}

/** One Known Video check, counted on the concept that matched. Never throws: evidence must not break a Finder run. */
export async function recordKnownVideoCheck(db: MapDb, check: KnownCheck): Promise<void> {
  const i = check.concept.indexOf("/");
  const externalId = check.concept.slice(0, i);
  const slug = check.concept.slice(i + 1);
  try {
    await db
      .update(commonGroundConcepts)
      .set({ tried: sql`${commonGroundConcepts.tried} + 1`, passed: sql`${commonGroundConcepts.passed} + ${check.passed ? 1 : 0}` })
      .where(and(eq(commonGroundConcepts.externalId, externalId), eq(commonGroundConcepts.slug, slug)));
  } catch (err) {
    console.error("[common-ground] Known Video evidence not recorded", err);
  }
}

// ---------------------------------------------------------------------------

type MatchedConcept = { externalId: string; slug: string; role: "core" | "supporting" | "assumed"; commonIdea: string | null; strength: number };
type ReadyCopy = { externalId: string; title: string; author: string | null; thumbnailUrl: string | null; durationSeconds: number | null; understanding: ResourceUnderstanding };

/**
 * Eligibility, then the pre-check ranking, one entry per video (its best
 * concept). Eligible: role core or supporting; a teaching segment covers the
 * concept; 75 minutes or less; not avoided. Ranked by match strength, then
 * core before supporting, then a level fitting the learner's familiarity,
 * then a shorter teaching stretch.
 */
export function rankKnownVideos(
  concepts: readonly MatchedConcept[],
  videos: readonly ReadyCopy[],
  opts: { avoid: Iterable<string>; familiarity: Calibration["familiarity"] },
): KnownVideo[] {
  const avoid = new Set(opts.avoid);
  const byId = new Map(videos.map((v) => [v.externalId, v]));
  const want = LEVELS.indexOf(LEVEL_FOR[opts.familiarity]);
  const scored = concepts.flatMap((c) => {
    const video = byId.get(c.externalId);
    if (!video || avoid.has(c.externalId) || c.role === "assumed") return [];
    if ((video.durationSeconds ?? 0) > MAX_CHECK_SECONDS) return [];
    const teaching = video.understanding.segments.filter((s) => TEACHING_KINDS.has(s.kind) && s.conceptIds.includes(c.slug));
    if (!teaching.length) return [];
    return [
      {
        c,
        video,
        core: c.role === "core" ? 0 : 1,
        fit: Math.abs(LEVELS.indexOf(video.understanding.level) - want),
        stretch: teaching.reduce((sum, s) => sum + Math.max(0, s.end - s.start), 0),
      },
    ];
  });
  scored.sort((a, b) => b.c.strength - a.c.strength || a.core - b.core || a.fit - b.fit || a.stretch - b.stretch || a.c.externalId.localeCompare(b.c.externalId));
  const seen = new Set<string>();
  const out: KnownVideo[] = [];
  for (const { c, video } of scored) {
    if (seen.has(c.externalId)) continue;
    seen.add(c.externalId);
    out.push({
      provider: "youtube",
      externalId: video.externalId,
      url: canonicalYouTubeUrl(video.externalId),
      title: video.title,
      author: video.author,
      thumbnailUrl: video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.externalId}/hqdefault.jpg`,
      durationSeconds: video.durationSeconds,
      publishedAt: null,
      match: { concept: conceptKey(c.externalId, c.slug), commonIdea: c.commonIdea },
    });
  }
  return out;
}

/** The earliest ready copy of each video: the shared understanding Common Ground was built from. */
async function earliestReadyCopies(db: MapDb, externalIds: string[]): Promise<ReadyCopy[]> {
  if (!externalIds.length) return [];
  const rows = await db
    .selectDistinctOn([resources.externalId], {
      externalId: resources.externalId,
      title: resources.title,
      author: resources.author,
      thumbnailUrl: resources.thumbnailUrl,
      durationSeconds: resources.durationSeconds,
      understanding: resources.understanding,
    })
    .from(resources)
    .where(and(inArray(resources.externalId, externalIds), eq(resources.status, "ready"), isNotNull(resources.understanding)))
    .orderBy(resources.externalId, asc(resources.createdAt), asc(resources.id));
  return rows.flatMap((r) => (r.understanding ? [{ ...r, understanding: r.understanding }] : []));
}

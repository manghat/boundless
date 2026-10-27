/**
 * Facts on a video's shared understanding. Understandings from before Facts
 * existed gain them lazily, the first time something needs them: one
 * extraction per video, merged in here without touching anything else, so the
 * concept and segment ids every learner on the video shares stay the same.
 */
import type { ReasoningChain, ResourceFact, ResourceUnderstanding } from "./schemas";

/** What a Fact extraction returns for an old understanding: Facts and chains by segment index. */
export type FactExtraction = {
  segments: { index: number; facts: ResourceFact[]; chains: ReasoningChain[] }[];
};

/** True until every segment carries Facts (an empty list counts: that segment was read and has none). */
export function needsFacts(u: ResourceUnderstanding): boolean {
  return u.segments.some((s) => !s.facts || !s.chains);
}

/**
 * The understanding with each segment's Facts and chains from the extraction.
 * Keeps only Facts under a concept the understanding names, the first of any
 * repeated Fact id, and chains whose Facts all exist with a conclusion that
 * isn't one of its own premises.
 */
export function withFacts(u: ResourceUnderstanding, extraction: FactExtraction): ResourceUnderstanding {
  const named = new Set(u.concepts.map((c) => c.id));
  const bySegment = new Map(extraction.segments.map((s) => [s.index, s]));
  const kept = new Set<string>();
  const facts = u.segments.map((_, i) =>
    (bySegment.get(i)?.facts ?? []).filter((f) => {
      if (!named.has(f.conceptId) || kept.has(f.id)) return false;
      kept.add(f.id);
      return true;
    }),
  );
  return {
    ...u,
    segments: u.segments.map((s, i) => ({
      ...s,
      facts: facts[i]!,
      chains: (bySegment.get(i)?.chains ?? []).filter(
        (c) => c.premises.length > 0 && kept.has(c.conclusion) && c.premises.every((p) => kept.has(p) && p !== c.conclusion),
      ),
    })),
  };
}

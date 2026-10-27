/**
 * Video models think in clock time. Asked for "seconds" they sometimes write
 * the clock digits instead (17:04 → 1704), inconsistently within one answer.
 * So the model writes timestamps as clock strings ("17:04"), and we convert
 * to seconds — on the finished object, and live on the streamed JSON text so
 * clients keep receiving the canonical numeric `ResourceUnderstanding`.
 */
import { z } from "zod";
import { withFacts } from "@/lib/learning/facts";
import { candidateCheck, reasoningChain, resourceFact, resourceSegment, resourceUnderstanding, type CandidateCheck, type ResourceUnderstanding } from "@/lib/learning/schemas";

const clockString = z
  .string()
  .describe("Clock timestamp exactly as it appears in the video player, e.g. \"0:00\", \"4:42\", \"1:02:05\".");

/** Facts and chains the model writes for one segment. Required: only old stored understandings lack them. */
export const segmentFacts = z.object({
  facts: z.array(resourceFact).describe("The Facts this segment establishes, 0-5. Empty for intros, outros, sponsors and asides."),
  chains: z
    .array(reasoningChain)
    .describe("Reasoning the segment walks through: premises ⇒ conclusion, over Fact ids from this resource. Empty when it only states things."),
});

export const modelUnderstanding = resourceUnderstanding.extend({
  segments: z
    .array(resourceSegment.extend({ start: clockString, end: clockString, ...segmentFacts.shape }))
    .describe("Contiguous, non-overlapping segments covering the full resource, 45s-4min each."),
});
export type ModelUnderstanding = z.infer<typeof modelUnderstanding>;

/** A Resource Candidate check, with its window in clock strings like everything else the video model writes. */
export const modelCandidateCheck = candidateCheck.extend({
  start: clockString.describe("Start of the stretch worth watching for this gap, as a clock timestamp."),
  end: clockString.describe("End of that stretch, as a clock timestamp. Usually 2-15 minutes after start, never the whole video unless it is short."),
});
export type ModelCandidateCheck = z.infer<typeof modelCandidateCheck>;

/** Clock strings → seconds. Unreadable times become NaN, which the finder drops. */
export function toCandidateCheck(c: ModelCandidateCheck): CandidateCheck {
  return { ...c, start: clockToSeconds(c.start), end: clockToSeconds(c.end) };
}

/** "4:42" → 282, "1:02:05" → 3725, "95" → 95. NaN for anything else. */
export function clockToSeconds(clock: string): number {
  const parts = clock.trim().split(":");
  if (!parts.length || parts.length > 3 || parts.some((p) => !/^\d{1,3}$/.test(p))) return Number.NaN;
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
}

/** Seconds for clock strings, and only Facts under the video's own concepts (with chains over Facts it kept). */
export function toCanonicalUnderstanding(u: ModelUnderstanding): ResourceUnderstanding {
  const segments = u.segments
    .map((s) => ({ ...s, start: clockToSeconds(s.start), end: clockToSeconds(s.end) }))
    .filter((s) => Number.isFinite(s.start) && Number.isFinite(s.end));
  return withFacts({ ...u, segments }, { segments: segments.map((s, index) => ({ index, facts: s.facts, chains: s.chains })) });
}

const TIME_FIELD = /"(start|end)"(\s*:\s*)"([0-9:]*)"/g;

/**
 * Rewrites `"start":"4:42"` → `"start":282` in a stream of JSON text chunks.
 * Text that might be the beginning of a time field is held back until the
 * field completes, so matches never straddle chunk boundaries.
 */
export function clockToSecondsText(): TransformStream<string, string> {
  let pending = "";
  const rewrite = (text: string) =>
    text.replace(TIME_FIELD, (m, key: string, sep: string, clock: string) => {
      const seconds = clockToSeconds(clock);
      return Number.isFinite(seconds) ? `"${key}"${sep}${seconds}` : m;
    });
  return new TransformStream({
    transform(chunk, controller) {
      pending = rewrite(pending + chunk);
      let cut = pending.length;
      // 1. A time field whose value hasn't closed yet: `"start":` or `"start":"4:4`.
      const lastKey = Math.max(pending.lastIndexOf('"start"'), pending.lastIndexOf('"end"'));
      if (lastKey >= 0) {
        const rest = pending.slice(lastKey);
        const seen = rest.match(/^"(?:start|end)"\s*(?::\s*("[0-9:]*)?)?/);
        if (seen && seen[0].length === rest.length) cut = lastKey;
      }
      // 2. A key that may still become "start"/"end": `"`, `"st`, `"en`, …
      if (cut === pending.length) {
        const partial = pending.match(/"(?:s(?:t(?:a(?:r(?:t)?)?)?)?|e(?:n(?:d)?)?)?$/);
        if (partial) cut -= partial[0].length;
      }
      if (cut > 0) controller.enqueue(pending.slice(0, cut));
      pending = pending.slice(cut);
    },
    flush(controller) {
      if (pending) controller.enqueue(rewrite(pending));
    },
  });
}

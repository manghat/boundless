import "server-only";
import { generateText, Output } from "ai";
import type { GoogleProviderMetadata } from "@ai-sdk/google";
import { newId } from "@/lib/id";
import { isInflight, sharedTextStream } from "@/lib/ai/inflight";
import { tutor } from "@/lib/ai/tutor";
import { candidateCheckPrompt, findSearchPrompt, type OutcomeReading } from "@/lib/ai/prompts";
import { modelCandidateCheck, toCandidateCheck } from "@/lib/ai/understanding";
import {
  CHECK_LIMIT,
  findStream,
  MAX_CHECK_SECONDS,
  pickToCheck,
  plainQueries,
  toCandidate,
  youTubeIdsIn,
  type FinderResult,
  type FindStore,
  type FoundVideo,
} from "@/lib/learning/finder";
import type { Calibration, CandidateCheck, ResourceCandidate } from "@/lib/learning/schemas";
import { callRecordFromEnd } from "@/lib/learning/cost";
import type { AiMeter, StoredCandidate } from "@/lib/learning/service";
import { canonicalYouTubeUrl, fetchYouTubeMeta } from "@/lib/learning/youtube";

const TEXT = { "content-type": "text/plain; charset=utf-8" };

type CandidateContext = { outcome: OutcomeReading; calibration: Calibration; gap: { title: string; description?: string; closureTarget: string; resourceCriteria: string } };

/** The candidate check: a cheap, focused watch of one video against one target. Null when the call fails. */
export async function checkVideo(video: FoundVideo, context: CandidateContext, onEnd: (e: Parameters<typeof callRecordFromEnd>[0]) => void): Promise<CandidateCheck | null> {
  try {
    const { output } = await generateText({
      model: tutor().model("find"),
      output: Output.object({ schema: modelCandidateCheck }),
      providerOptions: { google: { mediaResolution: "MEDIA_RESOLUTION_LOW", thinkingConfig: { thinkingLevel: "low" } } },
      abortSignal: AbortSignal.timeout(120_000),
      onEnd,
      messages: [
        {
          role: "user",
          content: [
            { type: "file", data: video.url, mediaType: "video/mp4" },
            { type: "text", text: candidateCheckPrompt({ ...context, video }) },
          ],
        },
      ],
    });
    return toCandidateCheck(output);
  } catch (err) {
    // One video failing its check is the same as it not passing.
    console.error(`candidate check ${video.externalId} failed`, err);
    return null;
  }
}

/**
 * The Gap-Closing Finder's pipeline, whatever it is closing — a gap from a
 * plan, or a repair with nothing attached that teaches it. Searches with
 * Gemini's Google Search grounding, keeps only YouTube videos that really
 * exist, then pre-watches a few of them with a cheap, focused check: does
 * this close the target, and where? Candidates stream in as each check
 * finishes; ones that don't help are never sent. Each is saved before it is
 * sent (see `findStream`), so it can be added straight away.
 *
 * A fresh saved run is returned as one chunk unless `refresh` is set.
 * Concurrent requests for the same `key` share one run.
 */
export async function findResponse(input: {
  key: string;
  refresh: boolean;
  fresh: () => Promise<{ searchedFor: string[]; candidates: StoredCandidate[] } | null>;
  context: CandidateContext;
  avoid: string[];
  store: FindStore;
  /**
   * Called once before a search that would call Gemini; cached and shared runs
   * are free. Returns the meter the run's model calls are recorded on.
   */
  spend?: () => Promise<AiMeter>;
}): Promise<Response> {
  const { key, context, avoid } = input;

  if (!input.refresh && !isInflight(key)) {
    const cached = await input.fresh();
    if (cached) {
      const result: FinderResult = {
        searchedFor: cached.searchedFor,
        checking: [],
        candidates: cached.candidates.filter((c) => c.status === "offered"),
      };
      return new Response(JSON.stringify(result), { headers: TEXT });
    }
  }

  const meter = isInflight(key) ? undefined : await input.spend?.();
  const record = (e: Parameters<typeof callRecordFromEnd>[0]) => meter?.(callRecordFromEnd(e));

  const stream = sharedTextStream(key, () => {

    async function check(video: FoundVideo): Promise<ResourceCandidate | null> {
      const checked = await checkVideo(video, context, record);
      return checked && toCandidate(newId("cand"), video, checked);
    }

    async function* run(): AsyncGenerator<string> {
      const search = await generateText({
        model: tutor().model("find"),
        tools: tutor().searchTools,
        providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
        prompt: findSearchPrompt({ ...context, avoid }),
        onEnd: record,
      });
      const grounding = (search.providerMetadata?.google as GoogleProviderMetadata | undefined)?.groundingMetadata;
      const searchedFor = plainQueries(grounding?.webSearchQueries ?? []);
      const mentioned = [search.text, ...search.sources.flatMap((s) => (s.sourceType === "url" ? [s.url] : []))].join("\n");

      // Made-up links don't survive YouTube's own lookup.
      const ids = pickToCheck(youTubeIdsIn(mentioned), avoid, CHECK_LIMIT * 2);
      const looked = await Promise.all(ids.map(async (id) => ({ id, meta: await fetchYouTubeMeta(id).catch(() => null) })));
      const videos: FoundVideo[] = looked
        .flatMap(({ id, meta }) =>
          meta && (meta.durationSeconds ?? 0) <= MAX_CHECK_SECONDS
            ? [{ provider: "youtube" as const, externalId: id, url: canonicalYouTubeUrl(id), ...meta }]
            : [],
        )
        .slice(0, CHECK_LIMIT);

      yield* findStream({ searchedFor, videos, model: tutor().modelId("find"), check, store: input.store });
    }

    // The run is saved as it streams; nothing is left to do once it ends.
    return { textStream: run(), finish: async () => {} };
  });

  return new Response(stream, { headers: TEXT });
}

import { generateText, Output } from "ai";
import type { GoogleProviderMetadata } from "@ai-sdk/google";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { newId } from "@/lib/id";
import { isInflight, sharedTextStream } from "@/lib/ai/inflight";
import { MODEL_IDS, models, searchTools } from "@/lib/ai/models";
import { candidateCheckPrompt, findSearchPrompt } from "@/lib/ai/prompts";
import { modelCandidateCheck, toCandidateCheck } from "@/lib/ai/understanding";
import {
  CHECK_LIMIT,
  finderJson,
  MAX_CHECK_SECONDS,
  pickToCheck,
  plainQueries,
  rankCandidates,
  toCandidate,
  youTubeIdsIn,
  type FinderResult,
  type FoundVideo,
} from "@/lib/learning/finder";
import type { ResourceCandidate } from "@/lib/learning/schemas";
import { getFinderGap, getFreshFind, saveGapFind } from "@/lib/learning/service";
import { canonicalYouTubeUrl, fetchYouTubeMeta } from "@/lib/learning/youtube";

export const maxDuration = 180;

const TEXT = { "content-type": "text/plain; charset=utf-8" };

/**
 * The Gap-Closing Finder for one Exploration Pocket. Searches with Gemini's
 * Google Search grounding, keeps only YouTube videos that really exist, then
 * pre-watches a few of them with a cheap, focused check: does this close the
 * gap, and where? Candidates stream in as each check finishes; ones that
 * don't help are never sent.
 *
 * Gaps are addressed through the attachment whose plan raised them, since gap
 * ids are only unique within one plan.
 *
 * A run made for the gap's current target is returned as one chunk; pass
 * `{ refresh: true }` to look again. Concurrent requests share one run.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ attachmentId: string; gapId: string }> }) => {
  const learner = await requireLearner();
  const { attachmentId, gapId } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { refresh?: boolean };
  const { outcome, gap, hash, avoid } = await getFinderGap(learner.id, attachmentId, gapId);
  const outcomeId = outcome.id;
  const key = `find:${attachmentId}:${gapId}:${hash}`;

  if (!body.refresh && !isInflight(key)) {
    const cached = await getFreshFind(learner.id, outcomeId, attachmentId, gapId, hash);
    if (cached) {
      const result: FinderResult = {
        searchedFor: cached.searchedFor,
        checking: [],
        candidates: cached.candidates.filter((c) => c.status === "offered"),
      };
      return new Response(JSON.stringify(result), { headers: TEXT });
    }
  }

  const context = { outcomeLabel: outcome.label, calibration: outcome.calibration, gap };

  const stream = sharedTextStream(key, () => {
    const found: ResourceCandidate[] = [];
    let searchedFor: string[] = [];
    let checked = 0;

    async function check(video: FoundVideo): Promise<ResourceCandidate | null> {
      try {
        const { output } = await generateText({
          model: models.find,
          output: Output.object({ schema: modelCandidateCheck }),
          providerOptions: { google: { mediaResolution: "MEDIA_RESOLUTION_LOW", thinkingConfig: { thinkingLevel: "low" } } },
          abortSignal: AbortSignal.timeout(120_000),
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
        return toCandidate(newId("cand"), video, toCandidateCheck(output));
      } catch (err) {
        // One video failing its check is the same as it not passing.
        console.error(`candidate check ${video.externalId} failed`, err);
        return null;
      }
    }

    async function* run(): AsyncGenerator<string> {
      const search = await generateText({
        model: models.find,
        tools: searchTools,
        providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
        prompt: findSearchPrompt({ ...context, avoid }),
      });
      const grounding = (search.providerMetadata?.google as GoogleProviderMetadata | undefined)?.groundingMetadata;
      searchedFor = plainQueries(grounding?.webSearchQueries ?? []);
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
      checked = videos.length;

      yield finderJson.open(
        searchedFor,
        videos.map((v) => ({ externalId: v.externalId, title: v.title })),
      );
      const pending = new Map(videos.map((v) => [v.externalId, check(v).then((c) => ({ id: v.externalId, c }))]));
      while (pending.size) {
        const { id, c } = await Promise.race(pending.values());
        pending.delete(id);
        if (!c) continue;
        yield finderJson.candidate(c, found.length === 0);
        found.push(c);
      }
      yield finderJson.close();
    }

    return {
      textStream: run(),
      finish: async () =>
        saveGapFind(learner.id, {
          outcomeId,
          attachmentId,
          gapId,
          gapTargetHash: hash,
          searchedFor,
          checked,
          model: MODEL_IDS.find,
          candidates: rankCandidates(found),
        }),
    };
  });

  return new Response(stream, { headers: TEXT });
});

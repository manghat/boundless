import { extractVideoId, isValidYouTubeUrl } from "../youtube.js";
import { fetchYouTubeMetadata } from "./youtube-metadata.js";
import { fetchYouTubeTranscript, durationFromSegments } from "./youtube-transcript.js";
import { readFromCache, writeToCache } from "./cache.js";
import { FRESHNESS_DAYS, type IngestResult, type IngestedResource, type ResourceFreshness } from "./types.js";

function buildFreshness(fetchedAt: string): ResourceFreshness {
  const ageMs = Date.now() - new Date(fetchedAt).getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  return {
    fetchedAt,
    staleDays: FRESHNESS_DAYS,
    isStale: ageDays > FRESHNESS_DAYS,
  };
}

export async function ingestYouTubeResource(url: string): Promise<IngestResult> {
  if (!isValidYouTubeUrl(url)) {
    return { ok: false, kind: "unsupported", message: "That URL doesn't look like a supported YouTube link." };
  }

  const videoId = extractVideoId(url);
  if (!videoId) {
    return { ok: false, kind: "unsupported", message: "Could not extract a video ID from that URL." };
  }

  const cached = readFromCache(videoId);
  if (cached && !cached.freshness.isStale) {
    return { ok: true, resource: cached };
  }

  const fetchedAt = new Date().toISOString();

  let metadata;
  let metadataSource: "youtube-data-api" | "oembed";
  try {
    const result = await fetchYouTubeMetadata(videoId, url);
    metadata = result.metadata;
    metadataSource = result.source;
  } catch (err) {
    if (err instanceof Error && "kind" in err) {
      const kind = (err as { kind: string }).kind;
      if (kind === "private") {
        return { ok: false, kind: "private", message: "This video is private or age-gated and cannot be imported." };
      }
    }
    return { ok: false, kind: "unsupported", message: "This video is unavailable or not supported." };
  }

  let transcriptResult;
  try {
    transcriptResult = await fetchYouTubeTranscript(videoId);
  } catch {
    transcriptResult = { available: false as const, reason: "Transcript fetch failed" };
  }

  // Derive duration from transcript if metadata source didn't provide it
  if (metadata.durationSeconds === null && transcriptResult.available) {
    metadata = {
      ...metadata,
      durationSeconds: durationFromSegments(transcriptResult.segments),
    };
  }

  const resource: IngestedResource = {
    metadata,
    transcript: transcriptResult.available ? transcriptResult.segments : null,
    transcriptAvailable: transcriptResult.available,
    provenance: {
      source: "youtube",
      fetchedAt,
      metadataSource,
      transcriptSource: transcriptResult.available ? "youtube-captions" : "none",
    },
    freshness: buildFreshness(fetchedAt),
  };

  writeToCache(videoId, resource);

  if (!transcriptResult.available) {
    return {
      ok: false,
      kind: "no-transcript",
      message: "This video doesn't have an available transcript. A transcript is needed to build your Learning Map.",
    };
  }

  return { ok: true, resource };
}

export type { IngestResult, IngestedResource, TranscriptSegment } from "./types.js";

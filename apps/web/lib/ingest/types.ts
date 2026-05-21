export type TranscriptSegment = {
  text: string;
  startSeconds: number;
  durationSeconds: number;
};

export type MetadataSource = "youtube-data-api" | "oembed";
export type TranscriptSource = "youtube-captions" | "none";

export type ResourceProvenance = {
  source: "youtube";
  fetchedAt: string;
  metadataSource: MetadataSource;
  transcriptSource: TranscriptSource;
};

// Treat the resource as stale after this many days
export const FRESHNESS_DAYS = 7;

export type ResourceFreshness = {
  fetchedAt: string;
  staleDays: number;
  isStale: boolean;
};

export type YouTubeResourceMetadata = {
  videoId: string;
  url: string;
  title: string;
  channelName: string;
  durationSeconds: number | null;
  publishedAt: string | null;
  thumbnailUrl: string;
};

export type IngestedResource = {
  metadata: YouTubeResourceMetadata;
  transcript: TranscriptSegment[] | null;
  transcriptAvailable: boolean;
  provenance: ResourceProvenance;
  freshness: ResourceFreshness;
};

export type IngestSuccess = {
  ok: true;
  resource: IngestedResource;
};

export type IngestError =
  | { ok: false; kind: "no-transcript"; message: string }
  | { ok: false; kind: "unsupported"; message: string }
  | { ok: false; kind: "private"; message: string }
  | { ok: false; kind: "network"; message: string };

export type IngestResult = IngestSuccess | IngestError;

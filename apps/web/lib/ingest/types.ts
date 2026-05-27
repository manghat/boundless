import type {
  LearningResourceImportRecord,
  LearningResourceImportMetadata,
  ResourceMetadataSource,
  ResourceTranscriptSource,
  TranscriptSegment,
} from "@broadly/domain";

export type { TranscriptSegment } from "@broadly/domain";
export type MetadataSource = ResourceMetadataSource;
export type TranscriptSource = ResourceTranscriptSource;

export type ResourceProvenance = LearningResourceImportRecord["provenance"];

// Treat the resource as stale after this many days
export const FRESHNESS_DAYS = 7;

export type ResourceFreshness = LearningResourceImportRecord["freshness"];

export type YouTubeResourceMetadata = LearningResourceImportMetadata;

export type IngestedResource = LearningResourceImportRecord;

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

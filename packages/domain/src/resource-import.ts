export type TranscriptSegment = {
  readonly text: string;
  readonly startSeconds: number;
  readonly durationSeconds: number;
};

export type ResourceMetadataSource = "youtube-data-api" | "oembed";
export type ResourceTranscriptSource = "youtube-captions" | "none";
export type ResourceImporterSource = "youtube";

export type LearningResourceImportMetadata = {
  readonly videoId: string;
  readonly url: string;
  readonly title: string;
  readonly channelName: string;
  readonly durationSeconds: number | null;
  readonly publishedAt: string | null;
  readonly thumbnailUrl: string;
};

export type LearningResourceImportRecord = {
  readonly metadata: LearningResourceImportMetadata;
  readonly transcript: readonly TranscriptSegment[] | null;
  readonly transcriptAvailable: boolean;
  readonly provenance: {
    readonly source: ResourceImporterSource;
    readonly fetchedAt: string;
    readonly metadataSource: ResourceMetadataSource;
    readonly transcriptSource: ResourceTranscriptSource;
  };
  readonly freshness: {
    readonly fetchedAt: string;
    readonly staleDays: number;
    readonly isStale: boolean;
  };
};

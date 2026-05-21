import { describe, it, expect, vi, beforeEach } from "vitest";
import type { IngestResult } from "../lib/ingest/types.js";

// Isolate cache I/O so tests don't write to disk
vi.mock("../lib/ingest/cache.js", () => ({
  readFromCache: () => null,
  writeToCache: () => undefined,
}));

// Provide controlled YouTube transcript responses
vi.mock("../lib/ingest/youtube-transcript.js", () => ({
  fetchYouTubeTranscript: vi.fn(),
  durationFromSegments: (segs: Array<{ startSeconds: number; durationSeconds: number }>) => {
    if (!segs.length) return null;
    const last = segs[segs.length - 1]!;
    return Math.ceil(last.startSeconds + last.durationSeconds);
  },
}));

// Provide controlled metadata responses
vi.mock("../lib/ingest/youtube-metadata.js", () => ({
  fetchYouTubeMetadata: vi.fn(),
}));

import { fetchYouTubeTranscript } from "../lib/ingest/youtube-transcript.js";
import { fetchYouTubeMetadata } from "../lib/ingest/youtube-metadata.js";
import { ingestYouTubeResource } from "../lib/ingest/index.js";

const mockMeta = {
  metadata: {
    videoId: "dQw4w9WgXcQ",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Test Video",
    channelName: "Test Channel",
    durationSeconds: null,
    publishedAt: null,
    thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
  },
  source: "oembed" as const,
};

const mockTranscript = [
  { text: "Hello world", startSeconds: 0, durationSeconds: 3 },
  { text: "This is a test", startSeconds: 3, durationSeconds: 4 },
];

beforeEach(() => {
  vi.mocked(fetchYouTubeMetadata).mockReset();
  vi.mocked(fetchYouTubeTranscript).mockReset();
});

describe("ingestYouTubeResource — validation", () => {
  it("rejects non-YouTube URLs immediately", async () => {
    const result = await ingestYouTubeResource("https://vimeo.com/123");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.kind).toBe("unsupported");
  });

  it("rejects empty strings", async () => {
    const result = await ingestYouTubeResource("");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.kind).toBe("unsupported");
  });
});

describe("ingestYouTubeResource — happy path", () => {
  it("returns a resource with transcript when both fetches succeed", async () => {
    vi.mocked(fetchYouTubeMetadata).mockResolvedValue(mockMeta);
    vi.mocked(fetchYouTubeTranscript).mockResolvedValue({ available: true, segments: mockTranscript });

    const result: IngestResult = await ingestYouTubeResource(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.resource.metadata.title).toBe("Test Video");
    expect(result.resource.transcriptAvailable).toBe(true);
    expect(result.resource.transcript).toHaveLength(2);
    expect(result.resource.provenance.source).toBe("youtube");
    expect(result.resource.provenance.transcriptSource).toBe("youtube-captions");
    expect(result.resource.freshness.isStale).toBe(false);
  });

  it("derives duration from transcript when metadata has none", async () => {
    vi.mocked(fetchYouTubeMetadata).mockResolvedValue(mockMeta);
    vi.mocked(fetchYouTubeTranscript).mockResolvedValue({ available: true, segments: mockTranscript });

    const result = await ingestYouTubeResource("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // last segment: startSeconds=3 + durationSeconds=4 = 7, ceil = 7
    expect(result.resource.metadata.durationSeconds).toBe(7);
  });

  it("records provenance fetchedAt as a valid ISO timestamp", async () => {
    vi.mocked(fetchYouTubeMetadata).mockResolvedValue(mockMeta);
    vi.mocked(fetchYouTubeTranscript).mockResolvedValue({ available: true, segments: mockTranscript });

    const result = await ingestYouTubeResource("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(new Date(result.resource.provenance.fetchedAt).getTime()).toBeGreaterThan(0);
  });
});

describe("ingestYouTubeResource — no-transcript case", () => {
  it("returns no-transcript error when transcript is unavailable", async () => {
    vi.mocked(fetchYouTubeMetadata).mockResolvedValue(mockMeta);
    vi.mocked(fetchYouTubeTranscript).mockResolvedValue({
      available: false,
      reason: "Transcript is disabled",
    });

    const result = await ingestYouTubeResource("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("no-transcript");
    expect(result.message).toBeTruthy();
  });
});

describe("ingestYouTubeResource — private/unsupported cases", () => {
  it("returns private error when metadata fetch throws with kind=private", async () => {
    const err = Object.assign(new Error("Private"), { kind: "private" });
    vi.mocked(fetchYouTubeMetadata).mockRejectedValue(err);

    const result = await ingestYouTubeResource("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("private");
  });

  it("returns unsupported error on generic metadata failure", async () => {
    vi.mocked(fetchYouTubeMetadata).mockRejectedValue(new Error("404"));

    const result = await ingestYouTubeResource("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("unsupported");
  });
});

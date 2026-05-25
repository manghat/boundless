import { describe, expect, it, vi } from "vitest";
import { ingestYouTubeResource } from "@/lib/ingest";
import { POST } from "../app/api/import/route";

vi.mock("@/lib/ingest", () => ({
  ingestYouTubeResource: vi.fn(),
}));

const resource = {
  metadata: {
    videoId: "video_1",
    url: "https://youtube.com/watch?v=video_1",
    title: "Big-O for Working Developers",
    channelName: "Broadly Labs",
    durationSeconds: 720,
    publishedAt: "2026-05-01T00:00:00.000Z",
    thumbnailUrl: "https://img.youtube.com/vi/video_1/default.jpg",
  },
  transcript: [{ text: "Big-O describes growth.", startSeconds: 0, durationSeconds: 4 }],
  transcriptAvailable: true,
  provenance: {
    source: "youtube" as const,
    fetchedAt: "2026-05-25T00:00:00.000Z",
    metadataSource: "youtube-data-api" as const,
    transcriptSource: "youtube-captions" as const,
  },
  freshness: {
    fetchedAt: "2026-05-25T00:00:00.000Z",
    staleDays: 7,
    isStale: false,
  },
};

describe("POST /api/import", () => {
  it("accepts the import command and returns durable workflow metadata", async () => {
    vi.mocked(ingestYouTubeResource).mockResolvedValue({ ok: true, resource });

    const response = await POST(
      new Request("http://localhost/api/import", {
        method: "POST",
        body: JSON.stringify({ url: resource.metadata.url }),
        headers: {
          "content-type": "application/json",
          "x-learner-id": "learner_1",
          "x-workspace-id": "workspace_1",
          "x-session-id": "session_1",
        },
      }) as never,
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toMatchObject({
      ok: true,
      resourceId: "youtube:video_1",
      projectionVersion: 1,
      eventId: expect.any(String),
      outboxId: expect.any(String),
      resource,
    });
  });
});

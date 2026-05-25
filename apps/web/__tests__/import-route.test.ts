import { describe, expect, it, vi } from "vitest";
import { ActorType } from "@broadly/domain";

vi.mock("@/lib/ingest", () => ({
  ingestYouTubeResource: vi.fn(),
}));
vi.mock("@/lib/auth/context", () => ({
  resolveAuthContext: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({
  auth: { api: { getSession: vi.fn() } },
  assignBroadlyIds: () => ({ workspaceId: "ws_x", learnerId: "lr_x" }),
}));

import { ingestYouTubeResource } from "@/lib/ingest";
import { resolveAuthContext } from "@/lib/auth/context";
import { POST } from "../app/api/import/route";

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

function makeRequest() {
  return new Request("http://localhost/api/import", {
    method: "POST",
    body: JSON.stringify({ url: resource.metadata.url }),
    headers: { "content-type": "application/json" },
  });
}

describe("POST /api/import", () => {
  it("rejects unauthenticated requests with 401", async () => {
    vi.mocked(resolveAuthContext).mockResolvedValue({ status: "unauthenticated" });
    const response = await POST(makeRequest() as never);
    expect(response.status).toBe(401);
    const data = await response.json();
    expect(data).toMatchObject({ ok: false, kind: "unauthenticated" });
  });

  it("accepts the import command for an authenticated learner", async () => {
    vi.mocked(resolveAuthContext).mockResolvedValue({
      status: "authenticated",
      email: "ada@example.com",
      name: "Ada",
      ctx: {
        learnerId: "lr_ada",
        workspaceId: "ws_ada",
        sessionId: "sess_1",
        actorType: ActorType.Learner,
      },
    });
    vi.mocked(ingestYouTubeResource).mockResolvedValue({ ok: true, resource });

    const response = await POST(makeRequest() as never);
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

import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { IngestedResource } from "@/lib/ingest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import { ResourceWorkbench } from "@/components/resource-workbench";

const resource: IngestedResource = {
  metadata: {
    videoId: "vid_1",
    url: "https://youtube.com/watch?v=vid_1",
    title: "Big-O for Working Developers",
    channelName: "Broadly Labs",
    durationSeconds: 720,
    publishedAt: null,
    thumbnailUrl: "https://img.youtube.com/vi/vid_1/default.jpg",
  },
  transcript: [{ text: "Big-O describes growth.", startSeconds: 0, durationSeconds: 4 }],
  transcriptAvailable: true,
  provenance: {
    source: "youtube",
    fetchedAt: "2026-05-25T00:00:00.000Z",
    metadataSource: "youtube-data-api",
    transcriptSource: "youtube-captions",
  },
  freshness: { fetchedAt: "2026-05-25T00:00:00.000Z", staleDays: 7, isStale: false },
};

describe("ResourceWorkbench initial render", () => {
  it("renders the resource header, playback surface, candidate status, and outcome controls without the deferred panels", () => {
    const html = renderToStaticMarkup(
      createElement(ResourceWorkbench, {
        resource,
        resourceId: "youtube:vid_1",
        resumed: true,
      }),
    );

    // Initial workbench surface is present.
    expect(html).toContain("Big-O for Working Developers");
    expect(html).toContain('data-testid="embedded-youtube-iframe"');
    expect(html).toContain('data-testid="candidates-status-pending"');

    // The heavy downstream panels are NOT in the initial render (they live in a
    // lazily-loaded chunk that only mounts once Resource Fit is computed).
    expect(html).not.toContain('data-testid="learning-queue"');
    expect(html).not.toContain('data-testid="learning-gaps"');
    expect(html).not.toContain('id="evidence-assessment-title"');
    expect(html).not.toContain('data-testid="resource-fit-recommended"');
  });
});

import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { IngestedResource } from "@/lib/ingest";
import type { LearnerOpenedOutcomeSummary } from "@broadly/db";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
// The downstream workbench is exercised by its own tests; stub it so this
// render check stays focused on the attach-to-existing banner.
vi.mock("@/components/resource-workbench", () => ({
  ResourceWorkbench: () =>
    createElement("div", { "data-testid": "resource-workbench-stub" }),
}));

import { ResourceImportBridge } from "@/components/resource-import-bridge";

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

const outcome: LearnerOpenedOutcomeSummary = {
  opened: {
    openedOutcomeId: "oo_1",
    workspaceId: "ws_1",
    learnerId: "lr_1",
    selectedOutcomeId: "supported-0",
    label: "Apply asymptotic notation",
    refinedLabel: null,
    bloomLevel: "apply",
    rationale: "Practice classifying examples.",
    openedAt: "2026-05-28T10:00:00.000Z",
    updatedAt: "2026-05-28T10:00:00.000Z",
  },
  attachmentCount: 1,
  latestAttachmentAt: "2026-05-28T10:00:00.000Z",
};

describe("ResourceImportBridge attach-to-existing banner", () => {
  it("offers active outcomes as attach targets when the learner has open outcomes", () => {
    const html = renderToStaticMarkup(
      createElement(ResourceImportBridge, {
        resource,
        resourceId: "youtube:vid_1",
        resumed: true,
        activeOutcomes: [outcome],
      }),
    );
    expect(html).toContain('data-testid="attach-to-existing-banner"');
    expect(html).toContain('data-testid="attach-target-button"');
    expect(html).toContain("Apply asymptotic notation");
  });

  it("omits the attach banner when there are no active outcomes", () => {
    const html = renderToStaticMarkup(
      createElement(ResourceImportBridge, {
        resource,
        resourceId: "youtube:vid_1",
        resumed: true,
        activeOutcomes: [],
      }),
    );
    expect(html).not.toContain('data-testid="attach-to-existing-banner"');
  });
});

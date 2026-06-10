import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { LearnerOpenedOutcomeSummary } from "@broadly/db";
import type { LearnerHomeData, RecentLibraryItem } from "@/lib/learner-home/home";

vi.mock("@/components/resource-import-form", () => ({
  ResourceImportForm: () =>
    createElement("form", { "data-testid": "resource-import-form" }),
}));

import { LearnerHome } from "@/components/learner-home";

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

const resource: RecentLibraryItem = {
  resourceId: "youtube:a",
  title: "Big-O for Working Developers",
  url: "https://youtube.com/watch?v=a",
  channelName: "Broadly Labs",
  transcriptAvailable: true,
  importedAt: "2026-05-27T00:00:00.000Z",
  updatedAt: "2026-05-27T00:00:00.000Z",
  outcomeStatus: "generated",
};

function render(data: LearnerHomeData): string {
  return renderToStaticMarkup(createElement(LearnerHome, { data }));
}

describe("LearnerHome", () => {
  it("renders active outcomes and recent resources from server-loaded data", () => {
    const html = render({ activeOutcomes: [outcome], recentResources: [resource] });
    expect(html).toContain('data-testid="active-outcomes-list"');
    expect(html).toContain("Apply asymptotic notation");
    expect(html).toContain('data-testid="library-list"');
    expect(html).toContain("Big-O for Working Developers");
    expect(html).toContain("Outcomes ready"); // generated status badge
    expect(html).toContain('data-testid="resource-import-form"');
  });

  it("shows a distinct no-active-outcomes state when there are no outcomes", () => {
    const html = render({ activeOutcomes: [], recentResources: [resource] });
    expect(html).toContain('data-testid="home-no-active-outcomes"');
    expect(html).not.toContain('data-testid="active-outcomes-list"');
  });

  it("shows a distinct no-recent-resources state when the library is empty", () => {
    const html = render({ activeOutcomes: [outcome], recentResources: [] });
    expect(html).toContain('data-testid="home-no-recent-resources"');
    expect(html).not.toContain('data-testid="library-list"');
  });

  it("links recent resources into the workbench for resume without client JS", () => {
    const html = render({ activeOutcomes: [], recentResources: [resource] });
    expect(html).toContain('href="/resources/youtube%3Aa?resumed=1"');
  });

  it("renders the Living Map Desk entry copy for a fresh learner", () => {
    const html = render({ activeOutcomes: [], recentResources: [] });
    expect(html).toContain("Start a learning map");
    expect(html).toContain("Paste a resource");
    expect(html).toContain("Outcome map");
    expect(html).toContain("Fit check");
  });
});

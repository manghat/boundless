import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ResourceAttachmentState,
  type OpenedLearningOutcome,
  type ResourceAttachment,
} from "@broadly/domain";
import { OpenedOutcomeOverview } from "@/components/opened-outcome-overview";

const opened: OpenedLearningOutcome = {
  openedOutcomeId: "oo_1",
  workspaceId: "ws_1",
  learnerId: "lr_1",
  selectedOutcomeId: "supported-0",
  label: "Apply asymptotic notation",
  refinedLabel: "Classify algorithm complexity",
  bloomLevel: "apply",
  rationale: "Practice classifying examples.",
  openedAt: "2026-05-28T10:00:00.000Z",
  updatedAt: "2026-05-28T10:00:00.000Z",
};

const attachment: ResourceAttachment = {
  openedOutcomeId: "oo_1",
  workspaceId: "ws_1",
  learnerId: "lr_1",
  resourceId: "youtube:abc",
  state: ResourceAttachmentState.PendingAnalysis,
  failureMessage: null,
  attachedAt: "2026-05-28T10:00:00.000Z",
  updatedAt: "2026-05-28T10:00:00.000Z",
};

describe("OpenedOutcomeOverview", () => {
  it("renders the outcome with its refined label, rationale, and attached resources", () => {
    const html = renderToStaticMarkup(
      createElement(OpenedOutcomeOverview, { opened, attachments: [attachment] }),
    );
    expect(html).toContain("Classify algorithm complexity");
    expect(html).toContain("Practice classifying examples.");
    expect(html).toContain('data-testid="attached-resource-list"');
    expect(html).toContain(
      'href="/outcomes/oo_1/resources/youtube%3Aabc"',
    );
  });

  it("shows an empty state when no resources are attached", () => {
    const html = renderToStaticMarkup(
      createElement(OpenedOutcomeOverview, { opened, attachments: [] }),
    );
    expect(html).not.toContain('data-testid="attached-resource-list"');
    expect(html).toContain("No resources attached");
  });
});

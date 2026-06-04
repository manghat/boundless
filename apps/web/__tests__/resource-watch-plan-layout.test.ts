import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  FirstOpenedResourceLayout,
  FitReadyResourceLayout,
  type ResourceSummary,
} from "@/components/resource-watch-plan-layout";
import { selectFirstOpenedPreviewCandidates } from "@/lib/resource-preview-candidates";

const resource: ResourceSummary = {
  title: "Hermes Desktop Quickstart",
  channelName: "Hermes Labs",
  durationLabel: "12 min",
  publishedLabel: "Published May 24, 2026",
  transcriptAvailable: true,
  fetchedAtLabel: "10:15 AM",
  metadataSourceLabel: "YouTube API",
  stale: false,
  resumed: true,
};

describe("Resource watch plan layouts", () => {
  it("ranks first-opened preview candidates by strength before slicing", () => {
    const preview = selectFirstOpenedPreviewCandidates({
      groups: [
        {
          bloomLevel: "understand",
          candidates: [
            {
              id: "partial-earlier",
              label: "Earlier partial candidate",
              bloomLevel: "understand",
              status: "partial",
              rationale: "Appears first in grouped display order.",
            },
          ],
        },
        {
          bloomLevel: "apply",
          candidates: [
            {
              id: "supported-later",
              label: "Later supported candidate",
              bloomLevel: "apply",
              status: "supported",
              rationale: "Appears later but is stronger.",
            },
          ],
        },
      ],
    });

    expect(preview.map((candidate) => candidate.id)).toEqual([
      "supported-later",
      "partial-earlier",
    ]);
  });

  it("renders the first-opened resource state with player, setup rail, candidates, and details", () => {
    const html = renderToStaticMarkup(
      createElement(FirstOpenedResourceLayout, {
        resource,
        onImportAnother: vi.fn(),
        player: createElement("div", null, "Video player"),
        candidatesStatus: createElement("div", null, "Outcome Candidates generated"),
        outcomeSelection: createElement("div", null, "Candidate picker"),
        calibration: createElement("div", null, "Learner calibration"),
        fitControl: createElement("div", null, "See how this fits"),
      }),
    );

    expect(html).toContain("Video player");
    expect(html).toContain("Choose the objective for this resource");
    expect(html).toContain("Outcome Candidates");
    expect(html).toContain("Resource details");

    const mainStart = html.indexOf('data-testid="first-opened-main"');
    const setupRailStart = html.indexOf('data-testid="first-opened-setup-rail"');
    expect(mainStart).toBeGreaterThan(-1);
    expect(setupRailStart).toBeGreaterThan(mainStart);
    expect(html.indexOf("Resource details")).toBeLessThan(setupRailStart);
    expect(html.indexOf("Choose the objective for this resource")).toBeGreaterThan(setupRailStart);
    expect(html.indexOf("Outcome Candidates")).toBeGreaterThan(setupRailStart);
    expect(html.indexOf("Candidate picker")).toBeGreaterThan(setupRailStart);
    expect(html.indexOf("Learner calibration")).toBeGreaterThan(setupRailStart);
    expect(html.indexOf("See how this fits")).toBeGreaterThan(setupRailStart);
  });

  it("renders the fit-ready resource state with action, outcome, recommendations, and review details", () => {
    const html = renderToStaticMarkup(
      createElement(FitReadyResourceLayout, {
        resource,
        outcomeLabel: "Download and install the Hermes desktop application",
        watchValueLabel: "Skip directly to the installation path and avoid intro context.",
        firstSegmentStartLabel: "0:42",
        onStartWatching: vi.fn(),
        player: createElement("div", null, "Video player"),
        segmentList: createElement("div", null, "Recommended segments"),
        whyWorthTime: createElement("p", null, "This section matches your selected outcome."),
        secondaryAnalysis: createElement("div", null, "Secondary analysis"),
      }),
    );

    expect(html).toContain("Start watching at 0:42");
    expect(html).toContain("Download and install the Hermes desktop application");
    expect(html).toContain("Recommended segments");
    expect(html).toContain("Review details");

    const reviewDetailsStart = html.indexOf('data-testid="review-details"');
    const reviewDetailsEnd = html.indexOf("</details>", reviewDetailsStart);
    const reviewDetails = html.slice(reviewDetailsStart, reviewDetailsEnd);
    const reviewDetailsTag = html.match(/<details data-testid="review-details"[^>]*>/);
    expect(reviewDetailsTag?.[0]).toContain("<details");
    expect(reviewDetailsTag?.[0]).not.toContain("open");
    expect(reviewDetails).toContain("<summary");
    expect(reviewDetails).toContain("Review details");
    expect(reviewDetails).toContain("Secondary analysis");
  });
});

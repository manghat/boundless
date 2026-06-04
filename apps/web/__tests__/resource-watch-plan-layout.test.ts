import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  FirstOpenedResourceLayout,
  FitReadyResourceLayout,
  type ResourceSummary,
} from "@/components/resource-watch-plan-layout";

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
  it("renders the first-opened resource state with player, setup rail, candidates, and details", () => {
    const html = renderToStaticMarkup(
      createElement(FirstOpenedResourceLayout, {
        resource,
        onImportAnother: vi.fn(),
        player: createElement("div", null, "Video player"),
        candidatesStatus: createElement("div", null, "Outcome Candidates generated"),
        outcomeSelection: createElement("div", null, "Candidate picker"),
        calibration: createElement("div", null, "Learner calibration"),
      }),
    );

    expect(html).toContain("Video player");
    expect(html).toContain("Choose the objective for this resource");
    expect(html).toContain("Outcome Candidates");
    expect(html).toContain("Resource details");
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
  });
});

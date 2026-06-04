import { describe, expect, it } from "vitest";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  resourceFitHighFitFixture,
  resourceFitPartialFitFixture,
} from "@broadly/ai-tasks";
import {
  ResourceFitPanel,
  ResourceSegmentList,
} from "@/components/resource-fit-panel";

function render(html: React.ReactElement): string {
  return renderToStaticMarkup(html);
}

function extractDataAttr(html: string, testId: string, attr: string): string[] {
  const re = new RegExp(
    `data-testid="${testId}"[^>]*${attr}="([^"]+)"`,
    "g",
  );
  const out: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    out.push(match[1] ?? "");
  }
  return out;
}

describe("ResourceFitPanel rendering", () => {
  it("lists Recommended Segments in topRecommendedSegmentIndexes order, not source order", () => {
    // High-fit fixture: topRecommendedSegmentIndexes = [1, 3, 0]
    // → starts 120, 540, 0 — explicitly NOT the source order (0, 120, 540).
    const html = render(
      createElement(ResourceFitPanel, {
        fit: resourceFitHighFitFixture,
        isStale: false,
        onRecompute: () => {},
        isRecomputing: false,
      }),
    );
    const starts = extractDataAttr(html, "recommended-segment", "data-segment-start");
    expect(starts).toEqual(["120", "540", "0"]);
  });

  it("renders a Jump-to-segment action on each recommended and partial segment when onJumpToSegment is provided", () => {
    const html = render(
      createElement(ResourceFitPanel, {
        fit: resourceFitPartialFitFixture,
        isStale: false,
        onRecompute: () => {},
        isRecomputing: false,
        onJumpToSegment: () => {},
      }),
    );

    // Partial fixture: 1 high (idx 0) recommended + 1 partial (idx 1)
    // → exactly 2 jump buttons in the rendered markup.
    const jumpButtonCount = (html.match(/data-testid="jump-to-segment"/g) ?? []).length;
    expect(jumpButtonCount).toBe(2);
    expect(html).toContain('aria-label="Jump to segment at 0:00"');
    expect(html).toContain('aria-label="Jump to segment at 4:00"');
  });

  it("omits Jump-to-segment actions when no onJumpToSegment is provided (non-playable fallback)", () => {
    const html = render(
      createElement(ResourceFitPanel, {
        fit: resourceFitHighFitFixture,
        isStale: false,
        onRecompute: () => {},
        isRecomputing: false,
      }),
    );
    expect(html).not.toContain('data-testid="jump-to-segment"');
  });

  it("shows the partial-fit caveat (watchNote) so learners know what to ignore or take away", () => {
    const html = render(
      createElement(ResourceFitPanel, {
        fit: resourceFitPartialFitFixture,
        isStale: false,
        onRecompute: () => {},
        isRecomputing: false,
      }),
    );
    expect(html).toContain('data-testid="partial-segment-caveat"');
    expect(html).toContain("pause and write your own decision rationale");
  });

  it("collapses skipped segments by default, exposing only the count toggle", () => {
    const html = render(
      createElement(ResourceFitPanel, {
        fit: resourceFitHighFitFixture,
        isStale: false,
        onRecompute: () => {},
        isRecomputing: false,
      }),
    );
    expect(html).toContain('data-testid="resource-fit-skip"');
    expect(html).toContain("1 segment you can skip");
    // Collapsed by default: the skip rationale text shouldn't be in the
    // initial server render.
    expect(html).not.toContain("60-second sponsor break");
  });

  it("renders a segment-focused list without duplicating the fit verdict summary", () => {
    const html = render(
      createElement(ResourceSegmentList, {
        fit: resourceFitPartialFitFixture,
        onJumpToSegment: () => {},
      }),
    );

    expect(html).toContain('data-testid="resource-fit-recommended"');
    expect(html).toContain('data-testid="resource-fit-partial"');
    expect(html).toContain('data-testid="jump-to-segment"');
    expect(html).not.toContain('data-testid="resource-fit-verdict"');
    expect(html).not.toContain("Resource Fit");
  });

  it("keeps coverage gaps out of the primary segment-focused list", () => {
    const html = render(
      createElement(ResourceSegmentList, {
        fit: resourceFitHighFitFixture,
      }),
    );

    expect(html).not.toContain('data-testid="resource-fit-gaps"');
    expect(html).not.toContain("Practice problems with feedback");
  });
});

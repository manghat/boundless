import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { samplePlan, sampleUnderstanding } from "@/lib/learning/fixtures";
import { FitRibbon } from "./fit-ribbon";
import { ChallengeNudge, ChallengeOffers, NowCard, SkipNotice, UpNext } from "./guidance-rail";
import { buildStudySegments, challengeReadiness } from "./model";
import { SegmentOutline } from "./segment-outline";

/** Server-render smoke tests: the Study View's parts render from real fixture data. */
const segments = buildStudySegments(sampleUnderstanding.segments, samplePlan);
const noop = () => {};

describe("FitRibbon", () => {
  const html = renderToString(
    h(FitRibbon, { segments, total: 1241, time: 300, coverage: [[0, 200]], currentIndex: 2, playing: true, onSeek: noop }),
  );

  it("renders every segment as a labelled, focusable button with one tab stop", () => {
    expect(html.match(/<button/g)).toHaveLength(segments.length);
    expect(html.match(/tabindex="0"/g)).toHaveLength(1);
    expect(html).toContain("Layered Abstractions and Subcomponents");
    expect(html).toContain('aria-current="true"');
  });

  it("marks demonstrations and explains the colours with patterns and words", () => {
    expect(html).toContain("rotate-45");
    expect(html).toContain("pattern-useful");
    expect(html).toContain("pattern-skip");
    expect(html).toContain("Skippable");
    expect(html.replace(/<!-- -->/g, "")).toContain("5:00 / 20:41");
  });
});

describe("rail", () => {
  it("shows the current part's guidance and what's on screen", () => {
    const seg = segments[6]!;
    const html = renderToString(h(NowCard, { segment: seg, count: segments.length, time: 900, playing: true, onPrev: noop, onNext: noop }));
    expect(html).toContain(seg.title);
    expect(html).toContain(seg.guidance.replace(/'/g, "&#x27;"));
    expect(html).toContain("Demonstration");
    expect(html).toContain("On screen");
  });

  it("previews what's coming and offers a gentle skip", () => {
    expect(renderToString(h(UpNext, { next: segments[8]!, time: 1050, onJump: noop }))).toContain("Skippable");
    const skip = renderToString(h(SkipNotice, { seconds: 72, toTitle: "Sigmoid vs. ReLU Activation", onSkip: noop, onStay: noop }));
    expect(skip).toContain("1m 12s");
    expect(skip).toContain("I’ll watch it anyway");
  });

  it("offers challenges only when ready, and nudges warmly", () => {
    const all = segments.map((s) => [s.start, s.end] as [number, number]);
    const ready = challengeReadiness({ plan: samplePlan, segments, coverage: all, nodes: samplePlan.map.nodes });
    const none = challengeReadiness({ plan: samplePlan, segments, coverage: [], nodes: samplePlan.map.nodes });
    expect(renderToString(h(ChallengeOffers, { offers: ready, onOpen: noop }))).toContain("Give it a go");
    expect(renderToString(h(ChallengeOffers, { offers: none, onOpen: noop }))).not.toContain("Give it a go");
    expect(renderToString(h(ChallengeNudge, { offer: ready[0]!, onOpen: noop, onDismiss: noop }))).toContain("Not now");
  });
});

describe("SegmentOutline", () => {
  it("lists every part with its watched state in words", () => {
    const html = renderToString(
      h(SegmentOutline, { segments, coverage: [[0, 149]], currentIndex: 1, playing: false, onJump: noop }),
    );
    expect(html.match(/<li/g)).toHaveLength(segments.length);
    expect(html).toContain("Watched");
    expect(html).toContain("Not yet");
    expect(html).toContain("Only what’s worth it");
  });
});

import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  EmbeddedYouTubePlayer,
  ResourcePlaybackUnavailable,
} from "@/components/embedded-youtube-player";

describe("EmbeddedYouTubePlayer", () => {
  it("renders a YouTube iframe with enablejsapi so the player accepts seek commands", () => {
    const html = renderToStaticMarkup(
      createElement(EmbeddedYouTubePlayer, {
        videoId: "dQw4w9WgXcQ",
        title: "Intro to Big-O",
      }),
    );

    expect(html).toContain('data-testid="embedded-youtube-iframe"');
    expect(html).toContain("youtube.com/embed/dQw4w9WgXcQ");
    expect(html).toContain("enablejsapi=1");
    expect(html).toContain('title="Intro to Big-O"');
  });

  it("encodes the video id so it cannot break out of the embed URL", () => {
    const html = renderToStaticMarkup(
      createElement(EmbeddedYouTubePlayer, {
        videoId: "abc/def?x=1",
        title: "t",
      }),
    );
    expect(html).toContain("embed/abc%2Fdef%3Fx%3D1");
  });
});

describe("ResourcePlaybackUnavailable", () => {
  it("explains why playback is missing so the learner still trusts the rest of the surface", () => {
    const html = renderToStaticMarkup(
      createElement(ResourcePlaybackUnavailable, {
        reason: "This resource type doesn't have an embedded player yet.",
      }),
    );
    expect(html).toContain('data-testid="resource-playback-unavailable"');
    expect(html).toContain("embedded player");
  });
});

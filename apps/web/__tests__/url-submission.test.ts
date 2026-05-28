import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// Home uses `useRouter` from next/navigation, which requires an
// app-router context that renderToStaticMarkup does not provide. Mock
// it with a no-op so the static-markup smoke test still exercises the
// home page copy.
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: () => {},
    replace: () => {},
    refresh: () => {},
    prefetch: () => {},
    back: () => {},
    forward: () => {},
  }),
}));

import Home from "../app/page";
import { isValidYouTubeUrl, extractVideoId } from "../lib/youtube";
import { buildMockLearningResource } from "../lib/mock-resource";

describe("isValidYouTubeUrl", () => {
  it("accepts standard watch URLs", () => {
    expect(isValidYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(true);
  });

  it("accepts short youtu.be URLs", () => {
    expect(isValidYouTubeUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(true);
  });

  it("accepts Shorts URLs", () => {
    expect(isValidYouTubeUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe(true);
  });

  it("rejects non-YouTube URLs", () => {
    expect(isValidYouTubeUrl("https://vimeo.com/123456")).toBe(false);
  });

  it("rejects empty strings", () => {
    expect(isValidYouTubeUrl("")).toBe(false);
  });

  it("rejects bare text", () => {
    expect(isValidYouTubeUrl("CSS Grid tutorial")).toBe(false);
  });
});

describe("extractVideoId", () => {
  it("extracts ID from watch URL", () => {
    expect(extractVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("extracts ID from youtu.be URL", () => {
    expect(extractVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("returns null for non-YouTube URL", () => {
    expect(extractVideoId("https://vimeo.com/123")).toBeNull();
  });
});

describe("buildMockLearningResource", () => {
  const url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
  const resource = buildMockLearningResource(url);

  it("preserves the submitted URL", () => {
    expect(resource.url).toBe(url);
  });

  it("returns at least one outcome candidate", () => {
    expect(resource.outcomeCandidates.length).toBeGreaterThan(0);
  });

  it("assigns a Bloom level to each outcome candidate", () => {
    for (const candidate of resource.outcomeCandidates) {
      expect(candidate.bloomLevel).toBeTruthy();
    }
  });

  it("returns at least one resource segment", () => {
    expect(resource.segments.length).toBeGreaterThan(0);
  });
});

describe("Home page design copy", () => {
  it("renders the Living Map Desk entry surface", () => {
    const html = renderToStaticMarkup(createElement(Home));

    expect(html).toContain("Start a learning map");
    expect(html).toContain("Paste a resource");
    expect(html).toContain("Outcome map");
    expect(html).toContain("Fit check");
  });
});

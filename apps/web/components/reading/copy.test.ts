import { describe, expect, it } from "vitest";
import { segmentKind } from "./copy";

describe("segmentKind", () => {
  it("resolves known kinds", () => {
    expect(segmentKind("demonstration")?.tone).toBe("show");
  });
  it("returns undefined for a half-streamed kind instead of throwing", () => {
    // Regression: the Reading Room crashed on `SEGMENT_KIND["demon"].tone` mid-stream.
    expect(segmentKind("demon")).toBeUndefined();
    expect(segmentKind("")).toBeUndefined();
    expect(segmentKind(undefined)).toBeUndefined();
    expect(segmentKind("constructor")).toBeUndefined();
  });
});

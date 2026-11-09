import { describe, expect, it } from "vitest";
import { pickReusable, settleUnderstanding, type ReusableCandidate } from "./reuse";

const understanding = { segments: [] } as unknown as NonNullable<ReusableCandidate["understanding"]>;
const row = (patch: Partial<ReusableCandidate>): ReusableCandidate => ({
  status: "ready",
  understanding,
  model: "m1",
  durationSeconds: 600,
  ...patch,
});

describe("pickReusable", () => {
  it("returns nothing for no rows", () => {
    expect(pickReusable([])).toBeNull();
  });

  it.each(["new", "understanding", "failed"] as const)("ignores %s rows", (status) => {
    expect(pickReusable([row({ status })])).toBeNull();
  });

  it("ignores a ready row with no understanding", () => {
    expect(pickReusable([row({ understanding: null })])).toBeNull();
  });

  it("picks the ready row past in-progress and failed ones", () => {
    const good = row({ model: "good" });
    expect(pickReusable([row({ status: "failed" }), row({ status: "understanding" }), good])).toBe(good);
  });

  it("takes the first of several ready rows", () => {
    const a = row({ model: "a" });
    expect(pickReusable([a, row({ model: "b" })])).toBe(a);
  });
});

describe("settleUnderstanding: a ready understanding is never replaced", () => {
  // `first`: the video's first ready understanding (Common Ground rebuilds); a copy is not.
  const fresh = { understanding: { segments: [{ title: "fresh" }] } as unknown as NonNullable<ReusableCandidate["understanding"]>, model: "new-model" };

  it("stores the fresh understanding when the video has no ready copy", () => {
    expect(settleUnderstanding({ status: "understanding" }, [row({ status: "failed" })], fresh)).toEqual({ understanding: fresh.understanding, model: "new-model", first: true });
  });

  it("stores the video's ready copy instead, so its slugs stay the ones learners already hold", () => {
    const held = row({ model: "first" });
    expect(settleUnderstanding({ status: "understanding" }, [held], fresh)).toEqual({ understanding, model: "first", first: false });
  });

  it("writes nothing to a row that is already ready", () => {
    expect(settleUnderstanding({ status: "ready" }, [row({})], fresh)).toBeNull();
    expect(settleUnderstanding({ status: "ready" }, [], fresh)).toBeNull();
  });
});

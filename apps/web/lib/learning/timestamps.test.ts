import { describe, expect, it } from "vitest";
import { repairSegmentTimes } from "./timestamps";

describe("repairSegmentTimes", () => {
  it("converts clock digits written as seconds", () => {
    // Real failure: a 19:41 video came back with 1827–1941.
    const out = repairSegmentTimes([{ start: 0, end: 50 }, { start: 1827, end: 1941 }], 1181);
    expect(out).toEqual([{ start: 0, end: 50 }, { start: 1107, end: 1181 }]);
  });
  it("leaves correct seconds alone", () => {
    const segs = [{ start: 0, end: 149 }, { start: 149, end: 1120 }];
    expect(repairSegmentTimes(segs, 1120)).toEqual(segs);
  });
  it("clamps a slight overshoot to the real duration", () => {
    expect(repairSegmentTimes([{ start: 1100, end: 1241 }], 1153)).toEqual([{ start: 1100, end: 1153 }]);
  });
  it("tolerates partial segments while streaming", () => {
    expect(repairSegmentTimes([{ start: 1827 }], 1181)).toEqual([{ start: 1107 }]);
  });
  it("does nothing without a duration", () => {
    expect(repairSegmentTimes([{ start: 1827, end: 1941 }], null)).toEqual([{ start: 1827, end: 1941 }]);
  });
});

import { describe, expect, it } from "vitest";
import { IMPORT_CAP, decideImport, isOwnerEmail, remainingAllowance } from "./allowance";

const base = { isOwner: false, isGuest: false, heldCount: 0, alreadyHeld: false, understoodElsewhere: false };

describe("decideImport", () => {
  it("caps non-owners at 3", () => {
    expect(IMPORT_CAP).toBe(3);
  });

  const rows: Array<[string, Partial<typeof base>, string]> = [
    ["empty shelf watches", {}, "watch"],
    ["two held watches", { heldCount: 2 }, "watch"],
    ["exactly at the cap is denied", { heldCount: 3 }, "denied"],
    ["over the cap is denied", { heldCount: 5 }, "denied"],
    ["guest with nothing reusable is denied", { isGuest: true, heldCount: 0 }, "denied"],
    ["guest under the cap with nothing reusable is denied", { isGuest: true, heldCount: 2 }, "denied"],
    ["guest with a reusable understanding reuses", { isGuest: true, understoodElsewhere: true }, "reuse"],
    ["guest at the cap is denied even if reusable", { isGuest: true, heldCount: 3, understoodElsewhere: true }, "denied"],
    ["guest already holding it is existing", { isGuest: true, alreadyHeld: true }, "existing"],
    ["signed-in learner with nothing reusable still watches", { heldCount: 1 }, "watch"],
    ["already held at the cap is existing", { alreadyHeld: true, heldCount: 3 }, "existing"],
    ["already held under the cap is existing", { alreadyHeld: true, heldCount: 1 }, "existing"],
    ["owner far past the cap watches", { isOwner: true, heldCount: 50 }, "watch"],
    ["owner re-importing is existing", { isOwner: true, alreadyHeld: true, heldCount: 50 }, "existing"],
  ];
  it.each(rows)("%s", (_name, patch, kind) => {
    expect(decideImport({ ...base, ...patch }).kind).toBe(kind);
  });

  it("a guest denial names the sign-in reason, not the cap", () => {
    const d = decideImport({ ...base, isGuest: true });
    if (d.kind !== "denied") throw new Error("expected denial");
    expect(d.reason).toBe("guest-unprocessed");
    expect(d.message).toMatch(/sign in/i);
  });

  it("a denial carries a machine reason and a warm message", () => {
    const d = decideImport({ ...base, heldCount: 3 });
    if (d.kind !== "denied") throw new Error("expected denial");
    expect(d.reason).toBe("limit-reached");
    expect(d.message).toMatch(/3/);
    expect(d.message).not.toMatch(/error|forbidden|denied/i);
  });
});

describe("isOwnerEmail", () => {
  it.each([
    ["Me@Example.com", "me@example.com", true],
    ["me@example.com", " ME@example.com , you@x.io", true],
    ["you@x.io", "me@example.com,you@x.io", true],
    ["other@x.io", "me@example.com", false],
    ["me@example.com", "", false],
    ["me@example.com", undefined, false],
    [null, "me@example.com", false],
  ])("%s in %s -> %s", (email, list, expected) => {
    expect(isOwnerEmail(email, list)).toBe(expected);
  });
});

describe("remainingAllowance", () => {
  it("owners have no limit to show", () => {
    expect(remainingAllowance({ isOwner: true, heldCount: 50 })).toBeNull();
  });
  it("counts down from the cap", () => {
    expect(remainingAllowance({ isOwner: false, heldCount: 0 })).toEqual({ cap: 3, remaining: 3 });
    expect(remainingAllowance({ isOwner: false, heldCount: 2 })).toEqual({ cap: 3, remaining: 1 });
  });
  it("never goes below zero", () => {
    expect(remainingAllowance({ isOwner: false, heldCount: 3 })).toEqual({ cap: 3, remaining: 0 });
    expect(remainingAllowance({ isOwner: false, heldCount: 7 })).toEqual({ cap: 3, remaining: 0 });
  });
});

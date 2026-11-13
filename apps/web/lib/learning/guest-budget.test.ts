import { describe, expect, it } from "vitest";
import { admitSession, DAILY_POOL_USD, GUEST_POOL_USD, guestCeilingUsd, poolUsd, roomLeftWords } from "./budget";
import { decideImport, GUEST_WATCH_MESSAGE } from "./allowance";

const at = new Date("2026-11-13T10:00:00Z");

describe("guest learners' budget", () => {
  it("draws from a smaller pool that still admits one Untangle", () => {
    expect(poolUsd({ isGuest: true })).toBe(GUEST_POOL_USD);
    expect(poolUsd({ isGuest: false })).toBe(DAILY_POOL_USD);
    expect(admitSession({ isOwner: false, kind: "untangle", spentUsd: 0, at, poolUsd: GUEST_POOL_USD }).ok).toBe(true);
    expect(admitSession({ isOwner: false, kind: "untangle", spentUsd: 0.2, at, poolUsd: GUEST_POOL_USD }).ok).toBe(false);
    expect(admitSession({ isOwner: false, kind: "untangle", spentUsd: 0.2, at }).ok).toBe(true);
  });

  it("says the room left against the guest's pool", () => {
    expect(roomLeftWords({ isOwner: false, spentUsd: 0.2, at, poolUsd: GUEST_POOL_USD })).not.toMatch(/teaching sessions/);
  });

  it("reads the all-guests ceiling from the environment, defaulting to $15", () => {
    expect(guestCeilingUsd(undefined)).toBe(15);
    expect(guestCeilingUsd("4")).toBe(4);
    expect(guestCeilingUsd("0")).toBe(0);
    expect(guestCeilingUsd("nonsense")).toBe(15);
  });

  it("never lets a guest start a fresh watch, but lets them reuse an understood video", () => {
    const base = { isOwner: false, heldCount: 0, alreadyHeld: false };
    expect(decideImport({ ...base, isGuest: true, understoodElsewhere: false })).toEqual({ kind: "denied", reason: "sign-in-to-continue", message: GUEST_WATCH_MESSAGE });
    expect(decideImport({ ...base, isGuest: true, understoodElsewhere: true })).toEqual({ kind: "reuse" });
    expect(decideImport({ ...base, isGuest: false, understoodElsewhere: false })).toEqual({ kind: "watch" });
  });
});

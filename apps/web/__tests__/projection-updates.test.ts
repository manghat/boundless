import { describe, expect, it, vi } from "vitest";
import {
  applyProjectionUpdateVersion,
  formatSseEvent,
  subscribeToProjectionUpdates,
  type ProjectionUpdate,
} from "@/lib/projection-updates";

const update: ProjectionUpdate = {
  projection: "resource-fit",
  key: "resource-fit:youtube:abc:outcome_1",
  resourceId: "youtube:abc",
  outcomeId: "outcome_1",
  projectionVersion: 3,
  updatedAt: "2026-05-28T12:00:00.000Z",
};

describe("projection updates", () => {
  it("ignores stale or same-version updates", () => {
    const versions = new Map<string, number>([[update.key, 3]]);

    expect(applyProjectionUpdateVersion(versions, update)).toBe(false);
    expect(
      applyProjectionUpdateVersion(versions, {
        ...update,
        projectionVersion: 4,
      }),
    ).toBe(true);
    expect(versions.get(update.key)).toBe(4);
  });

  it("formats server-sent events with event name and JSON data", () => {
    expect(formatSseEvent("projection-update", update)).toContain(
      "event: projection-update\n",
    );
    expect(formatSseEvent("projection-update", update)).toContain(
      `data: ${JSON.stringify(update)}\n\n`,
    );
  });

  it("falls back when EventSource is unavailable", () => {
    const onUnavailable = vi.fn();

    const subscription = subscribeToProjectionUpdates({
      url: "/api/projection-updates/stream",
      EventSourceCtor: null,
      onUpdate: vi.fn(),
      onUnavailable,
    });

    expect(onUnavailable).toHaveBeenCalledWith("unavailable");
    subscription.close();
  });

  it("delivers updates and reports disconnection for polling fallback", () => {
    const onUpdate = vi.fn();
    const onUnavailable = vi.fn();

    const subscription = subscribeToProjectionUpdates({
      url: "/api/projection-updates/stream",
      EventSourceCtor: FakeEventSource,
      onUpdate,
      onUnavailable,
    });

    FakeEventSource.latest!.emit("projection-update", update);
    FakeEventSource.latest!.fail();

    expect(FakeEventSource.latest!.url).toBe("/api/projection-updates/stream");
    expect(onUpdate).toHaveBeenCalledWith(update);
    expect(onUnavailable).toHaveBeenCalledWith("disconnected");
    subscription.close();
  });
});

class FakeEventSource {
  static latest: FakeEventSource | null = null;
  onerror: (() => void) | null = null;
  private readonly listeners = new Map<string, (event: MessageEvent<string>) => void>();

  constructor(readonly url: string) {
    FakeEventSource.latest = this;
  }

  addEventListener(type: string, listener: (event: MessageEvent<string>) => void) {
    this.listeners.set(type, listener);
  }

  close() {}

  emit(type: string, data: ProjectionUpdate) {
    this.listeners.get(type)?.({ data: JSON.stringify(data) } as MessageEvent<string>);
  }

  fail() {
    this.onerror?.();
  }
}

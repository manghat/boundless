import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { startWaitingClock, Waiting } from "./waiting";
import { LONG_WAIT_LINE, LONG_WAIT_MS, ROTATE_MS, WAITING_LINES, waitingLine } from "./waiting-lines";

afterEach(() => vi.useRealTimers());

describe("The waiting line", () => {
  it("opens on the first phrasing for its context, with no reassurance yet", () => {
    const html = renderToString(createElement(Waiting, { context: "route" }));
    expect(html).toContain(WAITING_LINES.route[0]);
    expect(html).toContain('role="status"');
    expect(html).not.toContain("Still on it");
  });

  it("rotates through its phrasings as the clock runs, and reassures once it runs long", () => {
    vi.useFakeTimers();
    let elapsed = 0;
    const stop = startWaitingClock((ms) => (elapsed = ms));
    const seen: string[] = [];
    for (let t = 0; t < ROTATE_MS * 3; t += ROTATE_MS) {
      seen.push(waitingLine("route", elapsed).line);
      vi.advanceTimersByTime(ROTATE_MS);
    }
    expect(seen).toEqual([...WAITING_LINES.route]);
    expect(waitingLine("route", elapsed).line).toBe(WAITING_LINES.route[0]); // and round again
    expect(waitingLine("route", LONG_WAIT_MS - 1).long).toBe(false);
    vi.advanceTimersByTime(LONG_WAIT_MS);
    expect(waitingLine("route", elapsed).long).toBe(true);
    stop();
    const frozen = elapsed;
    vi.advanceTimersByTime(5000);
    expect(elapsed).toBe(frozen);
    expect(LONG_WAIT_LINE).toMatch(/nothing you've done is lost/);
  });

  it("only animates when motion is welcome, and never draws a progress bar", () => {
    const html = renderToString(createElement(Waiting, { context: "judging" }));
    const animations = html.match(/\banimate-[\w-]+/g) ?? [];
    expect(animations.length).toBeGreaterThan(0);
    for (const a of html.match(/[\w:-]*animate-[\w-]+/g) ?? []) expect(a.startsWith("motion-safe:")).toBe(true);
    expect(html).not.toMatch(/progress|%/);
  });

  it("has a phrase set for every kind of wait", () => {
    for (const lines of Object.values(WAITING_LINES)) {
      expect(lines.length).toBeGreaterThanOrEqual(3);
      for (const l of lines) expect(l.endsWith("…")).toBe(true);
    }
  });
});

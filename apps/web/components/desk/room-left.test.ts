import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RoomLeft } from "./room-left";

describe("RoomLeft on the Desk", () => {
  it("shows the room left in words", () => {
    const html = renderToString(createElement(RoomLeft, { words: "Room for about two teaching sessions today", ownerAlerts: [] }));
    expect(html).toContain("Room for about two teaching sessions today");
  });
  it("shows the owner their spend alerts instead", () => {
    const html = renderToString(
      createElement(RoomLeft, { words: null, ownerAlerts: [{ id: "a1", message: "System-wide AI spend passed $20.00 on 2026-10-27." }] }),
    );
    expect(html).toContain("System-wide AI spend passed $20.00");
  });
  it("renders nothing for the owner with no alerts", () => {
    expect(renderToString(createElement(RoomLeft, { words: null, ownerAlerts: [] }))).toBe("");
  });
});

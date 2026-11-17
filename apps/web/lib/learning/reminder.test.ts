import { describe, expect, it } from "vitest";
import { escapeText, fold, googleCalendarUrl, icsFor, REMINDER_TITLE, utcStamp } from "./reminder";

const dueAt = new Date("2026-11-19T09:30:00.000Z");
const url = "https://broadly.example/";

describe("Remind me", () => {
  it("stamps UTC as YYYYMMDDTHHMMSSZ", () => {
    expect(utcStamp(dueAt)).toBe("20261119T093000Z");
  });

  it("prefills a ten-minute Google Calendar event with the link", () => {
    const link = new URL(googleCalendarUrl({ dueAt, url }));
    expect(link.origin + link.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(link.searchParams.get("action")).toBe("TEMPLATE");
    expect(link.searchParams.get("text")).toBe(REMINDER_TITLE);
    expect(link.searchParams.get("dates")).toBe("20261119T093000Z/20261119T094000Z");
    expect(link.searchParams.get("details")).toContain(url);
  });

  it("writes a calendar file with CRLF endings and a ten-minute event", () => {
    const ics = icsFor({ dueAt, url }, new Date("2026-11-13T00:00:00Z"));
    expect(ics.endsWith("\r\n")).toBe(true);
    expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    const lines = ics.replace(/\r\n /g, "").split("\r\n");
    expect(lines).toContain("DTSTART:20261119T093000Z");
    expect(lines).toContain("DTEND:20261119T094000Z");
    expect(lines).toContain("DTSTAMP:20261113T000000Z");
    expect(lines).toContain("SUMMARY:Broadly: five minutes of practice");
    expect(lines.find((l) => l.startsWith("DESCRIPTION:"))).toContain("\\nhttps://broadly.example/");
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines.filter((l) => l === "BEGIN:VEVENT")).toHaveLength(1);
  });

  it("escapes TEXT per RFC 5545", () => {
    expect(escapeText("a\\b;c,d\ne")).toBe("a\\\\b\\;c\\,d\\ne");
  });

  it("folds lines over 75 octets", () => {
    const folded = fold("DESCRIPTION:" + "x".repeat(200));
    for (const l of folded.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, "")).toBe("DESCRIPTION:" + "x".repeat(200));
  });
});

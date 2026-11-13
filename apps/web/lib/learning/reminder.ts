/**
 * Remind me: a calendar event for when practice next comes due, so spaced
 * practice happens without Broadly nagging. The learner adds it themselves,
 * once. The event carries no learner content: a title, the link, one line.
 */

export type Reminder = { dueAt: Date; url: string };

export const REMINDER_TITLE = "Broadly: five minutes of practice";
const LINE = "A few ideas are ready to come back. Five minutes now helps them stay.";
const MINUTES = 10;

/** UTC as iCalendar and Google Calendar want it: YYYYMMDDTHHMMSSZ. */
export function utcStamp(at: Date) {
  return at.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

const end = (dueAt: Date) => new Date(dueAt.getTime() + MINUTES * 60_000);
const description = (url: string) => `${LINE}\n${url}`;

/** A Google Calendar "add event" link, prefilled. */
export function googleCalendarUrl({ dueAt, url }: Reminder) {
  const q = new URLSearchParams({ action: "TEMPLATE", text: REMINDER_TITLE, dates: `${utcStamp(dueAt)}/${utcStamp(end(dueAt))}`, details: description(url) });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** RFC 5545 TEXT escaping: backslash, semicolon, comma, and newlines as \n. */
export function escapeText(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** RFC 5545 folding: lines over 75 octets continue on the next line after a space. */
export function fold(line: string) {
  const bytes = new TextEncoder();
  const out: string[] = [];
  let current = "";
  for (const ch of line) {
    const limit = out.length ? 74 : 75;
    if (bytes.encode(current + ch).length > limit) {
      out.push(current);
      current = ch;
    } else current += ch;
  }
  out.push(current);
  return out.join("\r\n ");
}

/** A one-event calendar file, CRLF line endings. `now` stamps it (DTSTAMP). */
export function icsFor({ dueAt, url }: Reminder, now = new Date()) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Broadly//Remind me//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:practice-${utcStamp(dueAt)}@broadly`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${utcStamp(dueAt)}`,
    `DTEND:${utcStamp(end(dueAt))}`,
    `SUMMARY:${escapeText(REMINDER_TITLE)}`,
    `DESCRIPTION:${escapeText(description(url))}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

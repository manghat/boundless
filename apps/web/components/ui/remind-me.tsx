"use client";
import { useEffect, useState } from "react";
import { googleCalendarUrl } from "@/lib/learning/reminder";

/** "Thursday", "tomorrow", or "on 3 December": when practice is next due, in the learner's own time zone. */
export function dueDay(dueAt: Date, now: Date) {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(dueAt) - day(now)) / 86_400_000);
  if (days <= 0) return "later today";
  if (days === 1) return "tomorrow";
  if (days < 7) return dueAt.toLocaleDateString(undefined, { weekday: "long" });
  return `on ${dueAt.toLocaleDateString(undefined, { day: "numeric", month: "long" })}`;
}

/**
 * Remind me: two quiet links that put the next practice in the learner's own
 * calendar. Broadly never sends the reminder itself. Rendered after mount, so
 * the day is read in the learner's time zone.
 */
export function RemindMe({ dueAt }: { dueAt: string }) {
  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => setOrigin(window.location.origin), []);
  if (!origin) return null;
  const at = new Date(dueAt);
  const link = "text-ink-soft underline underline-offset-2 hover:text-ink";
  return (
    <p className="text-small text-ink-faint">
      Next practice is due {dueDay(at, new Date())}. Remind me:{" "}
      <a href={googleCalendarUrl({ dueAt: at, url: `${origin}/` })} target="_blank" rel="noreferrer" className={link}>
        Add to Google Calendar
      </a>
      <span aria-hidden> · </span>
      <a href={`/api/practice/reminder.ics?due=${encodeURIComponent(dueAt)}`} download className={link}>
        .ics
      </a>
    </p>
  );
}

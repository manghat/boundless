/** Small, server-safe formatting helpers for the Desk. */

export function timeAgo(date: Date | string, now = Date.now()): string {
  const then = typeof date === "string" ? new Date(date).getTime() : date.getTime();
  const mins = Math.max(0, Math.round((now - then) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? "an hour ago" : `${hours} hours ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.round(days / 7);
  if (days < 30) return weeks === 1 ? "last week" : `${weeks} weeks ago`;
  return new Date(then).toLocaleDateString("en", { month: "short", day: "numeric" });
}

export function formatLength(seconds: number | null | undefined): string | null {
  if (!seconds || seconds < 30) return null;
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${Math.max(1, mins)} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

export function thumbnailFor(videoId: string) {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

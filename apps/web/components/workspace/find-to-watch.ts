/**
 * Find something to watch, from the First Move card: the workspace beside it
 * opens Sources, focuses the YouTube link box, and offers a search seeded with
 * the outcome. A video added there joins this same outcome.
 */
export const FIND_TO_WATCH_EVENT = "broadly:find-something-to-watch";

export function requestFindToWatch() {
  window.dispatchEvent(new Event(FIND_TO_WATCH_EVENT));
}

/** A YouTube search for the outcome, in its own words. */
export function youtubeSearchFor(outcomeLabel: string): string {
  return `https://www.youtube.com/results?${new URLSearchParams({ search_query: outcomeLabel })}`;
}

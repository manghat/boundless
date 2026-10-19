/**
 * Turn whatever the network or the AI SDK throws into a sentence we're happy
 * to show. Server errors from our own routes are already written for people
 * ({ error: "…" }); anything else gets a calm fallback.
 */
export function friendlyError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && typeof (parsed as { error?: unknown }).error === "string") {
      return (parsed as { error: string }).error;
    }
  } catch {
    // not JSON — fall through
  }
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(raw)) {
    return "The connection dropped for a moment. Check you're online and try again.";
  }
  return fallback;
}

export async function readError(res: Response, fallback: string): Promise<string> {
  const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
  return typeof data?.error === "string" ? data.error : fallback;
}

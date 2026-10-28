export const SIDEWAYS = "Something went sideways on our side. Try again in a moment.";

/**
 * POST a JSON body to a route that starts something (a session, an Untangle)
 * and answers `{ id }` or `{ error }`. Hands back the new id, or the words to
 * show the learner: the server's own, or that something went sideways.
 */
export async function postForId(url: string, body: unknown): Promise<{ id: string } | { error: string }> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const out = (await res?.json().catch(() => null)) as { id?: string; error?: string } | null;
  if (res?.ok && out?.id) return { id: out.id };
  return { error: out?.error ?? SIDEWAYS };
}

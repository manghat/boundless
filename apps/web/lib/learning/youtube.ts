/** YouTube is one Resource Importer at the edge; the learning core is resource-agnostic. */

const ID = /^[\w-]{11}$/;

export function parseYouTubeId(input: string): string | null {
  const raw = input.trim();
  if (ID.test(raw)) return raw;
  let url: URL;
  try {
    url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const m = url.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{11})/);
      id = m?.[2] ?? null;
    }
  }
  return id && ID.test(id) ? id : null;
}

export function canonicalYouTubeUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}

export type YouTubeMeta = { title: string; author: string | null; thumbnailUrl: string; durationSeconds: number | null };

/** Best effort: the watch page embeds `"lengthSeconds":"1181"`. */
async function fetchYouTubeDuration(id: string): Promise<number | null> {
  try {
    const res = await fetch(canonicalYouTubeUrl(id), {
      headers: { "user-agent": "Mozilla/5.0", "accept-language": "en" },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    const m = (await res.text()).match(/"lengthSeconds":"(\d+)"/);
    return m ? Number(m[1]) : null;
  } catch {
    return null;
  }
}

export async function fetchYouTubeMeta(id: string): Promise<YouTubeMeta | null> {
  const durationPromise = fetchYouTubeDuration(id);
  const res = await fetch(
    `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(canonicalYouTubeUrl(id))}`,
    { cache: "no-store" },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { title?: string; author_name?: string };
  return {
    title: data.title ?? "Untitled video",
    author: data.author_name ?? null,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    durationSeconds: await durationPromise,
  };
}

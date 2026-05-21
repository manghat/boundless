import type { YouTubeResourceMetadata, MetadataSource } from "./types.js";

type OEmbedResponse = {
  title: string;
  author_name: string;
  thumbnail_url: string;
};

type DataApiResponse = {
  items: Array<{
    snippet: {
      title: string;
      channelTitle: string;
      publishedAt: string;
      thumbnails: { high?: { url: string }; default?: { url: string } };
    };
    contentDetails: {
      duration: string; // ISO 8601 duration e.g. PT1H2M3S
    };
  }>;
};

function parseIso8601Duration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const h = parseInt(match[1] ?? "0", 10);
  const m = parseInt(match[2] ?? "0", 10);
  const s = parseInt(match[3] ?? "0", 10);
  return h * 3600 + m * 60 + s;
}

async function fetchViaOEmbed(
  videoId: string,
  url: string
): Promise<{ metadata: YouTubeResourceMetadata; source: MetadataSource }> {
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
  const res = await fetch(oembedUrl);

  if (res.status === 401 || res.status === 403) {
    throw Object.assign(new Error("Video is private or age-gated"), { kind: "private" });
  }
  if (!res.ok) {
    throw Object.assign(new Error("Unsupported or unavailable YouTube URL"), { kind: "unsupported" });
  }

  const data = (await res.json()) as OEmbedResponse;
  return {
    source: "oembed",
    metadata: {
      videoId,
      url,
      title: data.title,
      channelName: data.author_name,
      durationSeconds: null,
      publishedAt: null,
      thumbnailUrl: data.thumbnail_url,
    },
  };
}

async function enrichViaDataApi(
  videoId: string,
  base: YouTubeResourceMetadata,
  apiKey: string
): Promise<YouTubeResourceMetadata> {
  const apiUrl =
    `https://www.googleapis.com/youtube/v3/videos` +
    `?id=${videoId}&key=${encodeURIComponent(apiKey)}&part=snippet,contentDetails`;
  const res = await fetch(apiUrl);
  if (!res.ok) return base;

  const data = (await res.json()) as DataApiResponse;
  const item = data.items[0];
  if (!item) return base;

  return {
    ...base,
    title: item.snippet.title,
    channelName: item.snippet.channelTitle,
    publishedAt: item.snippet.publishedAt,
    durationSeconds: parseIso8601Duration(item.contentDetails.duration),
    thumbnailUrl:
      item.snippet.thumbnails.high?.url ??
      item.snippet.thumbnails.default?.url ??
      base.thumbnailUrl,
  };
}

export async function fetchYouTubeMetadata(
  videoId: string,
  url: string
): Promise<{ metadata: YouTubeResourceMetadata; source: MetadataSource }> {
  const { metadata, source } = await fetchViaOEmbed(videoId, url);

  const apiKey = process.env["YOUTUBE_API_KEY"];
  if (apiKey) {
    const enriched = await enrichViaDataApi(videoId, metadata, apiKey);
    return { metadata: enriched, source: "youtube-data-api" };
  }

  return { metadata, source };
}

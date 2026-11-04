import "server-only";
import { lookup } from "node:dns/promises";
import { generateText } from "ai";
import type { GoogleProviderMetadata } from "@ai-sdk/google";
import { tutor } from "@/lib/ai/tutor";
import { latencySince, usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import { sourcesFrom, type FoundPage } from "@/lib/learning/grounding";
import type { RouteSources } from "@/lib/learning/schemas";
import { canonicalYouTubeUrl, fetchYouTubeMeta, parseYouTubeId } from "@/lib/learning/youtube";

/** How long one request may take. A slow page is kept or dropped, never waited on. */
const RESOLVE_MS = 4000;
/** How long a page may take in all, its redirects included. */
const PAGE_MS = 2 * RESOLVE_MS;
/** Enough of a page's head to find its title. */
const HEAD_BYTES = 64 * 1024;
const REDIRECT_HOST = "vertexaisearch.cloud.google.com";
const HEADERS = { "user-agent": "Mozilla/5.0 (compatible; Broadly)", "accept-language": "en" };
const PRIVATE_HOST = /(^|\.)(localhost|local|internal)$|^(0\.|127\.|10\.|192\.168\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|172\.(1[6-9]|2\d|3[01])\.|198\.1[89]\.|\[)/i;
const PRIVATE_V6 = /^(::1?$|f[cd]|fe[89ab]|::ffff:)/i;
/** Redirects followed on the way to a page, each checked before it's fetched. */
const MAX_HOPS = 4;

function isPublicWeb(raw: string): boolean {
  try {
    const url = new URL(raw);
    return (url.protocol === "https:" || url.protocol === "http:") && !PRIVATE_HOST.test(url.hostname);
  } catch {
    return false;
  }
}

/** Whether a host's name resolves only to public addresses. The check is by name and then fetch, so it narrows the risk, not closes it. */
async function resolvesPublic(host: string): Promise<boolean> {
  const addresses = await lookup(host, { all: true }).catch(() => []);
  return addresses.length > 0 && !addresses.some((a) => PRIVATE_HOST.test(a.address) || PRIVATE_V6.test(a.address));
}

/** Grounding sources come back as expiring redirects: where one points, or the URL itself when it isn't one. */
async function realUrl(uri: string): Promise<string | null> {
  if (new URL(uri).hostname !== REDIRECT_HOST) return uri;
  const res = await fetch(uri, { redirect: "manual", headers: HEADERS, signal: AbortSignal.timeout(RESOLVE_MS) });
  return res.headers.get("location");
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** One HTML entity undone, named or numeric; any other is left as it is. */
function entity(whole: string, body: string): string {
  if (!body.startsWith("#")) return Object.hasOwn(ENTITIES, body) ? ENTITIES[body]! : whole;
  const code = /^#x/i.test(body) ? parseInt(body.slice(2), 16) : Number(body.slice(1));
  const surrogate = code >= 0xd800 && code <= 0xdfff;
  return Number.isInteger(code) && code > 0 && code <= 0x10ffff && !surrogate ? String.fromCodePoint(code) : whole;
}

/** A page's `<title>`, with its markup undone. */
export function titleIn(html: string): string | null {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = m?.[1]
    ?.replace(/&(#\d+|#x[\da-f]+|\w+);/gi, entity)
    .replace(/\s+/g, " ")
    .trim();
  return title || null;
}

/** Fetch a page, following its redirects by hand so none leads to a private address. Null when one does. Throws on too many, or past the page's time. */
async function fetchPublic(start: string): Promise<{ res: Response; url: string } | null> {
  const signal = AbortSignal.timeout(PAGE_MS);
  let url = start;
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    if (!isPublicWeb(url) || !(await resolvesPublic(new URL(url).hostname))) return null;
    const res = await fetch(url, { redirect: "manual", headers: HEADERS, signal: AbortSignal.any([signal, AbortSignal.timeout(RESOLVE_MS)]) });
    const next = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!next) return { res, url };
    await res.body?.cancel().catch(() => {});
    url = new URL(next, url).href;
  }
  throw new Error("Too many redirects");
}

async function headOf(res: Response): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let html = "";
  for (let read = 0; read < HEAD_BYTES; ) {
    const { done, value } = await reader.read();
    if (done) break;
    read += value.length;
    html += decoder.decode(value, { stream: true });
    if (/<\/title>/i.test(html)) break;
  }
  await reader.cancel().catch(() => {});
  return html;
}

/**
 * One grounding source as a real page: its URL and title, or null when it
 * doesn't resolve. A page that turns bots away keeps the search's title (it
 * exists); one that's gone is dropped. A YouTube link must be a real video.
 */
export async function resolvePage(source: { uri: string; title: string | null }): Promise<FoundPage> {
  try {
    const url = await realUrl(source.uri);
    if (!url || !isPublicWeb(url)) return null;
    const videoId = parseYouTubeId(url);
    if (videoId) {
      const meta = await fetchYouTubeMeta(videoId).catch(() => null);
      return meta ? { url: canonicalYouTubeUrl(videoId), title: meta.title } : null;
    }
    const page = await fetchPublic(url).catch(() => undefined);
    // A redirect into a private address: nothing to link to. A timeout or a long redirect chain keeps the page, under the search's title.
    if (page === null || page?.res.status === 404 || page?.res.status === 410) return null;
    const html = page?.res.ok && page.res.headers.get("content-type")?.includes("html") ? await headOf(page.res).catch(() => "") : "";
    const title = titleIn(html) ?? source.title?.trim() ?? null;
    return title ? { url: page?.res.ok ? page.url : url, title } : null;
  } catch {
    return null;
  }
}

/**
 * One grounded search: a call with Gemini's Google Search grounding, its
 * sources resolved to real pages, and its text mapped to them through
 * `groundingSupports`. Metered on `record`, so its queries count toward the
 * cap. The caller's prompt holds it to its queries; the API has no limit to
 * set. Throws when the search errors.
 */
export async function groundedSearch(input: { name: string; prompt: string; record: (call: AiCallRecord) => Promise<void> | void; resolve?: typeof resolvePage }): Promise<RouteSources> {
  const startedAt = Date.now();
  const { usage, providerMetadata } = await generateText({
    model: tutor().model("find"),
    tools: tutor().searchTools,
    providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
    prompt: input.prompt,
    abortSignal: AbortSignal.timeout(45_000),
  });
  await input.record({ model: tutor().modelId("find"), name: input.name, latencyMs: latencySince(startedAt), ...usageFromCall({ usage, providerMetadata }) });
  const grounding = (providerMetadata?.google as GoogleProviderMetadata | undefined)?.groundingMetadata;
  const resolve = input.resolve ?? resolvePage;
  const found = await Promise.all((grounding?.groundingChunks ?? []).map((c) => (c.web?.uri ? resolve({ uri: c.web.uri, title: c.web.title ?? null }) : null)));
  const supports = (grounding?.groundingSupports ?? []).map((s) => ({ text: s.segment?.text ?? "", chunks: s.groundingChunkIndices ?? [] }));
  return sourcesFrom(found, supports);
}

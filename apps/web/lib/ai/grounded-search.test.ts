import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const youtube = vi.hoisted(() => ({ fetchYouTubeMeta: vi.fn() }));
const dns = vi.hoisted(() => ({ lookup: vi.fn() }));
vi.mock("node:dns/promises", () => ({ lookup: dns.lookup }));
vi.mock("@/lib/learning/youtube", async (original) => ({ ...(await original<typeof import("@/lib/learning/youtube")>()), fetchYouTubeMeta: youtube.fetchYouTubeMeta }));

const { groundedSearch, resolvePage, titleIn } = await import("./grounded-search");
const { mockTutor, useTestTutor } = await import("./testing");

const REDIRECT = "https://vertexaisearch.cloud.google.com/grounding-api-redirect/abc";
const redirectTo = (url: string) => new Response(null, { status: 302, headers: { location: url } });
const html = (body: string, status = 200, url = "") => {
  const res = new Response(body, { status, headers: { "content-type": "text/html" } });
  Object.defineProperty(res, "url", { value: url });
  return res;
};

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.clearAllMocks();
  dns.lookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  useTestTutor(null);
});

describe("titleIn", () => {
  it("reads a page's title and undoes its markup", () => {
    expect(titleIn("<head><title>\n  Rebase &amp; merge  </title></head>")).toBe("Rebase & merge");
    expect(titleIn("<p>none</p>")).toBeNull();
    expect(titleIn("<title>A &#8211; B&#x27;s &#039;c&#039; &bogus;</title>")).toBe("A – B's 'c' &bogus;");
    expect(titleIn("<title>&constructor; &#xD800; x</title>")).toBe("&constructor; &#xD800; x");
  });
});

describe("resolvePage", () => {
  it("follows the expiring redirect once, to the real URL and page title", async () => {
    fetchMock.mockResolvedValueOnce(redirectTo("https://git-scm.com/docs/git-rebase")).mockResolvedValueOnce(html("<title>Git - git-rebase</title>", 200, "https://git-scm.com/docs/git-rebase"));
    expect(await resolvePage({ uri: REDIRECT, title: "git-scm.com" })).toEqual({ url: "https://git-scm.com/docs/git-rebase", title: "Git - git-rebase" });
  });

  it("drops a redirect that goes nowhere, and a page that's gone", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));
    expect(await resolvePage({ uri: REDIRECT, title: "x" })).toBeNull();
    fetchMock.mockResolvedValueOnce(redirectTo("https://example.org/gone")).mockResolvedValueOnce(html("", 404));
    expect(await resolvePage({ uri: REDIRECT, title: "x" })).toBeNull();
  });

  it("drops one that errors", async () => {
    fetchMock.mockRejectedValueOnce(new Error("timeout"));
    expect(await resolvePage({ uri: REDIRECT, title: "x" })).toBeNull();
  });

  it("keeps a page that turns bots away, under the search's title", async () => {
    fetchMock.mockResolvedValueOnce(redirectTo("https://example.org/a")).mockResolvedValueOnce(html("", 403));
    expect(await resolvePage({ uri: REDIRECT, title: "example.org" })).toEqual({ url: "https://example.org/a", title: "example.org" });
  });

  it("never reaches for a private address", async () => {
    fetchMock.mockResolvedValueOnce(redirectTo("http://169.254.169.254/latest"));
    expect(await resolvePage({ uri: REDIRECT, title: "x" })).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("follows a page's own redirects, but never into a private address", async () => {
    fetchMock.mockResolvedValueOnce(redirectTo("https://example.org/a")).mockResolvedValueOnce(redirectTo("/b")).mockResolvedValueOnce(html("<title>B</title>"));
    expect(await resolvePage({ uri: REDIRECT, title: "x" })).toEqual({ url: "https://example.org/b", title: "B" });
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(redirectTo("https://example.org/a")).mockResolvedValueOnce(redirectTo("http://169.254.169.254/latest"));
    expect(await resolvePage({ uri: REDIRECT, title: "x" })).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("never reaches a public-looking name that resolves to a private address", async () => {
    fetchMock.mockResolvedValueOnce(redirectTo("https://sneaky.example.org/a"));
    dns.lookup.mockResolvedValueOnce([{ address: "169.254.169.254", family: 4 }]);
    expect(await resolvePage({ uri: REDIRECT, title: "x" })).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps a page behind too many redirects, under the search's title", async () => {
    fetchMock.mockResolvedValueOnce(redirectTo("https://example.org/0"));
    for (let i = 1; i < 6; i++) fetchMock.mockResolvedValueOnce(redirectTo(`https://example.org/${i}`));
    expect(await resolvePage({ uri: REDIRECT, title: "example.org" })).toEqual({ url: "https://example.org/0", title: "example.org" });
  });

  it("takes a YouTube link only when the video is real, under its own title", async () => {
    youtube.fetchYouTubeMeta.mockResolvedValueOnce({ title: "Corners, explained" }).mockResolvedValueOnce(null);
    fetchMock.mockResolvedValueOnce(redirectTo("https://www.youtube.com/watch?v=abcdefghijk&t=3")).mockResolvedValueOnce(redirectTo("https://youtu.be/zzzzzzzzzzz"));
    expect(await resolvePage({ uri: REDIRECT, title: "youtube.com" })).toEqual({ url: "https://www.youtube.com/watch?v=abcdefghijk", title: "Corners, explained" });
    expect(await resolvePage({ uri: REDIRECT, title: "youtube.com" })).toBeNull();
  });
});

describe("groundedSearch", () => {
  const usage = { inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined }, outputTokens: { total: 5, text: 5, reasoning: undefined } };
  const metadata = {
    google: {
      groundingMetadata: {
        webSearchQueries: ["a", "b", "c"],
        groundingChunks: [{ web: { uri: "https://a.org", title: "a.org" } }, { web: { uri: "https://b.org", title: "b.org" } }],
        groundingSupports: [{ segment: { text: "From both." }, groundingChunkIndices: [0, 1] }],
      },
    },
  };

  it("hands back numbered pages and the text drawn from them, and meters its queries", async () => {
    mockTutor({ doGenerate: async () => ({ content: [{ type: "text" as const, text: "From both." }], finishReason: { unified: "stop" as const, raw: "stop" }, usage, warnings: [], providerMetadata: metadata }) });
    const record = vi.fn();
    const sources = await groundedSearch({ name: "routesearch", prompt: "p", record, resolve: async (s) => ({ url: s.uri, title: `${s.title} page` }) });
    expect(sources).toEqual({ pages: [{ url: "https://a.org", title: "a.org page" }, { url: "https://b.org", title: "b.org page" }], passages: [{ text: "From both.", pages: [1, 2] }] });
    expect(record).toHaveBeenCalledWith(expect.objectContaining({ name: "routesearch", searchQueries: 3 }));
  });

  it("finds nothing when grounding comes back empty", async () => {
    mockTutor({ doGenerate: async () => ({ content: [{ type: "text" as const, text: "" }], finishReason: { unified: "stop" as const, raw: "stop" }, usage, warnings: [] }) });
    expect(await groundedSearch({ name: "routesearch", prompt: "p", record: () => {} })).toEqual({ pages: [], passages: [] });
  });
});

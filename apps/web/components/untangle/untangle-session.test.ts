import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { startUntangle, type UntangleState, type UntangleStep } from "@/lib/learning/untangle";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement("a", { href, ...rest }, children) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
vi.mock("@/components/map/living-map", () => ({ LivingMap: () => null }));

const { UntangleSession } = await import("./untangle-session");

const fact = { slug: "s-1", statement: "Softmax makes every weight positive.", premises: [], hunch: "How would you make them positive?" };
const stop = { key: "softmax", label: "Softmax", definition: "d", why: "w", role: "core" as const, facts: [fact] };
const teaching = {
  resolution: "Close.",
  fact: "Softmax makes every weight positive.",
  because: "e to anything is above zero.",
  steps: [],
  check: {
    question: "Which is true of a softmax weight?",
    vocab: [],
    options: [
      { text: "It is always above zero", wrongIdea: null, reply: "Yes." },
      { text: "It can be negative", wrongIdea: null, reply: "No." },
    ],
    right: 0,
  },
};

/** A Not quite stored before Report a problem, with the re-read it was given. */
const disputed: UntangleStep = {
  stopKey: "softmax",
  factSlug: "s-1",
  hunch: { prompt: fact.hunch, answer: "" },
  teaching,
  check: { answer: "It can be negative", thinking: "", gut: "sure", dontKnow: false, pick: 1 },
  judgement: { verdict: "notquite", held: [], missing: [], creditedMove: null, misconception: null, reply: "No.", quote: null },
  dispute: { status: "kept", reply: "Read again: it still misses the sign." },
};

const lesson = (steps: UntangleStep[]): UntangleState => ({
  ...startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }),
  status: "lesson",
  confirmed: true,
  routes: [{ version: 1, stops: [stop] }],
  steps,
});

const render = (s: UntangleState) =>
  renderToString(createElement(UntangleSession, { initial: s, region: { nodes: [], edges: [], progress: {} }, outcomeHref: "/o/out_1" }));

describe("the Untangle page", () => {
  it("offers Report a problem on the check and the teaching, and never I think I'm right", () => {
    const html = render(lesson([{ ...disputed, check: null, judgement: null, dispute: undefined }]));
    expect(html.match(/Report a problem/g)).toHaveLength(2);
    expect(html).not.toMatch(/I think I(&#x27;|')m right/);
  });

  it("still shows a stored dispute's re-read, read-only", () => {
    const html = render(lesson([disputed]));
    expect(html).toContain("Read again: it still misses the sign.");
    expect(html).not.toMatch(/I think I(&#x27;|')m right/);
  });

  it("offers Field Notes at the close, and only there", () => {
    const offer = /href="\/o\/out_1\/notes"[^>]*>See your Field Notes/;
    const unjudged = lesson([{ ...disputed, judgement: null, dispute: undefined }]);
    expect(render({ ...unjudged, status: "closed" })).toMatch(offer);
    expect(render(unjudged)).not.toMatch(offer);
  });

  describe("Grounding", () => {
    const page = { url: "https://www.example.org/moves", title: "Standard notation" };
    const withFact = (more: object, stopMore: object = {}): UntangleState => ({
      ...lesson([{ ...disputed, check: null, judgement: null, dispute: undefined }]),
      routes: [{ version: 1, stops: [{ ...stop, facts: [{ ...fact, ...more }], ...stopMore }] }],
    });

    it("offers Where this comes from under the because line on a grounded Fact, closed at first", () => {
      const html = render(withFact({ grounding: page }));
      expect(html.indexOf("Where this comes from")).toBeGreaterThan(html.indexOf("e to anything is above zero."));
      expect(html).toContain('aria-expanded="false"');
      expect(html).not.toContain(page.title);
    });

    it("offers it on an ungrounded Fact too", () => {
      expect(render(withFact({ grounding: null }))).toContain("Where this comes from");
    });

    it("shows no tap on a Fact planned before Grounding", () => {
      expect(render(withFact({}))).not.toContain("Where this comes from");
    });

    it("opens on the page's title, domain and external link, or on Broadly's own knowledge", async () => {
      const { GroundingDetail } = await import("./grounding");
      const html = renderToString(createElement(GroundingDetail, { view: { kind: "page", title: page.title, domain: "example.org", url: page.url } }));
      expect(html).toContain(page.title);
      expect(html).toContain("example.org");
      expect(html).toContain(`href="${page.url}"`);
      expect(html).toContain('target="_blank"');
      expect(renderToString(createElement(GroundingDetail, { view: { kind: "own" } }))).toContain("own knowledge");
    });

    it("renders nothing at all with no Grounding to show", async () => {
      const { WhereThisComesFrom } = await import("./grounding");
      expect(renderToString(createElement(WhereThisComesFrom, { view: null }))).toBe("");
    });

    const done = (more: object) => ({ ...lesson([disputed]), status: "closed" as const, routes: [{ version: 1, stops: [{ ...stop, ...more }] }] });

    it("ends a finished stop with a Worth reading link for a plain page", () => {
      const html = render(done({ goDeeper: page }));
      expect(html).toContain("Worth reading");
      expect(html).toContain(page.url);
      expect(html).toContain("example.org");
      expect(html).not.toContain("Add to this outcome");
    });

    it("ends it with Add to this outcome for a video", () => {
      const html = render(done({ goDeeper: { url: "https://www.youtube.com/watch?v=abcdefghijk", title: "Moves, shown" } }));
      expect(html).toContain("Add to this outcome");
    });

    it("shows no go deeper while the stop is still going, or when it has none", () => {
      expect(render(withFact({}, { goDeeper: page }))).not.toContain("Worth reading");
      expect(render(done({}))).not.toContain("Worth reading");
    });

    it("says plainly when the Route came out empty, and offers Find something to watch", () => {
      const html = render({ ...lesson([]), status: "closed", routes: [], groundless: true });
      expect(html).toMatch(/couldn(&#x27;|')t find solid ground for this one/);
      expect(html).toContain("Find something to watch");
      expect(html).toContain("/o/out_1?find=watch");
    });
  });
});

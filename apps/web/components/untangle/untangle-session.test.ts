import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { startUntangle, type UntangleState, type UntangleStep } from "@/lib/learning/untangle";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement("a", { href, ...rest }, children) }));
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
});

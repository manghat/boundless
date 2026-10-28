import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { conceptReasoning, wholeMapOf, type WholeMapSnapshot } from "@/lib/learning/learner-map-read";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement("a", { href, ...rest }, children) }));

const { WholeMapView } = await import("./whole-map-view");
const { WholeMapGlimpse } = await import("./whole-map-glimpse");
const { ConceptHoverCard } = await import("./hover-card");
const { ConceptCard } = await import("./concept-card");
const { DEFAULT_MAP_VIEW } = await import("@/lib/learning/map-view");
const { outcomeHues } = await import("./hues");

function snapshot(): WholeMapSnapshot {
  const c = (key: string, label: string) => ({ id: `con_${key}`, key, label, definition: null, source: { kind: "migration" as const, outcomeId: "out_calc", nodeId: key } });
  const l = (outcomeId: string, key: string) => ({ id: `lnk_${outcomeId}_${key}`, outcomeId, conceptId: `con_${key}`, role: "core" as const, coverage: "covered" as const, wording: key, bloom: "understand" as const, attachmentId: null });
  const f = (key: string, n: number, statement: string) => ({ id: `fct_${key}_${n}`, conceptId: `con_${key}`, statement });
  return {
    concepts: [c("derivative", "Derivative"), c("chain", "Chain rule"), c("backprop", "Backpropagation")],
    edges: [],
    links: [l("out_calc", "derivative"), l("out_calc", "chain"), l("out_nn", "chain"), l("out_nn", "backprop")],
    progress: [{ conceptId: "con_derivative", state: "demonstrated", evidenceIds: [], updatedAt: "2026-10-01T00:00:00.000Z", outcomeId: "out_calc" }],
    outcomes: [
      { id: "out_calc", label: "Differentiate composite functions" },
      { id: "out_nn", label: "Explain how neural networks learn" },
    ],
    facts: [
      f("derivative", 1, "A derivative is a rate of change"),
      f("chain", 1, "Rates of change multiply through a composition"),
      f("chain", 2, "The chain rule differentiates a composition"),
      f("backprop", 1, "Backprop applies the chain rule layer by layer"),
    ],
    chains: [
      { id: "chn_1", premiseFactIds: ["fct_derivative_1", "fct_chain_1"], conclusionFactId: "fct_chain_2" },
      { id: "chn_2", premiseFactIds: ["fct_chain_2"], conclusionFactId: "fct_backprop_1" },
    ],
  };
}

const empty = wholeMapOf({ concepts: [], edges: [], links: [], progress: [], outcomes: [], facts: [], chains: [] });

describe("WholeMapView: the whole map through the Pillars lens", () => {
  it("stands a pillar for every region and draws every idea", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()) }));
    expect(html).toContain("Differentiate composite functions");
    expect(html).toContain("Explain how neural networks learn");
    for (const label of ["Derivative", "Chain rule", "Backpropagation"]) expect(html).toContain(`aria-label="${label}`);
    expect(html).toContain("root");
  });

  it("opens a tapped concept into its Facts and the chains through it", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()), initialSelected: "con_chain" }));
    expect(html).toContain("Facts under it");
    expect(html).toContain("Rates of change multiply through a composition");
    expect(html).toContain("Rests on");
    expect(html).toContain("A derivative is a rate of change");
    expect(html).toContain("Helps explain");
    expect(html).toContain("Backprop applies the chain rule layer by layer");
    expect(html).toContain("Stands on 1 step of reasoning");
    expect(html).not.toMatch(/score|streak|grade/i);
  });

  it("says plainly when there is no map yet", () => {
    const html = renderToString(createElement(WholeMapView, { whole: empty }));
    expect(html).toContain("Your whole map grows");
  });
});

describe("WholeMapGlimpse: the Desk's miniature of the lens", () => {
  it("opens the whole map", () => {
    const html = renderToString(createElement(WholeMapGlimpse, { whole: wholeMapOf(snapshot()) }));
    expect(html).toContain('href="/map"');
    expect(html).toContain("3 ideas");
    expect(html).toContain("2 outcomes");
    expect(html).toContain("1 idea belongs to more than one");
  });

  it("is absent before there is anything on the map", () => {
    expect(renderToString(createElement(WholeMapGlimpse, { whole: empty }))).toBe("");
  });

  it("shows the learner's lens in miniature", () => {
    const html = renderToString(createElement(WholeMapGlimpse, { whole: wholeMapOf(snapshot()), lens: "threads" }));
    expect(html).toContain("Through Threads");
    expect(html).toContain('href="/map"');
  });
});

const view = (lens: "pillars" | "petals" | "threads", settings: Partial<typeof DEFAULT_MAP_VIEW.settings> = {}) => ({ lens, settings: { ...DEFAULT_MAP_VIEW.settings, ...settings } });
const count = (html: string, needle: string) => html.split(needle).length - 1;

describe("WholeMapView: three lenses, switched inside the map", () => {
  it("offers Pillars, Petals and Threads, opening on Pillars", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()) }));
    for (const lens of ["Pillars", "Petals", "Threads"]) expect(html).toContain(`>${lens}<`);
    expect(html).toMatch(/aria-pressed="true"[^>]*>Pillars</);
  });

  it("opens on the lens the learner chose last time", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()), initialView: view("petals") }));
    expect(html).toMatch(/aria-pressed="true"[^>]*>Petals</);
    expect(html).toContain("the nearer the centre it sits");
  });

  it("draws a shared idea once in every lane it belongs to through Threads", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()), initialView: view("threads") }));
    expect(count(html, 'aria-label="Chain rule.')).toBe(2);
    expect(count(html, 'aria-label="Derivative.')).toBe(1);
  });
});

describe("WholeMapView: the tuning drawer changes only the view", () => {
  it("opens with every filter and display setting, and says it never touches the map", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()), initialDrawerOpen: true }));
    for (const text of ["Filters", "How far you’ve got", "How sure Broadly is", "Idea labels", "Size ideas by how many Facts they hold", "Links across outcomes", "Forces", "Spacing", "Link pull", "Depth around an idea"])
      expect(html).toContain(text);
    expect(html).toContain("Only changes how the map is drawn");
    expect(html).toMatch(/Showing <b[^>]*>3<\/b> of 3 ideas/);
  });

  it("hides what the drawer filters out, keeping ideas a visible outcome still holds", () => {
    const html = renderToString(
      createElement(WholeMapView, { whole: wholeMapOf(snapshot()), initialDrawerOpen: true, initialView: view("pillars", { hiddenOutcomes: ["out_calc"] }) }),
    );
    expect(html).toMatch(/Showing <b[^>]*>2<\/b> of 3 ideas/);
    expect(html).not.toContain('aria-label="Derivative.');
    expect(html).toContain('aria-label="Chain rule.');
  });

  it("only tunes forces on Pillars, the lens laid out by them", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()), initialDrawerOpen: true, initialView: view("threads") }));
    expect(html).toContain("Only Pillars is laid out by forces");
  });
});

describe("ConceptHoverCard: a peek at an idea without leaving the view", () => {
  it("names the idea, how far the learner has got, how sure Broadly is, its outcomes and its Facts", () => {
    const whole = wholeMapOf(snapshot());
    const concept = whole.concepts.find((c) => c.id === "con_chain")!;
    const html = renderToString(createElement(ConceptHoverCard, { concept, whole, hues: outcomeHues(whole.outcomes), at: { x: 100, y: 100 }, box: { w: 960, h: 620 } }));
    expect(html).toContain('role="tooltip"');
    expect(html).toContain("Chain rule");
    expect(html).toContain("Not yet");
    expect(html).toContain("foggy");
    expect(html).toContain("Differentiate composite functions");
    expect(html).toContain("Explain how neural networks learn");
    expect(html).toContain("2 Facts");
    expect(html).toContain("Stands on 1 step");
    expect(html).not.toMatch(/score|streak|grade|percent/i);
  });
});

describe("Stacks on the whole map", () => {
  const stacked = () => wholeMapOf({ ...snapshot(), stacks: [{ aId: "con_derivative", bId: "con_backprop" }] });

  it("marks both ideas of an unsure pair as a Stack, and the card offers Same idea and Not the same", () => {
    const whole = stacked();
    const map = renderToString(createElement(WholeMapView, { whole }));
    expect(map.match(/Might be the same idea as another/g)).toHaveLength(2);
    const card = renderToString(
      createElement(ConceptCard, {
        concept: whole.concepts.find((c) => c.id === "con_derivative")!,
        reasoning: conceptReasoning(whole, "con_derivative")!,
        whole,
        hues: outcomeHues(whole.outcomes),
        onSelect: () => {},
        onClose: () => {},
      }),
    );
    expect(card).toContain("A Stack");
    expect(card).toContain("Backpropagation");
    expect(card).toMatch(/Same idea<\/button>/);
    expect(card).toMatch(/Not the same<\/button>/);
    expect(card).toContain("different points");
  });

  it("offers other learners' agreement as a Stack to confirm, with the same two choices", () => {
    const whole = wholeMapOf({ ...snapshot(), stacks: [{ aId: "con_derivative", bId: "con_backprop", others: "same" }] });
    const card = renderToString(
      createElement(ConceptCard, {
        concept: whole.concepts.find((c) => c.id === "con_derivative")!,
        reasoning: conceptReasoning(whole, "con_derivative")!,
        whole,
        hues: outcomeHues(whole.outcomes),
        onSelect: () => {},
        onClose: () => {},
      }),
    );
    expect(card).toContain("A Stack");
    expect(card).toContain("Other learners found these are the same idea.");
    expect(card).toMatch(/Same idea<\/button>/);
    expect(card).toMatch(/Not the same<\/button>/);
  });
});

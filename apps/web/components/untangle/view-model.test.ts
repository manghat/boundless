import { describe, expect, it } from "vitest";
import { startUntangle, type UntangleState } from "@/lib/learning/untangle";
import type { MapNode } from "@/lib/learning/schemas";
import { firstMoveCard, routeRail, untangleContinue, untangleMap } from "./view-model";

const fact = (slug: string) => ({ slug, statement: `${slug} statement.`, premises: [], hunch: `${slug}?` });
const stop = (key: string, facts = [fact(`${key}-1`)]) => ({ key, label: key, definition: "d", why: `why ${key}`, role: "core" as const, facts });

const context = (held: UntangleState["held"] = {}): UntangleState => ({
  ...startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held, known: [] }),
  status: "context",
  routes: [{ version: 1, stops: [stop("dot-product"), stop("softmax", [fact("s-1"), fact("s-2")]), stop("queries-keys")] }],
});

const judged = { verdict: "it" as const, held: [], missing: [], creditedMove: null, misconception: null, reply: "" };
const lesson = (): UntangleState => ({
  ...context(),
  status: "lesson",
  confirmed: true,
  dropped: ["queries-keys"],
  steps: [
    { stopKey: "dot-product", factSlug: "dot-product-1", hunch: { prompt: "?", answer: "" }, teaching: null, check: null, judgement: judged },
    { stopKey: "softmax", factSlug: "s-1", hunch: { prompt: "?", answer: null }, teaching: null, check: null, judgement: null },
  ],
});

const goal: MapNode = { id: "goal", label: "Explain attention", description: "Explain attention", role: "goal", bloom: "apply", coverage: "covered" };
const held: MapNode = { id: "dot-product", label: "Dot product", description: "w", role: "prerequisite", bloom: "apply", coverage: "covered" };

describe("the context screen's map", () => {
  it("previews the Route as ghost nodes beside what's already on the map, joining nothing", () => {
    const m = untangleMap(context(), { nodes: [goal, held], edges: [], progress: { "dot-product": { state: "demonstrated", evidenceIds: [], updatedAt: "" } } });
    expect(m.nodes.map((n) => n.id)).toEqual(["goal", "dot-product", "softmax", "queries-keys"]);
    expect(m.ghostIds).toEqual(["softmax", "queries-keys"]);
    expect(m.states["dot-product"]).toBe("demonstrated");
    expect(m.edges).toEqual([
      { from: "dot-product", to: "softmax", type: "prerequisite" },
      { from: "softmax", to: "queries-keys", type: "prerequisite" },
      { from: "queries-keys", to: "goal", type: "part-of" },
    ]);
  });

  it("with no map yet, stands the goal up from the outcome itself", () => {
    const m = untangleMap(context(), { nodes: [], edges: [], progress: {} });
    expect(m.nodes[0]).toMatchObject({ id: "goal", role: "goal", label: "Explain attention" });
  });

  it("once confirmed, draws the region as stored, with stops off the route set aside", () => {
    const m = untangleMap(lesson(), { nodes: [goal, held], edges: [], progress: {} });
    expect(m.ghostIds).toEqual([]);
    expect(m.nodes.map((n) => n.id)).toEqual(["goal", "dot-product"]);
    expect(m.fadedIds).toEqual(["queries-keys"]);
  });
});

describe("the Route rail", () => {
  it("works out the current stop from the latest step, keeps Facts kept under their stop, and marks stops off the route", () => {
    expect(routeRail(lesson())).toEqual([
      { key: "dot-product", label: "dot-product", why: "why dot-product", status: "taught", factsKept: ["dot-product-1 statement."] },
      { key: "softmax", label: "softmax", why: "why softmax", status: "here", factsKept: [] },
      { key: "queries-keys", label: "queries-keys", why: "why queries-keys", status: "off", factsKept: [] },
    ]);
  });

  it("says a stop is already held when the learner demonstrated it", () => {
    expect(routeRail(context({ softmax: "demonstrated" })).map((s) => s.status)).toEqual(["ahead", "held", "ahead"]);
  });
});

describe("the First Move card", () => {
  const calibration = { familiarity: "new" as const, intent: "curious" as const, path: "thorough" as const };

  it("suggests one move on a goal-first outcome, with the others a tap away", () => {
    expect(firstMoveCard({ outcomeId: "out_1", calibration, goalFirst: true }, null)).toMatchObject({
      kind: "choose",
      suggested: { move: "from-the-ground", label: "Start from the ground", ready: true },
      others: [
        { move: "find-your-edge", ready: false },
        { move: "straight-to-practice", ready: false },
        { move: "find-something-to-watch", ready: false },
      ],
    });
  });

  it("offers nothing on a video outcome that hasn't started an Untangle", () => {
    expect(firstMoveCard({ outcomeId: "out_1", calibration, goalFirst: false }, null)).toBeNull();
  });

  it("turns into one Continue for an Untangle in progress, naming its stop", () => {
    expect(firstMoveCard({ outcomeId: "out_1", calibration, goalFirst: true }, lesson())).toEqual({
      kind: "continue",
      href: "/o/out_1/untangle/unt_1",
      label: "Continue · softmax",
    });
  });
});

describe("Continue, wherever the Untangle is found again", () => {
  it("names the stop in hand for the Desk tile, the queue item and the concept's card", () => {
    expect(untangleContinue(lesson())).toEqual({
      href: "/o/out_1/untangle/unt_1",
      label: "Continue · softmax",
      stopKey: "softmax",
      why: "Your Untangle picks up at softmax.",
    });
  });

  it("waits on the Route before naming a stop, and goes quiet once the Untangle has closed", () => {
    expect(untangleContinue(context())).toEqual({ href: "/o/out_1/untangle/unt_1", label: "Continue your Untangle", stopKey: null, why: "Your route is waiting for a yes." });
    expect(untangleContinue({ ...lesson(), status: "closed" })).toBeNull();
  });
});

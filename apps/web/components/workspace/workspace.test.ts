import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { sampleUnderstanding, samplePlan, sampleVideoId } from "@/lib/learning/fixtures";
import type { PlanningParts, StatementVersion } from "@/lib/learning/outcome-statement";
import type { WorkspaceData } from "./types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement("a", { href, ...rest }, children),
}));
vi.mock("@/components/coach/coach-panel", () => ({ CoachPanel: () => null }));
vi.mock("@/components/map/living-map", () => ({
  LivingMap: ({ nodes }: { nodes: { id: string }[] }) => createElement("div", { "data-testid": "map" }, `${nodes.length} nodes`),
}));

const { Workspace } = await import("./workspace");

/** React escapes apostrophes in server HTML. */
const esc = (text: string) => text.replaceAll("'", "&#x27;");

function data(overrides: Partial<WorkspaceData["attachments"][number]> = {}, label = "Explain how a neural network reads a digit"): WorkspaceData {
  return {
    outcome: {
      id: "out_1",
      label,
      origin: {
        id: "explain-forward-pass",
        label: "Explain how a neural network turns pixels into a digit guess",
        bloom: "understand",
        support: "supported",
        payoff: "You'll be able to explain the forward pass to a friend.",
        rationale: "The video does exactly this.",
      },
      calibration: { familiarity: "new", intent: "curious", path: "hands-on" },
      statement: null,
      purpose: null,
      nodes: samplePlan.map.nodes,
      edges: samplePlan.map.edges,
      progress: {},
      createdAt: "2026-10-01T10:00:00.000Z",
    },
    attachments: [
      {
        id: "att_1",
        resource: {
          id: "res_1",
          title: "But what is a neural network?",
          author: "3Blue1Brown",
          thumbnailUrl: `https://i.ytimg.com/vi/${sampleVideoId}/hqdefault.jpg`,
          durationSeconds: 1100,
          understood: true,
          oneLiner: sampleUnderstanding.oneLiner,
          segments: sampleUnderstanding.segments,
        },
        plan: samplePlan,
        planForLabel: label,
        planStatement: null,
        coverage: [[0, 200]],
        lastPositionSeconds: 120,
        focus: null,
        ...overrides,
      },
    ],
    evidence: [],
    alsoIn: {},
    nutshells: {},
    neighbours: [],
    finds: [],
    repairs: [],
    repairFinds: [],
  };
}

describe("Workspace (server render)", () => {
  it("renders a planned outcome: label, fit headline and queue, with gaps, evidence and sources one tab away", () => {
    const html = renderToString(createElement(Workspace, { data: data() }));
    expect(html).toContain("Explain how a neural network reads a digit");
    expect(html).toContain(esc(samplePlan.fit.headline));
    expect(html).toContain(esc(samplePlan.queue[0]!.title));
    for (const tab of ["Next up", "Gaps", "Evidence", "Sources"]) expect(html).toMatch(new RegExp(`role="tab"[^>]*>${tab}<`));
    expect(html).toMatch(/aria-selected="true"[^>]*>Next up</);
    expect(html).not.toContain("This plan was made for your earlier wording");
  });

  it("holds one Continue item for an open Untangle, ahead of the plan", () => {
    const stopKey = samplePlan.map.nodes.find((n) => n.role !== "goal")!.id;
    const untangle = { href: "/o/out_1/untangle/unt_1", label: "Continue · Softmax", stopKey, why: "Your Untangle picks up at Softmax." };
    const html = renderToString(createElement(Workspace, { data: data(), untangle }));
    expect(html.match(/Continue · Softmax/g)).toHaveLength(1);
    expect(html.indexOf("Continue · Softmax")).toBeLessThan(html.indexOf(esc(samplePlan.queue[0]!.title)));
    expect(html).toContain('href="/o/out_1/untangle/unt_1"');
  });

  it("leads the queue with an open repair: the best teaching segment, then a re-check the learner can settle", () => {
    const d = data();
    const node = samplePlan.map.nodes.find((n) => n.id === "activation-bias")!;
    d.repairs = [
      {
        id: "rep_1",
        nodeId: node.id,
        activity: "Nudge only the bias and watch what moves.",
        recheck: { id: "rep_1", kind: "explain-back", title: "A fresh take", prompt: "p", payoff: "y", nodeIds: [node.id], rubric: [] },
        finder: { hash: "abc12345", resourceCriteria: "A short, clear explanation." },
      },
    ];
    const html = renderToString(createElement(Workspace, { data: d }));
    const look = html.indexOf(esc(`Take another look at ${node.label}`));
    const recheck = html.indexOf(esc(`Put ${node.label} in your own words`));
    const plan = html.indexOf(esc(samplePlan.queue[0]!.title));
    expect(look).toBeGreaterThan(-1);
    expect(look).toBeLessThan(recheck);
    expect(recheck).toBeLessThan(plan);
    // The core segment that teaches the bias most directly.
    expect(html).toContain(`/o/out_1/watch/att_1?t=${sampleUnderstanding.segments[4]!.start}`);
    expect(html).toContain("cleared this up");
    // Something attached teaches it, so no finder.
    expect(html).not.toContain("None of your resources really teach this");
  });

  it("offers the finder on a repair that nothing attached teaches", () => {
    const d = data();
    d.repairs = [
      {
        id: "rep_2",
        nodeId: "not-on-any-segment",
        activity: "Try one weight update by hand.",
        recheck: { id: "rep_2", kind: "explain-back", title: "A fresh take", prompt: "p", payoff: "y", nodeIds: [], rubric: [] },
        finder: { hash: "abc12345", resourceCriteria: "A short, clear explanation." },
      },
    ];
    const html = renderToString(createElement(Workspace, { data: d }));
    expect(html).not.toContain("Take another look at");
    expect(html).toContain("None of your resources really teach this. Want me to find a short one?");
    expect(html).toContain("Find something for this");
  });

  it("offers a refresh when the plan was made for earlier wording", () => {
    const html = renderToString(createElement(Workspace, { data: data({ planForLabel: "An older sentence" }) }));
    expect(html).toContain("This plan was made for your earlier wording");
    expect(html).toContain("Refresh for your new wording");
  });

  it("shows a calm waiting state while a plan is yet to stream", () => {
    const html = renderToString(createElement(Workspace, { data: data({ plan: null, planForLabel: null }) }));
    expect(html).toContain("Judging the fit");
    expect(html).not.toContain(esc(samplePlan.fit.headline));
  });

  it("renders an outcome with nothing attached", () => {
    const d = data();
    d.attachments = [];
    const html = renderToString(createElement(Workspace, { data: d }));
    // Opens on Sources: adding a resource is the only useful move.
    expect(html).toContain("Nothing attached");
    expect(html).toContain("Add another resource");
  });

  it("names the ideas nearby in the learner's other outcomes, each outcome a chip that opens the whole map", () => {
    const d = data();
    const nb = (nodeId: string, outcomeId: string, label: string) => ({
      nodeId,
      label: nodeId,
      state: "engaged" as const,
      outcome: { outcomeId, label },
      linkedTo: "sigmoid-function",
      type: "prerequisite" as const,
    });
    d.neighbours = [nb("matrices", "out_2", "Fit a logistic regression"), nb("dot-product", "out_2", "Fit a logistic regression"), nb("odds", "out_3", "Pass the stats exam")];
    const html = renderToString(createElement(Workspace, { data: d }));
    expect(html).toContain("3 ideas nearby in");
    expect(html).toMatch(/href="\/map\?outcome=out_2"[^>]*>.*Fit a logistic regression.*2</);
    expect(html).toMatch(/href="\/map\?outcome=out_3"[^>]*>.*Pass the stats exam.*1</);
  });

  it("says nothing about neighbours when there are none", () => {
    expect(renderToString(createElement(Workspace, { data: data() }))).not.toContain("nearby in");
  });
});

const PLAN_FOR = /Here(’|&#x27;)s what I(’|&#x27;)ll plan for/;

/** The climbing bars' drawing. */
const BARS = 'viewBox="0 0 24 14"';

const v1: StatementVersion = {
  id: "stv_1",
  version: 1,
  capability: "Explain how a neural network turns pixels into a digit guess",
  shownBy: "I walk a friend through one digit, layer by layer",
  kind: "understand",
  kindSource: "inferred",
  entry: "candidate",
};

/** An articulated outcome whose plan was made for `planStatement` (v1's parts by default). */
function articulated(label: string, planStatement: PlanningParts | null = { capability: v1.capability, shownBy: v1.shownBy, kind: v1.kind }): WorkspaceData {
  const d = data({ planStatement, planForLabel: "whatever the headline was then" }, label);
  d.outcome.statement = v1;
  d.outcome.purpose = { option: "curiosity" };
  return d;
}

describe("Workspace hero at rest (Outcome Statement)", () => {
  it("shows the headline, a quieter Shown by line and one plain-words kind chip in place of the bars", () => {
    const html = renderToString(createElement(Workspace, { data: articulated("get neural nets") }));
    expect(html).toContain("get neural nets");
    expect(html).toContain("Shown by:");
    expect(html).toContain(v1.shownBy);
    expect(html).toContain("Explain it");
    expect(html).not.toContain("lens");
    expect(html).not.toContain(BARS);
  });

  it("says Here's what I'll plan for when the capability differs from the headline", () => {
    const html = renderToString(createElement(Workspace, { data: articulated("get neural nets") }));
    expect(html).toMatch(PLAN_FOR);
    expect(html).toContain(v1.capability);
  });

  it("doesn't when the headline already says it", () => {
    const html = renderToString(createElement(Workspace, { data: articulated(v1.capability) }));
    expect(html).not.toMatch(PLAN_FOR);
  });

  it("names Bloom only under Why this kind?, and keeps the purpose one tap away", () => {
    const html = renderToString(createElement(Workspace, { data: articulated("get neural nets") }));
    expect(html).toContain("Why this kind?");
    expect(html).toMatch(/Your reason/);
    // Closed popovers: neither Bloom nor the purpose is on the page at rest.
    expect(html).not.toMatch(/Bloom/);
    expect(html).not.toContain("Curiosity");
  });

  it("never marks a plan stale for a reworded headline", () => {
    const html = renderToString(createElement(Workspace, { data: articulated("a brand new headline") }));
    expect(html).not.toContain("This plan was made for your earlier wording");
  });

  it("marks a plan stale when it was made for different planning parts", () => {
    const html = renderToString(createElement(Workspace, { data: articulated("get neural nets", { capability: v1.capability, shownBy: "Something else", kind: "apply" }) }));
    expect(html).toContain("This plan was made for your earlier wording");
  });

  it("leaves a legacy outcome looking as today: its lens chip and the bars, no Shown by line", () => {
    const html = renderToString(createElement(Workspace, { data: data() }));
    expect(html).toContain("lens");
    expect(html).toContain(BARS);
    expect(html).not.toContain("Shown by:");
    expect(html).not.toMatch(PLAN_FOR);
    expect(html).not.toContain("Why this kind?");
  });
});

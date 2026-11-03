/**
 * Readers take the Outcome Statement's parts, not the headline (spec #254):
 * what each prompt is given, for an articulated outcome and a legacy one.
 */
import { describe, expect, it, vi } from "vitest";
import { outcomeStatement, type StatementVersion } from "@/lib/learning/outcome-statement";
import type { Challenge, ResourceUnderstanding } from "@/lib/learning/schemas";
import { startUntangle, untangleContext } from "@/lib/learning/untangle";

vi.mock("server-only", () => ({}));

const { assessPrompt, coachSystemPrompt, findSearchPrompt, candidateCheckPrompt, planPrompt, transferChallengePrompt, untanglePlanPrompt, untangleEdgePrompt, untangleTeachPrompt } =
  await import("./prompts");

const HEADLINE = "learn React properly";
const v1: StatementVersion = {
  id: "stv_1",
  version: 1,
  capability: "Build a small React app that fetches and shows live data",
  shownBy: "I ship a weather widget my team uses",
  kind: "create",
  kindSource: "inferred",
  entry: "goal",
};
const articulated = outcomeStatement({ label: HEADLINE, statement: v1, purpose: { words: "I'm switching to the frontend team" } });
const legacy = outcomeStatement({ label: "Explain how attention weighs tokens", statement: null, purpose: null });

const calibration = { familiarity: "new" as const };
const understanding: ResourceUnderstanding = {
  oneLiner: "o",
  summary: "s",
  level: "introductory",
  style: "live coding",
  concepts: [],
  relations: [],
  segments: [],
  outcomeCandidates: [],
};
const challenge: Challenge = { id: "c1", kind: "explain-back", title: "t", prompt: "p", payoff: "y", nodeIds: [], rubric: ["r"] };
const gap = { title: "Effects", closureTarget: "Use an effect", resourceCriteria: "A demo" };

const plan = (outcome: typeof articulated) =>
  planPrompt({ outcome, calibration, resourceTitle: "R", understanding, existingMap: { nodes: [], edges: [] }, ledgerConcepts: [] });

describe("readers take the capability", () => {
  it("the video plan gets the capability, Shown By, kind and purpose, never the headline", () => {
    const p = plan(articulated);
    expect(p).toContain(v1.capability);
    expect(p).toContain(v1.shownBy);
    expect(p).toContain("Build with it");
    expect(p).toContain("I'm switching to the frontend team");
    expect(p).not.toContain(HEADLINE);
  });

  it("the coach gets the capability and purpose, not Shown By or the headline", () => {
    const p = coachSystemPrompt({ outcome: articulated, challenge, nodes: [], resourceTitle: null, segmentContext: null });
    expect(p).toContain(v1.capability);
    expect(p).toContain("I'm switching to the frontend team");
    expect(p).not.toContain(v1.shownBy);
    expect(p).not.toContain(HEADLINE);
  });

  it("assessment gets the capability alone", () => {
    const p = assessPrompt({ outcome: articulated, challenge, nodes: [], transcript: "" });
    expect(p).toContain(v1.capability);
    expect(p).not.toContain(v1.shownBy);
    expect(p).not.toContain("switching");
    expect(p).not.toContain(HEADLINE);
  });

  it("the finder gets the capability and kind, not the headline", () => {
    for (const p of [
      findSearchPrompt({ outcome: articulated, calibration, gap, avoid: [] }),
      candidateCheckPrompt({ outcome: articulated, calibration, gap, video: { title: "v", author: null, durationSeconds: null, publishedAt: null } }),
    ]) {
      expect(p).toContain(v1.capability);
      expect(p).toContain("Build with it");
      expect(p).not.toContain(HEADLINE);
    }
  });

  it("a Follow-up Challenge gets the capability", () => {
    const p = transferChallengePrompt({ outcome: articulated, calibration, node: { label: "Hooks", description: "d" }, related: [], round: 1, quotes: [], earlierPrompts: [] });
    expect(p).toContain(v1.capability);
    expect(p).not.toContain(HEADLINE);
  });

  it("the Untangle Route and Edge Finding get every part; teaching gets the capability and purpose", () => {
    const state = startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: HEADLINE, statement: articulated, held: {}, known: [] });
    const ctx = untangleContext(state);
    expect(ctx.goal).toBe(v1.capability);
    for (const p of [untanglePlanPrompt(ctx), untangleEdgePrompt(ctx)]) {
      expect(p).toContain(v1.capability);
      expect(p).toContain(v1.shownBy);
      expect(p).toContain("Build with it");
      expect(p).toContain("I'm switching to the frontend team");
      expect(p).not.toContain(HEADLINE);
    }
    const teach = untangleTeachPrompt(ctx);
    expect(teach).toContain("I'm switching to the frontend team");
    expect(teach).not.toContain(v1.shownBy);
  });
});

describe("a legacy outcome still passes its label", () => {
  it("to every reader, worded as before", () => {
    const label = legacy.capability;
    expect(plan(legacy)).toContain(`LEARNER OUTCOME (their words — honour them exactly): "${label}"`);
    expect(coachSystemPrompt({ outcome: legacy, challenge, nodes: [], resourceTitle: null, segmentContext: null })).toContain(`Outcome: "${label}"`);
    expect(assessPrompt({ outcome: legacy, challenge, nodes: [], transcript: "" })).toContain(`Outcome: "${label}"`);
    expect(findSearchPrompt({ outcome: legacy, calibration, gap, avoid: [] })).toContain(`LEARNER OUTCOME (their words): "${label}"`);
    const ctx = untangleContext(startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: label, held: {}, known: [] }));
    expect(ctx.goal).toBe(label);
    expect(untanglePlanPrompt(ctx)).toContain(`Goal: ${label}`);
    expect(untanglePlanPrompt(ctx)).not.toContain("Shown by");
  });

  it("keeps the old calibration words when a row still has intent and path", () => {
    const p = plan(legacy).replace(/\s+/g, " ");
    expect(p).toContain("Learner: brand new to this.");
    const old = planPrompt({ outcome: legacy, calibration: { familiarity: "new", intent: "for-work", path: "thorough" }, resourceTitle: "R", understanding, existingMap: { nodes: [], edges: [] }, ledgerConcepts: [] });
    expect(old).toContain("Learner: brand new to this; needs it for work; wants to be thorough.");
  });
});

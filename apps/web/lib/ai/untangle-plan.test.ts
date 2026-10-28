import { describe, expect, it, vi } from "vitest";
import exEdge from "@/lib/learning/fixtures/untangle-ex-edge.json";
import type { EdgeFinding } from "@/lib/learning/edge-finding";
import type { UntangleState } from "@/lib/learning/untangle";

vi.mock("server-only", () => ({}));

const { untanglePlanPrompt } = await import("@/lib/ai/prompts");
const { startUntangle, untangleContext } = await import("@/lib/learning/untangle");

/** The real eˣ session at planning: "I don't know" on the first question of every part. */
function exAtPlanning(edge: EdgeFinding = exEdge.edge as EdgeFinding, known: UntangleState["known"] = [], held: UntangleState["held"] = {}): UntangleState {
  return { ...startUntangle({ id: "unt_ex", outcomeId: "out_ex", outcomeLabel: exEdge.outcomeLabel, held, known }), edge };
}

describe("the Route planner's input", () => {
  it("reads every part of the eˣ session's Edge Finding as don't know", () => {
    const ctx = untangleContext(exAtPlanning());
    expect(ctx.edge.map((p) => [p.key, p.knows])).toEqual([
      ["exponential-rate-of-change", "dont-know"],
      ["definition-of-the-derivative", "dont-know"],
      ["natural-base-e", "dont-know"],
    ]);
  });

  it("asks for foundations beneath the eˣ session's don't-know parts", () => {
    const prompt = untanglePlanPrompt(untangleContext(exAtPlanning()));
    for (const label of ["Exponential Growth Rate", "Derivative from First Principles", "The Natural Base e"])
      expect(prompt).toMatch(new RegExp(`${label} \\[[a-z-]+\\]: they don't know this yet`));
    expect(prompt).toMatch(/start beneath it/i);
    expect(prompt).toMatch(/as long as it needs to be/i);
    expect(prompt).not.toMatch(/2-4 stops is usual/);
  });

  it("tells held, edge and don't know apart", () => {
    const edge = exEdge.edge as EdgeFinding;
    const [a, b] = edge.parts!;
    const answers = [
      { partKey: a!.key, factSlug: a!.questions[0]!.factSlug, choice: a!.questions[0]!.answer, thinking: "" },
      { partKey: a!.key, factSlug: a!.questions[1]!.factSlug, choice: a!.questions[1]!.answer, thinking: "" },
      { partKey: b!.key, factSlug: b!.questions[0]!.factSlug, choice: b!.questions[0]!.answer, thinking: "" },
      { partKey: b!.key, factSlug: b!.questions[1]!.factSlug, choice: null, thinking: "" },
    ];
    const ctx = untangleContext(exAtPlanning({ ...edge, answers }));
    expect(ctx.edge.map((p) => p.knows)).toEqual(["held", "edge", null]);
    const prompt = untanglePlanPrompt(ctx);
    expect(prompt).toContain(`${a!.label} [${a!.key}]: they hold this`);
    expect(prompt).toContain(`${b!.label} [${b!.key}]: their edge is here`);
  });

  it("carries the learner model, so a foundation already held is left out", () => {
    const prompt = untanglePlanPrompt(untangleContext(exAtPlanning(undefined, [{ key: "slope", label: "Slope" }], { slope: "demonstrated" })));
    expect(prompt).toContain(`slope "Slope" (demonstrated)`);
    expect(prompt).toMatch(/a foundation is never one the learner already holds/i);
  });
});

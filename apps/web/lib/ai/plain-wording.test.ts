import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const prompts = await import("@/lib/ai/prompts");
const { startUntangle, untangleContext } = await import("@/lib/learning/untangle");
const { startPractice, practiceContext } = await import("@/lib/learning/practice");

const untangle = untangleContext(startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }));
const practice = practiceContext(
  startPractice({ id: "prc_1", outcomeId: "out_1", outcomeLabel: "Explain attention", facts: [{ id: "f1", conceptKey: "softmax", conceptLabel: "Softmax", statement: "Softmax makes every weight positive.", recent: false }] }),
);

describe("plain wording (spec #229)", () => {
  it("is one block shared by the Untangle, Edge Finding and Practice prompts, in place of the old one-line rule", () => {
    const families = {
      teach: prompts.untangleTeachPrompt(untangle),
      plan: prompts.untanglePlanPrompt(untangle),
      edge: prompts.untangleEdgePrompt(untangle),
      problem: prompts.practiceProblemPrompt(practice),
      practiceJudge: prompts.practiceJudgePrompt(practice),
    };
    for (const [name, prompt] of Object.entries(families)) {
      expect(prompt, name).toContain(prompts.PLAIN_WORDING);
      expect(prompt, name).not.toContain("Plain language. Short sentences.");
    }
  });

  it("carries the reader, the principles and before-and-after rewrites, with no numeric caps", () => {
    expect(prompts.PLAIN_WORDING).toMatch(/newcomer/i);
    expect(prompts.PLAIN_WORDING).toMatch(/one idea/i);
    expect(prompts.PLAIN_WORDING.match(/Before:/g)?.length).toBeGreaterThanOrEqual(2);
    expect(prompts.PLAIN_WORDING).not.toMatch(/\b\d+\s*(words?|sentences?)\b/i);
  });

  it("has Edge Finding tag each wrong option with its wrong idea, and write no replies", () => {
    const edge = prompts.untangleEdgePrompt(untangle);
    expect(edge).toMatch(/wrongIdea/);
    expect(edge).toMatch(/no reply/i);
  });
});

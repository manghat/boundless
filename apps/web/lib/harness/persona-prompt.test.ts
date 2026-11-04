import { describe, expect, it, vi } from "vitest";
import { OUTCOMES, PERSONAS } from "./cases";
import type { LearnerAsk } from "./play";

vi.mock("server-only", () => ({}));

const { harnessPersonaPrompt } = await import("@/lib/ai/prompts");

const listOnly = PERSONAS.find((p) => p.id === "list-only")!;
const goal = (reply: string | null): LearnerAsk => ({ soFar: "", kind: "goal", goal: OUTCOMES[0]!.label, reply });

describe("the list-only persona", () => {
  it("lists the Facts unjoined on its first explanation of the goal", () => {
    expect(harnessPersonaPrompt(listOnly, OUTCOMES[0]!, goal(null))).toContain(`How you explain it this time: ${listOnly.goalTry}`);
  });

  it("explains freely once Broadly has replied to an explanation", () => {
    expect(harnessPersonaPrompt(listOnly, OUTCOMES[0]!, goal("Let's go back over how these join."))).not.toContain("How you explain it this time");
  });
});

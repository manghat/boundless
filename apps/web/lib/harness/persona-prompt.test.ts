import { describe, expect, it, vi } from "vitest";
import { OUTCOMES, PERSONAS } from "./cases";
import type { LearnerAsk } from "./play";

vi.mock("server-only", () => ({}));

const { harnessPersonaPrompt } = await import("@/lib/ai/prompts");

const listOnly = PERSONAS.find((p) => p.id === "list-only")!;
const goal = (reply: string | null): LearnerAsk => ({ soFar: "", kind: "goal", goal: OUTCOMES[0]!.label, reply });

describe("the states-wrong-idea persona", () => {
  const persona = PERSONAS.find((p) => p.id === "states-wrong-idea")!;
  const rubiks = OUTCOMES.find((o) => o.id === "rubiks-first-layer")!;

  it("states its held wrong idea on its first explanation of the goal, and only then", () => {
    const first = harnessPersonaPrompt(persona, rubiks, goal(null));
    expect(first).toContain("state your wrong idea plainly");
    expect(first).toContain("a solved piece never has to move again");
    expect(harnessPersonaPrompt(persona, rubiks, goal("Let's look at that again."))).not.toContain("How you explain it this time");
  });

  it("is played only when named, so a default run still compares", () => {
    expect(persona.apart).toBe(true);
    expect(PERSONAS.filter((p) => !p.apart)).toHaveLength(5);
  });
});

describe("the list-only persona", () => {
  it("lists the Facts unjoined on its first explanation of the goal", () => {
    expect(harnessPersonaPrompt(listOnly, OUTCOMES[0]!, goal(null))).toContain(`How you explain it this time: ${listOnly.goalTry}`);
  });

  it("explains freely once Broadly has replied to an explanation", () => {
    expect(harnessPersonaPrompt(listOnly, OUTCOMES[0]!, goal("Let's go back over how these join."))).not.toContain("How you explain it this time");
  });
});

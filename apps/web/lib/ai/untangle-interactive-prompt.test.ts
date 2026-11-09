import { describe, expect, it, vi } from "vitest";
import { derivative } from "@/lib/interactives/fixtures/prototype";
import { sampleValues } from "@/lib/interactives/checks";
import { interactive } from "@/lib/learning/schemas";
import type { UntangleContext } from "@/lib/learning/untangle";

vi.mock("server-only", () => ({}));

const { untangleTeachPrompt, untangleTeachingCheckPrompt } = await import("@/lib/ai/prompts");

const words = { resolution: "r", fact: "The slope of eˣ at any point equals eˣ there.", because: "b", steps: [{ head: "Slide", body: "Slide gap h toward 0." }], check: { question: "What happens at x = 2?", vocab: [] } };

function ctx(current: Partial<NonNullable<UntangleContext["current"]>>): UntangleContext {
  return {
    goal: "Explain why the derivative of eˣ is eˣ",
    aim: null,
    gaps: [],
  sources: { pages: [], passages: [] },
    known: [],
    route: [],
    edge: [],
    current: {
      stop: { key: "exp", label: "eˣ", definition: "d" },
      fact: { slug: "f", statement: words.fact, premises: [], hunch: "h" },
      hunchAnswer: null,
      teaching: null,
      check: null,
      contrast: null,
      angle: null,
      fallback: null,
      played: false,
      recheckOf: null,
      belief: null,
      deep: false,
      support: null,
      ownWords: false,
      earlier: [],
      wrongIdeas: [],
      lost: false,
      beneath: null,
      cameBack: null,
      reopened: null, reopenedIdea: null, procedural: null,
      ...current,
    },
    foundation: null,
    nextPlan: null,
    goalCheck: null,
    factsKept: [],
    evidence: [],
    openWrongIdeas: [],
    recent: [],
  };
}

describe("the teach prompt and the kit", () => {
  it("lets a first teaching attach one only when operating it is the reasoning step", () => {
    const p = untangleTeachPrompt(ctx({}));
    expect(p).toContain("only when operating it is itself the reasoning step");
    expect(p).toContain("Never plot an identity you define");
  });

  it("on the interactive angle, names the angle to fall back to when nothing fits", () => {
    const p = untangleTeachPrompt(ctx({ angle: "interactive", fallback: "picture", played: true }));
    expect(p).toContain("set interactive to null and teach it instead through picture");
    expect(p).toContain("Let me play with it");
    expect(p).toContain("exact label");
  });

  it("on the picture angle, allows a static figure only", () => {
    expect(untangleTeachPrompt(ctx({ angle: "picture" }))).toContain("one static figure (a figure with no params)");
  });

  it("on the other angles, asks for none and leaves the kit out", () => {
    const p = untangleTeachPrompt(ctx({ angle: "worked-example" }));
    expect(p).toContain("Set interactive to null.");
    expect(p).not.toContain("The widgets:");
  });
});

describe("the teaching check with an interactive", () => {
  const w = interactive.parse(derivative);

  it("gives the checker the spec and its worked-out sample values, and asks the three questions", () => {
    const p = untangleTeachingCheckPrompt("goal", words, { interactive: w, samples: sampleValues(w) });
    expect(p).toContain("interactiveProblems");
    expect(p).toContain("At h at min (h=0.05)");
    expect(p).toMatch(/Is it correct\?[\s\S]*actually show the Fact\?[\s\S]*anything leak\?/);
    expect(p).toContain("under exactly that label");
  });

  it("asks it to confirm the teaching names a contrast slider as the contrast", () => {
    const withContrast = { ...w, params: [...(w.kind === "plot" ? w.params : []), { name: "c", label: "colour", min: 0, max: 1, step: 1, value: 0, contrast: true }] } as typeof w;
    expect(untangleTeachingCheckPrompt("goal", words, { interactive: withContrast, samples: [] })).toContain('must name "colour" as the contrast');
  });

  it("leaves the interactive out when there is none", () => {
    expect(untangleTeachingCheckPrompt("goal", words)).not.toContain("interactive");
  });
});

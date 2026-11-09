/**
 * The tutors' wiring (#283): with a context to read, the calls that write for
 * the learner carry it, re-read for each call, and the judges' calls never do.
 * Real prompts, a scripted model.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { startUntangle, untangleContext, type UntangleContext } from "@/lib/learning/untangle";
import { practiceContext, startPractice } from "@/lib/learning/practice";

vi.mock("server-only", () => ({}));

const sent = vi.hoisted(() => [] as { name: string; prompt: string }[]);
vi.mock("@/lib/ai/structured-call", () => ({
  structuredCall: async ({ name, prompt }: { name: string; prompt: string }) => {
    sent.push({ name, prompt });
    return {};
  },
}));
const practiceSent = vi.hoisted(() => [] as string[]);
vi.mock("ai", async (original) => ({
  ...(await original<typeof import("ai")>()),
  generateText: async ({ prompt }: { prompt: string }) => {
    practiceSent.push(prompt);
    return { output: {}, usage: { inputTokenDetails: {}, outputTokenDetails: {} }, providerMetadata: {} };
  },
}));
vi.mock("@/lib/ai/tutor", () => ({ tutor: () => ({ model: () => "m", modelId: () => "m" }) }));

const { untangleTutor } = await import("./untangle-tutor");
const { practiceTutor } = await import("./practice-tutor");

const LINE = "I'm a nurse on night shifts.";

const ctx: UntangleContext = {
  ...untangleContext(startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] })),
  current: {
    stop: { key: "softmax", label: "Softmax", definition: "d" },
    fact: { slug: "f", statement: "Softmax makes every weight positive.", premises: [], hunch: "h" },
    hunchAnswer: null,
    teaching: null,
    check: null,
    contrast: null,
    angle: null,
    recheckOf: null,
    belief: null,
    deep: false,
    support: null,
    ownWords: false,
    fallback: null,
    played: false,
    earlier: [],
    wrongIdeas: [],
    lost: false,
    beneath: null,
    cameBack: null,
    reopened: null, reopenedIdea: null, procedural: null,
  },
};
const practice = practiceContext(startPractice({ id: "prc_1", outcomeId: "out_1", outcomeLabel: "Explain attention", facts: [{ id: "f1", conceptKey: "softmax", conceptLabel: "Softmax", statement: "Softmax makes every weight positive.", recent: false }] }));

beforeEach(() => {
  sent.length = 0;
  practiceSent.length = 0;
});

describe("the Untangle's tutor", () => {
  it("sends the context with what it writes, and never to a judge", async () => {
    const tutor = untangleTutor(() => {}, { learnerContext: async () => LINE });
    await Promise.all([tutor.readContrast(ctx), tutor.writeContrast(ctx), tutor.planNext(ctx), tutor.readGoal(ctx), tutor.teachableMoment(ctx)]);
    await Promise.all([tutor.judge(ctx), tutor.judgePick(ctx)]);
    const has = Object.fromEntries(sent.map((s) => [s.name, s.prompt.includes(LINE)]));
    expect(has).toEqual({ contrast: false, contrastquestion: true, nextplan: true, goal: false, moment: true, judgement: false, pickjudgement: false });
  });

  it("reads the context fresh for each call, so a line kept mid-session shapes the next one", async () => {
    let context = "first";
    const tutor = untangleTutor(() => {}, { learnerContext: async () => context });
    await tutor.teachableMoment(ctx);
    context = "second";
    await tutor.teachableMoment(ctx);
    expect(sent[0]!.prompt).toContain("first");
    expect(sent[1]!.prompt).toContain("second");
  });

  it("with no reader, as in the harness, prompts carry no context", async () => {
    await untangleTutor().teachableMoment(ctx);
    expect(sent[0]!.prompt).not.toMatch(/What the learner has told Broadly/);
  });
});

describe("Practice's tutor", () => {
  it("sends the context with the problem and the close, never the judge", async () => {
    const tutor = practiceTutor(() => {}, async () => LINE);
    await tutor.setProblem(practice);
    await tutor.judge(practice);
    await tutor.teachableMoment(practice);
    expect(practiceSent.map((p) => p.includes(LINE))).toEqual([true, false, true]);
  });
});

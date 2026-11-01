import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Teaching, TeachingCheck } from "@/lib/learning/schemas";
import type { UntangleContext } from "@/lib/learning/untangle";

vi.mock("server-only", () => ({}));

/** The model, scripted by call name: each call takes the next reply queued for its name. */
const replies = new Map<string, unknown[]>();
const calls: string[] = [];
vi.mock("@/lib/ai/structured-call", () => ({
  structuredCall: async ({ name }: { name: string }) => {
    calls.push(name);
    const next = replies.get(name)?.shift();
    if (next === undefined) throw new Error(`no reply queued for ${name}`);
    return next;
  },
}));
vi.mock("@/lib/ai/prompts", () => ({
  untangleContrastPrompt: () => "",
  untangleContrastQuestionPrompt: () => "",
  untangleEdgePrompt: () => "",
  untangleFreshCheckPrompt: () => "",
  untangleFactCheckPrompt: () => "",
  untangleFoundationPrompt: () => "",
  untangleGoalPrompt: () => "",
  untangleJudgePrompt: () => "",
  untangleMomentPrompt: () => "",
  untangleNextPlanPrompt: () => "",
  untanglePickJudgePrompt: () => "",
  untanglePlanPrompt: () => "",
  untangleTeachingCheckPrompt: () => "",
  untangleTeachPrompt: () => "",
}));

const { untangleTutor } = await import("@/lib/ai/untangle-tutor");

const queue = (name: string, ...r: unknown[]) => replies.set(name, [...(replies.get(name) ?? []), ...r]);

const fair: Teaching["check"] = {
  question: "Which way does it go?",
  vocab: [],
  options: [
    { text: "Up, and faster", wrongIdea: null, reply: "Yes." },
    { text: "Down, and slower", wrongIdea: "it shrinks", reply: "No." },
  ],
  right: 0,
};
/** Two options alike: fails the option-set check. */
const faulty: Teaching["check"] = { ...fair, options: [fair.options![0]!, { ...fair.options![0]!, wrongIdea: "x" }] };
const teachingWith = (check: Teaching["check"], resolution = "As you guessed."): Teaching => ({ resolution, fact: "It grows.", because: "It compounds.", steps: [{ head: "Start", body: "Begin small." }], check });
const corrects = (resolution: string): TeachingCheck => ({ problems: ["The resolution is off."], resolution, because: null, steps: null, oneRight: true, options: null });
const clean: TeachingCheck = { problems: [], resolution: null, because: null, steps: null, oneRight: true, options: null };

const ctx = (current: Partial<NonNullable<UntangleContext["current"]>> = {}) => ({ goal: "Growth", current: { ownWords: false, recheckOf: null, ...current } }) as unknown as UntangleContext;

beforeEach(() => {
  replies.clear();
  calls.length = 0;
});

describe("every teaching shown is fact-checked", () => {
  it("fact-checks the open check a teaching falls back to when its options fail twice", async () => {
    queue("teaching", teachingWith(faulty, "Wrong resolution."), teachingWith(faulty, "Wrong resolution."));
    queue("teachingcheck", corrects("Right resolution."));
    const t = await untangleTutor().teachStep(ctx());
    expect(t.check.options).toBeUndefined();
    expect(t.resolution).toBe("Right resolution.");
    expect(calls).toEqual(["teaching", "teaching", "teachingcheck"]);
  });

  it("fact-checks an own-words teaching even when its options would fail the code check", async () => {
    queue("teaching", teachingWith(faulty, "Wrong resolution."));
    queue("teachingcheck", corrects("Right resolution."));
    const t = await untangleTutor().teachStep(ctx({ ownWords: true }));
    expect(t.check.options).toBeUndefined();
    expect(t.resolution).toBe("Right resolution.");
  });

  it("fact-checks a fair teaching once and keeps its options", async () => {
    queue("teaching", teachingWith(fair));
    queue("teachingcheck", clean);
    const t = await untangleTutor().teachStep(ctx());
    expect(t.check.options).toHaveLength(2);
    expect(calls).toEqual(["teaching", "teachingcheck"]);
  });
});

describe("a fresh check", () => {
  const before = teachingWith({ ...fair, question: "The old question?" }, "As shown before.");

  it("keeps the teaching already shown word for word: only the check is new", async () => {
    queue("freshcheck", { ...fair, question: "A new question?" });
    const t = await untangleTutor().writeCheck(ctx({ recheckOf: before }));
    expect({ ...t, check: undefined }).toEqual({ ...before, check: undefined });
    expect(t.check.question).toBe("A new question?");
    expect(t.check.options).toHaveLength(2);
    // The shown text isn't fact-checked again.
    expect(calls).toEqual(["freshcheck"]);
  });

  it("writes a faulty check again once, then asks it open", async () => {
    queue("freshcheck", { ...faulty, question: "A?" }, { ...faulty, question: "B?" });
    const t = await untangleTutor().writeCheck(ctx({ recheckOf: before }));
    expect(t.check).toMatchObject({ question: "B?" });
    expect(t.check.options).toBeUndefined();
    expect(t.resolution).toBe(before.resolution);
    expect(calls).toEqual(["freshcheck", "freshcheck"]);
  });
});

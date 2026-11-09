import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Teaching, TeachingCheck } from "@/lib/learning/schemas";
import type { UntangleContext } from "@/lib/learning/untangle";

vi.mock("server-only", () => ({}));

/** The model, scripted by call name: each call takes the next reply queued for its name. */
const replies = new Map<string, unknown[]>();
const calls: string[] = [];
/** Each call's prompt, by name, in order: the teaching and fresh-check mocks give back the rewrite's note. */
const prompts: { name: string; prompt: string }[] = [];
vi.mock("@/lib/ai/structured-call", () => ({
  structuredCall: async ({ name, prompt }: { name: string; prompt: string }) => {
    calls.push(name);
    prompts.push({ name, prompt });
    const next = replies.get(name)?.shift();
    if (next === undefined) throw new Error(`no reply queued for ${name}`);
    return next;
  },
}));
vi.mock("@/lib/ai/prompts", () => ({
  untangleContrastPrompt: () => "",
  untangleContrastQuestionPrompt: () => "",
  untangleEdgePrompt: () => "",
  untangleFreshCheckPrompt: (_ctx: unknown, redo?: string | null) => redo ?? "",
  untangleFactCheckPrompt: () => "",
  untangleFoundationPrompt: () => "",
  untangleFoundationSearchPrompt: () => "foundation search",
  untangleGoalPrompt: () => "",
  untangleJudgePrompt: () => "",
  untangleMomentPrompt: () => "",
  untangleNextPlanPrompt: () => "",
  untanglePickJudgePrompt: () => "",
  untanglePlanPrompt: () => "",
  untangleSearchPrompt: () => "route search",
  untangleTeachingCheckPrompt: () => "",
  untangleTeachPrompt: (_ctx: unknown, redo?: string | null) => redo ?? "",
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
  prompts.length = 0;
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

/** A fair check whose question brings in a symbol no teaching used. */
const untaught: Teaching["check"] = { ...fair, question: "If f(x) doubles, which way does it go?" };
/** A fair set but for its right option, which gives itself away by its length. */
const longRight: Teaching["check"] = { ...fair, options: [{ ...fair.options![0]!, text: "Up, and faster, because each step multiplies the last one" }, fair.options![1]!] };
const promptsFor = (name: string) => prompts.filter((p) => p.name === name).map((p) => p.prompt);

describe("a check is written again, once, told what was wrong (#250)", () => {
  it("rewrites a check that brings in an untaught symbol, naming it, and keeps the rewrite", async () => {
    queue("teaching", teachingWith(untaught), teachingWith(fair));
    queue("teachingcheck", clean, clean);
    const t = await untangleTutor().teachStep(ctx());
    expect(t.check.question).toBe(fair.question);
    expect(t.check.options).toHaveLength(2);
    expect(calls).toEqual(["teaching", "teachingcheck", "teaching", "teachingcheck"]);
    expect(promptsFor("teaching")[0]).toBe("");
    expect(promptsFor("teaching")[1]).toContain('"f(x)"');
  });

  it("keeps the rewrite with its options when the term is still there: one rewrite, never open", async () => {
    queue("teaching", teachingWith(untaught), teachingWith(untaught));
    queue("teachingcheck", clean, clean);
    const t = await untangleTutor().teachStep(ctx());
    expect(t.check.options).toHaveLength(2);
    expect(calls).toHaveLength(4);
  });

  it("keeps the first, fair set when the rewrite's options fail, rather than asking it open", async () => {
    queue("teaching", teachingWith(untaught, "First."), teachingWith(faulty, "Second."));
    queue("teachingcheck", clean);
    const t = await untangleTutor().teachStep(ctx());
    expect(t.resolution).toBe("First.");
    expect(t.check.options).toHaveLength(2);
  });

  it("tells a length-cue rewrite which option is too long and by how much", async () => {
    queue("teaching", teachingWith(longRight), teachingWith(fair));
    queue("teachingcheck", clean);
    const t = await untangleTutor().teachStep(ctx());
    expect(t.check.options).toHaveLength(2);
    const note = promptsFor("teaching")[1]!;
    expect(note).toContain("Option 1");
    expect(note).toMatch(/at most \d+ characters/);
  });

  it("counts the teaching's own words as taught", async () => {
    const taughtF = { ...teachingWith(untaught), steps: [{ head: "Name it", body: "Call the curve f(x)." }] };
    queue("teaching", taughtF);
    queue("teachingcheck", clean);
    await untangleTutor().teachStep(ctx());
    expect(calls).toEqual(["teaching", "teachingcheck"]);
  });

  it("rewrites an own-words check with an untaught term once, then fact-checks what is shown", async () => {
    queue("teaching", teachingWith(untaught), teachingWith(fair, "Second."));
    queue("teachingcheck", clean);
    const t = await untangleTutor().teachStep(ctx({ ownWords: true }));
    expect(t.check.question).toBe(fair.question);
    expect(t.check.options).toBeUndefined();
    expect(calls).toEqual(["teaching", "teaching", "teachingcheck"]);
    expect(promptsFor("teaching")[1]).toContain('"f(x)"');
  });

  it("rewrites a fresh check with an untaught term, naming it", async () => {
    const before = teachingWith({ ...fair, question: "The old question?" });
    queue("freshcheck", untaught, { ...fair, question: "A plain one?" });
    const t = await untangleTutor().writeCheck(ctx({ recheckOf: before }));
    expect(t.check.question).toBe("A plain one?");
    expect(promptsFor("freshcheck")[1]).toContain('"f(x)"');
  });
});

describe("Grounding", () => {
  const page = { url: "https://example.org/a", title: "A" };
  const more = { url: "https://example.org/b", title: "B" };
  const SOURCES = { pages: [page], passages: [{ text: "R means clockwise.", pages: [1] }] };
  const fact = (slug: string, grounding: number | null, exact: boolean) => ({ slug, statement: slug, premises: [], hunch: "?", grounding, exact });
  const stop = (facts: ReturnType<typeof fact>[], goDeeper: number | null = null) => ({ key: "moves", label: "Moves", definition: "d", why: "w", role: "core" as const, facts, goDeeper });
  const ctx = (sources = SOURCES) => ({ goal: "Solve it", sources }) as unknown as UntangleContext;
  const NOTHING = { pages: [], passages: [] };

  beforeEach(() => {
    replies.clear();
    calls.length = 0;
    prompts.length = 0;
  });

  describe("planRoute", () => {
    it("searches first, maps page numbers to pages, and returns what it found", async () => {
      const search = vi.fn(async () => SOURCES);
      queue("route", { stops: [stop([fact("a", 1, true), fact("b", 7, false)], 1)] });
      queue("factcheck", { corrections: [] });
      const { stops, sources } = await untangleTutor(() => {}, { search }).planRoute(ctx());
      expect(search).toHaveBeenCalledWith(expect.objectContaining({ name: "routesearch", prompt: "route search" }));
      expect(stops[0]!.facts.map((f) => f.grounding)).toEqual([page, null]);
      expect(stops[0]!.goDeeper).toEqual(page);
      expect(sources).toEqual(SOURCES);
      expect(calls).toEqual(["route", "factcheck"]);
    });

    it("marks each stop with whether the plan read the goal as procedural (#307)", async () => {
      queue("route", { procedural: true, stops: [stop([fact("a", 1, false)])] });
      queue("factcheck", { corrections: [] });
      const { stops } = await untangleTutor(() => {}, { search: async () => SOURCES }).planRoute(ctx());
      expect(stops.map((s) => s.procedural)).toEqual([true]);
    });

    it("reports what the rule dropped, and the stops it emptied", async () => {
      queue("route", { stops: [stop([fact("a", null, true)]), stop([fact("b", 1, false)])] });
      queue("factcheck", { corrections: [] });
      const onDropped = vi.fn();
      await untangleTutor(() => {}, { search: async () => SOURCES, onDropped }).planRoute(ctx());
      expect(onDropped).toHaveBeenCalledWith({ planned: 2, facts: ["a"], stops: 1, emptied: [{ key: "moves", label: "Moves", role: "core" }], plan: "route" });
    });

    it("drops an ungrounded exact Fact after the fact-check", async () => {
      queue("route", { stops: [stop([fact("a", 1, true), fact("b", 1, false)])] });
      queue("factcheck", { corrections: [], groundings: [{ slug: "a", grounding: null, exact: true }] });
      const { stops } = await untangleTutor(() => {}, { search: async () => SOURCES }).planRoute(ctx());
      expect(stops[0]!.facts.map((f) => f.slug)).toEqual(["b"]);
    });

    it("drops an exact Fact whose detail its page's passages don't hold", async () => {
      queue("route", { stops: [stop([{ ...fact("a", 1, true), statement: "Repeat R' U' twice." }, fact("b", 1, false)])] });
      queue("factcheck", { corrections: [] });
      const { stops } = await untangleTutor(() => {}, { search: async () => SOURCES }).planRoute(ctx());
      expect(stops[0]!.facts.map((f) => f.slug)).toEqual(["b"]);
    });

    it("drops one in the fact-check's place when it fails", async () => {
      queue("route", { stops: [stop([fact("a", null, true), fact("b", null, false)])] });
      const { stops } = await untangleTutor(() => {}, { search: async () => SOURCES }).planRoute(ctx());
      expect(stops[0]!.facts.map((f) => f.slug)).toEqual(["b"]);
    });

    it.each([
      ["the search errors", { search: async () => Promise.reject(new Error("down")) }],
      ["the search finds nothing", { search: async () => NOTHING }],
      ["the search cap is reached", { search: vi.fn(), maySearch: async () => false }],
    ])("plans from memory when %s: nothing grounded, exact Facts gone, never blocked", async (_, opts) => {
      queue("route", { stops: [stop([fact("a", 1, true), fact("b", 1, false), fact("c", null, false)])] });
      queue("factcheck", { corrections: [] });
      const { stops, sources } = await untangleTutor(() => {}, opts as never).planRoute(ctx());
      expect(sources.pages).toEqual([]);
      expect(stops[0]!.facts.map((f) => [f.slug, f.grounding])).toEqual([["b", null], ["c", null]]);
    });

    it("never spends a query past the cap", async () => {
      const search = vi.fn();
      queue("route", { stops: [stop([fact("a", null, false)])] });
      queue("factcheck", { corrections: [] });
      await untangleTutor(() => {}, { search, maySearch: async () => false }).planRoute(ctx());
      expect(search).not.toHaveBeenCalled();
    });

    it("comes back empty when nothing stands on solid ground", async () => {
      queue("route", { stops: [stop([fact("a", null, true)])] });
      queue("factcheck", { corrections: [] });
      expect((await untangleTutor(() => {}, { search: async () => NOTHING }).planRoute(ctx())).stops).toEqual([]);
    });
  });

  describe("planFoundation", () => {
    it("plans from the stored pages and doesn't search when every Fact is grounded", async () => {
      const search = vi.fn();
      queue("foundation", { stop: stop([fact("a", 1, true)]) });
      queue("factcheck", { corrections: [] });
      const { stop: planned, sources } = await untangleTutor(() => {}, { search }).planFoundation(ctx());
      expect(search).not.toHaveBeenCalled();
      expect(planned.facts[0]!.grounding).toEqual(page);
      expect(sources).toEqual(SOURCES);
    });

    it("searches once when a Fact comes back ungrounded, appends the pages, and re-runs only the fact-check", async () => {
      const search = vi.fn(async () => ({ pages: [more], passages: [{ text: "more", pages: [1] }] }));
      queue("foundation", { stop: stop([fact("a", null, true)]) });
      queue("factcheck", { corrections: [] }, { corrections: [], groundings: [{ slug: "a", grounding: 2, exact: true }] });
      const { stop: planned, sources } = await untangleTutor(() => {}, { search }).planFoundation(ctx());
      expect(search).toHaveBeenCalledTimes(1);
      expect(search).toHaveBeenCalledWith(expect.objectContaining({ name: "detoursearch", prompt: "foundation search" }));
      expect(calls).toEqual(["foundation", "factcheck", "factcheck"]);
      expect(sources.pages).toEqual([page, more]);
      expect(planned.facts[0]).toMatchObject({ slug: "a", grounding: more });
    });

    it("searches too when a named page doesn't hold the Fact's detail", async () => {
      const search = vi.fn(async () => ({ pages: [more], passages: [{ text: "Repeat R' here.", pages: [1] }] }));
      queue("foundation", { stop: stop([{ ...fact("a", 1, true), statement: "Repeat R' here." }]) });
      queue("factcheck", { corrections: [] }, { corrections: [], groundings: [{ slug: "a", grounding: 2, exact: true }] });
      const { stop: planned } = await untangleTutor(() => {}, { search }).planFoundation(ctx());
      expect(search).toHaveBeenCalledTimes(1);
      expect(planned.facts[0]).toMatchObject({ slug: "a", grounding: more });
    });

    it("then applies the rule to what's still ungrounded", async () => {
      queue("foundation", { stop: stop([fact("a", null, true), fact("b", null, false)]) });
      queue("factcheck", { corrections: [] }, { corrections: [] });
      const { stop: planned } = await untangleTutor(() => {}, { search: async () => ({ pages: [more], passages: [] }) }).planFoundation(ctx());
      expect(planned.facts.map((f) => f.slug)).toEqual(["b"]);
    });

    it("skips the search at the cap, and the rule applies as is", async () => {
      const search = vi.fn();
      queue("foundation", { stop: stop([fact("a", null, true)]) });
      queue("factcheck", { corrections: [] });
      const { stop: planned } = await untangleTutor(() => {}, { search, maySearch: async () => false }).planFoundation(ctx());
      expect(search).not.toHaveBeenCalled();
      expect(planned.facts).toEqual([]);
      expect(calls).toEqual(["foundation", "factcheck"]);
    });
  });
});

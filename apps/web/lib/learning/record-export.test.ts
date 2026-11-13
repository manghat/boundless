import { describe, expect, it } from "vitest";
import { assembleRecord, recordFilename, type RecordRows } from "./record-export";

const at = new Date("2026-11-13T10:00:00Z");

const rows: RecordRows = {
  learner: { name: "Ada", email: "ada@example.test", isAnonymous: false, createdAt: at },
  outcomes: [{ id: "out1", label: "Read a balance sheet", purpose: { kind: "own", text: "for my shop" }, status: "active", statementId: "st2", createdAt: at, updatedAt: at }],
  statements: [
    { id: "st2", outcomeId: "out1", version: 2, capability: "read a balance sheet", shownBy: "explaining one", kind: "understand", createdAt: at },
    { id: "st1", outcomeId: "out1", version: 1, capability: "read accounts", shownBy: "naming parts", kind: "remember", createdAt: at },
  ],
  concepts: [{ id: "con1", key: "assets", label: "Assets", definition: "What a business owns.", createdAt: at }],
  facts: [{ id: "fct1", conceptId: "con1", statement: "Assets equal liabilities plus equity.", createdAt: at }],
  evidence: [
    { id: "ev2", factId: "fct1", outcomeId: "out1", mode: "recall", verdict: "solid", gut: "sure", pickedOption: null, wrongIdea: null, misconception: null, cameToMindUnprompted: true, createdAt: "2026-11-12T00:00:00Z" },
    { id: "ev1", factId: "fct1", outcomeId: "out1", mode: "check", verdict: "edge", gut: null, pickedOption: "Assets are cash", wrongIdea: "assets-are-cash", misconception: null, cameToMindUnprompted: false, createdAt: "2026-11-10T00:00:00Z" },
  ],
  dueDates: [{ factId: "fct1", round: 1, dueAt: "2026-11-20T00:00:00Z" }],
  progress: [{ conceptId: "con1", state: "engaged", outcomeId: "out1", heldUp: null, updatedAt: at }],
  nutshells: [{ conceptId: "con1", text: "Stuff the business owns.", removedAt: null, updatedAt: at }],
  context: { text: "I run a bakery.", updatedAt: at },
  resources: [{ title: "Balance sheets in 10 minutes", url: "https://youtube.com/watch?v=x", author: null, createdAt: at }],
  untangles: [
    {
      id: "unt1",
      outcomeId: "out1",
      status: "lesson",
      createdAt: at,
      lastActivityAt: at,
      state: {
        outcomeLabel: "Read a balance sheet",
        routes: [{ version: 1, stops: [{ key: "assets", label: "Assets", facts: [] }] }],
        steps: [{ stopKey: "assets", factSlug: "a", hunch: { prompt: "What do you think?", answer: "Money?" }, check: { answer: "What it owns", thinking: "", dontKnow: false }, judgement: { verdict: "solid" } }],
        planSources: { costUsd: 1 },
      },
    },
  ],
  practice: [
    {
      id: "prc1",
      outcomeId: null,
      status: "closed",
      createdAt: at,
      lastActivityAt: at,
      state: { outcomeLabel: "Desk", items: [{ mode: "recall", problem: { question: "Name one asset.", hints: [], plantedWrongIdea: "x" }, answer: { answer: "A van", thinking: "", dontKnow: false }, judgement: { verdict: "solid" } }] },
    },
  ],
  events: [{ type: "practice.answered", outcomeId: "out1", payload: { factId: "fct1", model: "gemini", prompt: "secret", nested: { costUsd: 0.1, kept: true } }, createdAt: at }],
};

function keys(v: unknown, out: string[] = []): string[] {
  if (Array.isArray(v)) v.forEach((x) => keys(x, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) out.push(k), keys(x, out);
  return out;
}

describe("assembleRecord", () => {
  const record = assembleRecord(rows, at);

  it("says what it is, and one sentence per section", () => {
    expect(record.about.version).toBe(1);
    expect(record.about.exportedAt).toBe(at.toISOString());
    for (const section of ["outcomes", "concepts", "facts", "progress", "evidence", "nutshells", "context", "resources", "untangles", "practice", "events"]) {
      expect(record).toHaveProperty(section);
      expect(typeof (record.about.sections as Record<string, string>)[section]).toBe("string");
    }
  });

  it("keeps outcomes with their statements in order and purpose", () => {
    expect(record.outcomes[0]!.purpose).toEqual({ kind: "own", text: "for my shop" });
    expect(record.outcomes[0]!.statements.map((s) => [s.version, s.current])).toEqual([
      [1, false],
      [2, true],
    ]);
  });

  it("gives each Fact its latest answer and next due date", () => {
    expect(record.facts[0]).toMatchObject({ concept: "Assets", latest: { verdict: "solid" }, nextDue: { round: 1, dueAt: "2026-11-20T00:00:00Z" } });
    expect(record.evidence.map((e) => e.verdict)).toEqual(["edge", "solid"]);
    expect(record.evidence[0]!.picked).toBe("Assets are cash");
  });

  it("reads Untangles and practice as the learner lived them", () => {
    expect(record.untangles[0]).toMatchObject({ route: ["Assets"], steps: [{ stop: "Assets", hunch: "Money?", answer: "What it owns", verdict: "solid" }] });
    expect(record.practice[0]!.problems[0]).toMatchObject({ question: "Name one asset.", answer: "A van" });
  });

  it("never carries costs, prompts or models, however deep", () => {
    const all = keys(record);
    expect(all.some((k) => /cost|prompt|model|usage|planted/i.test(k))).toBe(false);
    expect(record.events[0]!.payload).toEqual({ factId: "fct1", nested: { kept: true } });
  });

  it("leaves a guest's placeholder email out", () => {
    const guest = assembleRecord({ ...rows, learner: { ...rows.learner!, isAnonymous: true } }, at);
    expect(guest.learner).toMatchObject({ guest: true, email: null });
  });

  it("is JSON all the way down", () => {
    expect(JSON.parse(JSON.stringify(record))).toEqual(record);
  });

  it("names the file by date", () => {
    expect(recordFilename(at)).toBe("broadly-record-2026-11-13.json");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const auth = vi.hoisted(() => ({ signedIn: true }));
vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return {
    UnauthorizedError,
    requireLearner: vi.fn(async () => {
      if (!auth.signedIn) throw new UnauthorizedError();
      return { id: "learner-1", isOwner: false };
    }),
  };
});

const svc = vi.hoisted(() => ({
  saveLearnerContext: vi.fn(async () => ({})),
  setAutoAdd: vi.fn(async () => ({})),
  clearLearnerContext: vi.fn(async () => ({})),
  keepAddition: vi.fn(async () => ({ id: "add_1", text: "t" })),
  declineAddition: vi.fn(async () => {}),
  undoAddition: vi.fn(async () => ({ undone: true, view: {} })),
  answerInvitation: vi.fn(async () => {}),
}));
vi.mock("@/lib/learning/learner-context-service", () => svc);
const record = vi.hoisted(() => ({ deleteLearnerRecord: vi.fn(async () => {}) }));
vi.mock("@/lib/learning/record-export", () => record);
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/learning/service", () => {
  class LearningError extends Error {
    constructor(
      message: string,
      readonly status = 400,
      readonly reason?: string,
    ) {
      super(message);
    }
  }
  return { LearningError };
});

const you = await import("./route");
const additions = await import("./additions/route");
const undo = await import("./additions/[additionId]/undo/route");
const invitation = await import("./invitation/route");

const req = (method: string, body?: unknown) => new Request("http://test/api/you", { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
const from = { kind: "untangle", id: "unt_1", index: 2 };
const params = { params: Promise.resolve({ additionId: "add_1" }) };

beforeEach(() => {
  auth.signedIn = true;
  vi.clearAllMocks();
});

describe("/api/you", () => {
  it("every route acts for the signed-in learner, never one named in the request", async () => {
    await you.PUT(req("PUT", { text: "hi", version: null, learnerId: "someone-else" }));
    expect(svc.saveLearnerContext).toHaveBeenCalledWith("learner-1", { text: "hi", version: null });
    await you.PATCH(req("PATCH", { autoAdd: true }));
    expect(svc.setAutoAdd).toHaveBeenCalledWith("learner-1", true);
    await you.DELETE();
    expect(svc.clearLearnerContext).toHaveBeenCalledWith("learner-1");
    await additions.POST(req("POST", { answer: "keep", from, text: "t" }));
    expect(svc.keepAddition).toHaveBeenCalledWith("learner-1", from, { text: "t", always: false });
    await additions.POST(req("POST", { answer: "decline", from }));
    expect(svc.declineAddition).toHaveBeenCalledWith("learner-1", from);
    await undo.POST(req("POST"), params);
    expect(svc.undoAddition).toHaveBeenCalledWith("learner-1", "add_1");
    await invitation.POST(req("POST", { answer: "skip", learnerId: "someone-else" }));
    expect(svc.answerInvitation).toHaveBeenCalledWith("learner-1", "skip");
  });

  it("passes on that a save was a paste-back", async () => {
    await you.PUT(req("PUT", { text: "hi", version: null, pasted: true }));
    expect(svc.saveLearnerContext).toHaveBeenCalledWith("learner-1", { text: "hi", version: null, pasted: true });
  });

  it("every route turns away someone signed out", async () => {
    auth.signedIn = false;
    const responses = [await you.PUT(req("PUT", { text: "hi", version: null })), await you.PATCH(req("PATCH", { autoAdd: true })), await you.DELETE(), await additions.POST(req("POST", { answer: "decline", from })), await undo.POST(req("POST"), params), await invitation.POST(req("POST", { answer: "skip" }))];
    expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401, 401, 401]);
    expect(svc.saveLearnerContext).not.toHaveBeenCalled();
  });

  it("deletes the whole record only with the typed confirmation", async () => {
    expect((await you.DELETE(req("DELETE", { confirm: "yes" }))).status).toBe(400);
    expect((await you.DELETE(new Request("http://test/api/you", { method: "DELETE", body: "{not json" }))).status).toBe(400);
    expect(record.deleteLearnerRecord).not.toHaveBeenCalled();
    const res = await you.DELETE(req("DELETE", { confirm: "delete", learnerId: "someone-else" }));
    expect(await res.json()).toEqual({ deleted: true });
    expect(record.deleteLearnerRecord).toHaveBeenCalledWith({}, "learner-1");
    expect(svc.clearLearnerContext).not.toHaveBeenCalled();
  });

  it("turns away a body that isn't what it takes", async () => {
    expect((await you.PUT(req("PUT", { text: 1 }))).status).toBe(400);
    expect((await you.PATCH(req("PATCH", {}))).status).toBe(400);
    expect((await additions.POST(req("POST", { answer: "keep", text: "no step" }))).status).toBe(400);
    expect((await additions.POST(req("POST", { answer: "keep", from: { ...from, kind: "coach" }, text: "t" }))).status).toBe(400);
    expect((await invitation.POST(req("POST", { answer: "maybe" }))).status).toBe(400);
  });
});

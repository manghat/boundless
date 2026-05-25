import { describe, it, expect } from "vitest";
import { ActorType, isValidAuthContext, type AuthContext } from "../auth-context.js";

describe("ActorType", () => {
  it("defines learner, system, and ai actor types", () => {
    expect(ActorType.Learner).toBe("learner");
    expect(ActorType.System).toBe("system");
    expect(ActorType.Ai).toBe("ai");
  });

  it("has no duplicate values", () => {
    const values = Object.values(ActorType);
    expect(new Set(values).size).toBe(values.length);
  });
});

describe("isValidAuthContext", () => {
  const validLearnerContext: AuthContext = {
    learnerId: "learner_123",
    workspaceId: "ws_456",
    sessionId: "sess_789",
    actorType: ActorType.Learner,
  };

  it("accepts a fully-scoped learner context", () => {
    expect(isValidAuthContext(validLearnerContext)).toBe(true);
  });

  it("accepts a system actor with valid scoping", () => {
    expect(isValidAuthContext({ ...validLearnerContext, actorType: ActorType.System })).toBe(true);
  });

  it("rejects null and undefined", () => {
    expect(isValidAuthContext(null)).toBe(false);
    expect(isValidAuthContext(undefined)).toBe(false);
  });

  it("rejects a context with missing learnerId", () => {
    expect(isValidAuthContext({ ...validLearnerContext, learnerId: "" })).toBe(false);
    const { learnerId: _learnerId, ...withoutLearner } = validLearnerContext;
    expect(isValidAuthContext(withoutLearner)).toBe(false);
  });

  it("rejects a context with missing workspaceId", () => {
    expect(isValidAuthContext({ ...validLearnerContext, workspaceId: "" })).toBe(false);
    const { workspaceId: _workspaceId, ...withoutWorkspace } = validLearnerContext;
    expect(isValidAuthContext(withoutWorkspace)).toBe(false);
  });

  it("rejects a context with missing sessionId", () => {
    expect(isValidAuthContext({ ...validLearnerContext, sessionId: "" })).toBe(false);
  });

  it("rejects a context with invalid actorType", () => {
    expect(isValidAuthContext({ ...validLearnerContext, actorType: "admin" })).toBe(false);
  });
});

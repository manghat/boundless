import { describe, it, expect } from "vitest";
import { ActorType, CommandName, type AuthContext } from "@broadly/domain";
import {
  dispatchCommand,
  CommandRejectionReason,
  type CommandEnvelope,
  type CommandHandler,
} from "../command-boundary.js";

const validContext: AuthContext = {
  learnerId: "learner_1",
  workspaceId: "ws_1",
  sessionId: "sess_1",
  actorType: ActorType.Learner,
};

const sampleEnvelope: CommandEnvelope<{ resourceUrl: string }> = {
  name: CommandName.ImportLearningResource,
  payload: { resourceUrl: "https://example.com/video" },
};

describe("dispatchCommand", () => {
  it("forwards a scoped command to the handler with the AuthContext", async () => {
    let receivedCtx: AuthContext | undefined;
    let receivedPayload: { resourceUrl: string } | undefined;
    const handler: CommandHandler<{ resourceUrl: string }, { ok: true }> = async (ctx, payload) => {
      receivedCtx = ctx;
      receivedPayload = payload;
      return { ok: true };
    };

    const result = await dispatchCommand(validContext, sampleEnvelope, handler);

    expect(result.status).toBe("accepted");
    if (result.status === "accepted") {
      expect(result.value).toEqual({ ok: true });
    }
    expect(receivedCtx).toEqual(validContext);
    expect(receivedPayload).toEqual(sampleEnvelope.payload);
  });

  it("rejects a command when the AuthContext is missing", async () => {
    let handlerCalled = false;
    const handler: CommandHandler<unknown, unknown> = async () => {
      handlerCalled = true;
      return undefined;
    };

    const result = await dispatchCommand(
      undefined as unknown as AuthContext,
      sampleEnvelope,
      handler,
    );

    expect(result.status).toBe("rejected");
    if (result.status === "rejected") {
      expect(result.reason).toBe(CommandRejectionReason.MissingAuthContext);
    }
    expect(handlerCalled).toBe(false);
  });

  it("rejects a command when the workspace scope is missing", async () => {
    let handlerCalled = false;
    const handler: CommandHandler<unknown, unknown> = async () => {
      handlerCalled = true;
      return undefined;
    };

    const result = await dispatchCommand(
      { ...validContext, workspaceId: "" },
      sampleEnvelope,
      handler,
    );

    expect(result.status).toBe("rejected");
    if (result.status === "rejected") {
      expect(result.reason).toBe(CommandRejectionReason.InvalidScope);
    }
    expect(handlerCalled).toBe(false);
  });

  it("rejects a command when the learner scope is missing", async () => {
    let handlerCalled = false;
    const handler: CommandHandler<unknown, unknown> = async () => {
      handlerCalled = true;
      return undefined;
    };

    const result = await dispatchCommand(
      { ...validContext, learnerId: "" },
      sampleEnvelope,
      handler,
    );

    expect(result.status).toBe("rejected");
    if (result.status === "rejected") {
      expect(result.reason).toBe(CommandRejectionReason.InvalidScope);
    }
    expect(handlerCalled).toBe(false);
  });

  it("rejects a command with an unknown command name", async () => {
    let handlerCalled = false;
    const handler: CommandHandler<unknown, unknown> = async () => {
      handlerCalled = true;
      return undefined;
    };

    const result = await dispatchCommand(
      validContext,
      { name: "NotACommand" as never, payload: {} },
      handler,
    );

    expect(result.status).toBe("rejected");
    if (result.status === "rejected") {
      expect(result.reason).toBe(CommandRejectionReason.UnknownCommand);
    }
    expect(handlerCalled).toBe(false);
  });
});

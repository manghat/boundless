import { describe, it, expect } from "vitest";
import { ActorType, type AuthContext } from "@broadly/domain";
import {
  readWorkspaceProjection,
  ProjectionReadError,
  type WorkspaceScopedRow,
} from "../projection-read.js";

const ctx: AuthContext = {
  learnerId: "learner_1",
  workspaceId: "ws_1",
  sessionId: "sess_1",
  actorType: ActorType.Learner,
};

interface ResourceRow extends WorkspaceScopedRow {
  resourceId: string;
  title: string;
}

const rows: ResourceRow[] = [
  { workspaceId: "ws_1", resourceId: "r1", title: "In workspace 1" },
  { workspaceId: "ws_2", resourceId: "r2", title: "In workspace 2" },
  { workspaceId: "ws_1", resourceId: "r3", title: "Also in workspace 1" },
];

describe("readWorkspaceProjection", () => {
  it("returns only rows scoped to the AuthContext workspace", async () => {
    const result = await readWorkspaceProjection(ctx, async (workspaceId) =>
      rows.filter((r) => r.workspaceId === workspaceId),
    );

    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.rows.map((r) => r.resourceId)).toEqual(["r1", "r3"]);
    }
  });

  it("rejects reads with a missing AuthContext", async () => {
    const result = await readWorkspaceProjection(
      undefined as unknown as AuthContext,
      async () => rows,
    );

    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.error).toBe(ProjectionReadError.MissingAuthContext);
    }
  });

  it("rejects reads with an invalid workspace scope", async () => {
    const result = await readWorkspaceProjection({ ...ctx, workspaceId: "" }, async () => rows);

    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.error).toBe(ProjectionReadError.InvalidScope);
    }
  });

  it("rejects when a loader returns a row from a different workspace", async () => {
    const result = await readWorkspaceProjection<ResourceRow>(ctx, async () => rows);

    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.error).toBe(ProjectionReadError.WorkspaceLeak);
    }
  });

  it("passes the workspaceId from the AuthContext to the loader", async () => {
    let receivedWorkspaceId: string | undefined;
    await readWorkspaceProjection(ctx, async (workspaceId) => {
      receivedWorkspaceId = workspaceId;
      return [];
    });

    expect(receivedWorkspaceId).toBe(ctx.workspaceId);
  });
});

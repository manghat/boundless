import { describe, expect, it } from "vitest";
import {
  diffProjectionUpdates,
  InMemoryProjectionUpdateStore,
  type ProjectionVersionSnapshot,
} from "../projection-update-store.js";

const base: ProjectionVersionSnapshot = {
  workspaceId: "ws_1",
  projection: "outcome-candidates",
  key: "outcome-candidates:youtube:abc",
  resourceId: "youtube:abc",
  outcomeId: null,
  projectionVersion: 1,
  updatedAt: "2026-05-28T12:00:00.000Z",
};

describe("projection update store", () => {
  it("lists workspace-scoped projection versions and filters by resource", async () => {
    const store = new InMemoryProjectionUpdateStore([
      base,
      {
        ...base,
        workspaceId: "ws_2",
        key: "outcome-candidates:youtube:other",
        resourceId: "youtube:other",
      },
      {
        ...base,
        projection: "resource-fit",
        key: "resource-fit:youtube:abc:outcome_1",
        outcomeId: "outcome_1",
        projectionVersion: 2,
      },
    ]);

    const rows = await store.listCurrentVersions("ws_1", {
      resourceId: "youtube:abc",
    });

    expect(rows.map((row) => row.key)).toEqual([
      "outcome-candidates:youtube:abc",
      "resource-fit:youtube:abc:outcome_1",
    ]);
    expect(rows.every((row) => row.workspaceId === "ws_1")).toBe(true);
  });

  it("diffs only new or increased projection versions", () => {
    const previous = new Map<string, ProjectionVersionSnapshot>([
      [base.key, { ...base, projectionVersion: 2 }],
      [
        "resource-fit:youtube:abc:outcome_1",
        {
          ...base,
          projection: "resource-fit",
          key: "resource-fit:youtube:abc:outcome_1",
          outcomeId: "outcome_1",
          projectionVersion: 2,
        },
      ],
    ]);

    const updates = diffProjectionUpdates(previous, [
      { ...base, projectionVersion: 1 },
      {
        ...base,
        projection: "resource-fit",
        key: "resource-fit:youtube:abc:outcome_1",
        outcomeId: "outcome_1",
        projectionVersion: 3,
      },
      {
        ...base,
        projection: "learning-resource",
        key: "learning-resource:youtube:new",
        resourceId: "youtube:new",
      },
    ]);

    expect(updates.map((row) => row.key)).toEqual([
      "resource-fit:youtube:abc:outcome_1",
      "learning-resource:youtube:new",
    ]);
  });
});

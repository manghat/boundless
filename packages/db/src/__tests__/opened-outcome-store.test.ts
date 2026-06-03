import { describe, it, expect } from "vitest";
import { ActorType, ResourceAttachmentState } from "@broadly/domain";
import type { AuthContext } from "@broadly/domain";
import {
  InMemoryOpenedOutcomeStore,
  type OutcomeSnapshotInput,
} from "../opened-outcome-store.js";

const ctxA: AuthContext = {
  workspaceId: "ws_1",
  learnerId: "lr_1",
  sessionId: "sess_1",
  actorType: ActorType.Learner,
};

const ctxOtherWorkspace: AuthContext = {
  ...ctxA,
  workspaceId: "ws_2",
};

const ctxOtherLearner: AuthContext = {
  ...ctxA,
  learnerId: "lr_2",
};

const baseSnapshot: OutcomeSnapshotInput = {
  selectedOutcomeId: "supported-0",
  label: "Apply asymptotic notation",
  bloomLevel: "apply",
  rationale: "Practice classifying examples.",
  refinedLabel: null,
};

const t0 = new Date("2026-05-28T10:00:00Z");
const t1 = new Date("2026-05-28T10:05:00Z");

describe("InMemoryOpenedOutcomeStore", () => {
  it("mints a stable openedOutcomeId on first open and auto-attaches the starting resource", async () => {
    const store = new InMemoryOpenedOutcomeStore();
    let counter = 0;
    const idFactory = () => `oo_${++counter}`;

    const { opened, attachment } = await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: "youtube:abc" },
      t0,
      idFactory,
    );

    expect(opened.openedOutcomeId).toBe("oo_1");
    expect(opened.selectedOutcomeId).toBe("supported-0");
    expect(opened.label).toBe(baseSnapshot.label);
    expect(opened.openedAt).toBe(t0.toISOString());
    expect(attachment).not.toBeNull();
    expect(attachment?.resourceId).toBe("youtube:abc");
    expect(attachment?.state).toBe(ResourceAttachmentState.PendingAnalysis);
  });

  it("keeps openedOutcomeId stable when the same outcome is refined", async () => {
    const store = new InMemoryOpenedOutcomeStore();
    let counter = 0;
    const idFactory = () => `oo_${++counter}`;

    const first = await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: "youtube:abc" },
      t0,
      idFactory,
    );

    const refined: OutcomeSnapshotInput = {
      ...baseSnapshot,
      label: "Apply Big-O in code review",
      refinedLabel: "Apply Big-O in code review",
    };

    const second = await store.openOrResume(
      ctxA,
      { snapshot: refined, startingResourceId: "youtube:abc" },
      t1,
      idFactory,
    );

    expect(second.opened.openedOutcomeId).toBe(first.opened.openedOutcomeId);
    expect(second.opened.label).toBe("Apply Big-O in code review");
    expect(second.opened.refinedLabel).toBe("Apply Big-O in code review");
    expect(second.opened.updatedAt).toBe(t1.toISOString());
    expect(counter).toBe(1);
  });

  it("does not create a duplicate attachment when the same resource is re-added", async () => {
    const store = new InMemoryOpenedOutcomeStore();
    await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: "youtube:abc" },
      t0,
    );
    const second = await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: "youtube:abc" },
      t1,
    );

    const attachments = await store.listAttachments(
      ctxA.workspaceId,
      second.opened.openedOutcomeId,
    );
    expect(attachments).toHaveLength(1);
    expect(attachments[0]?.resourceId).toBe("youtube:abc");
    expect(attachments[0]?.attachedAt).toBe(t0.toISOString());
  });

  it("isolates opened outcomes across workspaces", async () => {
    const store = new InMemoryOpenedOutcomeStore();
    let counter = 0;
    const idFactory = () => `oo_${++counter}`;

    const a = await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: "youtube:abc" },
      t0,
      idFactory,
    );
    const b = await store.openOrResume(
      ctxOtherWorkspace,
      { snapshot: baseSnapshot, startingResourceId: "youtube:abc" },
      t0,
      idFactory,
    );

    expect(a.opened.openedOutcomeId).not.toBe(b.opened.openedOutcomeId);
    const aFromB = await store.loadById(
      ctxOtherWorkspace.workspaceId,
      a.opened.openedOutcomeId,
    );
    expect(aFromB).toBeNull();
  });

  it("isolates opened outcomes across learners in the same workspace", async () => {
    const store = new InMemoryOpenedOutcomeStore();
    let counter = 0;
    const idFactory = () => `oo_${++counter}`;
    const a = await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: null },
      t0,
      idFactory,
    );
    const b = await store.openOrResume(
      ctxOtherLearner,
      { snapshot: baseSnapshot, startingResourceId: null },
      t0,
      idFactory,
    );
    expect(a.opened.openedOutcomeId).not.toBe(b.opened.openedOutcomeId);
  });

  it("loads by learner and selected outcome id", async () => {
    const store = new InMemoryOpenedOutcomeStore();
    const opened = await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: "youtube:abc" },
      t0,
      () => "oo_1",
    );

    const loaded = await store.loadBySelectedOutcomeId(
      ctxA.workspaceId,
      ctxA.learnerId,
      baseSnapshot.selectedOutcomeId,
    );

    expect(loaded?.openedOutcomeId).toBe(opened.opened.openedOutcomeId);
    expect(
      await store.loadBySelectedOutcomeId(
        ctxA.workspaceId,
        ctxOtherLearner.learnerId,
        baseSnapshot.selectedOutcomeId,
      ),
    ).toBeNull();
  });

  it("does not attach when startingResourceId is null", async () => {
    const store = new InMemoryOpenedOutcomeStore();
    const { opened, attachment } = await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: null },
      t0,
    );
    expect(attachment).toBeNull();
    const attachments = await store.listAttachments(
      ctxA.workspaceId,
      opened.openedOutcomeId,
    );
    expect(attachments).toHaveLength(0);
  });

  it("allows multiple resources to be attached to the same opened outcome", async () => {
    const store = new InMemoryOpenedOutcomeStore();
    const first = await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: "youtube:abc" },
      t0,
    );
    await store.openOrResume(
      ctxA,
      { snapshot: baseSnapshot, startingResourceId: "youtube:def" },
      t1,
    );
    const attachments = await store.listAttachments(
      ctxA.workspaceId,
      first.opened.openedOutcomeId,
    );
    expect(attachments.map((a) => a.resourceId).sort()).toEqual([
      "youtube:abc",
      "youtube:def",
    ]);
  });
});

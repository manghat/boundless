import { describe, it, expect } from "vitest";
import { ActorType, ResourceAttachmentState } from "@broadly/domain";
import type { AuthContext } from "@broadly/domain";
import { InMemoryOpenedOutcomeStore } from "@broadly/db";
import {
  handleAttachResource,
  handleListOpenedOutcomes,
  handleLoadAttachment,
  handleLoadOpenedOutcome,
} from "@/lib/opened-outcomes/handler";

const ctxA: AuthContext = {
  workspaceId: "ws_1",
  learnerId: "lr_1",
  sessionId: "sess_1",
  actorType: ActorType.Learner,
};

const ctxOtherWorkspace: AuthContext = { ...ctxA, workspaceId: "ws_2" };
const ctxOtherLearner: AuthContext = { ...ctxA, learnerId: "lr_2" };

const snapshot = {
  selectedOutcomeId: "supported-0",
  label: "Apply asymptotic notation",
  bloomLevel: "apply",
  rationale: "Practice classifying examples.",
  refinedLabel: null,
};

const now = new Date("2026-05-28T10:00:00Z");

async function seed() {
  const store = new InMemoryOpenedOutcomeStore();
  let n = 0;
  const idFactory = () => `oo_${++n}`;
  const { opened } = await store.openOrResume(
    ctxA,
    { snapshot, startingResourceId: "youtube:abc" },
    now,
    idFactory,
  );
  return { store, openedOutcomeId: opened.openedOutcomeId };
}

describe("handleLoadOpenedOutcome", () => {
  it("returns the opened outcome and its attachments for the owning learner", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleLoadOpenedOutcome(ctxA, store, openedOutcomeId);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.opened.openedOutcomeId).toBe(openedOutcomeId);
    expect(result.attachments).toHaveLength(1);
    expect(result.attachments[0]?.resourceId).toBe("youtube:abc");
    expect(result.attachments[0]?.state).toBe(ResourceAttachmentState.PendingAnalysis);
  });

  it("returns not-found for a missing openedOutcomeId", async () => {
    const { store } = await seed();
    const result = await handleLoadOpenedOutcome(ctxA, store, "oo_missing");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });

  it("returns not-found when the caller is in a different workspace", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleLoadOpenedOutcome(
      ctxOtherWorkspace,
      store,
      openedOutcomeId,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });

  it("returns not-found when the caller is a different learner in the same workspace", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleLoadOpenedOutcome(
      ctxOtherLearner,
      store,
      openedOutcomeId,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });
});

describe("handleLoadAttachment", () => {
  it("returns the opened outcome and matching attachment when both exist", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleLoadAttachment(
      ctxA,
      store,
      openedOutcomeId,
      "youtube:abc",
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.attachment.resourceId).toBe("youtube:abc");
    expect(result.opened.openedOutcomeId).toBe(openedOutcomeId);
  });

  it("returns not-found when the resourceId is not attached to the opened outcome", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleLoadAttachment(
      ctxA,
      store,
      openedOutcomeId,
      "youtube:never-attached",
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });

  it("returns not-found when the opened outcome itself is in another workspace", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleLoadAttachment(
      ctxOtherWorkspace,
      store,
      openedOutcomeId,
      "youtube:abc",
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });
});

describe("handleListOpenedOutcomes", () => {
  it("returns the learner's outcomes with attachment counts and latest attachment time", async () => {
    const { store, openedOutcomeId } = await seed();
    // Attach a second resource so the count exercises non-trivially.
    await store.attachResource(ctxA, openedOutcomeId, "youtube:def", new Date(now.getTime() + 60_000));
    const result = await handleListOpenedOutcomes(ctxA, store);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.opened.openedOutcomeId).toBe(openedOutcomeId);
    expect(result.items[0]?.attachmentCount).toBe(2);
    expect(result.items[0]?.latestAttachmentAt).not.toBeNull();
  });

  it("isolates outcomes by workspace", async () => {
    const { store } = await seed();
    const result = await handleListOpenedOutcomes(ctxOtherWorkspace, store);
    expect(result.items).toHaveLength(0);
  });

  it("isolates outcomes by learner within the same workspace", async () => {
    const { store } = await seed();
    const result = await handleListOpenedOutcomes(ctxOtherLearner, store);
    expect(result.items).toHaveLength(0);
  });
});

describe("handleAttachResource", () => {
  it("rejects a body that is not an object", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleAttachResource(
      ctxA,
      store,
      now,
      openedOutcomeId,
      null,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("invalid-body");
  });

  it("rejects a body missing resourceId", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleAttachResource(
      ctxA,
      store,
      now,
      openedOutcomeId,
      {},
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("invalid-body");
  });

  it("attaches a new resource and returns created=true", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleAttachResource(
      ctxA,
      store,
      new Date(now.getTime() + 60_000),
      openedOutcomeId,
      { resourceId: "youtube:def" },
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.created).toBe(true);
    expect(result.attachment.resourceId).toBe("youtube:def");
    expect(result.opened.openedOutcomeId).toBe(openedOutcomeId);
  });

  it("is idempotent for the same resource and returns created=false", async () => {
    const { store, openedOutcomeId } = await seed();
    // youtube:abc was attached during seed.
    const result = await handleAttachResource(
      ctxA,
      store,
      new Date(now.getTime() + 60_000),
      openedOutcomeId,
      { resourceId: "youtube:abc" },
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.created).toBe(false);
  });

  it("returns not-found when the opened outcome is in another workspace", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleAttachResource(
      ctxOtherWorkspace,
      store,
      now,
      openedOutcomeId,
      { resourceId: "youtube:abc" },
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });

  it("returns not-found when the opened outcome belongs to another learner", async () => {
    const { store, openedOutcomeId } = await seed();
    const result = await handleAttachResource(
      ctxOtherLearner,
      store,
      now,
      openedOutcomeId,
      { resourceId: "youtube:abc" },
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.kind).toBe("not-found");
  });
});

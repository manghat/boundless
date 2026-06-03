import { and, desc, eq, sql } from "drizzle-orm";
import type { AuthContext, OpenedLearningOutcome, ResourceAttachment } from "@broadly/domain";
import { ResourceAttachmentState } from "@broadly/domain";
import type { BroadlyDatabase } from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export interface OutcomeSnapshotInput {
  readonly selectedOutcomeId: string;
  readonly label: string;
  readonly bloomLevel: string;
  readonly rationale: string;
  readonly refinedLabel: string | null;
}

export interface OpenOrResumeInput {
  readonly snapshot: OutcomeSnapshotInput;
  readonly startingResourceId: string | null;
}

export interface OpenOrResumeResult {
  readonly opened: OpenedLearningOutcome;
  readonly attachment: ResourceAttachment | null;
}

export interface LearnerOpenedOutcomeSummary {
  readonly opened: OpenedLearningOutcome;
  readonly attachmentCount: number;
  readonly latestAttachmentAt: string | null;
}

export interface AttachResourceResult {
  readonly attachment: ResourceAttachment;
  readonly created: boolean;
}

export interface OpenedOutcomeStore {
  openOrResume(
    ctx: AuthContext,
    input: OpenOrResumeInput,
    now: Date,
    idFactory?: () => string,
  ): Promise<OpenOrResumeResult>;

  loadById(
    workspaceId: string,
    openedOutcomeId: string,
  ): Promise<OpenedLearningOutcome | null>;

  loadBySelectedOutcomeId(
    workspaceId: string,
    learnerId: string,
    selectedOutcomeId: string,
  ): Promise<OpenedLearningOutcome | null>;

  listAttachments(
    workspaceId: string,
    openedOutcomeId: string,
  ): Promise<readonly ResourceAttachment[]>;

  listForLearner(
    workspaceId: string,
    learnerId: string,
  ): Promise<readonly LearnerOpenedOutcomeSummary[]>;

  attachResource(
    ctx: AuthContext,
    openedOutcomeId: string,
    resourceId: string,
    now: Date,
  ): Promise<AttachResourceResult | null>;
}

function rowToOpened(
  row: typeof schema.openedLearningOutcomes.$inferSelect,
): OpenedLearningOutcome {
  return {
    openedOutcomeId: row.openedOutcomeId,
    workspaceId: row.workspaceId,
    learnerId: row.learnerId,
    selectedOutcomeId: row.selectedOutcomeId,
    label: row.label,
    bloomLevel: row.bloomLevel,
    rationale: row.rationale,
    refinedLabel: row.refinedLabel,
    openedAt: row.openedAt,
    updatedAt: row.updatedAt,
  };
}

function rowToAttachment(
  row: typeof schema.resourceAttachments.$inferSelect,
): ResourceAttachment {
  return {
    workspaceId: row.workspaceId,
    openedOutcomeId: row.openedOutcomeId,
    resourceId: row.resourceId,
    learnerId: row.learnerId,
    state: row.state as ResourceAttachment["state"],
    failureMessage: row.failureMessage,
    attachedAt: row.attachedAt,
    updatedAt: row.updatedAt,
  };
}

export class DrizzleOpenedOutcomeStore implements OpenedOutcomeStore {
  constructor(private readonly db: BroadlyDatabase) {}

  async openOrResume(
    ctx: AuthContext,
    input: OpenOrResumeInput,
    now: Date,
    idFactory: () => string = () => crypto.randomUUID(),
  ): Promise<OpenOrResumeResult> {
    const nowIso = now.toISOString();
    const { snapshot, startingResourceId } = input;

    return this.db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(schema.openedLearningOutcomes)
        .where(
          and(
            eq(schema.openedLearningOutcomes.workspaceId, ctx.workspaceId),
            eq(schema.openedLearningOutcomes.learnerId, ctx.learnerId),
            eq(schema.openedLearningOutcomes.selectedOutcomeId, snapshot.selectedOutcomeId),
          ),
        )
        .limit(1);

      let openedOutcomeId: string;
      let isNew: boolean;
      if (existing[0]) {
        openedOutcomeId = existing[0].openedOutcomeId;
        isNew = false;

        const hasRefinement =
          existing[0].label !== snapshot.label ||
          existing[0].rationale !== snapshot.rationale ||
          existing[0].bloomLevel !== snapshot.bloomLevel ||
          existing[0].refinedLabel !== snapshot.refinedLabel;

        if (hasRefinement) {
          await tx
            .update(schema.openedLearningOutcomes)
            .set({
              label: snapshot.label,
              bloomLevel: snapshot.bloomLevel,
              rationale: snapshot.rationale,
              refinedLabel: snapshot.refinedLabel,
              updatedAt: nowIso,
            })
            .where(
              and(
                eq(schema.openedLearningOutcomes.workspaceId, ctx.workspaceId),
                eq(schema.openedLearningOutcomes.openedOutcomeId, openedOutcomeId),
              ),
            );
          await tx.insert(schema.learningEvents).values({
            eventId: crypto.randomUUID(),
            name: "LearningOutcomeRefined",
            workspaceId: ctx.workspaceId,
            learnerId: ctx.learnerId,
            sessionId: ctx.sessionId,
            actorType: ctx.actorType,
            aggregateId: openedOutcomeId,
            occurredAt: nowIso,
            payload: {
              openedOutcomeId,
              label: snapshot.label,
              bloomLevel: snapshot.bloomLevel,
              rationale: snapshot.rationale,
              refinedLabel: snapshot.refinedLabel,
            },
          });
        }
      } else {
        openedOutcomeId = idFactory();
        isNew = true;
        await tx.insert(schema.openedLearningOutcomes).values({
          workspaceId: ctx.workspaceId,
          openedOutcomeId,
          learnerId: ctx.learnerId,
          selectedOutcomeId: snapshot.selectedOutcomeId,
          label: snapshot.label,
          bloomLevel: snapshot.bloomLevel,
          rationale: snapshot.rationale,
          refinedLabel: snapshot.refinedLabel,
          openedAt: nowIso,
          updatedAt: nowIso,
        });
        await tx.insert(schema.learningEvents).values({
          eventId: crypto.randomUUID(),
          name: "LearningOutcomeOpened",
          workspaceId: ctx.workspaceId,
          learnerId: ctx.learnerId,
          sessionId: ctx.sessionId,
          actorType: ctx.actorType,
          aggregateId: openedOutcomeId,
          occurredAt: nowIso,
          payload: {
            openedOutcomeId,
            selectedOutcomeId: snapshot.selectedOutcomeId,
            label: snapshot.label,
            bloomLevel: snapshot.bloomLevel,
            rationale: snapshot.rationale,
            refinedLabel: snapshot.refinedLabel,
          },
        });
      }

      let attachment: ResourceAttachment | null = null;
      if (startingResourceId) {
        const existingAttachment = await tx
          .select()
          .from(schema.resourceAttachments)
          .where(
            and(
              eq(schema.resourceAttachments.workspaceId, ctx.workspaceId),
              eq(schema.resourceAttachments.openedOutcomeId, openedOutcomeId),
              eq(schema.resourceAttachments.resourceId, startingResourceId),
            ),
          )
          .limit(1);

        if (existingAttachment[0]) {
          attachment = rowToAttachment(existingAttachment[0]);
        } else {
          await tx.insert(schema.resourceAttachments).values({
            workspaceId: ctx.workspaceId,
            openedOutcomeId,
            resourceId: startingResourceId,
            learnerId: ctx.learnerId,
            state: ResourceAttachmentState.PendingAnalysis,
            attachedAt: nowIso,
            updatedAt: nowIso,
          });
          await tx.insert(schema.learningEvents).values({
            eventId: crypto.randomUUID(),
            name: "LearningResourceAttached",
            workspaceId: ctx.workspaceId,
            learnerId: ctx.learnerId,
            sessionId: ctx.sessionId,
            actorType: ctx.actorType,
            aggregateId: openedOutcomeId,
            occurredAt: nowIso,
            payload: {
              openedOutcomeId,
              resourceId: startingResourceId,
              state: ResourceAttachmentState.PendingAnalysis,
            },
          });
          attachment = {
            workspaceId: ctx.workspaceId,
            openedOutcomeId,
            resourceId: startingResourceId,
            learnerId: ctx.learnerId,
            state: ResourceAttachmentState.PendingAnalysis,
            failureMessage: null,
            attachedAt: nowIso,
            updatedAt: nowIso,
          };
        }
      }

      const openedRows = await tx
        .select()
        .from(schema.openedLearningOutcomes)
        .where(
          and(
            eq(schema.openedLearningOutcomes.workspaceId, ctx.workspaceId),
            eq(schema.openedLearningOutcomes.openedOutcomeId, openedOutcomeId),
          ),
        )
        .limit(1);
      void isNew;
      return { opened: rowToOpened(openedRows[0]!), attachment };
    });
  }

  async loadById(
    workspaceId: string,
    openedOutcomeId: string,
  ): Promise<OpenedLearningOutcome | null> {
    const rows = await this.db
      .select()
      .from(schema.openedLearningOutcomes)
      .where(
        and(
          eq(schema.openedLearningOutcomes.workspaceId, workspaceId),
          eq(schema.openedLearningOutcomes.openedOutcomeId, openedOutcomeId),
        ),
      )
      .limit(1);
    return rows[0] ? rowToOpened(rows[0]) : null;
  }

  async loadBySelectedOutcomeId(
    workspaceId: string,
    learnerId: string,
    selectedOutcomeId: string,
  ): Promise<OpenedLearningOutcome | null> {
    const rows = await this.db
      .select()
      .from(schema.openedLearningOutcomes)
      .where(
        and(
          eq(schema.openedLearningOutcomes.workspaceId, workspaceId),
          eq(schema.openedLearningOutcomes.learnerId, learnerId),
          eq(schema.openedLearningOutcomes.selectedOutcomeId, selectedOutcomeId),
        ),
      )
      .limit(1);
    return rows[0] ? rowToOpened(rows[0]) : null;
  }

  async listAttachments(
    workspaceId: string,
    openedOutcomeId: string,
  ): Promise<readonly ResourceAttachment[]> {
    const rows = await this.db
      .select()
      .from(schema.resourceAttachments)
      .where(
        and(
          eq(schema.resourceAttachments.workspaceId, workspaceId),
          eq(schema.resourceAttachments.openedOutcomeId, openedOutcomeId),
        ),
      )
      .orderBy(desc(schema.resourceAttachments.attachedAt));
    return rows.map(rowToAttachment);
  }

  async listForLearner(
    workspaceId: string,
    learnerId: string,
  ): Promise<readonly LearnerOpenedOutcomeSummary[]> {
    const rows = await this.db
      .select({
        opened: schema.openedLearningOutcomes,
        attachmentCount: sql<number>`count(${schema.resourceAttachments.resourceId})::int`,
        latestAttachmentAt: sql<string | null>`max(${schema.resourceAttachments.attachedAt})`,
      })
      .from(schema.openedLearningOutcomes)
      .leftJoin(
        schema.resourceAttachments,
        and(
          eq(
            schema.resourceAttachments.workspaceId,
            schema.openedLearningOutcomes.workspaceId,
          ),
          eq(
            schema.resourceAttachments.openedOutcomeId,
            schema.openedLearningOutcomes.openedOutcomeId,
          ),
        ),
      )
      .where(
        and(
          eq(schema.openedLearningOutcomes.workspaceId, workspaceId),
          eq(schema.openedLearningOutcomes.learnerId, learnerId),
        ),
      )
      .groupBy(
        schema.openedLearningOutcomes.workspaceId,
        schema.openedLearningOutcomes.openedOutcomeId,
      )
      .orderBy(desc(schema.openedLearningOutcomes.updatedAt));
    return rows.map((r) => ({
      opened: rowToOpened(r.opened),
      attachmentCount: r.attachmentCount ?? 0,
      latestAttachmentAt: r.latestAttachmentAt,
    }));
  }

  async attachResource(
    ctx: AuthContext,
    openedOutcomeId: string,
    resourceId: string,
    now: Date,
  ): Promise<AttachResourceResult | null> {
    const nowIso = now.toISOString();
    return this.db.transaction(async (tx) => {
      const ownerRows = await tx
        .select()
        .from(schema.openedLearningOutcomes)
        .where(
          and(
            eq(schema.openedLearningOutcomes.workspaceId, ctx.workspaceId),
            eq(schema.openedLearningOutcomes.openedOutcomeId, openedOutcomeId),
            eq(schema.openedLearningOutcomes.learnerId, ctx.learnerId),
          ),
        )
        .limit(1);
      if (!ownerRows[0]) return null;

      const existing = await tx
        .select()
        .from(schema.resourceAttachments)
        .where(
          and(
            eq(schema.resourceAttachments.workspaceId, ctx.workspaceId),
            eq(schema.resourceAttachments.openedOutcomeId, openedOutcomeId),
            eq(schema.resourceAttachments.resourceId, resourceId),
          ),
        )
        .limit(1);
      if (existing[0]) {
        return { attachment: rowToAttachment(existing[0]), created: false };
      }

      await tx.insert(schema.resourceAttachments).values({
        workspaceId: ctx.workspaceId,
        openedOutcomeId,
        resourceId,
        learnerId: ctx.learnerId,
        state: ResourceAttachmentState.PendingAnalysis,
        attachedAt: nowIso,
        updatedAt: nowIso,
      });
      await tx.insert(schema.learningEvents).values({
        eventId: crypto.randomUUID(),
        name: "LearningResourceAttached",
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        sessionId: ctx.sessionId,
        actorType: ctx.actorType,
        aggregateId: openedOutcomeId,
        occurredAt: nowIso,
        payload: {
          openedOutcomeId,
          resourceId,
          state: ResourceAttachmentState.PendingAnalysis,
        },
      });
      return {
        attachment: {
          workspaceId: ctx.workspaceId,
          openedOutcomeId,
          resourceId,
          learnerId: ctx.learnerId,
          state: ResourceAttachmentState.PendingAnalysis,
          failureMessage: null,
          attachedAt: nowIso,
          updatedAt: nowIso,
        },
        created: true,
      };
    });
  }
}

interface InMemoryOpenedRow {
  opened: OpenedLearningOutcome;
  attachments: Map<string, ResourceAttachment>;
}

export class InMemoryOpenedOutcomeStore implements OpenedOutcomeStore {
  private readonly byId = new Map<string, InMemoryOpenedRow>();

  async openOrResume(
    ctx: AuthContext,
    input: OpenOrResumeInput,
    now: Date,
    idFactory: () => string = () => crypto.randomUUID(),
  ): Promise<OpenOrResumeResult> {
    const nowIso = now.toISOString();
    const { snapshot, startingResourceId } = input;

    let entry = this.findByLearnerAndSelected(
      ctx.workspaceId,
      ctx.learnerId,
      snapshot.selectedOutcomeId,
    );

    if (entry) {
      const opened = entry.opened;
      const hasRefinement =
        opened.label !== snapshot.label ||
        opened.rationale !== snapshot.rationale ||
        opened.bloomLevel !== snapshot.bloomLevel ||
        opened.refinedLabel !== snapshot.refinedLabel;
      if (hasRefinement) {
        entry.opened = {
          ...opened,
          label: snapshot.label,
          bloomLevel: snapshot.bloomLevel,
          rationale: snapshot.rationale,
          refinedLabel: snapshot.refinedLabel,
          updatedAt: nowIso,
        };
      }
    } else {
      const openedOutcomeId = idFactory();
      const opened: OpenedLearningOutcome = {
        openedOutcomeId,
        workspaceId: ctx.workspaceId,
        learnerId: ctx.learnerId,
        selectedOutcomeId: snapshot.selectedOutcomeId,
        label: snapshot.label,
        bloomLevel: snapshot.bloomLevel,
        rationale: snapshot.rationale,
        refinedLabel: snapshot.refinedLabel,
        openedAt: nowIso,
        updatedAt: nowIso,
      };
      entry = { opened, attachments: new Map() };
      this.byId.set(key(ctx.workspaceId, openedOutcomeId), entry);
    }

    let attachment: ResourceAttachment | null = null;
    if (startingResourceId) {
      const existing = entry.attachments.get(startingResourceId);
      if (existing) {
        attachment = existing;
      } else {
        attachment = {
          workspaceId: ctx.workspaceId,
          openedOutcomeId: entry.opened.openedOutcomeId,
          resourceId: startingResourceId,
          learnerId: ctx.learnerId,
          state: ResourceAttachmentState.PendingAnalysis,
          failureMessage: null,
          attachedAt: nowIso,
          updatedAt: nowIso,
        };
        entry.attachments.set(startingResourceId, attachment);
      }
    }

    return { opened: entry.opened, attachment };
  }

  async loadById(
    workspaceId: string,
    openedOutcomeId: string,
  ): Promise<OpenedLearningOutcome | null> {
    return this.byId.get(key(workspaceId, openedOutcomeId))?.opened ?? null;
  }

  async loadBySelectedOutcomeId(
    workspaceId: string,
    learnerId: string,
    selectedOutcomeId: string,
  ): Promise<OpenedLearningOutcome | null> {
    return (
      [...this.byId.values()].find(
        ({ opened }) =>
          opened.workspaceId === workspaceId &&
          opened.learnerId === learnerId &&
          opened.selectedOutcomeId === selectedOutcomeId,
      )?.opened ?? null
    );
  }

  async listAttachments(
    workspaceId: string,
    openedOutcomeId: string,
  ): Promise<readonly ResourceAttachment[]> {
    const entry = this.byId.get(key(workspaceId, openedOutcomeId));
    if (!entry) return [];
    return Array.from(entry.attachments.values()).sort((a, b) =>
      a.attachedAt < b.attachedAt ? 1 : -1,
    );
  }

  async listForLearner(
    workspaceId: string,
    learnerId: string,
  ): Promise<readonly LearnerOpenedOutcomeSummary[]> {
    const summaries: LearnerOpenedOutcomeSummary[] = [];
    for (const entry of this.byId.values()) {
      if (
        entry.opened.workspaceId !== workspaceId ||
        entry.opened.learnerId !== learnerId
      ) {
        continue;
      }
      const attachments = Array.from(entry.attachments.values());
      const latestAttachmentAt = attachments.reduce<string | null>(
        (acc, a) => (acc === null || a.attachedAt > acc ? a.attachedAt : acc),
        null,
      );
      summaries.push({
        opened: entry.opened,
        attachmentCount: attachments.length,
        latestAttachmentAt,
      });
    }
    return summaries.sort((a, b) =>
      a.opened.updatedAt < b.opened.updatedAt ? 1 : -1,
    );
  }

  async attachResource(
    ctx: AuthContext,
    openedOutcomeId: string,
    resourceId: string,
    now: Date,
  ): Promise<AttachResourceResult | null> {
    const entry = this.byId.get(key(ctx.workspaceId, openedOutcomeId));
    if (
      !entry ||
      entry.opened.workspaceId !== ctx.workspaceId ||
      entry.opened.learnerId !== ctx.learnerId
    ) {
      return null;
    }
    const existing = entry.attachments.get(resourceId);
    if (existing) {
      return { attachment: existing, created: false };
    }
    const nowIso = now.toISOString();
    const attachment: ResourceAttachment = {
      workspaceId: ctx.workspaceId,
      openedOutcomeId,
      resourceId,
      learnerId: ctx.learnerId,
      state: ResourceAttachmentState.PendingAnalysis,
      failureMessage: null,
      attachedAt: nowIso,
      updatedAt: nowIso,
    };
    entry.attachments.set(resourceId, attachment);
    return { attachment, created: true };
  }

  private findByLearnerAndSelected(
    workspaceId: string,
    learnerId: string,
    selectedOutcomeId: string,
  ): InMemoryOpenedRow | null {
    for (const entry of this.byId.values()) {
      if (
        entry.opened.workspaceId === workspaceId &&
        entry.opened.learnerId === learnerId &&
        entry.opened.selectedOutcomeId === selectedOutcomeId
      ) {
        return entry;
      }
    }
    return null;
  }
}

function key(workspaceId: string, openedOutcomeId: string): string {
  return `${workspaceId}::${openedOutcomeId}`;
}

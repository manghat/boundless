import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const learningEvents = pgTable(
  "learning_events",
  {
    eventId: text("event_id").primaryKey(),
    name: text("name").notNull(),
    workspaceId: text("workspace_id").notNull(),
    learnerId: text("learner_id").notNull(),
    sessionId: text("session_id").notNull(),
    actorType: text("actor_type").notNull(),
    aggregateId: text("aggregate_id").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true, mode: "string" }).notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  },
  (table) => [
    index("learning_events_workspace_occurred_at_idx").on(table.workspaceId, table.occurredAt),
    index("learning_events_aggregate_idx").on(table.workspaceId, table.aggregateId),
  ],
);

export const learningResourceProjections = pgTable(
  "learning_resource_projections",
  {
    resourceId: text("resource_id").notNull(),
    workspaceId: text("workspace_id").notNull(),
    learnerId: text("learner_id").notNull(),
    projectionVersion: integer("projection_version").notNull(),
    title: text("title").notNull(),
    url: text("url").notNull(),
    channelName: text("channel_name").notNull(),
    transcriptAvailable: boolean("transcript_available").notNull(),
    importedAt: timestamp("imported_at", { withTimezone: true, mode: "string" }).notNull(),
    resource: jsonb("resource").$type<Record<string, unknown>>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .default(sql`now()`),
  },
  (table) => [
    primaryKey({
      columns: [table.workspaceId, table.resourceId],
      name: "learning_resource_projections_pk",
    }),
    index("learning_resource_projections_workspace_updated_at_idx").on(
      table.workspaceId,
      table.updatedAt,
    ),
  ],
);

export const outboxRecords = pgTable(
  "outbox_records",
  {
    outboxId: text("outbox_id").primaryKey(),
    eventId: text("event_id")
      .notNull()
      .references(() => learningEvents.eventId, { onDelete: "cascade" }),
    eventName: text("event_name").notNull(),
    workspaceId: text("workspace_id").notNull(),
    status: text("status").notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
    availableAt: timestamp("available_at", { withTimezone: true, mode: "string" }).notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  },
  (table) => [
    index("outbox_records_pending_idx").on(table.status, table.availableAt),
    index("outbox_records_workspace_idx").on(table.workspaceId),
  ],
);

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
  uniqueIndex,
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

// Per-resource projection of AI-generated outcome candidates. Owned by
// the worker (via OutcomeCandidatesGenerated event); the web app reads
// it through the auth-scoped /api/outcome-candidates endpoint.
export const outcomeCandidateProjections = pgTable(
  "outcome_candidate_projections",
  {
    resourceId: text("resource_id").notNull(),
    workspaceId: text("workspace_id").notNull(),
    learnerId: text("learner_id").notNull(),
    projectionVersion: integer("projection_version").notNull(),
    status: text("status").notNull(),
    candidates: jsonb("candidates").$type<Record<string, unknown> | null>(),
    failureMessage: text("failure_message"),
    generatedAt: timestamp("generated_at", { withTimezone: true, mode: "string" }),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .default(sql`now()`),
  },
  (table) => [
    primaryKey({
      columns: [table.workspaceId, table.resourceId],
      name: "outcome_candidate_projections_pk",
    }),
    index("outcome_candidate_projections_workspace_updated_at_idx").on(
      table.workspaceId,
      table.updatedAt,
    ),
  ],
);

// Per-(resource, outcome) projection of AI-judged Resource Fit. Composite
// key (workspace_id, resource_id, outcome_id). outcome_id is a stable
// client-derived hash of the selected Primary Learning Outcome so the
// row is independent of how the outcome was named in the UI session.
export const resourceFitProjections = pgTable(
  "resource_fit_projections",
  {
    workspaceId: text("workspace_id").notNull(),
    resourceId: text("resource_id").notNull(),
    outcomeId: text("outcome_id").notNull(),
    learnerId: text("learner_id").notNull(),
    projectionVersion: integer("projection_version").notNull(),
    status: text("status").notNull(),
    outcomeLabel: text("outcome_label").notNull(),
    outcomeBloomLevel: text("outcome_bloom_level").notNull(),
    outcomeRationale: text("outcome_rationale").notNull(),
    calibrationSnapshot: jsonb("calibration_snapshot")
      .$type<Record<string, string>>()
      .notNull(),
    fitOutput: jsonb("fit_output").$type<Record<string, unknown> | null>(),
    failureMessage: text("failure_message"),
    computedAt: timestamp("computed_at", { withTimezone: true, mode: "string" }),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .default(sql`now()`),
  },
  (table) => [
    primaryKey({
      columns: [table.workspaceId, table.resourceId, table.outcomeId],
      name: "resource_fit_projections_pk",
    }),
    index("resource_fit_projections_workspace_updated_at_idx").on(
      table.workspaceId,
      table.updatedAt,
    ),
  ],
);

// Persisted learner intent — the outcome they chose for a resource and
// the calibration they completed. One row per (workspace, resource,
// learner). User input, written synchronously, no async follow-up.
export const learnerIntentProjections = pgTable(
  "learner_intent_projections",
  {
    workspaceId: text("workspace_id").notNull(),
    resourceId: text("resource_id").notNull(),
    learnerId: text("learner_id").notNull(),
    selectedOutcomeId: text("selected_outcome_id"),
    selectedOutcomeLabel: text("selected_outcome_label"),
    selectedOutcomeBloomLevel: text("selected_outcome_bloom_level"),
    selectedOutcomeRationale: text("selected_outcome_rationale"),
    refinedPrimaryLabel: text("refined_primary_label"),
    secondaryOutcomeIds: jsonb("secondary_outcome_ids")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    outcomeSelectedAt: timestamp("outcome_selected_at", {
      withTimezone: true,
      mode: "string",
    }),
    calibrationFamiliarity: text("calibration_familiarity"),
    calibrationIntendedUse: text("calibration_intended_use"),
    calibrationPreferredPath: text("calibration_preferred_path"),
    calibrationPriorApplication: text("calibration_prior_application"),
    calibrationCompletedAt: timestamp("calibration_completed_at", {
      withTimezone: true,
      mode: "string",
    }),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .default(sql`now()`),
  },
  (table) => [
    primaryKey({
      columns: [table.workspaceId, table.resourceId, table.learnerId],
      name: "learner_intent_projections_pk",
    }),
    index("learner_intent_projections_workspace_updated_at_idx").on(
      table.workspaceId,
      table.updatedAt,
    ),
  ],
);

// Durable opened Learning Outcome identity. Minted server-side on the
// learner's first SelectPrimaryOutcome (or RefineOutcome) and reused on
// subsequent selections of the same outcome candidate. Label/refinedLabel
// can change without affecting opened_outcome_id, so downstream models
// (Resource Attachments, evidence, progress) anchor here rather than on
// the per-resource candidate hash.
export const openedLearningOutcomes = pgTable(
  "opened_learning_outcomes",
  {
    workspaceId: text("workspace_id").notNull(),
    openedOutcomeId: text("opened_outcome_id").notNull(),
    learnerId: text("learner_id").notNull(),
    selectedOutcomeId: text("selected_outcome_id").notNull(),
    label: text("label").notNull(),
    bloomLevel: text("bloom_level").notNull(),
    rationale: text("rationale").notNull(),
    refinedLabel: text("refined_label"),
    openedAt: timestamp("opened_at", { withTimezone: true, mode: "string" }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .default(sql`now()`),
  },
  (table) => [
    primaryKey({
      columns: [table.workspaceId, table.openedOutcomeId],
      name: "opened_learning_outcomes_pk",
    }),
    uniqueIndex("opened_learning_outcomes_learner_selected_uq").on(
      table.workspaceId,
      table.learnerId,
      table.selectedOutcomeId,
    ),
    index("opened_learning_outcomes_workspace_updated_at_idx").on(
      table.workspaceId,
      table.updatedAt,
    ),
  ],
);

// Resource Attachment: pins a Learning Resource to an opened outcome.
// Primary key enforces "at most one attachment per resource per opened
// outcome". State carries readiness/analysis status so the UI can show
// the resource before downstream analyses (fit, gaps) have completed.
export const resourceAttachments = pgTable(
  "resource_attachments",
  {
    workspaceId: text("workspace_id").notNull(),
    openedOutcomeId: text("opened_outcome_id").notNull(),
    resourceId: text("resource_id").notNull(),
    learnerId: text("learner_id").notNull(),
    state: text("state").notNull(),
    failureMessage: text("failure_message"),
    attachedAt: timestamp("attached_at", { withTimezone: true, mode: "string" }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .default(sql`now()`),
  },
  (table) => [
    primaryKey({
      columns: [table.workspaceId, table.openedOutcomeId, table.resourceId],
      name: "resource_attachments_pk",
    }),
    index("resource_attachments_workspace_updated_at_idx").on(
      table.workspaceId,
      table.updatedAt,
    ),
    index("resource_attachments_outcome_idx").on(
      table.workspaceId,
      table.openedOutcomeId,
    ),
  ],
);

// Better Auth tables. Names and shapes match the defaults expected by
// better-auth/adapters/drizzle so the adapter can read and write them
// directly. The `workspace_id` and `learner_id` columns on `user` are
// Broadly's mapping layer — populated on first login and read by the
// AuthContext resolver. Other product code must never import these
// tables; it consumes AuthContext through the auth boundary.
export const authUser = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  workspaceId: text("workspace_id").notNull(),
  learnerId: text("learner_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull(),
});

export const authSession = pgTable("session", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => authUser.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull(),
});

export const authAccount = pgTable("account", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => authUser.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true, mode: "date" }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true, mode: "date" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull(),
});

export const authVerification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }),
});

// Persisted record of every AI task execution. Captures provider, model,
// validation status, cost, latency, and failure class so workflows have a
// durable ledger and Phoenix-style trace dashboards have backing data.
export const aiTaskRuns = pgTable(
  "ai_task_runs",
  {
    runId: text("run_id").primaryKey(),
    taskName: text("task_name").notNull(),
    taskVersion: text("task_version").notNull(),
    promptVersion: text("prompt_version").notNull(),
    schemaVersion: text("schema_version").notNull(),
    model: text("model").notNull(),
    workspaceId: text("workspace_id"),
    learnerId: text("learner_id"),
    aggregateId: text("aggregate_id"),
    validationStatus: text("validation_status").notNull(),
    failureClass: text("failure_class"),
    failureMessage: text("failure_message"),
    inputTokens: integer("input_tokens"),
    outputTokens: integer("output_tokens"),
    costUsd: text("cost_usd"),
    latencyMs: integer("latency_ms").notNull(),
    traceId: text("trace_id").notNull(),
    spanId: text("span_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
  },
  (table) => [
    index("ai_task_runs_workspace_created_at_idx").on(table.workspaceId, table.createdAt),
    index("ai_task_runs_task_created_at_idx").on(table.taskName, table.createdAt),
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
    lastError: text("last_error"),
    processedAt: timestamp("processed_at", { withTimezone: true, mode: "string" }),
  },
  (table) => [
    index("outbox_records_pending_idx").on(table.status, table.availableAt),
    index("outbox_records_workspace_idx").on(table.workspaceId),
  ],
);

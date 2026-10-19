/**
 * Broadly v2 data model. Lives in its own Postgres schema (`broadly`) so it
 * coexists with v1 tables in `public` without touching them.
 *
 * Shape: a few honest tables with typed JSON documents. AI-generated
 * structures (understanding, plans, assessments) are snapshots validated by
 * `lib/learning/schemas.ts`; learner-owned state (labels, progress, coverage)
 * is kept separate so regenerating a snapshot never erases learner meaning.
 */
import { boolean, index, integer, jsonb, pgSchema, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import type {
  Calibration,
  ChallengeSource,
  CoverageRanges,
  EvidenceAssessment,
  LedgerState,
  MapEdge,
  MapNode,
  MapProgress,
  OutcomeCandidate,
  OutcomePlan,
  ResourceUnderstanding,
} from "@/lib/learning/schemas";

export const broadly = pgSchema("broadly");

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ---------------------------------------------------------------------------
// Auth (Better Auth, with anonymous guest learners)
// ---------------------------------------------------------------------------

export const user = broadly.table("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = broadly.table("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const account = broadly.table("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const verification = broadly.table("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ---------------------------------------------------------------------------
// Learning
// ---------------------------------------------------------------------------

export type ResourceStatus = "new" | "understanding" | "ready" | "failed";

export const resources = broadly.table(
  "resources",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    provider: text("provider").$type<"youtube">().notNull(),
    externalId: text("external_id").notNull(),
    url: text("url").notNull(),
    title: text("title").notNull(),
    author: text("author"),
    thumbnailUrl: text("thumbnail_url"),
    durationSeconds: integer("duration_seconds"),
    status: text("status").$type<ResourceStatus>().notNull().default("new"),
    understanding: jsonb("understanding").$type<ResourceUnderstanding>(),
    model: text("model"),
    error: text("error"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("resources_learner_external").on(t.learnerId, t.provider, t.externalId)],
);

export const outcomes = broadly.table(
  "outcomes",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** The learner's own words. Always wins over generated wording. */
    label: text("label").notNull(),
    /** The candidate this outcome started from, kept for history. */
    origin: jsonb("origin").$type<OutcomeCandidate>(),
    calibration: jsonb("calibration").$type<Calibration>().notNull(),
    /** The merged Learning Map across all attachments. */
    mapNodes: jsonb("map_nodes").$type<MapNode[]>().notNull().default([]),
    mapEdges: jsonb("map_edges").$type<MapEdge[]>().notNull().default([]),
    /** Learner-owned progress, keyed by map node id. */
    progress: jsonb("progress").$type<MapProgress>().notNull().default({}),
    status: text("status").$type<"active" | "resting">().notNull().default("active"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("outcomes_learner").on(t.learnerId)],
);

export const attachments = broadly.table(
  "attachments",
  {
    id: text("id").primaryKey(),
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    resourceId: text("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    /** Analysis Snapshot: generated for the outcome label + calibration at the time. */
    plan: jsonb("plan").$type<OutcomePlan>(),
    planForLabel: text("plan_for_label"),
    coverage: jsonb("coverage").$type<CoverageRanges>().notNull().default([]),
    lastPositionSeconds: integer("last_position_seconds").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("attachments_outcome_resource").on(t.outcomeId, t.resourceId)],
);

export type EvidenceMessage = { role: "coach" | "learner"; text: string };

export const evidence = broadly.table(
  "evidence",
  {
    id: text("id").primaryKey(),
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    attachmentId: text("attachment_id").references(() => attachments.id, { onDelete: "set null" }),
    challengeId: text("challenge_id"),
    /** Null on rows written before challenge sources existed; read as "plan". */
    challengeSource: text("challenge_source").$type<ChallengeSource>(),
    messages: jsonb("messages").$type<EvidenceMessage[]>().notNull().default([]),
    assessment: jsonb("assessment").$type<EvidenceAssessment>(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("evidence_outcome").on(t.outcomeId)],
);

/**
 * The Concept Ledger: what the learner has engaged with or demonstrated,
 * across every outcome, keyed by concept id. One row per concept — the
 * furthest state reached, and the outcome where it was first reached.
 * Written only when the learner accepts progress.
 */
export const conceptLedger = broadly.table(
  "concept_ledger",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    conceptId: text("concept_id").notNull(),
    label: text("label").notNull(),
    state: text("state").$type<LedgerState>().notNull(),
    evidenceIds: jsonb("evidence_ids").$type<string[]>().notNull().default([]),
    /** The outcome this state was reached in. */
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    reachedAt: timestamp("reached_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("concept_ledger_learner_concept").on(t.learnerId, t.conceptId)],
);

/** A plain learning event log: durable facts for history and future insight. */
export const learningEvents = broadly.table(
  "learning_events",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    outcomeId: text("outcome_id"),
    type: text("type").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [index("learning_events_learner").on(t.learnerId, t.createdAt)],
);

export type Resource = typeof resources.$inferSelect;
export type Outcome = typeof outcomes.$inferSelect;
export type Attachment = typeof attachments.$inferSelect;
export type Evidence = typeof evidence.$inferSelect;
export type ConceptLedgerRow = typeof conceptLedger.$inferSelect;

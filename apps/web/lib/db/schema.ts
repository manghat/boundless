/**
 * Broadly v2 data model. Lives in its own Postgres schema (`broadly`) so it
 * coexists with v1 tables in `public` without touching them.
 *
 * Shape: a few honest tables with typed JSON documents. AI-generated
 * structures (understanding, plans, assessments) are snapshots validated by
 * `lib/learning/schemas.ts`; learner-owned state (labels, progress, coverage)
 * is kept separate so regenerating a snapshot never erases learner meaning.
 */
import { type AnyPgColumn, boolean, index, integer, jsonb, pgSchema, real, text, timestamp, uniqueIndex, vector } from "drizzle-orm/pg-core";
import type { KindSource, OutcomePurpose, StatementEntry } from "@/lib/learning/outcome-statement";
import type { ConceptEdgeType, ConceptSource, LinkCoverage, LinkRole, MapRecordSource } from "@/lib/learning/learner-map";
import type {
  AttachmentFocus,
  BloomLevel,
  CandidateOrigin,
  CandidateStatus,
  Calibration,
  Challenge,
  ChallengeSource,
  CoverageRanges,
  EvidenceAssessment,
  FollowUpStatus,
  LedgerState,
  MapEdge,
  MapLens,
  MapViewSettings,
  MapNode,
  MapProgress,
  OutcomeCandidate,
  OutcomePlan,
  ProgressState,
  ResourceCandidate,
  RepairClearedBy,
  RepairStatus,
  ResourceUnderstanding,
} from "@/lib/learning/schemas";
import type { AiCallKind } from "@/lib/learning/budget";
import type { FactEvidence, UntangleDrafts, UntangleState } from "@/lib/learning/untangle";
import type { PracticeState } from "@/lib/learning/practice";
import type { KnownCheck } from "@/lib/learning/finder";
import type { ContextAddition } from "@/lib/learning/learner-context";
import type { EvidenceAnswered, Gut, ProblemAbout, ProblemReason, TeachingAngle, Verdict } from "@/lib/learning/schemas";

export const broadly = pgSchema("broadly");

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ---------------------------------------------------------------------------
// Auth (Better Auth, Google sign-in)
// ---------------------------------------------------------------------------

export const user = broadly.table("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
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
    /** The current Outcome Statement version. Null on a legacy outcome, which reads its label as its capability. */
    statementId: text("statement_id").references((): AnyPgColumn => outcomeStatements.id, { onDelete: "set null" }),
    /** Outcome Purpose: the option tapped or the learner's own words. Null when left blank. Never versioned. */
    purpose: jsonb("purpose").$type<OutcomePurpose>(),
    /** Set on an outcome started separately from another (Proactive Outcome Branching). */
    branchedFrom: text("branched_from").references((): AnyPgColumn => outcomes.id, { onDelete: "set null" }),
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

/**
 * Outcome Statement versions (spec #254). Every confirmed statement and every
 * Outcome Refinement saves one; a rewording changes only the outcome's label.
 */
export const outcomeStatements = broadly.table(
  "outcome_statements",
  {
    id: text("id").primaryKey(),
    outcomeId: text("outcome_id")
      .notNull()
      .references((): AnyPgColumn => outcomes.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    capability: text("capability").notNull(),
    shownBy: text("shown_by").notNull(),
    kind: text("kind").$type<BloomLevel>().notNull(),
    kindSource: text("kind_source").$type<KindSource>().notNull(),
    entry: text("entry").$type<StatementEntry>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("outcome_statements_outcome_version").on(t.outcomeId, t.version)],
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
    /** Read only for plans made before parts existed, or on legacy outcomes. */
    planForLabel: text("plan_for_label"),
    /** The statement version the plan was made for. Staleness compares its planning parts with the current version's. */
    planStatementId: text("plan_statement_id").references(() => outcomeStatements.id, { onDelete: "set null" }),
    coverage: jsonb("coverage").$type<CoverageRanges>().notNull().default([]),
    lastPositionSeconds: integer("last_position_seconds").notNull().default(0),
    /** Set when attached from a Resource Candidate: the gap it is for and the window worth watching. */
    focus: jsonb("focus").$type<AttachmentFocus>(),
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

/**
 * One run of the Gap-Closing Finder for one gap (or one repair). Kept even when nothing
 * passed, so reopening the pocket doesn't search again. `gapTargetHash`
 * fingerprints the gap's closure target and criteria at the time; a re-plan
 * that moves the target makes the run stale.
 */
export const gapFinds = broadly.table(
  "gap_finds",
  {
    id: text("id").primaryKey(),
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    /** The attachment whose plan raised the gap. Gap ids are only unique within one plan. */
    attachmentId: text("attachment_id").references(() => attachments.id, { onDelete: "cascade" }),
    /** For a repair's run, the repair's id: the run's target, as a gap id is for a gap's. */
    gapId: text("gap_id").notNull(),
    /** Set when the run was for a Repair Activity with nothing attached that teaches its node. */
    repairId: text("repair_id").references(() => repairs.id, { onDelete: "cascade" }),
    gapTargetHash: text("gap_target_hash").notNull(),
    /** The searches Broadly ran, in plain words: the honest fallback when nothing passed. */
    searchedFor: jsonb("searched_for").$type<string[]>().notNull().default([]),
    /** True when the web search was skipped: two Known Videos passed and one closes. `searchedFor` is then empty. */
    searchSkipped: boolean("search_skipped").notNull().default(false),
    /** Every Known Video the run checked and whether it passed. A failure is skipped on later runs for the same target hash. */
    knownChecked: jsonb("known_checked").$type<KnownCheck[]>().notNull().default([]),
    checked: integer("checked").notNull().default(0),
    model: text("model"),
    /** True while the run is still checking videos; its candidates are saved as they pass. Null once finished. */
    inProgress: boolean("in_progress"),
    createdAt: createdAt(),
  },
  (t) => [index("gap_finds_outcome_gap").on(t.outcomeId, t.gapId, t.createdAt), index("gap_finds_attachment_gap").on(t.attachmentId, t.gapId)],
);

/** Resource Candidates offered to an Exploration Pocket or a Repair Activity, and Route stops' go-deeper videos a learner added. Of the finder's, only ones that passed the check are stored. */
export const resourceCandidates = broadly.table(
  "resource_candidates",
  {
    id: text("id").primaryKey(),
    findId: text("find_id")
      .notNull()
      .references(() => gapFinds.id, { onDelete: "cascade" }),
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    attachmentId: text("attachment_id").references(() => attachments.id, { onDelete: "cascade" }),
    gapId: text("gap_id").notNull(),
    repairId: text("repair_id").references(() => repairs.id, { onDelete: "cascade" }),
    gapTargetHash: text("gap_target_hash").notNull(),
    externalId: text("external_id").notNull(),
    /** Where it came from: the Gap-Closing Finder, or a Route stop's go deeper. Never shown to learners. */
    origin: text("origin").$type<CandidateOrigin>().notNull().default("gap"),
    status: text("status").$type<CandidateStatus>().notNull().default("offered"),
    candidate: jsonb("candidate").$type<ResourceCandidate>().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("resource_candidates_outcome_gap").on(t.outcomeId, t.gapId)],
);

/**
 * Repair Activities: suspected misconceptions the learner accepted alongside an
 * Evidence Assessment, kept open until a re-check shows the node or the learner
 * says they've cleared it up.
 */
export const repairs = broadly.table(
  "repairs",
  {
    id: text("id").primaryKey(),
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    evidenceId: text("evidence_id").references(() => evidence.id, { onDelete: "set null" }),
    nodeId: text("node_id"),
    /** The suspected belief, stated neutrally. Never shown as "you were wrong". */
    belief: text("belief").notNull(),
    /** The positive activity that would revise it. */
    activity: text("activity").notNull(),
    status: text("status").$type<RepairStatus>().notNull().default("open"),
    clearedBy: text("cleared_by").$type<RepairClearedBy>(),
    clearedAt: timestamp("cleared_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("repairs_outcome").on(t.outcomeId, t.status)],
);

/**
 * Follow-up Challenges: once the learner accepts a node as demonstrated, a few
 * rounds of revisiting it in a new situation, each due a while after the last.
 * The transfer challenge is generated once, when the learner first opens it.
 */
export const followUps = broadly.table(
  "follow_ups",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    nodeId: text("node_id").notNull(),
    round: integer("round").notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    challenge: jsonb("challenge").$type<Challenge>(),
    status: text("status").$type<FollowUpStatus>().notNull().default("scheduled"),
    /** The accepted read that finished this round. */
    evidenceId: text("evidence_id").references(() => evidence.id, { onDelete: "set null" }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("follow_ups_node_round").on(t.outcomeId, t.nodeId, t.round), index("follow_ups_due").on(t.learnerId, t.status, t.dueAt)],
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

/**
 * Learner Context: what the learner has told Broadly about themselves, in their
 * own words, raw. At most one per learner; clearing it deletes the row.
 * `additions` remembers each line Broadly appended that is still in the text,
 * so it can be listed and undone exactly (the text stays one plain document).
 */
export const learnerContext = broadly.table("learner_context", {
  learnerId: text("learner_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  autoAdd: boolean("auto_add").notNull().default(false),
  additions: jsonb("additions").$type<ContextAddition[]>().notNull().default([]),
  updatedAt: updatedAt(),
});

/**
 * One Gemini request and what it used. Owners' calls are recorded too. Cost is
 * never stored: `estimatedCostUsd` in `lib/learning/cost.ts` derives it from
 * the dated price table and `createdAt`. Only the metered kinds
 * (`METERED_KINDS` in `lib/learning/budget.ts`) draw from the daily dollar pool.
 * `learnerId` is null only on `common-ground` rows: Common Ground's rebuild
 * calls belong to no learner and draw from no pool.
 */
export const aiUsage = broadly.table(
  "ai_usage",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id").references(() => user.id, { onDelete: "cascade" }),
    kind: text("kind").$type<AiCallKind>().notNull(),
    /** The Gemini model id; null on rows from before usage was recorded. */
    model: text("model"),
    /** All input tokens, cached ones included. */
    inputTokens: integer("input_tokens").notNull().default(0),
    /** The part of `inputTokens` read from the implicit cache. */
    cachedInputTokens: integer("cached_input_tokens").notNull().default(0),
    /** Output tokens, thinking included. */
    outputTokens: integer("output_tokens").notNull().default(0),
    searchQueries: integer("search_queries").notNull().default(0),
    /**
     * Wall-clock milliseconds the model call took (to the end of the stream,
     * for a streamed one), summed when a request's row adds up several calls.
     * Null where it wasn't timed, and on rows from before latency was recorded.
     */
    latencyMs: integer("latency_ms"),
    /** The Untangle or Practice Session the call belongs to, when there is one. */
    sessionId: text("session_id"),
    createdAt: createdAt(),
  },
  (t) => [index("ai_usage_learner_created").on(t.learnerId, t.createdAt)],
);

/**
 * One section of thinking out loud: the seconds granted when listening began,
 * and the seconds charged once it was filed. Speaking keeps its own daily
 * allowance (`lib/learning/speaking.ts`), outside the dollar pool. Audio is
 * never stored, here or anywhere.
 */
export const speakingUsage = broadly.table(
  "speaking_usage",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** How the words came back: the live socket, or the file transcriber after live failed. */
    mode: text("mode").$type<"live" | "file">().notNull(),
    grantSeconds: integer("grant_seconds").notNull(),
    /** The terms this section listens for, so the fallback transcriber hears the same words. */
    vocabulary: jsonb("vocabulary").$type<string[]>().notNull().default([]),
    /** Null until filed; an unfiled section is charged its time passed, up to its grant. */
    seconds: integer("seconds"),
    filedAt: timestamp("filed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("speaking_usage_learner_created").on(t.learnerId, t.createdAt)],
);

/**
 * Alerts for the owner, not tied to any learner (no learner ids). `key`
 * dedupes: one alert per kind per key, e.g. `spend` once per UTC day.
 */
export const ownerAlerts = broadly.table(
  "owner_alerts",
  {
    id: text("id").primaryKey(),
    kind: text("kind").$type<"spend" | (string & {})>().notNull(),
    key: text("key").notNull(),
    message: text("message").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("owner_alerts_kind_key").on(t.kind, t.key)],
);

// ---------------------------------------------------------------------------
// The one Learning Map per learner (written by `lib/learning/learner-map.ts`)
// ---------------------------------------------------------------------------

/**
 * A Concept on the learner's one map. Holds only what is true everywhere;
 * how it matters to an outcome lives on `outcome_concepts`. `key` is the
 * learner-scoped arrival key (the slug it arrived with); never rewritten.
 */
export const learnerConcepts = broadly.table(
  "learner_concepts",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    label: text("label").notNull(),
    /** Neutral statement; null when only outcome-framed wording was known. */
    definition: text("definition"),
    source: jsonb("source").$type<ConceptSource>().notNull(),
    /** Label and definition embedded for Same Idea checks; ranked per learner in code (no vector store). */
    embedding: real("embedding").array(),
    /** The model that made `embedding`; another model's embeddings don't compare. */
    embeddingModel: text("embedding_model"),
    /** When a checkpoint judged this concept's nearest matches. Null while provisional: the checkpoint's to-do list. */
    identityCheckedAt: timestamp("identity_checked_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("learner_concepts_learner_key").on(t.learnerId, t.key)],
);

/** A Fact: one true statement under a concept. */
export const learnerFacts = broadly.table(
  "learner_facts",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    conceptId: text("concept_id")
      .notNull()
      .references(() => learnerConcepts.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    statement: text("statement").notNull(),
    source: jsonb("source").$type<MapRecordSource>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("learner_facts_learner_key").on(t.learnerId, t.key), index("learner_facts_concept").on(t.conceptId)],
);

/** A reasoning chain: premises ⇒ conclusion, over Facts. */
export const factChains = broadly.table(
  "fact_chains",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    conclusionFactId: text("conclusion_fact_id")
      .notNull()
      .references(() => learnerFacts.id, { onDelete: "cascade" }),
    premiseFactIds: jsonb("premise_fact_ids").$type<string[]>().notNull(),
    source: jsonb("source").$type<MapRecordSource>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("fact_chains_learner").on(t.learnerId)],
);

/** Prerequisite and part-of edges between concepts. `supports` is not stored. */
export const conceptEdges = broadly.table(
  "concept_edges",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    fromConceptId: text("from_concept_id")
      .notNull()
      .references(() => learnerConcepts.id, { onDelete: "cascade" }),
    toConceptId: text("to_concept_id")
      .notNull()
      .references(() => learnerConcepts.id, { onDelete: "cascade" }),
    type: text("type").$type<ConceptEdgeType>().notNull(),
    source: jsonb("source").$type<MapRecordSource>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("concept_edges_learner_from_to_type").on(t.learnerId, t.fromConceptId, t.toConceptId, t.type)],
);

/** Same Idea aliases, resolved on read: `aliasId` reads as `canonicalId`. Deleting the row undoes the merge. */
export const mapAliases = broadly.table(
  "map_aliases",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    kind: text("kind").$type<"concept" | "fact">().notNull(),
    aliasId: text("alias_id").notNull(),
    canonicalId: text("canonical_id").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("map_aliases_learner_alias").on(t.learnerId, t.kind, t.aliasId)],
);

/** Append-only log of Same Idea verdicts. The learner's verdict overrides the model's. */
export const mapIdentityVerdicts = broadly.table(
  "map_identity_verdicts",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    kind: text("kind").$type<"concept" | "fact">().notNull(),
    aId: text("a_id").notNull(),
    bId: text("b_id").notNull(),
    verdict: text("verdict").$type<"same" | "different" | "unsure">().notNull(),
    by: text("by").$type<"model" | "learner">().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("map_identity_verdicts_pair").on(t.learnerId, t.aId, t.bId)],
);

/**
 * Shared fixes: the overlay beside a video's shared understanding. One row
 * per pair of the video's shared concept ids (slugs, sorted), counting the
 * learners whose latest word on the pair was Same idea or Not the same.
 * Holds no learner ids. `fix` is set while enough learners agree (see
 * `lib/learning/shared-fixes.ts`); later learners are offered it to confirm.
 */
export const sharedFixes = broadly.table(
  "shared_fixes",
  {
    id: text("id").primaryKey(),
    externalId: text("external_id").notNull(),
    aSlug: text("a_slug").notNull(),
    bSlug: text("b_slug").notNull(),
    same: integer("same").notNull().default(0),
    different: integer("different").notNull().default(0),
    fix: text("fix").$type<"same" | "different">(),
    fixedAt: timestamp("fixed_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("shared_fixes_pair").on(t.externalId, t.aSlug, t.bSlug)],
);

// ---------------------------------------------------------------------------
// Common Ground (docs/adr/0001-common-ground.md, `lib/learning/common-ground-store.ts`)
// Built only from video understandings: no learner ids anywhere.
// ---------------------------------------------------------------------------

/**
 * One row per video concept, keyed `(externalId, slug)`, from the video's
 * earliest ready understanding. Upserted by every rebuild and never deleted,
 * so the Known Video evidence (`tried`, `passed`) survives rebuilds. The
 * embedding is the Same Idea text (`sameIdeaEmbeddingText`) and is only ever
 * compared with rows of the same `embeddingModel`. `commonIdea` is the
 * centre's key (`externalId/slug`) or null; Common Idea ids are not stable
 * across rebuilds, so nothing outside Common Ground may hold one.
 */
export const commonGroundConcepts = broadly.table(
  "common_ground_concepts",
  {
    id: text("id").primaryKey(),
    externalId: text("external_id").notNull(),
    slug: text("slug").notNull(),
    label: text("label").notNull(),
    description: text("description").notNull(),
    role: text("role").$type<"core" | "supporting" | "assumed">().notNull(),
    /** Hash of the embedded text: a change re-embeds the row and re-judges its pairs. */
    textHash: text("text_hash").notNull(),
    embedding: vector("embedding", { dimensions: 768 }),
    embeddingModel: text("embedding_model"),
    commonIdea: text("common_idea"),
    flag: text("flag").$type<"far-from-centre" | "two-centres" | "grew">(),
    /** Known Video checks made for this concept, and how many passed. */
    tried: integer("tried").notNull().default(0),
    passed: integer("passed").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("common_ground_concepts_key").on(t.externalId, t.slug), index("common_ground_concepts_idea").on(t.commonIdea)],
);

/**
 * Append-only: one row per judgement of a pair of video concept keys
 * (`externalId/slug`, sorted so `aKey < bKey`). The owner's newest row for a
 * pair wins over any model row and survives every rebuild. A model row is
 * reused only while `pairHash`, `judgeModel` and `promptVersion` all match.
 */
export const commonGroundVerdicts = broadly.table(
  "common_ground_verdicts",
  {
    id: text("id").primaryKey(),
    aKey: text("a_key").notNull(),
    bKey: text("b_key").notNull(),
    /** Hash of both concepts' label and description when judged. */
    pairHash: text("pair_hash").notNull(),
    judgeModel: text("judge_model"),
    promptVersion: text("prompt_version"),
    verdict: text("verdict").$type<"same" | "different" | "unsure">().notNull(),
    grain: text("grain").$type<"same" | "a-narrower" | "b-narrower">().notNull(),
    by: text("by").$type<"model" | "owner">().notNull(),
    /** The owner's one-line reason; null on model rows. */
    reason: text("reason"),
    createdAt: createdAt(),
  },
  (t) => [index("common_ground_verdicts_pair").on(t.aKey, t.bKey)],
);

/** One row per rebuild: its counts, and the lease that keeps rebuilds from overlapping (heartbeat). */
export const commonGroundRebuilds = broadly.table("common_ground_rebuilds", {
  id: text("id").primaryKey(),
  /** The seed's rebuild judges with no pair limit, and never flags growth. */
  seed: boolean("seed").notNull().default(false),
  status: text("status").$type<"running" | "finished" | "failed">().notNull().default("running"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  heartbeatAt: timestamp("heartbeat_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  concepts: integer("concepts").notNull().default(0),
  commonIdeas: integer("common_ideas").notNull().default(0),
  flagged: integer("flagged").notNull().default(0),
  pairsJudged: integer("pairs_judged").notNull().default(0),
  pairsLeft: integer("pairs_left").notNull().default(0),
  error: text("error"),
});

/** An outcome's region of the map: the link carries role, coverage and outcome-framed wording. */
export const outcomeConcepts = broadly.table(
  "outcome_concepts",
  {
    id: text("id").primaryKey(),
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    conceptId: text("concept_id")
      .notNull()
      .references(() => learnerConcepts.id, { onDelete: "cascade" }),
    role: text("role").$type<LinkRole>().notNull(),
    coverage: text("coverage").$type<LinkCoverage>().notNull(),
    wording: text("wording").notNull(),
    bloom: text("bloom").$type<BloomLevel>().notNull(),
    /** The attachment whose plan last shaped this link. */
    attachmentId: text("attachment_id").references(() => attachments.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("outcome_concepts_outcome_concept").on(t.outcomeId, t.conceptId), index("outcome_concepts_concept").on(t.conceptId)],
);

/** Watching a segment marks its concepts watched. It never sets Progress State. */
export const watchedMarks = broadly.table(
  "watched_marks",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    conceptId: text("concept_id")
      .notNull()
      .references(() => learnerConcepts.id, { onDelete: "cascade" }),
    resourceId: text("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    segmentIndex: integer("segment_index").notNull(),
    watchedAt: timestamp("watched_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("watched_marks_learner_concept_segment").on(t.learnerId, t.conceptId, t.resourceId, t.segmentIndex)],
);

/**
 * Progress State, per concept per learner: the current accepted state (so a
 * reopen lowers it). Moved only by the learner accepting an offer. Replaces
 * the Concept Ledger once the cutover runs.
 */
export const progressStates = broadly.table(
  "progress_states",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    conceptId: text("concept_id")
      .notNull()
      .references(() => learnerConcepts.id, { onDelete: "cascade" }),
    state: text("state").$type<ProgressState>().notNull(),
    evidenceIds: jsonb("evidence_ids").$type<string[]>().notNull().default([]),
    /** The outcome the learner accepted this state in, if any. */
    outcomeId: text("outcome_id").references(() => outcomes.id, { onDelete: "set null" }),
    /** The latest Follow-up round a demonstrated concept held up at. */
    heldUp: jsonb("held_up").$type<{ round: number; at: string }>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("progress_states_learner_concept").on(t.learnerId, t.conceptId)],
);

/**
 * When a Fact next comes back for practice: one per Fact. `round` is the
 * spacing step it is waiting on. The cutover fills it from Follow-up rounds.
 */
export const factDueDates = broadly.table(
  "fact_due_dates",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    factId: text("fact_id")
      .notNull()
      .references(() => learnerFacts.id, { onDelete: "cascade" }),
    round: integer("round").notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    source: jsonb("source").$type<MapRecordSource>().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("fact_due_dates_learner_fact").on(t.learnerId, t.factId), index("fact_due_dates_due").on(t.learnerId, t.dueAt)],
);

// ---------------------------------------------------------------------------
// Untangle: teaching with no video (engine: `lib/learning/untangle.ts`)
// ---------------------------------------------------------------------------

/**
 * One Untangle per outcome: the engine's state as one typed document, so a
 * cold resume reads exactly what a warm session held. `rev` guards against two
 * tabs moving the same session at once.
 */
export const untangles = broadly.table(
  "untangles",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    outcomeId: text("outcome_id")
      .notNull()
      .references(() => outcomes.id, { onDelete: "cascade" }),
    state: jsonb("state").$type<UntangleState>().notNull(),
    status: text("status").$type<UntangleState["status"]>().notNull(),
    rev: integer("rev").notNull().default(0),
    /** What the learner has typed but not sent, for the step in hand. Kept apart from `rev`, so a draft never races a step. */
    drafts: jsonb("drafts").$type<UntangleDrafts>(),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("untangles_learner").on(t.learnerId), index("untangles_outcome").on(t.outcomeId)],
);

/**
 * A learner's Report a problem on an Untangle step's check or teaching. Never
 * changes a verdict; kept so the owner can find faulty questions later. The
 * snapshot is the check's question and options as shown when reported.
 */
export const problemReports = broadly.table(
  "problem_reports",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    untangleId: text("untangle_id")
      .notNull()
      .references(() => untangles.id, { onDelete: "cascade" }),
    stepIndex: integer("step_index").notNull(),
    about: text("about").$type<ProblemAbout>().notNull(),
    reason: text("reason").$type<ProblemReason>().notNull(),
    note: text("note"),
    snapshot: jsonb("snapshot").$type<{ question: string; options: string[] | null }>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("problem_reports_untangle").on(t.untangleId), index("problem_reports_reason").on(t.reason)],
);

/**
 * A Practice Session: the engine's state (see lib/learning/practice.ts), with
 * the same `rev` guard as an Untangle. Its answers write `fact_evidence`.
 */
export const practiceSessions = broadly.table(
  "practice_sessions",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Null on a Desk session, which crosses outcomes. */
    outcomeId: text("outcome_id").references(() => outcomes.id, { onDelete: "cascade" }),
    state: jsonb("state").$type<PracticeState>().notNull(),
    status: text("status").$type<PracticeState["status"]>().notNull(),
    rev: integer("rev").notNull().default(0),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("practice_sessions_learner").on(t.learnerId), index("practice_sessions_outcome").on(t.outcomeId)],
);

/**
 * Evidence per Fact, written by every check (and, later, every practice and
 * Edge Finding answer). Never moves Progress State by itself.
 */
/**
 * The learner's own one-sentence definition of a concept (a Nutshell). Apart
 * from `learner_concepts.definition`, which stays Broadly's wording, so
 * regenerating the map never touches it. Same Idea resolves on read, so both
 * rows of a merge are kept and its undo brings each back. Removing is soft.
 */
export const conceptNutshells = broadly.table(
  "concept_nutshells",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    conceptId: text("concept_id")
      .notNull()
      .references(() => learnerConcepts.id, { onDelete: "cascade" }),
    /** At most 300 characters, held by the server (`NUTSHELL_MAX_CHARS`). */
    text: text("text").notNull(),
    /** Where it was kept; stays through edits. Outlives the session, so a deleted outcome leaves the sentence. */
    practiceSessionId: text("practice_session_id").references(() => practiceSessions.id, { onDelete: "set null" }),
    /** Set while removed. It reads as no Nutshell, and can be brought back. */
    removedAt: timestamp("removed_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("concept_nutshells_learner_concept").on(t.learnerId, t.conceptId)],
);

export const factEvidence = broadly.table(
  "fact_evidence",
  {
    id: text("id").primaryKey(),
    learnerId: text("learner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    factId: text("fact_id")
      .notNull()
      .references(() => learnerFacts.id, { onDelete: "cascade" }),
    outcomeId: text("outcome_id").references(() => outcomes.id, { onDelete: "set null" }),
    /** The session that wrote it (an Untangle's or a Practice Session's id). */
    sessionId: text("session_id"),
    mode: text("mode").$type<FactEvidence["mode"]>().notNull(),
    verdict: text("verdict").$type<Verdict>().notNull(),
    gut: text("gut").$type<Gut>(),
    hintRung: integer("hint_rung").notNull().default(0),
    recent: boolean("recent").notNull(),
    cameToMindUnprompted: boolean("came_to_mind_unprompted").notNull(),
    /** Answered on Straight to practice, before anything was taught. */
    coldStart: boolean("cold_start").notNull().default(false),
    /** An Edge Finding answer: it locates the edge and never counts toward the Demonstrated bar or practice modes. */
    diagnostic: boolean("diagnostic").notNull().default(false),
    misconception: text("misconception"),
    /** The angle an Untangle taught the Fact from before this check (null on a first teaching and outside Untangles), so a re-teach never repeats one, across sessions. */
    angle: text("angle").$type<TeachingAngle>(),
    /** The learner chose Move on anyway before the Fact landed. Written with verdict "edge"; the learner model reads it as shaky, never as a check. */
    movedOn: boolean("moved_on").notNull().default(false),
    /** The text of the option picked; null for "I don't know", an own-words answer, and evidence from before options. */
    pickedOption: text("picked_option"),
    /** The wrong idea this answer recorded (a picked option's tag, confirmed); null when none was recorded. */
    wrongIdea: text("wrong_idea"),
    /** How the check was answered: "options" or "own-words"; null on evidence from before options. */
    answered: text("answered").$type<EvidenceAnswered>(),
    createdAt: createdAt(),
  },
  (t) => [index("fact_evidence_learner_fact").on(t.learnerId, t.factId), index("fact_evidence_session").on(t.sessionId)],
);

/**
 * How the learner likes to look at their whole map: the lens and the tuning
 * drawer. A view preference, one row per learner; it never touches map data.
 * Read through `readMapView`, so a stale shape falls back to defaults.
 */
export const mapViewPreferences = broadly.table("map_view_preferences", {
  learnerId: text("learner_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  lens: text("lens").$type<MapLens>().notNull().default("pillars"),
  settings: jsonb("settings").$type<MapViewSettings>().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export type Resource = typeof resources.$inferSelect;
export type Outcome = typeof outcomes.$inferSelect;
export type Attachment = typeof attachments.$inferSelect;
export type Evidence = typeof evidence.$inferSelect;
export type ConceptLedgerRow = typeof conceptLedger.$inferSelect;
export type GapFind = typeof gapFinds.$inferSelect;
export type CommonGroundConceptRow = typeof commonGroundConcepts.$inferSelect;
export type ResourceCandidateRow = typeof resourceCandidates.$inferSelect;
export type Repair = typeof repairs.$inferSelect;
export type FollowUp = typeof followUps.$inferSelect;

# Broadly Architecture Blueprint

Broadly Learning is an event-driven learning workflow platform. The learner experience should feel immediate and simple, while the durable backend records learner actions, AI task results, workflow decisions, evidence, and progress as traceable learning events and projections.

## Architecture Principles

- The **Learning Map** is learner-progress-first, not resource-first.
- The platform is **event-driven**, but the UI uses optimistic command state so learner actions feel instant.
- Postgres is the operational source of truth for events, projections, outbox records, AI task runs, learner evidence, and signals.
- AI behavior is treated as code: prompts, schemas, examples, and eval fixtures live in Git.
- Phoenix receives OpenTelemetry traces for observability and eval debugging, but does not own product state.
- Raw learner evidence stays private by default; reusable learning intelligence is derived through redaction or abstraction.
- Apps are delivery mechanisms; domain language and workflow rules live in shared packages.

## Runtime Topology

```text
Learner Browser
  -> Next.js app
       - learner UI
       - command endpoints / server actions
       - projection reads
       - optimistic UI reconciliation
  -> Postgres
       - commands/events/projections/outbox/task runs
  -> Dedicated Bun workers
       - outbox claiming
       - learning workflow orchestration
       - AI task execution
       - ontology enrichment
       - eval and telemetry jobs
  -> Phoenix
       - OpenTelemetry traces and eval telemetry
```

Next.js accepts commands and reads projections. Dedicated Bun workers own durable workflow execution. Long-running orchestration must not be hidden inside request/response handlers.

## Commands, Events, And Projections

Commands express learner intent:

- `ImportLearningResource`
- `SelectPrimaryOutcome`
- `CompleteLearnerCalibration`
- `RefineOutcome`
- `SubmitLearningEvidence`
- `AcceptProgressUpdate`
- `ConfirmMapRefinement`

Events record durable facts:

- `LearningResourceImported`
- `OutcomeCandidatesGenerated`
- `PrimaryOutcomeSelected`
- `LearnerCalibrationCompleted`
- `ResourceFitComputed`
- `LearningQueueUpdated`
- `LearningEvidenceSubmitted`
- `EvidenceAssessed`
- `ProgressUpdateProposed`
- `ProgressUpdateAccepted`

Projections serve UI reads:

- Learning resource projection
- Outcome selection projection
- Resource fit projection
- Learning queue projection
- Learning map projection
- Evidence and assessment projection

Every projection snapshot must include a monotonic version. The UI must ignore stale snapshots and rollback optimistic state when commands are rejected.

## Transaction And Outbox Rules

Workflow state changes must write these in one Postgres transaction:

- learning event
- current projection update
- outbox message

Bun workers claim outbox messages, execute workflow steps, and enqueue follow-up work through the same transactional pattern. A separate broker can be introduced later only when Postgres outbox throughput or latency becomes a proven constraint.

## AI Task Architecture

Workflows call named AI tasks through an AI Task Runner. They do not call raw model APIs directly.

```text
Workflow step
  -> AI Task Runner
       - prompt version
       - schema version
       - model/provider config
       - structured validation
       - retries/timeouts
       - cost and latency logging
       - rationale/confidence extraction
       - OpenTelemetry spans
  -> structured result
```

Prompt and schema source of truth:

```text
packages/ai-tasks/src/tasks/<task-name>/
  prompt.md
  schema.ts
  examples.json
  evals.json
```

Runtime task records:

```text
ai_task_runs
  task_name
  task_version
  prompt_version
  schema_version
  model
  input_hash
  output_json
  validation_status
  cost
  latency
  trace_id
```

AI task failures are first-class workflow outcomes: provider, schema, quality, safety/privacy, staleness, or user-corrected.

## Learning Workflow

The first learning loop uses deterministic workflow rails with bounded AI judgment:

1. Resource understanding
2. Outcome candidate generation
3. Outcome-centered mapping
4. Evidence design
5. Evidence assessment

Deterministic workflow code owns lifecycle, command validation, persistence, retries, transaction boundaries, schema validation, privacy checks, and projection updates. AI tasks own bounded judgment such as ontology drafting, gap reasoning, segment fit, evidence prompt design, and misconception detection.

## Ontology And Learning Map

Ontology slices and learning maps use typed node and edge tables in Postgres for v1.

```text
ontology_nodes
  id
  workspace_id
  type
  label
  description
  metadata_json

ontology_edges
  id
  workspace_id
  from_node_id
  to_node_id
  relationship_type
  rationale
  confidence_signal
  evidence_refs
  metadata_json
```

Supported relationship types include:

- prerequisite
- part-of
- adjacent-to
- supports
- leaves-gap
- proves
- next-level

The learner session may generate a just-enough provisional ontology slice synchronously for visible value. Durable normalization, deduplication, confidence refinement, misconception-pattern linking, and projection updates run asynchronously in workers.

## Frontend State Strategy

The UI treats events and projections as durable truth, while optimistic state is perceived truth until confirmed.

```text
User action
  -> optimistic UI update
  -> command sent to backend
  -> command ack with projection version
  -> brief polling for updated projection
  -> reconcile confirmed state
```

Guardrails:

- rejected commands rollback optimistic state with learner-friendly recovery
- stale projection versions are ignored
- pending states are gentle and specific
- SSE is the preferred first live-update mechanism for post-command projection changes
- polling remains the fallback and compatibility path
- WebSockets stay out of scope unless bidirectional realtime interaction becomes necessary

## Privacy And Tenancy

The platform is multi-tenant-ready from the start, while v1 product scope is a single private learner workspace.

Every command and projection read must be scoped by:

- learner identity
- workspace identity
- session identity
- actor type

Privacy layers:

- private learner work: raw notes, essays, conversations, artifacts, identity-linked maps
- derived learner state: outcomes, gaps, progress states, assessments, misconceptions
- reusable learning intelligence: anonymized or abstracted misconception patterns, gap patterns, repair effectiveness, outcome phrasing, and eval examples

Raw learner evidence is not reusable learning intelligence by default.

## Observability And Evals

Instrumentation is OpenTelemetry-first. Phoenix is the initial AI observability and eval backend.

Trace metadata should prefer:

- IDs
- hashes
- task versions
- prompt and schema versions
- redacted snippets
- costs
- latency
- rationales
- confidence signals
- eval metadata

Traces must avoid raw learner evidence by default.

Guidance improvement loops optimize for progress signals, not raw engagement.

Strong progress signals include:

- selected/refined outcomes
- relevant/irrelevant gap markings
- completed evidence
- accepted repair activities
- accepted or rejected progress updates
- demonstrated progress after guidance

Weak signals such as clicks, opens, and watch time can provide context but must not drive optimization by themselves.

## Module Boundaries

```text
apps/web
  Next.js learner UI, command/read endpoints

apps/worker
  Bun worker entrypoints, outbox claiming, workflow execution

packages/domain
  domain types, command names, event names, progress states, relationship types

packages/db
  migrations, typed database access, transactions, repositories

packages/workflows
  learning workflow orchestrator and workflow step definitions

packages/ai-tasks
  task contracts, prompt versions, schemas, fixtures, task runner adapter

packages/observability
  OpenTelemetry setup, Phoenix export, trace helpers

packages/evals
  fixture eval runner, quality checks, regression tests

packages/ui
  shared UI components when useful
```

Dependency direction:

```text
apps -> packages
workflows -> domain, db, ai-tasks, observability
ai-tasks -> domain, observability
db -> domain
domain -> no app/db/AI/observability dependencies
```

The `packages/domain` package is the sacred core. It must stay free of framework, database, AI provider, and observability dependencies.

## Deferred Decisions

These decisions should be made through implementation ADRs when the relevant issue begins:

- concrete auth provider
- concrete ORM/query builder
- concrete deployment target
- production dependency choices (excluding AI task runner SDK — see ADR 0026)
- whether and when to add a separate broker
- whether and when to add a graph database or vector store

For the issue-facing stack summary, see [Stack Freeze](./stack-freeze.md).

## Decision References

- [ADR 0001: Resource-agnostic learning core](../adr/0001-resource-agnostic-learning-core.md)
- [ADR 0002: Typed AI-generated ontology slices](../adr/0002-typed-ai-generated-ontology-slices.md)
- [ADR 0003: Optimize guidance for progress signals](../adr/0003-optimize-guidance-for-progress-signals.md)
- [ADR 0004: Event-driven learning workflow architecture](../adr/0004-event-driven-learning-workflow-architecture.md)
- [ADR 0005: Optimistic command state with versioned projections](../adr/0005-optimistic-command-state-with-versioned-projections.md)
- [ADR 0006: Pragmatic event log with transactional outbox](../adr/0006-pragmatic-event-log-with-transactional-outbox.md)
- [ADR 0007: Postgres as primary operational store](../adr/0007-postgres-primary-operational-store.md)
- [ADR 0008: Postgres typed ontology graph with async enrichment](../adr/0008-postgres-typed-ontology-graph-with-async-enrichment.md)
- [ADR 0009: Backend-owned learning workflow orchestration](../adr/0009-backend-owned-learning-workflow-orchestration.md)
- [ADR 0010: Hybrid deterministic workflow with bounded AI judgment](../adr/0010-hybrid-deterministic-workflow-with-bounded-ai-judgment.md)
- [ADR 0011: AI task runner abstraction](../adr/0011-ai-task-runner-abstraction.md)
- [ADR 0012: OpenTelemetry-first AI observability](../adr/0012-opentelemetry-first-ai-observability.md)
- [ADR 0013: Git, Postgres, and Phoenix for AI task architecture](../adr/0013-git-postgres-phoenix-ai-task-architecture.md)
- [ADR 0014: First-class AI task failures](../adr/0014-first-class-ai-task-failures.md)
- [ADR 0015: Approval gates for learner-owned meaning](../adr/0015-approval-gates-for-learner-owned-meaning.md)
- [ADR 0016: Privacy layer for learner evidence and reusable intelligence](../adr/0016-privacy-layer-for-learner-evidence-and-reusable-intelligence.md)
- [ADR 0017: Multi-tenant-ready data model](../adr/0017-multi-tenant-ready-data-model.md)
- [ADR 0018: TypeScript-first operational platform](../adr/0018-typescript-first-operational-platform.md)
- [ADR 0019: Next.js app with dedicated Bun workers](../adr/0019-nextjs-app-with-dedicated-bun-workers.md)
- [ADR 0020: Postgres outbox as worker queue](../adr/0020-postgres-outbox-as-worker-queue.md)
- [ADR 0021: Polling-first versioned projection updates](../adr/0021-polling-first-versioned-projection-updates.md)
- [ADR 0022: Simple authenticated learner workspace](../adr/0022-simple-authenticated-learner-workspace.md)
- [ADR 0023: Auth context boundary before provider choice](../adr/0023-auth-context-boundary-before-provider-choice.md)
- [ADR 0024: Typed Postgres access with reviewed migrations](../adr/0024-typed-postgres-access-with-reviewed-migrations.md)
- [ADR 0025: Clean monorepo module boundaries](../adr/0025-clean-monorepo-module-boundaries.md)
- [ADR 0026: Vercel AI SDK for AI task runner implementation](../adr/0026-vercel-ai-sdk-for-task-runner.md)
- [ADR 0027: Neon as managed Postgres provider](../adr/0027-neon-managed-postgres-provider.md)
- [ADR 0028: Better Auth behind AuthContext](../adr/0028-better-auth-provider-behind-auth-context.md)
- [ADR 0029: Drizzle for typed Postgres access](../adr/0029-drizzle-for-typed-postgres-access.md)
- [ADR 0030: Vercel for web deployment](../adr/0030-vercel-for-web-deployment.md)
- [ADR 0031: Next streaming and SSE-first projection updates](../adr/0031-next-streaming-and-sse-first-projection-updates.md)
- [ADR 0032: Gemini 3 Flash as default AI model](../adr/0032-gemini-3-flash-default-ai-model.md)
- [ADR 0033: Vercel AI Gateway for production AI routing](../adr/0033-vercel-ai-gateway-for-production-ai-routing.md)
- [ADR 0034: PostHog for product analytics](../adr/0034-posthog-for-product-analytics.md)

# Stack Freeze

This document records the stack decisions that are already made for Broadly Learning and the decisions that are intentionally still open. Use it when creating, refining, or picking up issues so implementation work follows the agreed architecture instead of re-deciding the stack issue by issue.

Sources: `docs/architecture/blueprint.md`, `docs/architecture/dependency-rules.md`, ADRs `0001` through `0034`, root package manifests, and current source imports. Last reviewed: 2026-05-25.

## Decided Stack

### Runtime, Language, And Package Management

- Primary implementation language: TypeScript.
- Runtime and package manager: Bun, with root `packageManager` set to `bun@1.2.0`.
- Workspace layout: Bun workspaces under `apps/*` and `packages/*`.
- Test runner: Vitest.
- TypeScript posture: strict TypeScript with `NodeNext`, `ES2022`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `isolatedModules`, declarations, and composite builds.
- Python is not part of the first operational stack. It may be introduced later for offline evals, notebooks, ontology analysis, batch enrichment, or ML experiments when justified.

### Applications

- `apps/web`: Next.js learner-facing product app.
- `apps/web` deployment target: Vercel.
- `apps/worker`: dedicated Bun worker app for long-running learning workflows.
- `apps/worker` deployment target: not decided.
- `apps/worker` deployment shape: host-agnostic always-on Bun-capable process.
- Worker host requirements: private environment variables, Neon connectivity, deploy logs, restart policy, and one-command or manual deploy support.
- Worker logic must not be implemented as Vercel functions, cron-only jobs, or Next.js route handlers.
- Next.js route handlers and server actions may accept commands and read projections.
- Durable workflow orchestration, retries, outbox processing, AI task execution, async ontology enrichment, eval jobs, and telemetry jobs belong in Bun workers, not in request/response handlers.

### Frontend

- Web framework: Next.js App Router.
- UI runtime: React.
- Initial UI rendering should use Next.js and React streaming where it improves perceived responsiveness.
- Styling: Tailwind CSS 4 through `@tailwindcss/postcss`.
- Component base: shadcn-style components configured by `apps/web/components.json` with Radix primitives, CSS variables, and the `radix-lyra` style.
- Icons: lucide.
- Font: Geist Sans.
- Current import-source details: `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`, `lucide-react`, `geist`.

### Domain And Module Boundaries

- `packages/domain` is the dependency-free core for domain types, command names, event names, progress states, relationship types, and auth context types.
- Apps are delivery mechanisms at the edge.
- Import direction is `apps -> packages`.
- Shared package dependency direction:
  - `packages/workflows -> packages/domain`, `packages/db`, `packages/ai-tasks`, `packages/observability`
  - `packages/db -> packages/domain`
  - `packages/ai-tasks -> packages/domain`, `packages/observability`
  - `packages/observability -> packages/domain`
  - `packages/evals -> packages/domain`, `packages/ai-tasks`
  - `packages/ui` has no shared-package dependencies
  - `packages/domain` imports no app, database, AI, workflow, observability, UI, or framework code
- `packages/domain` has a test to enforce no external imports.

### Data And Persistence

- Primary operational datastore: Postgres.
- Managed Postgres provider for hosted environments: Neon.
- Local development may use local Postgres or a Neon branch.
- Application code should depend only on standard Postgres behavior unless a later ADR accepts Neon-specific coupling.
- Postgres owns learners, resources, outcomes, events, projections, ontology nodes and edges, queues, evidence, assessments, signals, outbox records, and AI task run records.
- No vector store, graph database, specialized search store, or analytics store is part of the first hosted version.
- Object storage is not part of the first hosted version.
- If uploaded files, images, PDFs, or large learner artifacts require object storage later, Cloudflare R2 is the preferred candidate and should be confirmed through an implementation ADR at that time.
- Resource metadata, transcript segments, ontology slices, gaps, evidence, assessments, and projections live in Postgres for the first hosted version.
- First version persistence pattern: pragmatic learning event log plus current-state projections, not full event sourcing.
- Workflow state changes must write the learning event, projection update, and outbox record in one Postgres transaction.
- Ontology slices and Learning Maps use typed node and edge tables in Postgres for v1.
- Migrations live in Git and must be reviewed and tested.
- Concrete Postgres access layer: Drizzle.
- Drizzle owns typed Postgres schema, migrations, and repository queries in `packages/db`.
- Better Auth uses its Drizzle adapter against the same Postgres database.
- Drizzle imports should stay behind `packages/db` or the auth boundary rather than leaking into `packages/domain`, workflows, AI tasks, or UI code.
- Database access should be centralized behind typed repositories or services.

### Workflow And Queueing

- Architecture style: event-driven learning workflow backbone.
- Command handlers express learner intent.
- Events record durable facts.
- Projections serve UI reads and include monotonic versions.
- Worker queue: Postgres transactional outbox for the first version.
- A separate broker is not part of the first hosted version.
- Broker work requires a later ADR backed by measured outbox throughput, latency, or operational pain.
- Workflow code owns lifecycle, command validation, persistence, retries, transaction boundaries, schema validation, privacy checks, projection updates, and eval hooks.

### AI Task Execution

- Workflows call named AI tasks through the AI Task Runner abstraction.
- Workflow code must not call raw model provider APIs directly.
- AI task contracts live in Git under `packages/ai-tasks`.
- AI behavior is reviewed as code: prompt versions, schema versions, fixtures, task contracts, and evals live in the repository.
- Concrete AI task library: Vercel AI SDK `ai` package.
- Production AI routing: Vercel AI Gateway.
- Default production AI model: Gemini 3 Flash.
- Canonical model id: `google/gemini-3-flash`.
- The task runner adapter is the only place that should import `ai` or `@ai-sdk/*`.
- Production calls should use gateway provider/model ids rather than provider SDK instances or provider API keys.
- Direct provider packages may remain only as local fallback or eval implementation details behind the AI Task Runner adapter.
- Other model providers may remain adapter-level fallback or eval options behind configuration, not permission for product code to depend on provider SDKs.
- AI task failures are first-class workflow outcomes: provider, schema, quality, safety/privacy, staleness, or user-corrected.

### Observability And Evals

- Instrumentation posture: OpenTelemetry-first.
- Initial AI observability and eval debugging backend: Arize Phoenix.
- Product analytics tool: PostHog.
- PostHog answers product usage, funnel, retention, and adoption questions.
- PostHog must not become the source of truth for Learning Maps, learner progress, evidence, AI task execution, or reusable learning intelligence.
- PostHog capture is limited to product-level events such as page views, signup or login completion, imports, outcome selection flow steps, evidence flow starts and completions, and retention or adoption funnels.
- Do not send raw transcript text, reflection notes, creation artifacts, evidence conversations, AI prompts, AI outputs, or learner-authored content to PostHog.
- Feature flags are not part of the first hosted version.
- Use environment variables for coarse operational switches until controlled rollout or experiments justify PostHog feature flags.
- Dedicated error tracking tool: not part of the first hosted version.
- Use Vercel logs for web runtime errors, worker host logs for worker errors, and OpenTelemetry/Phoenix for AI and workflow traces.
- Postgres remains the source of truth for learning events, projections, AI task runs, evidence, and learner signals.
- Phoenix receives derived traces and eval telemetry only.
- Trace metadata should prefer IDs, hashes, task versions, prompt and schema versions, redacted snippets, costs, latency, rationales, confidence signals, and eval metadata.
- Traces must avoid raw learner evidence by default.

### Auth, Tenancy, And Privacy

- The product requires real learner identity and workspace scoping from the first version.
- Code depends on an `AuthContext` boundary with learner identity, workspace identity, session identity, and actor type.
- Concrete auth provider: Better Auth.
- First hosted auth method: Google OAuth only.
- Any Google account may sign in and create a learner workspace.
- Successful Google OAuth login is treated as verified identity.
- Allowlists, email/password, magic links, passkeys, SSO, organizations, and role administration are deferred.
- Better Auth owns authentication concerns such as users, accounts, sessions, verification, and provider flows.
- Broadly maps the authenticated Better Auth user into domain records and `AuthContext`.
- Product code should depend on `AuthContext`, not Better Auth APIs.
- Projection reads and commands must be workspace-scoped.
- Data model separates private learner work, derived learner state, and reusable learning intelligence.
- Raw learner evidence stays private by default.
- Non-abstract reuse of raw learner work requires learner approval.

### Projection Updates

- First live-update strategy for post-command projection updates: Server-Sent Events.
- SSE should be implemented through Next.js route handlers if the hosted web environment supports the operational profile needed.
- Polling remains the fallback and compatibility path.
- Projection snapshots use monotonic versions so clients can reconcile optimistic state and ignore stale snapshots.
- WebSockets are not part of the decided stack.

### Resource Importing

- Core learning model is resource-agnostic.
- The first learning loop currently uses a YouTube importer and transcript requirement, but YouTube must remain source-specific behavior at the edge.
- Current importer details: YouTube oEmbed for baseline metadata, optional YouTube Data API enrichment through `YOUTUBE_API_KEY`, and `youtube-transcript` for transcript segments.

### Issue Tracking

- Issues and PRDs live in GitHub Issues for `manghat/boundless`.
- Issue operations use the `gh` CLI with `--repo manghat/boundless`.
- Triage labels use the default five-label vocabulary in `docs/agents/triage-labels.md`.

## Deferred Decisions

These are explicitly not frozen. Do not decide them accidentally inside an implementation issue.

- Concrete `apps/worker` deployment target.
- New production dependency choices, except the already-decided AI task runner SDK.
- Whether and when to add a separate message broker.
- Whether and when to add a graph database.
- Whether and when to add a vector store.
- Whether and when to add specialized warehouse, BI, or search stores beyond PostHog.
- Whether and when to add Cloudflare R2 or another object storage provider.
- Whether and when to add Sentry, PostHog error tracking, or another dedicated error tracking tool.
- Whether and when to add PostHog feature flags or another controlled rollout system.
- Whether and when to introduce Python for offline or ML workloads.

When one of these becomes necessary, create or update an implementation ADR before coding against the new stack choice.

## Issue Pickup Rules

- Before picking up or creating an issue, check this stack freeze, the architecture blueprint, dependency rules, and relevant ADRs.
- An issue must not introduce a deferred stack decision by implication. If the work needs one, the issue should say so explicitly and link the ADR to be created.
- Do not add a new production dependency without confirmation and a recorded decision.
- Use Bun for installs, scripts, tests, and one-off package execution.
- Use Vitest and test-driven development for code changes.
- Keep `packages/domain` dependency-free.
- Keep raw AI provider SDK imports inside the AI task runner adapter.
- Keep durable workflow orchestration out of Next.js route handlers and server actions.
- Keep data access behind `packages/db` typed boundaries.
- Use `AuthContext` until a provider ADR chooses the concrete auth implementation.
- Use the existing frontend stack for UI issues: Next.js App Router, React, Tailwind CSS 4, shadcn/Radix components, and lucide icons.

## Current Gaps To Resolve

- Root `tsconfig.json` currently references only `packages/domain`; additional package project references are not wired yet.
- `packages/db` has typed projection-read helpers, but Drizzle schema, migrations, and repository wiring are not implemented yet.
- `packages/observability`, `packages/evals`, and `packages/ui` are package shells with stack intent but little implementation.
- `apps/web` is targeted at Vercel, but `apps/worker` still needs a deployment target decision.
- Current AI task runner code still defaults to Anthropic through direct provider packages and should be aligned with ADR 0032's Gemini 3 Flash default and ADR 0033's Vercel AI Gateway routing.
- ADR 0026 mentions structured output through `generateObject`, while current code uses Vercel AI SDK `generateText` with `Output.object`. Align the ADR wording or adapter implementation if exact SDK API choice matters.

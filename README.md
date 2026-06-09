# Broadly Learning

Broadly Learning is an event-driven learning workflow platform designed to help self-directed learners turn learning resources into evolving, outcome-centered **Learning Maps**. 

Rather than pushing learners through rigid, pre-defined course paths or using gamified, streak-driven mechanics, Broadly respects learner agency. It provides warm, encouraging, and candid evidence-based guidance to help learners realize custom learning outcomes and understand resource-fit.

---

## 🏗️ Architecture & Topology

Broadly is built as a TypeScript monorepo managed with **Bun Workspaces**. The runtime architecture separation is designed to keep the user experience fast and responsive while ensuring background workflows are durable and robust.

```text
Learner Browser
  │ (React 19 / Next.js)
  ▼
Next.js Web App [apps/web] (Port 3000)
  ├── Serves UI & routes commands/queries
  ├── Resolves authentication (Better Auth)
  └── Triggers workflows & reads versioned database projections
  │
  ├──► PostgreSQL (Neon / Local)
  │      └── Operational database (Events, Projections, Outbox, Task Runs)
  │
Next.js Web / Workflows
  ▼
Bun Background Workers [apps/worker]
  ├── Claims transactional outbox messages
  ├── Orchestrates learning workflows asynchronously
  ├── Executes structured AI tasks (Gemini 3 Flash)
  └── Exports OpenTelemetry traces to Phoenix
```

### Monorepo Structure

*   **`apps/`**
    *   [`web`](./apps/web) — Next.js front-end application, React 19 components, API endpoints, and authentication.
    *   [`worker`](./apps/worker) — Background worker executing outbox-claimed learning workflows and ontology enrichment.
*   **`packages/`**
    *   [`domain`](./packages/domain) — **The Sacred Core**. Pure business logic types, commands, events, and states. *Zero database, framework, or AI provider dependencies.*
    *   [`db`](./packages/db) — Neon/Postgres typed database client using Drizzle ORM, database schema definitions, and migrations.
    *   [`workflows`](./packages/workflows) — Durable workflow orchestrator and state machine step definitions.
    *   [`ai-tasks`](./packages/ai-tasks) — Versioned AI prompts, structured schemas, eval fixtures, and the Vercel AI SDK task runner adapter.
    *   [`observability`](./packages/observability) — OpenTelemetry tracing and Phoenix export configuration.
    *   [`evals`](./packages/evals) — Test suites, quality evals, and regression checks.
    *   [`ui`](./packages/ui) — Shared UI library component boundary.

---

## 🛠️ Getting Started

### 1. Prerequisites

Make sure you have [Bun](https://bun.sh/) installed:
```bash
# Verify bun version (monorepo packageManager specifies bun@1.2.0)
bun --version
```

### 2. Environment Variables

1.  Copy the example environment file at the root:
    ```bash
    cp .env.example .env
    ```
2.  Open the newly created `.env` file and configure:
    *   `DATABASE_URL`: Connection string to your Postgres instance (e.g., Neon).
    *   `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: Credentials for Google OAuth.
    *   `BETTER_AUTH_SECRET`: Generate a random secret (e.g., `openssl rand -base64 32`).
    *   `BETTER_AUTH_URL`: `http://localhost:3000` (for local development).
3.  Next.js requires local access to auth variables. Ensure `.env.local` exists in `apps/web/` pointing to/containing the same keys:
    ```bash
    cp .env.example apps/web/.env.local
    ```

### 3. Database Setup & Migrations

All database schema migrations are managed through Drizzle and drizzle-kit under `@broadly/db`. Run migrations to initialize or update your database schema:

```bash
# Apply pending schema migrations
bun run --filter @broadly/db db:migrate
```

*Note: The migration script automatically reads environment variables from the root `.env` file.*

---

## 🚀 Running the Development Servers

To run the application locally, you will need to start both the Next.js web application and the background Bun worker. Run these commands in separate terminal panes/tabs:

### 1. Start the Web Server (Next.js client + API)
```bash
bun --filter @broadly/web dev
```
The web app will be accessible at [http://localhost:3000](http://localhost:3000).

### 2. Start the Background Worker (durable workflows)
```bash
bun --filter @broadly/worker dev
```
The worker will run in watch-mode and auto-reload as you change code across packages or apps.

---

## 🧪 Testing & Verification

Ensure everything builds and tests pass cleanly:

```bash
# Typecheck all workspaces
bun typecheck

# Run the test suite
bun test
```

> [!NOTE]
> Some tests require active or mocked environment variables (like auth configuration or database URLs). For local testing, ensure your `.env` contains valid credentials or mocks where expected.

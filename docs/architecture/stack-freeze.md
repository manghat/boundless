# Stack Freeze (v2)

The stack Broadly v2 is built on, and what counts as changing it. Read this before creating, refining or picking up an implementation issue. The v1 freeze is archived at `docs/archive/v1/architecture/stack-freeze.md` and doesn't bind v2.

## Decided stack

- **Runtime and package manager:** Bun (`packageManager` in the root `package.json`), one workspace: `apps/web`. Never npm, yarn or npx.
- **Language:** TypeScript, strict.
- **App:** Next.js 16 App Router, React 19. Server components load data; client components stream. Route handlers in `app/api/` take commands and run AI streams.
- **Styling:** Tailwind CSS 4 via `@tailwindcss/postcss`, with the tokens in `apps/web/app/globals.css`. Motion via `motion`, icons via `lucide-react`, graph layout via `d3-force`.
- **Contract:** zod schemas in `apps/web/lib/learning/schemas.ts`, shared by AI output, DB JSON and UI props.
- **AI:** AI SDK 7 (`ai`, `@ai-sdk/react`) with Gemini through `@ai-sdk/google`. Which model does what lives in `apps/web/lib/ai/models.ts`; prompts in `apps/web/lib/ai/prompts.ts`.
- **Data:** Postgres (Neon) in the `broadly` schema, through Drizzle ORM and drizzle-kit migrations (`apps/web/lib/db/schema.ts`). AI snapshots are typed JSON; learner-owned state lives in its own tables; `learning_events` is the durable log.
- **Auth:** Better Auth: guest sessions (the anonymous plugin, reinstated 2026-11-12 after #168 removed them) and Google sign-in, which links a guest and keeps their work.
- **Tests:** Vitest (`bun run test`); type checks with `bun run typecheck`.
- **Live transcription (decided for #202):** for Thinking out loud, the browser opens a WebSocket directly to Gemini Live, authorised by a short-lived, single-use ephemeral token the server mints per section (`apps/web/lib/ai/models.ts`, through the tutor). No server relay; the API key never reaches the browser.

## What counts as a stack decision

Any of these needs an explicit decision, agreed with the user and recorded on the issue, before code depends on it:

- A new production dependency in `apps/web/package.json`.
- A new AI provider or model family, or a new auth provider.
- A new store or store extension: a vector store or pgvector, a graph database, a search, analytics or cache store, a queue or broker.
- A new runtime or process: a worker app, Python, cron or a long-running service outside Next.js.
- A new deployment target, or a transport such as SSE or WebSockets beyond the AI SDK's streams.
- Replacing any piece of the decided stack above.

Changes inside the stack (new tables and migrations, new routes, new schemas, new prompts, a different Gemini model id via `models.ts`) are ordinary work.

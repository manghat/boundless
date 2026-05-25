# Vercel AI SDK for AI task runner implementation

Default model superseded by ADR 0032.

`packages/ai-tasks` will use the Vercel AI SDK (`ai` core package with `@ai-sdk/anthropic` provider) as the concrete library for executing AI tasks inside the AI Task Runner abstraction defined in ADR 0011. Workflow code and task contracts remain unaware of this dependency — it is an implementation detail of the task runner adapter layer only.

The Vercel AI SDK is chosen because its provider-abstraction interface directly supports the provider-substitution requirement from ADR 0011: swapping from Anthropic to another provider (or a stub for evals) requires only a provider config change, not a rewrite of task or workflow code. Its `generateObject` function with Zod schemas covers structured output validation natively, which aligns with the schema-versioned task contracts stored in `packages/ai-tasks/src/tasks/<task-name>/schema.ts`. The SDK works natively with Bun and TypeScript, consistent with ADR 0018 and ADR 0019.

The task runner adapter is the only place in the codebase that imports from `ai` or `@ai-sdk/*`. All other packages consume the typed task result returned by the runner. Cost, token, and latency values are read from the SDK's usage response object and written to `ai_task_runs` before the result is returned to the workflow. Retries and timeouts are implemented in the adapter, not delegated to the SDK.

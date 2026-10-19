# Vercel AI SDK for AI task runner implementation

Default model and production routing are superseded by ADR 0032 and ADR 0033.

`packages/ai-tasks` will use the Vercel AI SDK (`ai` core package) as the concrete library for executing AI tasks inside the AI Task Runner abstraction defined in ADR 0011. Workflow code and task contracts remain unaware of this dependency - it is an implementation detail of the task runner adapter layer only.

The Vercel AI SDK is chosen because its provider-abstraction interface directly supports the provider-substitution requirement from ADR 0011: routing through Vercel AI Gateway, swapping providers behind the gateway, or using a stub for evals requires only adapter-level configuration, not a rewrite of task or workflow code. Its structured output support with Zod schemas covers output validation natively, which aligns with the schema-versioned task contracts stored in `packages/ai-tasks/src/tasks/<task-name>/schema.ts`. The SDK works natively with Bun and TypeScript, consistent with ADR 0018 and ADR 0019.

The task runner adapter is the only place in the codebase that imports from `ai` or `@ai-sdk/*`. All other packages consume the typed task result returned by the runner. Cost, token, and latency values are read from the SDK's usage response object and written to `ai_task_runs` before the result is returned to the workflow. Retries and timeouts are implemented in the adapter, not delegated to the SDK.

# AI Tasks

`@broadly/ai-tasks` owns named AI task contracts and the task runner adapter.

Production task execution defaults to Vercel AI Gateway through the canonical model id `google/gemini-3-flash`. Set `AI_GATEWAY_API_KEY` in hosted environments so AI SDK calls using plain model ids route through the gateway.

Workflow, UI, and domain code should call named tasks through this package instead of choosing model providers directly.

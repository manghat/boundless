# Gemini 3 Flash as default AI model

Broadly Learning will use Gemini 3 Flash as the default production model for AI task execution, with canonical Vercel AI Gateway model id `google/gemini-3-flash`. This supersedes ADR 0026's Anthropic default while keeping the Vercel AI SDK task runner abstraction intact; other model providers may remain adapter-level fallback or eval options behind configuration, but workflows, UI, domain code, and issue implementations should not choose providers directly.

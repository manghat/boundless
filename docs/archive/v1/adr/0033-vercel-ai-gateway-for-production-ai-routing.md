# Vercel AI Gateway for production AI routing

Broadly Learning will route production AI task calls through Vercel AI Gateway using provider/model ids such as `google/gemini-3-flash`, rather than calling provider SDKs or provider API keys directly. This keeps model routing, cost visibility, provider substitution, and Vercel-aligned authentication in one place; direct provider packages may remain only as local fallback or eval implementation details behind the AI Task Runner adapter.

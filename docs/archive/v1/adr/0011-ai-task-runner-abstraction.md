# AI task runner abstraction

Broadly Learning will call named AI tasks through an AI Task Runner abstraction rather than invoking model providers directly from workflow code. The task runner owns prompt and schema versions, provider/model configuration, structured output validation, retries, timeouts, cost and token logging, rationale and confidence extraction, fixture capture, and provider substitution so workflows depend on stable task contracts instead of raw LLM APIs.

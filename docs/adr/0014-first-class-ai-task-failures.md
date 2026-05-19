# First-class AI task failures

Broadly Learning will classify AI task failures as provider, schema, quality, safety/privacy, staleness, or user-corrected failures and record them as first-class workflow outcomes. The AI Task Runner must persist failed task runs, emit trace/error spans, apply retry or fallback policy, avoid unsafe projection updates, and surface calm learner-facing recovery states rather than leaking raw model failures into the product experience.

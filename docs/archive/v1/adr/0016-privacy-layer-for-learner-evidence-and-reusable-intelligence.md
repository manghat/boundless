# Privacy layer for learner evidence and reusable intelligence

Broadly Learning will separate private learner work, derived learner state, and reusable learning intelligence as explicit privacy layers in the data model and pipelines. Raw learner evidence stays private by default; traces and outbox payloads should prefer IDs, hashes, metadata, and redacted snippets; reusable learning intelligence must be produced through redaction or abstraction workflows; and any non-abstract reuse of raw learner work requires learner approval.

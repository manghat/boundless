# Backend-owned learning workflow orchestration

Broadly Learning will keep AI pass sequencing, retries, validation, event writes, projection updates, and eval hooks inside a backend Learning Workflow Orchestrator rather than scattering orchestration across UI screens or API routes. The frontend sends learner commands and reads projections; the orchestrator owns which structured AI passes run and how their results become durable learning events and projections.

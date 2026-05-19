# Next.js app with dedicated Bun workers

Broadly Learning will use Next.js for the learner-facing product app, command and read surfaces, and server-rendered projection reads, while dedicated Bun worker processes own long-running learning workflows, outbox processing, AI task execution, async ontology enrichment, retries, and eval or telemetry jobs. Next.js route handlers and server actions may accept commands and read projections, but durable workflow orchestration should live in workers rather than request/response handlers.

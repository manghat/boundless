# Postgres outbox as worker queue

Broadly Learning will use the Postgres transactional outbox as the worker queue for the first version. Next.js command handlers write commands, learning events, projection updates, and outbox messages transactionally; dedicated Bun workers claim outbox messages, run workflow steps, write subsequent learning events and projection updates, and enqueue follow-up work without introducing a separate message broker until throughput or latency requires one.

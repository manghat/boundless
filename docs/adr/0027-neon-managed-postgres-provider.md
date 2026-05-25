# Neon as managed Postgres provider

Broadly Learning will use Neon as the managed Postgres provider for hosted environments while keeping application code dependent only on standard Postgres behavior. Local development may use local Postgres or a Neon branch, but migrations, repositories, transactions, outbox claiming, projections, and tests should avoid Neon-specific APIs unless a later ADR explicitly accepts that coupling.

# Typed Postgres access with reviewed migrations

Broadly Learning will keep schema migrations in Git, review and test migrations, centralize database access behind typed repositories or services, and make transactional command handling explicit. Event, projection, and outbox writes must happen in one transaction; JSON AI outputs must be validated before persistence; ontology relationship types should be constrained; and the concrete ORM or query builder will be chosen later through an implementation ADR.

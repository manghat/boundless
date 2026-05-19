# Pragmatic event log with transactional outbox

Broadly Learning will use a pragmatic learning event log plus current-state projections rather than full event sourcing in the first version. To avoid dual-write inconsistency, workflow state changes must write the learning event, projection update, and outbox record in the same database transaction; downstream analytics, evals, and guidance improvement pipelines should consume from the outbox asynchronously rather than relying on projection writes alone.

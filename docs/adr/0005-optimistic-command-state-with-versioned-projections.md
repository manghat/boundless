# Optimistic command state with versioned projections

Broadly Learning will let the UI apply optimistic command state immediately while the backend records learning events and updates durable projections. Commands express learner intent, events record durable facts, and projections serve UI reads; rejected commands must rollback optimistic state with learner-friendly recovery, and every projection snapshot must include a monotonic version so clients can ignore stale or out-of-order updates.

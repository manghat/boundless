# Postgres as primary operational store

Broadly Learning will use Postgres as the primary operational datastore for learners, resources, outcomes, events, projections, ontology nodes and edges, queues, evidence, assessments, signals, and outbox records. This keeps transactional consistency central to the platform while allowing specialized systems such as analytics stores, vector indexes, search, or graph databases to be added later from outbox-fed pipelines when concrete workloads justify them.

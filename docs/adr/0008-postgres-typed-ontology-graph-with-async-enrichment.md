# Postgres typed ontology graph with async enrichment

Broadly Learning will store ontology slices and learning maps as typed node and edge tables in Postgres rather than starting with JSON-only storage or a dedicated graph database. The learner session may generate a just-enough provisional ontology slice synchronously for visible value, while durable ontology normalization, deduplication, confidence refinement, misconception-pattern linking, and projection updates run through asynchronous enrichment workflows.

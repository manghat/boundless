-- Backfill the Concept Ledger from progress learners have already accepted.
-- Mirrors lib/learning/ledger.ts: engaged/demonstrated non-goal nodes, the
-- furthest state wins, and at the same state the earliest outcome is the
-- origin. Idempotent: concepts already in the ledger are left alone.
INSERT INTO "broadly"."concept_ledger" ("id", "learner_id", "concept_id", "label", "state", "evidence_ids", "outcome_id", "reached_at")
SELECT DISTINCT ON (o."learner_id", n."value"->>'id')
	'led_' || substr(md5(random()::text || clock_timestamp()::text || o."id" || (n."value"->>'id')), 1, 16),
	o."learner_id",
	n."value"->>'id',
	n."value"->>'label',
	p."value"->>'state',
	coalesce(p."value"->'evidenceIds', '[]'::jsonb),
	o."id",
	coalesce((p."value"->>'updatedAt')::timestamptz, o."updated_at")
FROM "broadly"."outcomes" o
CROSS JOIN LATERAL jsonb_array_elements(o."map_nodes") AS n("value")
JOIN LATERAL jsonb_each(o."progress") AS p("key", "value") ON p."key" = n."value"->>'id'
WHERE p."value"->>'state' IN ('engaged', 'demonstrated')
	AND n."value"->>'role' <> 'goal'
ORDER BY
	o."learner_id",
	n."value"->>'id',
	CASE p."value"->>'state' WHEN 'demonstrated' THEN 2 ELSE 1 END DESC,
	coalesce((p."value"->>'updatedAt')::timestamptz, o."updated_at") ASC
ON CONFLICT ("learner_id", "concept_id") DO NOTHING;

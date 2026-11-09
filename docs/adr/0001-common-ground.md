# ADR 0001: The shape of Common Ground

*Status:* accepted, 2026-11-07. *Context:* map #294 and its sub-issues; spec #317; `docs/research/shared-concept-backbone.md`.

**Decision.** Common Ground is a shared layer beside every learner's map that records which video concepts, taught in different videos, are one Common Idea.

1. **Members are video concepts only** (`externalId/slug`). Concepts from Untangle Routes, practice and the planner stay on the learner's map. Video understandings are shared and hold no learner data, so Common Ground needs no learners and holds no learner data.
2. **It only offers.** There is no write path from Common Ground into any learner table. In the first slice its one consumer is the Gap-Closing Finder, which tries Known Videos and still checks each one.
3. **Similarity nominates, the judge decides.** Cosine at the Same Idea floor gathers pairs from different videos; only a judged `same` at the same grain joins them. Similarity is never chained (connected components at 0.79 merged 11 of 14 videos into one blob, #295).
4. **Centre clustering.** A Common Idea is a centre plus concepts judged `same` with the centre directly; at most one concept per video; at least two videos. A Common Idea is identified by its centre's video concept key and borrows its label and definition.
5. **Verdicts are durable, Common Ideas are not.** Every judgement and every owner override is stored, append-only; the owner's newest word wins and survives rebuilds. Common Ideas are rebuilt from scratch from stored verdicts each time, so the clustering rule is cheap to change.
6. **Full rebuild, in `after()`.** A rebuild runs when a video is understood for the first time, behind a try-lock, judging at most 200 new pairs. No cron, no worker.
7. **pgvector, exact search.** One `vector(768)` row per video concept, tagged with its embedding model; similarity never compares vectors from different models. No ANN index until about 50,000 rows.
8. **Video slugs are permanent** once a video has a ready understanding.

**Consequences.** Common Idea ids are not stable across rebuilds (a centre can change), so nothing outside Common Ground may hold one yet. When something must (cross-video Shared Fixes), retire/merge/split rules with typed successors are needed first. A wrong Common Idea costs at most one candidate check and is never shown to a learner as a claim.

**Rejected.** Chaining by similarity (giant wrong components); matching learner concepts (learner data, cold start); an in-code vector scan with no store (fine today, but pgvector was approved and keeps lookups in one query); a curated label per Common Idea (nobody to write it, nothing shows it).

**Where it lives.** Rules: `apps/web/lib/learning/common-ground.ts`. Store (rebuild, re-cluster, owner verdicts): `apps/web/lib/learning/common-ground-store.ts`. Tables: `common_ground_concepts`, `common_ground_verdicts`, `common_ground_rebuilds` in `apps/web/lib/db/schema.ts`. Model operations: `apps/web/lib/ai/common-ground.ts`. By hand: `apps/web/scripts/seed.ts --rebuild`.

# How do learner-wide concept graphs recognise the same idea twice?

Research note for issue #160 (parent map #146). Written 2026-10-27.

**Stack checked:** `ai@7.0.143`, `@ai-sdk/google@4.0.99`, `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `postgres@3.4.9` (installed in `apps/web/node_modules`). All AI roles default to `gemini-3.8-flash` (`apps/web/lib/ai/models.ts`).

No paid API calls were made. Prices were read live on 2026-10-27 (Gemini pricing page "Last updated 2026-10-26 UTC").

## Sources

- [P] Gemini pricing: https://ai.google.dev/gemini-api/docs/pricing
- [E] Gemini embeddings: https://ai.google.dev/gemini-api/docs/embeddings
- [NV] Neon pgvector: https://neon.com/docs/extensions/pgvector
- [NX] Neon extension versions: https://neon.com/docs/extensions/pg-extensions
- [PV] pgvector README (v0.8.7): https://github.com/pgvector/pgvector
- [DV] Drizzle vector similarity guide: https://orm.drizzle.team/docs/guides/vector-similarity-search
- [AE] `ai/docs/03-ai-sdk-core/30-embeddings.mdx` and `ai/docs/07-reference/01-ai-sdk-core/06-embed-many.mdx` (installed)
- [GE] `@ai-sdk/google/src/google-embedding-model.ts` and `@ai-sdk/google/docs/15-google.mdx` § Embedding Models (installed)
- [PSB] Peeters, Steiner, Bizer, *Entity Matching using Large Language Models*, EDBT 2025, arXiv:2310.11244v4
- [MCS] Wang et al., *Match, Compare, or Select? An Investigation of LLMs for Entity Matching*, COLING 2025, arXiv:2405.16884v3
- [OSP] Smith, Sesodia, Lindenberg, Schroeder de Witt, *OpenSanctions Pairs: Large-Scale Entity Matching with LLMs*, arXiv:2603.11051v2
- [GEN] Song, Chen, Schmidt, *GenOM: Ontology Matching with Description Generation and LLMs*, World Wide Web 2026, arXiv:2508.10703v3
- [L4OM] Babaei Giglou et al., *LLMs4OM: Matching Ontologies with LLMs*, ESWC 2024, arXiv:2404.10317
- [SL] Hill, Reichart, Korhonen, *SimLex-999: Evaluating Semantic Models with (Genuine) Similarity Estimation*, arXiv:1408.3456
- [FS] Fellegi & Sunter, *A Theory for Record Linkage*, JASA 64 (1969). The three-zone rule is summarised in US Census Bureau working paper RR99-04: https://www.census.gov/content/dam/Census/library/working-papers/1999/adrm/rr99-04.pdf
- [WD] Wikidata Help:Merge: https://www.wikidata.org/wiki/Help:Merge
- [OSI] OpenSanctions identifiers: https://www.opensanctions.org/docs/identifiers/
- [NK] nomenklatura `Judgement` enum: https://github.com/opensanctions/nomenklatura/blob/main/nomenklatura/judgement.py
- [LH] LearnHarness at `3dc8847` (2026-10-26): `src/agent/subagents/extraction.ts` (`AUDITOR_INSTRUCTIONS`), `src/agent/tools/graph.ts`, `docs/architecture.md`, `docs/archive/architecture-2026-09-08.md`. We read it for ideas only, because it is AGPL-3.0.
- Broadly code: `apps/web/lib/learning/ledger.ts`, `apps/web/lib/ai/prompts.ts`, `apps/web/lib/learning/reuse.ts`, `apps/web/lib/db/schema.ts`, `apps/web/lib/learning/schemas.ts`.

---

## TL;DR

1. **Today Broadly already uses LLM judgment, and it is capped.** The planner is asked to reuse a ledger id "when a map node is the same concept" (`prompts.ts`). It only sees the **40 most recent/demonstrated** ledger concepts (`ledgerConceptsForPrompt`, `limit = 40`). Code never fuzzy-matches (`ledger.ts` header). Once a learner holds more than about 40 concepts, an older concept the planner can't see **will** be minted again as a duplicate. This is the gap a learner-wide map has to close.
2. **The evidence favours the hybrid.** An LLM that chooses among a short candidate list ("select") beats pairwise yes/no matching by **+16 F1 on average** and costs **less than half as much** [MCS]. Candidates come from cheap retrieval (recall@10 of 86.6–99.96% in [MCS]). The best zero-shot LLMs reach **~88–90 average F1** on standard entity-matching benchmarks, on par with fine-tuned models [PSB], and **~99 F1** on a large real-world set [OSP]. Embeddings alone are good at *finding* candidates but measure relatedness, not identity [SL]. In practice, production deduplication systems use thresholds: auto-merge only the confident cases, send the middle band to LLM or human review, and create the rest as new [FS][OSI].
3. **Cheapest form of the hybrid for Broadly:** embed each node's label and description once (the cost is negligible). Replace "the 40 most recent ledger concepts" in the planner prompt with "the top-k nearest ledger concepts for each new idea". The planner call that already exists does the confirming, so this adds **no LLM calls**. Add a separate confirm call only for nodes that arrive outside the planner (teaching and practice).
4. **Prefer duplicates over wrong merges in Broadly.** The ledger carries learner progress, so a wrong merge silently marks an idea "demonstrated" that was never shown, and `withoutKnownGaps` then *removes a real gap from the plan*. A duplicate only costs a missed carry-over, and merging later is mechanical. **LearnHarness reversed this policy:** its 2026-09-08 spec said "duplicates over wrong merges", and its current auditor says the opposite (see §1). It could afford that because its graph stores no learner state. We can't.
5. **Undo:** never rewrite ids. Keep evidence on the id a node *arrived* with, and resolve it through an alias (redirect) table at read time. Log every identity verdict (positive / negative / unsure) with its source (model or learner). A split then means flipping a judgement, not untangling evidence. This is how Wikidata redirects and OpenSanctions referents and judgements work [WD][OSI][NK].
6. **Cost per new node.** Embedding: **~$0.000006** (30 tokens at $0.20/M) [P]. Hybrid riding the planner: **$0 extra LLM**. Separate confirm call batched per source: **~$0.0006/node** today, **~$0.0011 from 2027-01-01** (3.8 Flash prices double) [P]. LLM-only over the whole graph grows with graph size: about **$0.06 of input per call** at 2,000 nodes. Latency was not measured; both embedding and Flash calls belong in background work, not the learner's critical path.
7. **pgvector on Neon:** available on every plan, no add-on [NV]. It is 0.8.0 on PG14–17 and 0.8.6 on PG18 [NX]. Drizzle 0.45 ships `vector`/`halfvec` columns, HNSW indexes and `cosineDistance` but **does not create the extension**; that takes a custom migration [DV]. Per-learner graphs are small, so an exact scan filtered by `learner_id` is enough (no ANN index, perfect recall [PV]).
8. **Stack decision: yes, record it explicitly.** `docs/agents/issue-tracker.md` lists "vector store" and "new production dependency" as needing an explicit stack decision. It points at `docs/architecture/stack-freeze.md`, which **does not exist**; the file only survives as `docs/archive/v1/architecture/stack-freeze.md`, which v2 says doesn't bind. Embeddings need **no new package** (`@ai-sdk/google` has them). pgvector is a Postgres extension, not a separate store, but the live rule names "vector store", so it should be a one-line decision on the map. Storing vectors in a plain `real[]` column and ranking in TypeScript avoids the extension altogether at this scale.

---

## 0. What Broadly does today

- **Map node ids are LLM-chosen slugs.** `mapNode.id` is described as "Kebab-case slug. Reuse an existing map node id when the concept is the same." (`schemas.ts`).
- **The ledger is keyed by those ids.** There is one `concept_ledger` row per `(learner_id, concept_id)` (unique index `concept_ledger_learner_concept`). Carry-over across outcomes is an exact id match: "Progress matches by id only … so code never guesses whether two labels mean the same thing" (`ledger.ts`).
- **Identity is judged by the planner, blind past 40 concepts.** `ledgerConceptsForPrompt(ledger, existingNodeIds, limit = 40)` sorts demonstrated before engaged, then most recent first, and cuts at 40. The prompt says "When a map node is the same concept as one listed, use its exact id" (`prompts.ts`). Concept 41 and older are invisible, so their ids cannot be reused.
- **Two id namespaces.** Resource concepts (`resourceConcept`, 5–14 per video) are named by the video reader. Map nodes are named by the planner. The only loose match is the calibration pre-fill, which compares slugs of ids and labels and "only suggests" (`ledger.ts`).
- **#120 identity is exact-key.** `pickReusable` (`reuse.ts`) copies a `ready` understanding for the same `provider` + `externalId`. That gives one useful freebie: every learner who imports the same video gets *identical* resource-concept ids and labels. Cross-learner identity for the same video is therefore already solved by construction. The open problem is cross-source identity *within* one learner.

## 1. What LearnHarness actually does (ideas only)

- A three-stage pipeline: **extractor → auditor → merger**. The auditor is an agentic LLM loop (up to 16 turns) that never sees the source. It explores the graph with `list_sessions`, `list_propositions` and `find`, and returns only `links` (finding id → existing node id). A linked finding's phrasings "join its aliases"; anything unlinked becomes a new node. The deterministic merger is the only writer [LH].
- **No embeddings in identity.** `find` is a case-insensitive **glob** over names, statements and aliases. The prompt says the graph is "SMALL and FINITE — a handful of sessions" and tells the auditor to read whole sessions. An embedding seam existed and was removed ("wave 7 killed the embedder seam wholesale") [LH].
- **The policy flipped.** The 2026-09-08 spec: "Conservative throughout: duplicates over wrong merges, drop over invent." The current `AUDITOR_INSTRUCTIONS`: "EQUIVALENCE BIAS … paraphrases, rewordings, and compressions of the same claim MERGE … **You are NOT guarding against wrong merges; you are hunting for right ones.**" [LH]
- **Why it could flip:** its nodes are "objective, world-facing" propositions and "nothing ever writes learner states back to the graph" [LH]. A wrong merge there blurs two facts; it doesn't fabricate progress. Broadly's ledger *is* learner state (see §3), so the earlier policy is the one that fits us.
- **Scaling note:** reading every plausibly related session works for a single local user with a handful of sessions. A learner-wide Broadly map with hundreds of nodes from videos, Untangles and practice needs retrieval to narrow the candidates first.

## 2. Approaches and accuracy evidence

### 2a. LLM judgment (pairwise or against candidates)

- **Zero-shot LLMs match fine-tuned matchers.** Average F1 across six benchmarks (WDC Products, Abt-Buy, Walmart-Amazon, Amazon-Google, DBLP-Scholar, DBLP-ACM): GPT-4 **89.95**, GPT-4o **88.10**, Llama-3.1 **86.25**, GPT-4o-mini **85.51**. Fine-tuned Ditto averages about 89.3 and RoBERTa about 88.0 (our averages from their Table 4). LLMs are more robust to unseen entity types. "There is no single best prompt" [PSB].
- **Cost per pair (Aug 2024):** GPT-4o-mini ~$0.00006, GPT-4o ~$0.00024, GPT-4 ~$0.0047 [PSB].
- **Typical errors:** GPT-4's most common false positive was "partial information match", i.e. merging things that share a part [PSB]. That is exactly the wrong-merge risk for concepts ("gradient" vs "gradient descent").
- **Real-world scale:** on OpenSanctions' analyst-labelled pairs, GPT-4o zero-shot reached **98.95 F1** (P 98.78 / R 99.11), against **91.33** for the production rule matcher (P 84.46). Weaker models leaned either way: Llama-3.1-8B toward false merges (8.6% FP), GPT-3.5 and Claude Opus 4.5 toward missed matches (~6–7% FN) [OSP]. **Error direction depends on the model, so measure it on our own data.**
- **Selecting beats matching.** Giving the LLM one anchor plus a list of candidates and asking "which one, or none" beats one-pair-at-a-time matching by **+16.0 F1 on average** across 8 datasets and 10 LLMs. It also costs **less than half as much**, because the anchor and instructions aren't repeated (GPT-4o-mini: select 82.3 F1 for $0.17 vs zero-shot match 67.8 F1 for $0.46 on the same workload). Accuracy drops as the true match sits lower in the list. Their compound method pre-ranks and keeps the **top 4** before selecting: 86.4 F1 for $0.09 [MCS].

### 2b. Embeddings + similarity threshold

- **Good for finding candidates.** In [MCS], a cheap TF-IDF blocker reached **recall@10 of 86.6–99.96%**. In [GEN], embedding retrieval with `text-embedding-3-small` reached **Hit@1 0.786 → 0.886** (with generated definitions) and **Hit@10 0.985** on NCIT–DOID. [L4OM] found an embedding retriever (ada-002) beat TF-IDF and SBERT retrievers across tracks.
- **Weak as the sole judge.** Distributional similarity tracks *association/relatedness*, not identity: "Freud" and "psychology" are related but not the same [SL]. Prerequisite, sibling and part-whole concepts ("derivative" / "integral", "gradient" / "gradient descent") sit close in embedding space, and these are exactly the pairs a map holds side by side.
- **Thresholds don't transfer.** [GEN] tuned cosine and LLM thresholds to 0.9 on one task and froze them. Task-specific tuning raised F1 further (e.g. 0.788 vs fixed). Gemini publishes no identity threshold, and embedding spaces differ between models ("upgrading requires re-embedding all existing data") [E]. **Any auto-merge threshold must come from our own labelled pairs.**

### 2c. Hybrid: block by embedding, confirm by LLM

- This is the shape of [MCS] (blocker → top-k → LLM select), [GEN] and [L4OM] (embedding retriever → LLM judge), and [OSP]/[OSI] production (index blocking → auto-merge high confidence → "LLM-assisted review" or human for the middle band).
- [GEN]'s LLM stage mainly **raised recall**, and precision often dipped (NCIT–DOID: P 0.919→0.866, R 0.772→0.937 vs the BERTMapLt baseline). An LLM confirm step tuned to "merge paraphrases" will find more matches *and* more wrong ones. If we want few wrong merges, the prompt must say so.
- **The three-zone rule** [FS]: link above an upper bound, don't link below a lower bound, and send the "possible link" zone to review. The rule is optimal in that it minimises the review zone for fixed error rates. For Broadly: below the lower bound, create a new node with no LLM call. In the middle zone, the LLM selects. Above the upper bound, still don't auto-merge until our data shows the bound is safe; the LLM call is cheap enough.

## 3. Wrong merge vs duplicate: costs and undo

**What a wrong merge costs in Broadly**

- Ledger state for A is credited to B. `carryOverOffer` offers carry-over on B, and `withoutKnownGaps` **deletes B's gap from the plan** because B now reads as demonstrated. The learner is never taught or checked on B.
- It is silent: nothing on screen looks wrong. It breaks "evidence, not 'feels obvious', is the finish line" (#147) and Principle 2: the learner owns meaning.
- A split needs to know which evidence belonged to which idea. If the evidence ids were rewritten onto the merged node, that knowledge is gone.

**What a duplicate costs**

- Progress on A doesn't carry to A′. The learner may be asked to show something they already showed, which is mildly annoying and recoverable.
- Two near-twins show on the learner-wide map, which is visible and fixable. A learner or a later sweep can merge them, and a merge is a union, so nothing is lost.

So the asymmetry holds: **prefer duplicates**, and add a cheap path to merge them later.

**Undo patterns from systems that do this at scale**

- **Redirects, never reused ids.** A Wikidata merge turns the losing item into a redirect, so old ids keep resolving. Ids are "persistent identifiers … never reused". Undoing means restoring both items' pre-merge revisions. There's no tool for it (Phabricator T237262), and bots that rewrite references after ~24h make undo harder [WD]. *Lesson:* don't rewrite references eagerly.
- **Canonical id + referents.** OpenSanctions keeps a `referents` list of every id that maps to a canonical one, keeps retired ids for 6 months, and splits manually: the larger part keeps the canonical id and the split-off part gets a new one [OSI].
- **A judgement log.** nomenklatura records pairwise verdicts as `positive | negative | unsure | no_judgement` [NK], and analyst judgements are audit-logged and revisable [OSP]. A `negative` stops the pair from being proposed again. `unsure` is the review queue.
- **LearnHarness:** link-appends add aliases and union provenance, and deletion is "full death". There is no split [LH].

**What this suggests for Broadly** (a shape for #161 to decide, not a decision)

- `concept_alias(learner_id, alias_id → canonical_id)`, resolved on read (the planner prompt, `carryOverOffer`, map render).
- `concept_judgement(learner_id, a, b, verdict, source: model|learner, model_id, at)`.
- Evidence, ledger rows and progress keep the id the node **arrived** with. Canonical resolution happens at read time, so a split means writing `negative` and deleting the alias row.
- Merges and splits are `learning_events` entries, like every other durable change.
- Under Principle 2, a learner-visible "Same idea as …?" prompt fits the `unsure` zone.

## 4. Cost and latency at Broadly's scale

**Assumptions.** A node's identity text is label (1–4 words) plus description (one sentence), about **30 tokens**. A resource yields 5–14 concepts. A busy learner's map has a few hundred to **~2,000** nodes. Prices are 3.8 Flash at $0.75/M in and $3.75/M out, doubling on 2027-01-01, and Gemini Embedding 2 text at **$0.20/M** standard or **$0.10/M** batch, with no scheduled change [P].

| Approach | Extra calls per source | Cost per new node | Grows with graph? |
|---|---|---|---|
| Today (planner sees 40 ledger concepts) | 0 | $0 | No, but recall collapses past 40 |
| Embed only (threshold decides) | 1 `embedMany` | **~$0.000006** | No |
| **Hybrid riding the planner** (top-k nearest replace the 40) | 1 `embedMany` | **~$0.000006** + a few hundred extra prompt tokens (~$0.0003 per plan) | No |
| Hybrid with separate confirm call, batched per source (14 nodes × top-5 × ~40 tok + ~1.3k out incl. thinking) | 1 embed + 1 Flash | **~$0.0006** (2026) / **~$0.0011** (2027) | No |
| LLM-only, whole graph in prompt | 1 Flash | ~$0.06 input per call at 2,000 nodes (80k tok) | Linearly |
| LearnHarness-style agentic auditor | up to 16 Flash turns | several × the above | Yes |

- **Re-embedding everything** (a model change, since embedding spaces are incompatible [E]): 1M nodes × 30 tokens is 30M tokens, about **$6**, or **$3** on Batch.
- **Storage:** `vector(768)` is 4·768+8 = **3,080 B**/node and `halfvec(768)` about 1.5 KB [PV]. 2,000 nodes come to about 6 MB per learner at `vector(768)`. Gemini recommends 768/1536/3072. MTEB for `gemini-embedding-001` barely moves between 768 (67.99) and 1536 (68.17), and `gemini-embedding-2` normalises truncated outputs itself [E].
- **The AI budget:** `AI_DAILY_LIMIT = 40` counts `coach | find` only (`budget.ts`). Identity work is background, system-initiated, and not a learner turn, so it shouldn't count against the learner's 40. #148 already recommends budgeting by spend.
- **Latency: not measured** (no paid calls were made). A single `embed` uses `:embedContent`, and `embedMany` uses `:batchEmbedContents` with up to **100 values per call** [GE]. One batch per source is one round trip. A confirm call is a normal Flash call. Both belong in the post-import or post-session step, never in the learner's typing path. Measure p50/p95 when it ships.

## 5. pgvector on Neon and Drizzle support

- **Neon:** pgvector "is available on every Neon plan with no add-on or paid tier required". Enable it with `CREATE EXTENSION IF NOT EXISTS vector;` per database. HNSW and IVFFlat are supported. Indexing tops out at **2,000 dims for `vector`** and **4,000 for `halfvec`**, and `maintenance_work_mem` should stay under 50–60% of compute RAM for index builds [NV]. Versions: **0.8.0 on PG14–17, 0.8.6 on PG18** [NX]. (Upstream latest is 0.8.7 [PV].) Check ours with `SELECT extversion FROM pg_extension WHERE extname = 'vector';`.
- **Filtering gotcha:** with HNSW, `WHERE learner_id = …` is applied *after* the index scan. With the default `hnsw.ef_search = 40` and a filter matching 10% of rows, you get ~4 results. Iterative index scans (0.8.0+) fix this. **Without an index, the search is exact with "perfect recall"** [PV]. Per-learner graphs of ≤ a few thousand rows behind a `learner_id` b-tree index don't need ANN at all.
- **Drizzle 0.45.4:** `vector`, `halfvec`, `sparsevec` and `bit` columns ship in `drizzle-orm/pg-core` (`pg-core/columns/vector_extension/`), and `cosineDistance`/`l2Distance` in `sql/functions/vector`. Index syntax is `index('x').using('hnsw', t.embedding.op('vector_cosine_ops'))`. Drizzle "doesn't create extension automatically", so add it with a custom migration (`bunx drizzle-kit generate --custom`, then `CREATE EXTENSION vector;`) [DV]. One thing to check: our tables live in `pgSchema("broadly")`, and the extension installs its type into the current schema (normally `public`). The unqualified `vector(768)` Drizzle emits must resolve on our connection's `search_path`.
- **AI SDK 7:** `embed`, `embedMany` (`maxParallelCalls`, `maxRetries`, `abortSignal`) and `cosineSimilarity` are in `ai`. A top-level `dimensions` maps to Google `outputDimensionality` [AE][GE]. The Google provider types `gemini-embedding-001 | gemini-embedding-2 | gemini-embedding-2-preview`. `gemini-embedding-2` (8,192-token input) **ignores `taskType`** and wants a text prefix instead (e.g. `"task: … | query: "`), while `-001` (2,048 tokens) takes `taskType: 'SEMANTIC_SIMILARITY'` [E][GE]. Both are listed as Stable [E].

## 6. Is this a new stack decision?

- `docs/agents/issue-tracker.md` § Stack alignment: read `docs/architecture/stack-freeze.md` first, and record "a new production dependency … graph database, **vector store** …" as an explicit stack decision before coding.
- **That file doesn't exist.** The freeze only survives at `docs/archive/v1/architecture/stack-freeze.md`, and `CLAUDE.md` says v1 docs "do not bind v2". The archived freeze listed "whether and when to add a vector store" as deferred, and said code "should depend only on standard Postgres behavior unless a later ADR accepts Neon-specific coupling". `docs/agents/v2-build-brief.md` also says "Do not `bun add` dependencies."
- **Reading:**
  - *Embeddings* via `@ai-sdk/google` need **no new package**. They are a new AI call type with its own model id, which belongs next to `MODEL_IDS` with a price.
  - *pgvector* is a Postgres extension in the same database, not a separate store, and it isn't Neon-specific. But the live rule names "vector store", and it adds a DDL dependency plus a custom migration. **Treat it as an explicit, recorded decision** (a line in #146's Decisions, or an ADR if v2 keeps them). That is cheap, and it clears the ambiguity.
  - *No-extension alternative:* store vectors as `real[]` (or `jsonb`), load one learner's rows by `learner_id`, and rank with `cosineSimilarity` in TypeScript. For ≤ a few thousand 768-dim vectors that is a few MB of reads and a trivial amount of compute. It is not a new store, so it sidesteps the question. You can move to pgvector later without re-embedding.
- **Separately:** `issue-tracker.md` points at a missing file. Either restore a v2 stack note or repoint the link. That's out of scope here, but worth a ticket.

## 7. Open questions this note can't settle

- **Thresholds and error direction on our data.** Build a fixture of ~100–200 labelled node pairs from real maps (same / different / unsure). Include the hard cases: part-whole, prerequisite, sibling and paraphrase. Measure Gemini Embedding 2 retrieval recall@k and the 3.8 Flash select-step precision before choosing any auto-merge bound. [OSP] shows error direction varies by model.
- **What a node's identity text is.** `concept_ledger` stores only `label`, so embedding the ledger needs the description (or a definition) too. Today `description` is "framed around this outcome", so the same idea gets outcome-specific wording, which weakens both embedding and LLM matching. An outcome-neutral one-line definition per node (as [GEN] generates) is likely worth adding.
- **Granularity.** "Gradient descent" vs "stochastic gradient descent": is that identity, a parent/child edge, or two nodes? This is a domain decision for #161 and GLOSSARY.md, not a matching one.

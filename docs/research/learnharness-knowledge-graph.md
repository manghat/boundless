# How LearnHarness's knowledge graph works, end to end

Research note for #158, written as input to #159 ("What is a node in the learner-wide map, and how do nodes from different outcomes and domains connect?").

**Source.** `github.com/amosblomqvist/learnharness`, cloned at `3dc8847` (2026-10-26), with full git history. LearnHarness is AGPL-3.0, so this note describes and paraphrases. It does not reproduce prompts or code. File references are to that commit. Where a deleted doc is cited, it is read at `0a7d12c^`, the commit before the 2026-10-10 "docs diet" removed it.

**Read the newest source first.** LearnHarness documents itself in layers that disagree. `docs/vision.md` §1 still describes the 2026-09-02 model: `follows`/`supports` edges, per-session understanding levels, and Louvain clusters. `docs/architecture.md` §6 (the "canonical, as-built" spec) and the code record a later redesign from 2026-09-27 to 09-30 that replaced most of that. Even the header comment of `src/core/contracts/graph.ts` still mentions follows/supports edges and auditor "bridging edges", both of which have since been deleted. Architecture §7 describes batch problem sets that were themselves deleted on 2026-10-04 (`814c2ad`). Below, **current** means what the code does at `3dc8847`. The superseded designs are kept in §7 because the reasons they broke are the useful part.

---

## 1. Node theory

**There is one global graph per learner, and it is an objective world model.** Everything learned across all sessions and imported notes goes into one persistent graph, which is the app's home page (`docs/vision.md` §1 intro; `docs/architecture.md` line 5). The graph is meant to hold *facts about the world*. Nothing relative to a learner or a session is stored in it (vision §1, "What the graph is").

**Every node is a true proposition**, not a concept. A node is a claim stated objectively, in minimal form, at full precision (vision §1). The current extractor doctrine, `EXTRACTION_CORE` in `src/agent/subagents/extraction.ts` (~L401), restates this. Each statement is one self-contained idea. It may not depend on the source's own scaffolding, such as claim numbers, axiom tags or section labels. Nothing is said about the learner or the teacher.

**Truth is relative to context, and the surrounding subgraph supplies the context.** "Gravity is a force" and "Gravity is not a force" can both be nodes. Each is true in its own setting (classical mechanics vs. general relativity). No `context` field disambiguates them. What a node connects to does that (vision §1).

**Node schema** (`GraphNode`, `src/core/contracts/graph.ts`):

- `id`: an opaque `n_…` id assigned by the store.
- `name`: a very short headword-like label ("Will to power"). It is display-only. It is not unique, not an identity key, and deliberately imprecise. The first line written for the id sets it, and later re-encounters never change it.
- `statement`: the full-precision proposition and **the identity anchor**. The auditor judges re-encounters against it (§3).
- `aliases`: the verbatim phrasings that sources used. They record identity decisions.
- `provenance`: every `(chatId, messageId)` point where the node came up (§3).
- There is no `kind`, `description`, `role`, `level` or state field. A `kind` and a `description` were tried and removed (§7).

**There are no misconception nodes.** A myth enters as its true correction, e.g. "The 10%-of-brain claim is a myth" (vision §1). Originally, the fact that a learner *held* the wrong idea went into an event ledger. Since 2026-09-27 that ledger no longer exists (§5), so the graph records nothing about the learner being wrong.

**What earns a node: being load-bearing.** The current extractor is told to pull out the core ideas a reference work on the subject would teach. An idea qualifies only if the source's arguments *run through* it. Examples, notation glosses, restatements, name-drops and historical narrative get no node, or stay as bare unconnected ideas (`EXTRACTION_CORE`). This bar was raised on 2026-09-29 after the first real data came out hub-and-spoke (§7).

## 2. Edges: chains are stored, edges are derived

### Current model (2026-09-30, "chains-primary")

**Only propositions and reasoning chains are stored.** `GraphChain` (`contracts/graph.ts`) has an `arg_…` id, `premises` (≥1 node ids), a `conclusion` (a node id), provenance and `createdAt`. A chain is one argument: its premises **jointly** entail its conclusion.

- Two independent arguments for the same conclusion are **two chains**. They are never pooled into one premise set.
- A conclusion can appear again, by id, as a premise of later chains. That is how derivations stack.
- A proposition that no argument uses sits in the graph with no chain.
- Entailment is the only relation that earns a chain. Historical, narrative or "related to" connections get no chain at all (`EXTRACTION_CORE`).

**Edges are a lossy view rebuilt on every read.** `deriveView` in `src/core/graph.ts` (~L456) rebuilds the canvas each time:

- A multi-premise chain becomes an **implication junction**: an invisible point where the premise lines meet, with one arrow out to the conclusion.
- A single-premise chain becomes one direct arrow.
- A chain that refers to a deleted node is dropped.

`GraphSnapshot` (contracts) carries both forms:

- `edges` / `impLinks`: the drawing.
- `logicalEdges`: every chain contracted to direct premise→conclusion arrows, used for depth.
- `chains` / `propositions`: the stored truth.

Consumers that reason, namely the chain table, practice and the data-format reader, are told to read `chains` directly and never the derived edges. The joint-premise structure cannot be recovered from the drawing (`skills/learnharness/references/data-format.md`, "Reasoning chains").

**Why the stored truth changed from edges to chains** (`4985b6f`, architecture §6 "read channel"). With typed edges, two separate arguments for E (`A∧B⇒E` and `C∧D⇒E`) collapse into one four-way fan-in that looks like a single argument from A, B, C and D. A chain store keeps a one-to-one match: one stored argument, one visual argument. `supports` edges were retired the same evening. Typed edges no longer exist anywhere. The pre-chains graph data was wiped, with no migration.

**Merging and simplification** (`mergeFindings`, `simplifyChains` in `src/core/graph.ts`):

- Chains are deduplicated by (sorted premises, conclusion). If another source asserts a known argument again, the chain keeps its first `arg_` id and its provenance gains the new source.
- At every merge, a maintenance pass walks the whole chain ledger and drops chains that are provably redundant:
  - **Fewest premises wins:** a chain is dropped if a kept chain for the same conclusion uses a strict subset of its premises.
  - **Ancestry cover:** `[A,B]⇒X` plus `[X,C]⇒Y` makes a later `[A,B,C]⇒Y` redundant, and this works transitively.
- Nothing is re-derived after the fact. Only provable redundancy is removed.

### What "depth of reasoning" means

The 2026-09-02 vision said dependency strength and depth are **derived at read time from topology and never stored** (vision §1, "Edges"). What is actually built is narrower:

- **Inference depth** (`inferenceDepths`, `src/core/layout.ts` ~L76) is the longest directed path from a base node over `logicalEdges`.
  - Depth 0 means a foundation: nothing derives it.
  - Cycles are handled safely. Strongly connected components are condensed, so members of a cycle share a depth ("mutual support reads as equal footing").
- **The depth layout is an optional force** (`DepthAnchorMode`, `src/core/layout.ts` ~L54; settings in `src/core/render-settings.ts` ~L209). Default is `off`.
  - `vertical`: inference levels become rows, foundations at the bottom, arrows pointing up.
  - `radial`: levels become rings, foundations at the centre, and the outer ring is "the edge of the learner's knowledge".
  - Implication junctions are anchored halfway between their highest premise and their conclusion (`35d8bc1`). Depth is a property of propositions, not of drawn geometry (`af666aa`).
- **Nothing more is implemented.** No "strength" score exists, and no node state is computed from depth. The vision's "node states computed from the depth and strength of dependencies" was never built. The state model was later moved out of the graph entirely (§5).

## 3. The pipeline: extractor → auditor → merger

Only the extraction pipeline writes to the graph (architecture §6). Nothing else appends to `data/graph/*.jsonl`. The one exception is layout positions.

**Triggering and coverage.** The unit of coverage is the **message**.

- A per-chat `coverage.jsonl` ledger stores a fingerprint (sha256) of each message *as the extractor saw it*. "Uncovered" means the fingerprint differs. It is never tracked twice.
- A run starts when uncovered tokens reach a budget (`graph.extractionChunkTokens`, default 8192). Each run processes the oldest uncovered messages in greedy, token-budgeted batches.
- This replaced the earlier "every N quiz answers" trigger (`2678f04`). Sessions without quizzes extract too, and partial sessions still add to the graph. The "update continuously" requirement in vision §1 comes from here.
- Since 2026-09-28 the extractor sees **only the teacher's prose**. It does not see learner messages, quiz blocks, tool calls or reasoning traces (`1f5e21a`). So a learner's answer can never open an extraction, and an edit to teacher prose re-opens only its own message (`core/coverage.ts`; architecture §6).

**Stage 1, the extractor (LLM, single source).** It sees one stretch of one source. It is blind to the plan tree and blind to the rest of the graph. It submits `SessionFindings`: propositions (local ids `p1…`, name, statement, aliases, and for sessions a `messageId`) plus chains.

- **It builds on its own source's digest.** When the source has already produced material, the prompt carries a digest of it, "THE GRAPH SO FAR" (`sourceDigest`, `extraction.ts` ~L448). The digest lists every node and chain whose provenance includes *this source*, with ids verbatim. The extractor is told to reference those ids rather than restate them, and to derive new material from conclusions already established.
- **A source's batches therefore run strictly in order.** Different sources run in parallel, up to three LLM jobs process-wide.
- **Validation errors go back to the model.** Every chain endpoint must resolve to a submitted id or an existing `n_` id, and a chain cannot reference itself. A violation goes back to the model as a tool error, and it resubmits.

**Stage 2, the auditor (LLM agent loop, global scope).** It never sees the source, and it never sees the chains. It receives only the extractor's propositions. It explores the existing graph through read-only tools in `src/agent/tools/graph.ts`, `auditorGraphTools`:

- `list_sessions`
- `list_propositions` (full statement text)
- `find` (a glob over names, statements and aliases; each hit says which session the node was born in)

Its procedure is prescribed (`5707672`). It lists sessions once, reads the related ones in full, uses `find` as a targeted sweep, then submits. Its whole output is `{ links: [{ id, linkTo }] }`. A link means: this extracted proposition *is* that existing node.

- **It does not drop or edit findings.** The extractor is fully trusted.
- **It has never created relations since 2026-09-28** (`3d9d207`).
- **Its bias reversed.** The 2026-09-02 rule was "conservative: duplicates over wrong merges". The 2026-09-27 rule is equivalence bias: paraphrases, rewordings and compressions of the same claim **merge**. The current instructions frame the job as hunting for correct merges, not guarding against wrong ones.

**Stage 3, the merger (deterministic, `mergeFindings` in `src/core/graph.ts` ~L148).** It joins the findings with the auditor's verdicts:

- **Linked propositions** get a link-append line for the existing node: the source's statement and aliases join `aliases`, and provenance is unioned.
- **Unlinked propositions** get a new `n_` node. Two identical statements without a link verdict become two nodes. The merger never matches strings (test: `tests/graph.test.ts` "never string-matches without a verdict").
- **Chains** resolve through a map local to the job. Existing `n_` ids from the digest pass through unchanged. Chains are then deduplicated and simplified (§2).
- **Coverage checkpoints** are written last.

Audit and merge run in a **process-wide FIFO critical section**. Each auditor therefore explores the graph as it actually stands, not a graph another job is about to change, which would mint duplicates (`46e128d`). If any stage fails, nothing is checkpointed and the next trigger re-runs the work.

**Provenance is per message.** Every node records each `(chatId, messageId)` point. Since 2026-10-13, the extractor names the teacher message each proposition came from, and the merger stamps it (`664c1bf`), so the UI can deep-link to the exact passage. Chains carry only chat-level provenance. Imported notes use the file (`src_…` id) as the anchor, with no message id. Between 2026-09-28 and 10-13, provenance was chat-level only, because the verbatim-evidence fields were cut to stop weak models wasting retries (`ExtractedProposition` comment).

**The notes front door.** The same pipeline runs on raw personal notes in any text format (`POST /api/graph/import`). Each file becomes a `NotesSource` with a deterministic id derived from a hash of its path, and it plays the role a chat plays.

**The ledgers** (`src/store/graph.ts`, `data-format.md`):

| File | Holds |
|---|---|
| `nodes.jsonl` | Append-only. The first line for an id defines it; later lines are link-appends. |
| `chains.jsonl` | Chain lines. |
| `coverage.jsonl` / `sessions.jsonl` | Extraction checkpoints. |
| positions file | Layout positions. |

Readers merge lines by id. Deleting a chat or simplifying chains *rewrites* the ledgers atomically, so they are not strictly immutable. Deletion cascades: deleting a proposition kills every chain that references it (architecture §6, "Deletion is full death").

## 4. How nodes from different domains and sessions connect ("intermingling")

This is what #159 most needs. The current answer is narrow.

**Identity is the only mechanism for crossing sources.** The auditor's verdict says so explicitly. Relations come from the extractor alone, and a batch connects to the existing graph only through the equivalences the auditor finds (`AuditVerdicts` doc comment; architecture §6, "Division of trust"). No stage draws a relation between nodes from different sources by inspection.

**How a bridge actually forms:**

1. Session B (say, on gradient descent) extracts a proposition, `p3`, and a chain `[p3, p5] ⇒ p7`.
2. The auditor judges `p3` to be the same claim as `n_42`, which was born in session A (say, on functional analysis). It links them.
3. The merger resolves `p3` to `n_42`. The chain is stored as `[n_42, n_new5] ⇒ n_new7`. That is a stored argument whose premise belongs to A's domain and whose conclusion belongs to B's.
4. `n_42`'s provenance now includes session B, so `n_42` appears in **B's digest**. B's later stretches can chain on it directly by id.

So intermingling happens when a shared proposition is identified, and grows through the digest. Nothing ever says "these two domains are related". A bridge exists only when one domain's argument genuinely runs through a proposition that another domain also holds. The vision cites "Nietzsche's will to power follows Schopenhauer's will" as the kind of inter-domain arrow it values (vision §1, "Clusters"). (The functional-analysis ↔ gradient-descent pairing here is my illustration. It is not an example from the LearnHarness repo.)

**What follows from this design:**

- **Bridges depend on matching phrasings at the right grain.** If the two sessions state the shared fact at different precision, cross-source chaining fails unless the auditor's equivalence bias merges them. That pressure is part of why the bias was flipped toward merging (§7).
- **The first stretch of a new source cannot chain to anything outside itself.** It runs with no digest. Cross-domain chaining only becomes possible after an identity link has pulled a foreign node into the source's provenance.
- **No relation is ever minted between two existing nodes.** Two pre-existing propositions from different domains that are, in fact, related stay unconnected until some later source states an argument linking them. Auditor-drawn "bridging edges" existed for about a day (2026-09-27 to 09-28) and were removed. The owner ruled that argument structure comes only from the extractor (`3d9d207`).
- **Deleting a session repairs itself** (`tests/graph.test.ts`, "delete-nodes: the shared node survives…"). A shared node survives with the other session's content, and its birth moves to its earliest remaining contributor.

### Clusters as regions

The vision (2026-09-13) called for clusters as **objective domains**, found by Louvain community detection on the edges, with LLM-named labels kept stable by a "core-survival" rule (vision §1, "Clusters"). That was built, replaced by embedding-based agglomerative clusters, and then **replaced again on 2026-09-23 by birth-session clusters** (`0fcffdf`; `src/core/session-clusters.ts`; architecture §6):

- A proposition's cluster is the **session (or notes file) that first created it**, taken from `provenance[0].chatId`. The cluster's label is the session title or the file path. No model call and no embeddings are involved.
- An implication junction joins the cluster that most of its *premises* belong to. Ties go to the session that asserted the chain (`impClusterKey`).
- Hulls are drawn only for clusters with ≥3 members (`MIN_CLUSTER_SIZE`, `src/core/clusters.ts`).

So "regions" are currently **where knowledge was born, not what it is about**. The commit records the owner's view that the session that minted a set of propositions is the honest region they belong to. A node first met in an ML session stays in the ML region even if later functional-analysis sessions reuse it. Cross-domain structure shows up as arrows crossing birth-session hulls. Practice's cluster picker also uses the birth-session partition (architecture §7).

## 5. "Understanding is inferred, never stored" and the event ledger

The principle has held throughout. Where the evidence lives has moved twice.

1. **2026-09-02 (vision §1).** An append-only **event ledger** held quiz outcomes, rebuilt mechanically from quiz tool parts, plus a per-session **understanding level** for each proposition from the extractor. From 2026-09-08 that level was a closed five-word scale: `solid`/`shaky`/`accepted`/`resisted`/`not yet engaged`. Node state was meant to be *computed on read* from this ledger plus topology. A transitional five-class state derivation was built and then removed (2026-09-08). The graph has rendered nodes with no state since then.
2. **2026-09-27 cleanup (`1b50013`).** **The event ledger was deleted.** `LedgerEvent`, `UnderstandingLevel` and `events.jsonl` were all removed, and the extractor stopped judging the learner. The graph now holds "raw reasoning chains only". Assessment was handed to the future practice module.
3. **2026-10-06 assessment vision** (`docs/vision-assessment.md`, deleted in the docs diet; read at `0a7d12c^`). It defines mastery *per proposition* as a forecast: the estimated probability that the learner can exercise the proposition in a fresh, unaided retrieval.
   - The estimator is a Beta belief with time decay, fed only by concluded **practice** problems. Teaching sessions are excluded on purpose, partly because teach-phase quizzes tag *plan-tree* nodes, not graph propositions.
   - Chain readiness is derived on read as the minimum (or product) over the member propositions.
   - **No new storage.** Mastery is a computed view over the chat records of practice sessions. This design is unscheduled and not built. Only the hook exists: practice `problem` calls carry `target` proposition ids, validated against the whole graph (`resolveTargetId`, `src/core/chains.ts`; `src/agent/tools/practice.ts`).

So today, nothing about the learner touches the graph, not even derived state. #159's framing, "understanding inferred from an event history", matches the 2026-09-02 design, not the current code.

## 6. How sessions read the graph

- **Teaching (prober phase).** No context is injected. Semantic top-K injection at session start was built on 2026-09-15 and killed on 2026-09-23 (`6b13583`). Instead, the prober has two gated read-only tools (`proberGraphTools`, `src/agent/tools/graph.ts`):
  - `list_sessions`: birth sessions with counts and dates.
  - `list_propositions(session)`: **names only**. The owner ruled that the map's organisation is the prober's business and its prose is not.

  The probe doctrine tells it to read the map first, so a strand already held is not re-probed (`src/agent/prompts/prober/10-probe-doctrine.md` §1). The teaching phase works from its own **plan tree**, a coarse view of the lesson's minimal derivation tree scoped to the session. The plan tree never feeds the graph (`docs/teaching-methodology.md` §7b; vision §2).
- **Practice sessions** (since 2026-10-04, replacing batch problem sets):
  - The learner picks propositions or a cluster from the graph or chain table. The route resolves the picks, derives the chains among them (`chainsForSelection`: a chain is included only if its conclusion *and* every premise were picked), and writes a **graph-context marker** as the first message (`90893ae`).
  - The practice agent poses problems tagged with target proposition ids, and it can also call the map readers.
  - Practice is defined as *strengthening*: broadening the cues that bring a proposition to mind, not assessing it (`src/agent/prompts/practice/10-doctrine.md`; `docs/vision-extensibility.md` at `0a7d12c^`). Nothing is written back to the graph.
- **The chain table**, a three-level overlay of birth cluster → chain → statements, is both the management surface (selection, deletion) and a home view that can replace the canvas (`962d308`).

## 7. What broke in practice and was amended (dated)

| Date | What changed | Why (as recorded) |
|---|---|---|
| 2026-08-22 → 09-02 | Building the graph live from the teacher's plan-tree tools → **post-hoc, tree-blind extraction** | What the teacher formalises is relative to the session. The graph must not inherit those choices (vision §1). |
| 09-02 | `requires` edges → `follows`/`supports`; misconception nodes and `taught` events dropped; provenance per message | The node-theory redesign (vision amendments table). |
| 09-08 | `statement`+`description` → `name`+`statement` | On real data, full-sentence labels on the canvas were illegible: ten-line labels printed over each other (vision §1). |
| 09-08 | Understanding note → closed five-word scale enforced by schema; five-class node states removed | Free-text levels drifted. States waited on a real state model. |
| 09-15 | Quiz-count trigger → message-granular coverage with token budgets | Sessions without quizzes never extracted (`2678f04`). |
| 09-23 | Louvain → embedding clusters → **birth-session clusters**; graph-context injection killed; prober gets read tools | The owner ruled for zero configuration. The session that minted propositions is the honest region (`0fcffdf`, `6b13583`). |
| 09-27/28 | **Event ledger and understanding levels deleted**; auditor gets exploration tools instead of a full-graph dump; **equivalence bias**; extractor sees teacher prose only | A full-graph dump bloats context. Assessment moves to practice (`1b50013`, `1f5e21a`). |
| 09-28 | Auditor outputs verdicts only; its bridging edges removed | Restating findings cost an order of magnitude more output and let the auditor change extractor output (`f11b166`, `3d9d207`). |
| 09-29 | Mappings ledger deleted; resolution is per job, in memory | The persisted table silently dropped same-id propositions across chunks and welded wrong edges (architecture §6; `8355fba`). |
| 09-29 | Extractor bar raised from "every proposition" to "a reasoning skeleton, precision over recall" | Diagnosis over 4 sources, 173 nodes, 216 edges: `supports` made up 62–83% of edges, the topology was hub-and-spoke, a third of nodes had degree ≤1, and hub edges followed essay flow rather than logic (`86ba280`). |
| 09-29 | Auditor exploration procedure prescribed | It looped on `find` without end (`5707672`). |
| 09-30 | **Chains-primary**: stored chains replace typed edges; `supports` retired; data wiped | Edges could not keep independent arguments apart (`4985b6f`). |
| 09-30 | A "spine" stage for assembly across stretches added, then removed the same day; replaced by **digest-aware serial extraction + chain simplification** | 0 of 133 chains crossed a stretch boundary. The spine added cost with no visible gain. The real problems (restatement nodes, shallow re-derivations) happen when nodes are minted (`52c0253`, `91341a9`). |
| 09-30 | Implication nodes become invisible geometry; single-premise chains collapse; depth computed over logical edges | Implication nodes drawn as fake propositions misled (`719f7f9`, `af666aa`). |
| 10-06 | Positions for `arg_` junctions persisted | Every drag purged them, and the graph "splattered from the middle" (`f82318c`). |
| 10-13 | Message anchors restored on propositions | Deep links to the source passage (`664c1bf`). |

## 8. Implications for Broadly's learner-wide map

Broadly's current node (`mapNode` in `apps/web/lib/learning/schemas.ts`) is a **concept with a kebab-case slug**. It carries a description framed around the outcome, a `role` (goal / core / prerequisite / supporting / next-level), a `bloom` level and a per-resource `coverage`. Edges are typed (`relationshipType`: prerequisite, part-of, supports, adjacent-to, next-level). Progress (`progressState`: not-yet → in-view → engaged → demonstrated) is stored per outcome in `mapProgress`. Accepted movement is mirrored per learner in `concept_ledger`, which is unique on (learner, conceptId), so concept identity is the slug.

### What transfers

- **Keep a node's intrinsic content separate from its relation to an outcome.** LearnHarness stores nothing relative to the learner or the session on a node. Broadly's `role`, `coverage` and the outcome-framed `description` are exactly the session-relative layer LearnHarness keeps off its graph. That points to a node holding only intrinsic content (label + precise statement/definition + aliases), with roles stored per outcome as a view over shared nodes.
- **Make identity a judgment with an audit trail, not slug equality.** Broadly already asks the model to "reuse an existing map node id when the concept is the same". LearnHarness turns this into a dedicated linking step: an agent with search tools over the learner's whole map, aliases that record every phrasing that merged, and provenance that unions. Its lesson on bias is concrete. Conservative linking gave duplicates and no cross-source bridges, and equivalence bias fixed that. Wrong merges are the cost.
- **Cross-domain links come from shared nodes, not from asserted "related-to" edges.** If Broadly wants intermingling it can trust, the safe version is LearnHarness's: two outcomes connect where a node is genuinely the same, and where an argument or prerequisite in one outcome runs through a node owned by another. Nothing is drawn merely because two things seem related.
- **Provenance per piece of evidence.** Recording every point (resource + segment, coach turn) where a node came up maps directly onto Broadly's segments and evidence. It powers "where did I see this" deep links.
- **A single writer and append-only ledgers**, with derived views recomputed on read (clusters, depth, readiness). This fits Broadly's "the learner accepts every change" rule well.
- **Foundations at the bottom as an optional layout.** Inference depth (longest path, with cycles handled) is cheap. It gives Broadly a way to show "the click": loose nodes being pulled under fewer generators.

### What clashes

- **Node grain.** LearnHarness nodes are *propositions*: true, self-contained claims. Broadly's are *concepts* (1–4 word labels), and its outcomes are *capabilities* ("be able to do X") with Bloom levels. A capability is not a true proposition, so the `goal` node has no place in LearnHarness's world model. LearnHarness itself keeps two resolutions on purpose: a coarse plan tree scoped to the session, and fine propositions (`teaching-methodology.md` §7b). It never merges them.
- **Roles are relative, not intrinsic.** "Prerequisite", "goal" and "next-level" are true only relative to an outcome. LearnHarness would never store them on a node. Broadly's `relationshipType` mixes intrinsic relations (part-of, maybe prerequisite) with outcome-relative ones (next-level, adjacent-to), and with a soft one (`supports`) that LearnHarness found to be 62–83% noise and then deleted.
- **Edges as stored truth.** LearnHarness found pairwise typed edges couldn't represent "these premises *together* give that conclusion", and moved to chains. Broadly's prerequisite edges have the same ambiguity: does B need A *and* C together, or either one? Whether that matters depends on whether Broadly ever reasons over the structure, for gap-finding or readiness, or only draws it.
- **Progress states.** In LearnHarness the graph carries **no learner state**. Its planned mastery is a forecast, computed from practice evidence and never stored. Broadly *stores* learner-accepted progress states per outcome and per learner (`concept_ledger`). That fits Broadly's product, where the learner accepts updates, and is a deliberate difference. The question it raises is where a learner-wide state lives once one node is shared across outcomes. `carriedFrom` already shows the strain: progress shown in one outcome counted in another.
- **Misconceptions.** Broadly keeps suspected misconceptions with `nodeId` and repair activities. LearnHarness has no misconception nodes, and after deleting its ledger, no record of misconceptions either. Broadly can keep its approach (misconceptions as evidence or state, not nodes), which matches LearnHarness's 2026-09-02 position.
- **Clusters.** Broadly's equivalent of LearnHarness's birth-session clustering would be clustering by "first outcome". That would show *where* something was learned, not *what domain* it belongs to. LearnHarness abandoned both of its content-based options (Louvain, embeddings), chiefly for simplicity and zero configuration. Nothing showed they failed on quality, though the vision itself flagged sparsity as the honest risk for community detection.

### Open choices for #159

1. **What a node is:** concept, proposition, or both at different zoom levels (concepts as named regions over propositions)? If propositions are added, what minimum claim does a video segment or a coach turn yield, and is Broadly's extraction budget (Gemini, a daily AI budget) enough for an auditor-style linking pass on every new outcome?
2. **Node identity across outcomes:** keep slug equality (`concept_ledger`'s unique key), or a linking judgment over the learner's whole map with aliases and provenance? Which bias: merge paraphrases (bridges, risk of wrong merges) or stay conservative (duplicates, no intermingling)?
3. **Where roles live:** move `role`, `coverage` and the outcome-framed description to an outcome↔node join, leaving the node with intrinsic content only? Then the `goal` node becomes the outcome itself, not a node in the shared map.
4. **Which edge kinds survive, stored or derived:** keep `prerequisite` (and maybe `part-of`) as intrinsic, drop or derive `supports`/`adjacent-to`/`next-level`? Should joint prerequisites be represented as grouped premises (LearnHarness chains), or is a flat edge enough for what Broadly computes?
5. **How domains connect:** only through shared nodes (LearnHarness), or also through relations a model proposes between existing nodes in different outcomes, accepted by the learner? The second is what LearnHarness built and removed within a day.
6. **What a learner-wide state is:** one state per node across outcomes (merging `mapProgress` into `concept_ledger`), or per-outcome states with a derived learner-wide read? Is anything inferred from structure (e.g. readiness = min over prerequisites), or is it always learner-accepted?
7. **Regions and the click:** where the learner first met it, what it is about (content clustering), or regions drawn from outcomes? Show depth (foundations at the bottom) by default, or as an optional lens, as LearnHarness does (default `off`)?

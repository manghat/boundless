# A shared concept backbone for Broadly's knowledge graph

_Research note, 2026-11-04. Builds on `docs/learning/knowledge-graphs/reference/broadly-knowledge-structure-today.html`. This note is input to a decision. It does not record one._

## In one paragraph

A shared concept backbone is a registry of concept ids that sits beside every learner's own map. Each learner's concepts can point at a backbone concept, but the learner's wording, verdicts and progress stay on their own map. It is worth designing for now and building only when a feature needs it. Gap → resource routing is the likeliest feature to need it first.

Grounding the idea in the code changes the design in one important way. The backbone should join **video concepts** (`externalId/slug`), not **learner concepts**. A video's understanding is already shared across learners and holds no learner data. So a backbone over video concepts can be seeded with zero users, keeps learner ownership intact by construction, and uses learners' Same Idea verdicts only as anonymous votes.

The main danger is identity. Wrong merges spread, and transitive closure makes them spread further. Each risk below has a concrete answer, and most of the answers already exist in some form in `shared-fixes.ts`.

## 1. What exists today (from the code)

| Fact | Where |
| --- | --- |
| Every knowledge-graph row is keyed by `learner_id`: concepts, facts, chains, edges, aliases, verdicts and outcome links. | `apps/web/lib/db/schema.ts` (`learner_concepts` … `outcome_concepts`) |
| A video's understanding is **copied across learners**. Any ready understanding of the same YouTube id is reused, so all learners on a video share its concept slugs and fact keys (`${externalId}/${factSlug}`). | `findReusableUnderstanding`, `apps/web/lib/learning/service.ts:106`; `reuse.ts` |
| Concepts and facts hold only what is true everywhere. Role, coverage, wording and Bloom level live on `outcome_concepts`. Only `prerequisite` and `part-of` edges are stored. | `learner-map.ts` header, `ConceptEdgeType` |
| Same Idea finds candidates by embedding (`gemini-embedding-2`, 768 dimensions), keeps pairs above a cosine floor of 0.79, and judges the top 4 per provisional concept. The model merges only at the same grain and the same Progress State. Anything else becomes a Stack for the learner. The learner's verdict always wins, and a merge is an alias that can be undone. | `same-idea.ts`, `ai/same-idea.ts`, `writeSameIdeaVerdicts` |
| Embeddings are stored as `real[]` with `embedding_model` and ranked per learner in code. There is no vector store. | `learner_concepts.embedding`, `same-idea.ts` header |
| Shared fixes work for pairs of **one video's** slugs: at least 5 learners, at least 80% agreement, latest verdict per learner, learner verdicts only. The fix is offered as a Stack and never applied. Only counts are stored, and the owner is alerted. | `shared-fixes.ts`, `shared-fixes-store.ts`, `shared_fixes` table, decided in boundless#174 |
| The Gap-Closing Finder searches the web per gap, then runs up to 4 model checks on candidate videos. | `finder.ts` (`CHECK_LIMIT = 4`), `ai/find.ts`, `gap_finds`, `resource_candidates` |
| A vector store or pgvector would be a **stack decision**. | `docs/architecture/stack-freeze.md` |

What is missing is any link **across videos**. "Gradient descent" in video A and in video B stay unrelated until each learner's own Same Idea check joins them on that learner's map. There is also a hidden versioning risk already: if a video is ever understood again with a different model, its slugs can change, and every shared fix keyed on the old slugs is orphaned.

## 2. The design move: back the backbone with video concepts

The previous explainer framed the backbone as "learner concept → shared concept". The code suggests a better shape:

```
backbone concept  (bb_…, a stable id, never reused)
   ▲ closeMatch / exactMatch (the mapping, with counts and status)
video concept     (externalId/slug, shared by everyone on the video, no learner data)
   ▲ already true today: arrival key + ConceptSource
learner concept   (con_…, learner-owned: label, aliases, progress, verdicts)
```

- **Members are video concepts.** A learner concept reaches the backbone only through its `ConceptSource` (`video-understanding` → `externalId` + `conceptSlug`). A concept the learner created (from a planner link, an Untangle or practice) never enters the backbone. Section 4 suggests how Untangle stops could join later.
- **Learner verdicts are votes, not writes.** When a learner judges two concepts from *different* videos to be the same, that verdict counts towards a mapping between the two video concepts, exactly as `tallyVerdicts` counts within one video today. Nothing about the learner is stored. The same holds for "Not the same".
- **The learner's map reads the backbone only as offers.** Stacks ("Other learners found these are the same idea"), routing suggestions and prerequisite hints. It never writes an alias, edge or label for the learner.

This keeps design 2 (shared backbone, personal layers) and stops well short of design 3 (one global graph). It is also the natural generalisation of shared fixes: today a pair key is `(externalId, aSlug, bSlug)`, and across videos it becomes `(externalIdA/slugA, externalIdB/slugB)`.

### A minimal sketch of the shape (not a schema proposal)

| Table | Holds | Notes |
| --- | --- | --- |
| `backbone_concepts` | id, preferred label, neutral definition, status (`active` / `retired`), retirement reason, created/retired at | Ids are never reused. A retired concept points at its successors. |
| `backbone_members` | video concept key → backbone id, match (`close` / `exact`), status (`proposed` / `offered` / `settled`), counts (same, different), embedding model, decided by (`model` / `crowd` / `owner`) | One row per video concept. This is the SKOS mapping. |
| `backbone_successors` | retired id → successor id, association (`same-as` / `possibly-equivalent-to` / `replaced-by`) | SNOMED CT's historical associations. Covers merges and splits. |
| `backbone_edges` | from, to, `prerequisite` / `part-of`, support counts (how many videos and learner verdicts back it), status | Edges between backbone concepts that hold everywhere. Never anything outcome-relative. |
| `backbone_pair_tallies` | the cross-video generalisation of `shared_fixes`: pair key, same, different | Counts only. |

## 3. Advantages, and when each one actually pays

| Advantage | What it gives | When it pays | Honest caveat |
| --- | --- | --- | --- |
| **Gap → resource routing** | "Your gap, *matrix multiplication*, is taught well at 3:10 in this video." The Finder looks up videos whose concepts map to the gap's concept before running a web search, and then runs fewer of its 4 model checks. | Once there are a few hundred understood videos in one domain. **No users needed**: understandings from the owner's own use and from eval runs already count. | Routing needs the *segment* that teaches the concept and a quality signal, not just membership. The video understanding already holds segments, so this is a join, not new extraction. |
| **Same Idea resolved once** | A learner importing a video whose concepts are already mapped gets suggested Stacks straight away and needs fewer embedding and judging calls at the checkpoint. | When learners overlap on topics. | Savings are small at Broadly's scale: embedding costs $0.20 per million tokens (`cost.ts`). The real gain is a sensible map from the start, not cost. |
| **Prerequisite edges that improve with use** | Edges backed by many videos and verdicts become trustworthy, which enables knowledge space theory (KST) inference ("demonstrated X, so probably holds its prerequisites") and an outer fringe ("ready to learn next"). | When edges are backed by more than one video. ALEKS reports about 0.93 success on outer-fringe items, but with expert-built structure. | Crowd agreement on prerequisites is only moderate (κ ≈ 0.5–0.65 in Talukdar & Cohen 2012 and Pan et al. 2017). Use edges as priors, never as proof. |
| **Population insight** | Where learners get stuck, misconceptions that cluster on a concept, which segment teaches a concept best, and how hard each fact is for spacing. | Needs real learner volume. | This is the part that touches learner data, so it carries the strongest privacy requirements (risk 6). |
| **Interop** | Backbone concepts can carry `closeMatch` links to Wikidata (CC0) and ESCO (published as SKOS, with persistent URIs). | Whenever a partner or funder asks. | A link to an external vocabulary is a claim, so keep it at `closeMatch`. ESCO's knowledge concepts are coarser than video concepts. |
| **Funder story** | "An open, evidence-backed map of how ideas connect, grown from what learners confirm." | Now, as a direction. | Don't claim it exists. With no users, say "designed so that…", not "learners have built…". |

## 4. Risks and a concrete solution for each

### Risk 1: blast radius of a wrong merge

**The problem.** Today a bad merge hurts one learner and can be undone. In a shared graph it spreads. Transitive closure makes this much worse. When sameAs.cc took the closure of about 559M `owl:sameAs` links, more than 177K names of different countries, cities and people were falsely equated (Raad et al. survey). Estimated error rates for sameAs links range from 2.8% to 20%. Entity-resolution surveys find connected components, which is closure clustering, the *least* accurate clustering method (Christophides et al. 2020; Saeedi et al. 2017).

**Solution.**
- **Default to `closeMatch`, which SKOS says is not transitive.** A video concept joins a backbone concept by its own direct evidence and never by chaining A≈B, B≈C ⇒ A≈C. Promote to `exactMatch` (transitive, per SKOS) only through the stricter gate in risk 2.
- **Cluster with a centre, not by closure.** Each backbone concept has a centre (its first or best-backed member). A video concept joins only if it matches the centre directly. This is Center / Merge-Center clustering from the ER literature.
- **Cap and alert.** A backbone concept whose membership grows unusually fast, or whose members' embeddings spread beyond a threshold, is frozen for review. The existing `owner_alerts` channel carries the alert.
- **No learner map changes because of a merge.** Learner maps receive only offers, so the worst case of a wrong backbone merge is a wrong *suggestion*. The learner's "Not the same" reply is itself a vote against the merge.
- **Respect grain.** Same Idea already refuses to merge across grain and links part-of instead. The backbone keeps that rule: a narrower video concept gets a `part-of` edge to the backbone concept, never membership.

### Risk 2: governance (who decides?)

**The problem.** The model, the crowd and the founder each fail in different ways. The crowd is thin at the start, the model is confidently wrong on siblings (the near pairs in the fixtures go up to 0.93 cosine), and the founder doesn't scale.

**Solution: three bands, after Fellegi & Sunter (link / non-link / possible link), with one owner per band.**

| Band | Who decides | Effect |
| --- | --- | --- |
| **Proposed** (possible link) | The model: embedding above the floor, then the same Same Idea judge prompt at the same grain. | Stored but **not offered** to anyone. Visible to the owner. Like Wikidata P460 "said to be the same as… uncertain or disputed". |
| **Offered** | The crowd: shared-fix thresholds across videos (at least 5 learners, at least 80% agreement, the latest verdict each). | Shown to learners as a Stack to confirm. This is the existing rule, generalised. |
| **Settled** (`exactMatch`) | The crowd at a higher bar (for example at least 20 learners and 90% agreement) **or** an owner decision, logged with a reason. | Used for routing and inference without asking. Still only an offer on learner maps. |

- Every transition is an append-only log entry. The existing verdict log is the template.
- The owner can always veto or retire.
- With zero users, everything starts in the proposed band. Routing may read proposed matches for *search seeding* (risk 5), because a wrong seed only costs one candidate check, never a learner-facing claim.

### Risk 3: granularity depends on context

**The problem.** "Gradient descent" for a curious teenager and for an ML engineer may not be one node. Noy & McGuinness: "There is no single correct ontology for any domain."

**Solution.**
- **Keep outcome-relative meaning off the backbone, which the code already enforces.** Role, coverage, wording and Bloom level live on `outcome_concepts` and never enter the backbone. Only label, neutral definition, and prerequisite and part-of edges are candidates.
- **Grain becomes structure, not identity.** Different grains are linked with `part-of` (SKOS `broadMatch`/`narrowMatch` across schemes), never merged. The Same Idea judge already returns `grain`.
- **Depth of treatment belongs to the segment, not the concept.** "Introductory" vs "rigorous" is a property of the video segment that teaches a concept, and it is what routing ranks on. The concept stays one node.
- **When a concept truly forks** (two communities mean different things), retire it with a split (risk 7) instead of letting one node carry both meanings.

### Risk 4: learner ownership ("the learner owns meaning")

**The problem.** A shared label or verdict could quietly overwrite a learner's wording or decision.

**Solution: rules that hold by construction, not by convention.**
1. The backbone has **no write path** into learner tables. The only consumers are the read functions that build Stacks, suggestions and routing offers. This can be enforced as a module boundary in the same way `learner-map.ts` is "the one writer".
2. A learner's own verdict always shadows the backbone for their pair. `sharedFixSuggestions` already skips pairs the learner has settled.
3. The learner sees their own labels. A backbone preferred label appears only as "also called…".
4. Offers carry provenance ("Other learners found…", with counts above the floor) and a one-tap "Not the same".
5. Concepts the learner created never leave their map unless a future, explicit, opt-in feature says otherwise.

### Risk 5: cold start with zero users

**The problem.** A shared graph's value scales with overlap, and Broadly has no users yet.

**Solution: seed from content, refine with people, as ALEKS does.**
- **Seed from video understandings, which need no learners.** Every understood video, including the owner's own and the eval harness videos, already contributes concepts with neutral definitions and `prerequisite` and `part-of` relations. Embedding them and running the Same Idea judge across videos produces a proposed backbone with zero users. ALEKS starts the same way: expert answers to the QUERY routine seed a first structure, assessment data replaces experts where their answers are unreliable, and the authors describe the work as "a highly demanding, data driven enterprise".
- **Use the seed only where being wrong is cheap.** Proposed matches seed the Finder's search ("check these already-understood videos first"), and the existing candidate check still runs, so a wrong seed costs at most one check. Nothing proposed is shown to a learner as a claim.
- **Cheap priors for edge direction.** A RefD-style signal (Liang et al. 2015) or simply "how many videos teach A before B" gives direction without any learner data.
- **Build nothing until a feature needs it.** Before then, the only obligation is to keep the inputs: the per-video understandings, the verdict log and `embedding_model`. All three already exist.

### Risk 6: privacy

**The problem.** Aggregates over learners can leak individuals, especially with small counts.

**Solution.**
- **The identity layer never touches learner data.** Its members are video concepts, which are derived from public videos.
- **Votes stay counts only.** `tallyVerdicts` reads `voter` to count each learner once and never stores it. Keep that bar exactly.
- **Raise the display floor.** The 5-learner threshold is fine for *acting* on a fix, but any count *shown* to anyone should follow a minimum-cell rule with complementary suppression. CMS publishes no cells with values 1–10, nor cells from which such a value can be derived. Show "several learners", not "6 of 7".
- **Population insight goes through differential privacy when it ships.** Counting queries have sensitivity 1, so Laplace noise at scale 1/ε gives ε-DP (Dwork & Roth). This is not needed until insight dashboards exist.
- **Deletion holds.** When a learner deletes their account, their votes cascade away with their verdict rows. Tallies are recounts (`refreshSharedFixes`), so the next recount reflects the deletion. Recompute on deletion, not just on the next verdict.

### Risk 7: versioning, merging and splitting shared concepts

**The problem.** Shared ids get merged, split and replaced. Anyone keyed to an old id breaks. OpenAlex replaced about 65K Concepts with about 4.5K Topics in 2024, froze the old ones and gave no mapping. A related risk already exists in Broadly: re-understanding a video can change its slugs.

**Solution.**
- **Never delete and never reuse ids.** Retire them. Wikidata keeps merged items as redirects because "we want to provide stable identifiers", and "under no circumstances should redirects be deleted or repurposed".
- **Typed successors, from SNOMED CT's historical associations:**

  | Event | Retirement reason | Association |
  | --- | --- | --- |
  | Merge | duplicate | `same-as`, exactly 1 target |
  | Split of a conflated concept | ambiguous | `possibly-equivalent-to`, 1 or more targets |
  | Superseded | outdated | `replaced-by`, at most 1 target |

- **A split re-asks learners.** After a split, any learner Stack that relied on the old concept is offered again against the new concepts. Wikidata's split procedure ("an item split is required when an item is conflated") starts by checking whether a recent wrong merge caused the conflation. Do the same and look at the log first.
- **Pin video slugs.** Treat `(externalId, slug)` as permanent once any learner holds it. A re-understanding must map its new slugs to old ones (the same Same Idea job, within one video) or keep the old ones. This is worth doing even without a backbone, because shared fixes depend on it.
- **Keep the log append-only**, so the backbone at any past time can be reconstructed.

### Risk 8: embedding-model drift

**The problem.** Google states that the gemini-embedding-001 and gemini-embedding-2 embedding spaces "are incompatible" and that upgrading means you "must re-embed all of your existing data". A backbone holding embeddings from two models silently produces nonsense similarities.

**Solution.**
- **Tag every vector** with model and dimension. `learner_concepts.embedding_model` already does this, and backbone members should do the same.
- **Compare only like with like.** The similarity function refuses mismatched models instead of comparing them. Today `cosine` silently uses `min(a.length, b.length)`, so add a guard.
- **Re-embed as a background migration.** Backbone members are video concepts, so they number in the thousands, not millions. At $0.20 per million tokens a full re-embed costs cents. Keep both models' vectors during the switch and cut over when the new one is complete.
- **Re-tune the floor.** `SAME_IDEA_FLOOR` was chosen for one model. Re-run `scripts/same-idea-thresholds.ts` on the labelled pairs before cutting over, as the code comment already instructs.
- **Verdicts outlive vectors.** Embeddings only *propose*. Crowd and owner decisions are keyed to ids, not vectors, so a model change never undoes a settled match. Backward-compatible embeddings (Shen et al. 2020) exist as a research route, but they are unnecessary at this size.

### Risk 9: cost

**The problem.** Migrations, a second identity pipeline, scaling the matcher across all videos, and a solo founder's attention.

**Solution.**
- **Phase it, and build each phase only when a feature asks for it:**
  0. **Now:** pin video slugs (risk 7) and guard `cosine` (risk 8). Both are small and useful without a backbone.
  1. **With routing:** proposed matches over video concepts, used only to seed the Finder.
  2. **With overlap:** extend shared fixes across videos (the offered band).
  3. **With volume:** settled matches, edge support counts, KST inference, insight.
- **Stay inside the frozen stack while it fits.** Matching in code is fine for thousands of video concepts if you block first. Blocking is the standard first stage of ER: group by normalised label tokens or a coarse topic, then compare within blocks. pgvector becomes worth a stack decision only when that stops being fast enough. Record it as an explicit decision then, per `stack-freeze.md`.
- **Measure the model calls it saves.** The Finder runs up to 4 checks per gap, and Same Idea judges the top 4 per concept. Count both before and after phase 1 in `ai_usage` and keep the evidence, in line with the evals policy.

## 5. Prior art, and what Broadly takes from each

| Source | What it shows | Take-away for Broadly |
| --- | --- | --- |
| W3C SKOS Reference §10 | `exactMatch` is transitive and a sub-property of `closeMatch`. Every other mapping property is not transitive. `exactMatch` is disjoint with `broadMatch` and `relatedMatch`. `owl:sameAs` is "typically inappropriate" for linking concepts across schemes. | Vocabulary for the mapping: close by default, exact by gate, never sameAs. |
| Wikidata Help:Merge, Redirects, Split, P460 | Merges leave redirects. Undoing one is a careful multi-step revert. Splitting is a documented repair. P460 records disputed sameness without merging. Data is CC0. | Retire ids, never delete them. A soft "proposed" band. Interop target. |
| Halpin et al. 2010; Raad et al. survey; sameAs.cc (ESWC 2018) | Identity is a scale, not a binary. Experts disagree (73 / 132 / 181 of 250 links accepted). Closure produces giant wrong classes. | Avoid closure, keep counts, expect disagreement. |
| Fellegi & Sunter 1969; Christophides et al. 2020; Saeedi et al. 2017 | Link / non-link / possible link with human review. Blocking → matching → clustering. Connected components is the worst clusterer. | Three bands, blocking, centre-based clustering. |
| Doignon & Falmagne 1985; 2015 chapter (ALEKS) | Knowledge spaces and surmise relations. Structure is seeded by experts and refined by data. Outer-fringe success is about 0.93. | Seed from content and the model, refine with learners. Use KST inference only on well-backed edges. |
| Talukdar & Cohen 2012; Pan et al. 2017; Liang et al. 2015 (RefD); MOOCCube 2020 | Prerequisite labels reach only moderate agreement (κ 0.47–0.65). Cheap priors work. Large concept/prerequisite datasets exist. | Treat edges as priors with support counts. |
| Metacademy (archived 2023); Khan Academy knowledge map (retired, unverified) | Shared learning graphs that were maintained by a team and then stopped. | A curated backbone is a maintenance burden. Grow it from use, keep it optional. |
| ESCO (SKOS, persistent URIs, versioned with delta files); OpenAlex Concepts → Topics | Good versioning practice and a cautionary tale. | Publish changes as deltas, never strand ids. |
| SNOMED CT editorial guide | Inactivate, never delete. Reasons map to typed historical associations (SAME AS, POSSIBLY EQUIVALENT TO, REPLACED BY). | The successor model for merges and splits. |
| CMS small-cell rule; Dwork & Roth | Suppress counts of 1–10 and anything they can be derived from. Laplace noise for counts. | Display floor; DP for insight. |

## 6. How this tests the current stance

| Stance (from the explainer) | Verdict |
| --- | --- |
| Keep the per-learner graph as the place where meaning and progress live. | **Holds**, and is strengthened: by construction there is no write path from the backbone into learner tables. |
| Grow the backbone out of shared fixes, learner concept → shared concept id. | **Refine it.** Grow it out of shared fixes, but with *video concept* → shared id as the membership relation, and learner verdicts as votes on those memberships. That removes most of the ownership and privacy risk and fixes the cold start. |
| Offered, never imposed. | **Holds.** It becomes the "offered" band, with a quieter "proposed" band below it and a "settled" band above it, which is used for routing and inference but is still only an offer on learner maps. |
| Build it when a feature needs it; routing is the likely trigger. | **Holds**, with two phase-0 fixes worth doing anyway: pin video slugs, and guard `cosine` against mismatched models. |

## 7. Open questions this note can't settle

These feed the Wayfinder map:
- Is routing really the first feature to need the backbone, and what does "taught well" mean as a ranking signal?
- What thresholds define the offered and settled bands across videos, and does the 5-learner floor survive a display floor of 11?
- Should concepts from Untangle Routes and practice (not from a video) ever join the backbone, perhaps through a shared Route library?
- Does a backbone concept get its own preferred label and definition, and who writes them (the model, the first video, the crowd)?
- At what number of understood videos does in-code matching stop being fast enough, triggering a pgvector stack decision?
- Do external links (Wikidata, ESCO) belong in v1 or only when a partner asks?
- How should re-understanding a video preserve its slugs?

## Sources

**Specs and docs**
- W3C, *SKOS Simple Knowledge Organization System Reference*, §10: https://www.w3.org/TR/skos-reference/ · *SKOS Primer* §3.1: https://www.w3.org/TR/skos-primer/
- Wikidata: Help:Merge https://www.wikidata.org/wiki/Help:Merge · Help:Redirects https://www.wikidata.org/wiki/Help:Redirects · Help:Split an item https://www.wikidata.org/wiki/Help:Split_an_item · Property:P460 https://www.wikidata.org/wiki/Property:P460 · Property proposal https://www.wikidata.org/wiki/Wikidata:Property_proposal · Licensing https://www.wikidata.org/wiki/Wikidata:Licensing
- SNOMED International, *Editorial Guide: changes to components*: https://docs.snomed.org/snomed-ct-specifications/snomed-ct-editorial-guide/readme/authoring/general-modeling/changes-to-components
- ESCO: versions https://esco.ec.europa.eu/en/about-esco/escopedia/escopedia/esco-versions · skills pillar https://esco.ec.europa.eu/en/about-esco/escopedia/escopedia/skills-pillar · SKOS https://esco.ec.europa.eu/en/about-esco/escopedia/escopedia/simple-knowledge-organisation-system-skos · URIs https://esco.ec.europa.eu/en/about-esco/escopedia/escopedia/uniform-resource-identifier-uri
- OpenAlex: Concepts deprecation https://help.openalex.org/data/concepts/ · https://help.openalex.org/api/deprecations/
- Google, Gemini API embeddings: https://aistudio.google.com/docs/embeddings
- ResDAC / CMS cell-size suppression policy: https://resdac.org/node/1506

**Papers**
- Hogan et al., *Knowledge Graphs*, ACM CSUR 54(4), 2021: https://kgbook.org/
- Noy & McGuinness, *Ontology Development 101*: https://protege.stanford.edu/publications/ontology_development/ontology101-noy-mcguinness.html
- Halpin, Hayes, McCusker, McGuinness, Thompson, "When owl:sameAs isn't the same", ISWC 2010: https://files.ifi.uzh.ch/ddis/iswc_archive/iswc/ab/2010/iswc2010.semanticweb.org/accepted-papers/261.html
- Raad, Pernelle, Saïs, Beek, van Harmelen, "The sameAs Problem: A Survey on Identity Management in the Web of Data": https://arxiv.org/abs/1907.10528
- Beek, Raad, Wielemaker, van Harmelen, "sameAs.cc", ESWC 2018: https://doi.org/10.1007/978-3-319-93417-4_5
- Fellegi & Sunter, "A Theory for Record Linkage", JASA 64(328), 1969: https://doi.org/10.2307/2286061
- Christophides, Efthymiou, Palpanas, Papadakis, Stefanidis, "An Overview of End-to-End Entity Resolution for Big Data", ACM CSUR 53(6), 2020: https://doi.org/10.1145/3418896
- Saeedi, Peukert, Rahm, "Comparative Evaluation of Distributed Clustering Schemes for Multi-source Entity Resolution", ADBIS 2017: https://dbs.uni-leipzig.de/file/famer-adbis2017.pdf
- Doignon & Falmagne, "Spaces for the assessment of knowledge", IJMMS 23(2), 1985 · "Knowledge Spaces and Learning Spaces", 2015: https://arxiv.org/abs/1511.06757
- Talukdar & Cohen, "Crowdsourced Comprehension", 2012: https://aclanthology.org/W12-2037/
- Pan et al., "Prerequisite Relation Learning for Concepts in MOOCs", ACL 2017: https://aclanthology.org/P17-1133/
- Liang et al., "Measuring Prerequisite Relations Among Concepts", EMNLP 2015: https://aclanthology.org/D15-1193/
- Yu et al., "MOOCCube", ACL 2020: https://aclanthology.org/2020.acl-main.285/
- Shen et al., "Towards Backward-Compatible Representation Learning", CVPR 2020: https://arxiv.org/abs/2003.11942
- Dwork & Roth, *The Algorithmic Foundations of Differential Privacy*: https://www.cis.upenn.edu/~aaroth/Papers/privacybook.pdf

**Not verified (do not cite as fact):** the sameAs.cc 177K figure in the original paper (quoted here via the Raad et al. survey); an official Khan Academy statement retiring its knowledge map; ESCO's exact licence and how it marks obsolete concepts; the current LCSH editorial meeting cadence.

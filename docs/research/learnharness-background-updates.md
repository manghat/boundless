# How LearnHarness updates the learner's graph in the background

Research note for #175, raised while grilling #172 (how a half-finished teaching or practice session resumes, and what that costs).

**Source.** `github.com/amosblomqvist/learnharness`, cloned at `3dc88472eea41eed0d5e5f29c2f16f8d063c415b` (`3dc8847`, 2026-10-26). This is the same commit as the earlier note on its knowledge graph (`origin/research/learnharness-knowledge-graph:docs/research/learnharness-knowledge-graph.md`, "the KG note" below). That note covers *what* the extractor → auditor → merger pipeline does. This note covers *when* it runs, on what, at what cost, and how it stays out of the learner's way. LearnHarness is AGPL-3.0, so everything here is described in my own words. No prompts or code are reproduced. File:line references are to that commit. Where the vision doc and the code disagree, the code wins.

---

## Short answer

**Yes. LearnHarness writes its graph only in the background, never inside the live turn.** There is exactly one graph writer, the extraction pipeline. It is fired *after* a turn has been saved and the learner already has the reply, and it runs as a fire-and-forget job in the same server process. It is not a queue, worker, cron job or idle timer.

There are three ways it starts:

1. **After a turn settles**, if enough new teacher prose has built up (automatic, the main path).
2. **The learner presses "Extract"** on a session (manual catch-up).
3. **The learner imports a notes file** (a separate front door to the same pipeline).

There is **no session-end checkpoint, no idle trigger, no schedule and no startup recovery**. Work that is under the threshold when a session goes quiet just stays "uncovered" until the next turn or a manual extract.

There is also **no learner model to update.** The graph holds propositions about the world, not about the learner (KG note §5). The only learner-specific artifact, the prober's assessment at the end of probing, is written *inline* as a tool call in the live turn. It never feeds the graph. Practice sessions write nothing at all. So the honest framing is: background inference updates the shared world-model graph, and nothing learner-specific is updated in the background.

A second background job, **context compaction**, also runs between turns. It summarises the transcript, not the learner, but it is the other half of "what runs off the critical path" and matters for #172 (resume).

---

## 1. Checkpoint A: after each turn, past a token threshold (the main path)

**Trigger.** When the agent's stream finishes, the turn handler's finish callback runs in order. It (1) saves the turn's messages, (2) appends the turn's usage, then (3) calls the extraction trigger, and only after that marks the turn as ended (`src/server/chat-handler.ts:531-574`; the trigger call is at `:554-559`). The trigger is skipped when:

- the session is a **practice** session ("practice writes nothing", `:550-554`),
- the graph master switch is off (`extractionEnabled`, `:554`), or
- the turn was a request cycle that never dispatched (`:554`).

The trigger itself (`src/server/turn-service.ts:109-139`) is a cheap synchronous check. It reads the chat record and the coverage ledger, computes how many tokens of the chat are **uncovered** (messages whose fingerprint isn't in the ledger, KG note §3), and returns if that is below the chunk budget (`:119-120`). Over budget, it starts the pipeline **without awaiting it** (`void …runExtraction(…)`, `:121`). Errors are logged. A missing model or API key is a quiet skip that leaves the messages uncovered for the next trigger (`:122-135`).

The budget is the `graph.extractionChunkTokens` setting. **Its factory default is 4096 tokens**, not 8192 as the KG note says: it was halved back on 2026-10-13 in `664c1bf` (`src/core/settings.ts:316-338`, `:408`). It has a floor of 500, so tiny batches don't each pay the fixed prompt overhead (`:330-337`, `:415`), and no ceiling. A bigger budget just delays extraction.

**Inputs.**

- **Teacher prose only**, from the oldest uncovered messages, cut into batches of at most the chunk budget. A tool call and its result always stay in the same batch (`src/agent/subagents/extraction.ts:1100-1133`). The learner's messages, quiz blocks, tool calls and reasoning are excluded (KG note §3). So the learner's answers don't count toward the threshold.
- A **digest of everything this same source has already contributed** to the graph, so a later batch builds on earlier ones (`extract`, `:913-950`).
- The **auditor** additionally explores the *live* global graph through read-only tools, but it never sees the source (`audit`, `:952-1000`; tool cap `maxTurns: 16`, `:599`).

**Outputs (what's written where).** For each batch, the deterministic merger appends to the global graph ledgers and writes coverage checkpoints in the same step (`:1193-1200`; ledgers in `src/store/graph.ts`, KG note §3 table):

- `data/graph/nodes.jsonl`: new nodes, or alias/provenance appends to existing ones.
- `chains.jsonl`: reasoning chains (deduplicated and simplified).
- `coverage.jsonl`: one fingerprint per covered message.
- the layout positions file, re-settled synchronously after each merge so the next graph fetch includes the new nodes (`:1201-1203`).
- the chat record's usage log: each batch's cost per stage, kept even when the batch fails ("a failed run still spent money", `persistRunUsage`, `:1012-1039`).

**Model.** Two LLM stages, both on the user's **"cheap" model slot** (`ROLE_SLOT`, `src/core/settings.ts:220-229`). The conversation itself uses the "strong" slot. LearnHarness is bring-your-own-key with **no default model**: the app refuses to start until all three slots are picked (`:208-215`). Each role can be overridden separately. The merger, the third stage, makes no model call.

**Rough cost per run.** The repo's golden fixtures record real usage for 8 pipeline jobs on `deepseek-v4.1-flash` via OpenRouter (`tests/fixtures/golden-data/graph/sources.json`, the `extractions` arrays). These are notes-import jobs, but they run the same per-batch extract → audit → merge as chat jobs. Per batch job:

| Stage | Calls | Input tokens | Output tokens |
|---|---|---|---|
| Extractor | 1 | 3.6k–12.1k | 4.0k–15.5k |
| Auditor (agent loop) | 2–6 steps | 7.9k–22.0k | 0.1k–13.0k |
| **Total** | **3–7** | **~13k–34k** | **~4k–28k** |

Wall time was **42–184 s per job**. Each job merged 13–30 nodes and 9–14 chains. Output dominates: the extractor writes a lot of structured JSON, and the auditor sometimes reasons at length. The fixtures carry no dollar figures. *My estimate*, at Gemini 2.5 Flash list rates ($0.30/M input, $2.50/M output), is **about $0.01–0.08 per batch**. A teaching session pays this once per ~4k tokens of teacher prose. For example, a session with ~20k tokens of teacher prose runs about 5 batches, roughly $0.05–0.40, all outside the conversation's own spend.

**How it stays off the critical path.**

- **Ordering.** The trigger runs only *after* the turn is saved and *before* the turn is marked ended, and it only kicks a promise off. The learner's reply has already streamed. Ending the turn doesn't wait for extraction (`chat-handler.ts:554-574`).
- **No gate on the next turn.** Nothing in the turn-start path waits on extraction. Its only gate is compaction (§3). A turn that starts while extraction is still running just reads a slightly older graph, through the prober's map tools or practice target validation.
- **Single-flight per chat.** A second trigger for a chat that is already extracting is a no-op (`extraction.ts:1101`). The manual route returns 409 instead (`app/api/graph/coverage/extract/route.ts:28-30`).
- **A process-wide cap on background LLM calls.** Extractor calls share one FIFO, abort-aware semaphore of **3 permits** for *all* background LLM work (`src/agent/subagents/bg-llm-semaphore.ts:1-30`; used at `extraction.ts:1002-1010`, `:1166`). The live conversation never takes a permit, so background load can't starve the learner's turn. It can only queue other background jobs.
- **One global lock for audit + merge.** Audit and merge run one job at a time across the whole process, so each auditor sees the graph as it actually stands (`withAuditLock`, `:873-911`; used at `:1174`). This serialises graph writes, not the learner.
- **Batches within a source run in order. Different sources run in parallel** (`:1134-1145`).
- **Crash and abort safety comes from checkpoints, not retries.** Each merged batch writes its coverage at the same moment as its merge. An abort or failure loses at most the batch in flight. Failed batches stay uncovered and are picked up by the next trigger. Their sibling batches still merge (`aggregateJobs`, `:1063-1098`; `:1209-1216`). Deleting a session aborts its run and waits for it to wind down (`src/server/chats.ts:57-118`). A run that slips through finds the chat gone at merge time and merges nothing (`extraction.ts:1178-1186`).
- **Visible, not silent.** Every job appears in an activity dock with a phase (`queued` → `extracting` → `waiting` → `auditing` → `merging`), live usage and a true-cancel button (`extraction.ts:604-708`; `src/server/observability.ts`).

## 2. Checkpoints B and C: manual extract and notes import

- **Manual "Extract"** (`app/api/graph/coverage/extract/route.ts:1-37`). This is the same `runExtraction`, started by the learner on one session, with no threshold. It exists for "the session that went dormant under the chunk budget", aborted runs and pipeline errors (route header, `:1-11`). It is fire-and-forget and returns 202. **This is LearnHarness's only answer to a session that ends with less than one chunk uncovered. There is no automatic end-of-session sweep.**
- **Notes import** (`app/api/graph/import/route.ts:59`; `importNotes`, `extraction.ts:1420-1437`). This is the same pipeline over a raw text file, with the file standing in for a chat. The route *awaits* the run. Here the learner is waiting on purpose (it's an import, not a lesson).
- **Backfill script** (`scripts/backfill-graph.ts`): a one-off, developer-run re-extraction of every chat after a schema change. It is not part of the product.

## 3. The other background job: compaction (transcript, not learner)

This is not a learner model, but it is the second piece of background inference and the one that touches resume:

- **Settle kick.** After every settled turn, if the projected context is over the threshold, a summary of the older transcript starts in the background "while the learner reads/answers". This is safe because a posed question or problem *ends* the agent run, so the learner's thinking time is always a gap between runs (`src/server/compaction.ts:1-27`, `:289-305`; called at `chat-handler.ts:586-600`).
- **Turn-start gate.** Every new turn first *awaits* any compaction in flight for its chat. If the transcript is still over the threshold (a cold session, or a kick that found no engine), it compacts **synchronously inside the request** (`ensureCompacted`, `compaction.ts:260-286`; called at `chat-handler.ts:246`). This is the only background job the live turn ever waits on.
- **Threshold.** The default is 150k tokens, capped at the model's context window minus a 16k reserve (`src/core/compaction.ts:53-56`; `effectiveThresholdTokens`, `compaction.ts:136-144`).
- **Model and output.** The session's *own* conversation model (strong slot) writes the summary in one call with no tools. The output is a compaction marker in the chat record, and the usage goes to the chat's turn log (`compaction.ts:24-27`, `:57-90`).

## 4. What does *not* happen in the background

- **No learner-model update anywhere.** The event ledger and understanding levels were deleted on 2026-09-27 (KG note §5). Planned per-proposition mastery is a design to be computed on read from practice records. It is not built, and it would add no stored state.
- **The probe assessment is inline.** The prober's closing tool call *is* the learner assessment (floor, ceiling and misconceptions per strand). It streams live, lives only in the transcript, and hands off to the teacher (`src/agent/tools/probe.ts:25-48`). The extractor never reads tool calls, so the assessment never reaches the graph.
- **Practice writes nothing.** It is excluded from extraction (`chat-handler.ts:549-554`). Its problems are tagged with proposition ids, but those tags are only validated, never written back (`src/agent/tools/practice.ts:36-42`).
- **No idle, session-end, scheduled or startup trigger.** The only timers in the server are an SSE heartbeat (`src/server/events-stream.ts:64`) and the desktop update check (`electron/main.cjs:754`). Nothing re-runs orphaned extraction on boot. Uncovered work waits for the next turn or a manual extract.
- **No queue or worker process.** "Background" means an un-awaited promise in the same Node process, behind a semaphore and a lock held in process memory. That works because LearnHarness is a single-user desktop app (Electron plus a local Next server). If the app quits mid-run, nothing is lost, because coverage is the queue: un-merged messages stay uncovered.
- **Other background sub-agents** (researcher, demo builder, visual maker) are teacher-dispatched jobs for content. They write nothing to the graph.

---

## 5. Implications for Broadly

Where Broadly stands (#167, #161): the map is written **only inside live stages**. An Untangle step writes its fact when its teach turn is delivered (#167.5), the planner writes video and planner concepts, and practice writes only evidence (#167.8). **Identity** is the one piece of background work: it rides on the planner call where it can, and otherwise runs as one batch per session at session end or idle, outside the learner's 40 daily calls, with new nodes provisional until checked (#161.8, #167.7).

**What lines up.**

- **The same split, reached from opposite ends.** LearnHarness writes structure in the background and does identity in that same background job (the auditor). Broadly writes structure live and does identity in the background. Both keep identity off the learner's path and outside the conversation's model budget. LearnHarness also spends a *separate model slot* on it ("cheap"), which matches Broadly costing identity as a system line item.
- **Coverage as the queue.** LearnHarness has no job table. A message fingerprint ledger says what's been processed, and anything not covered is, by definition, still to do. Broadly's "provisional until checked" flag is the same idea at node grain. A session-end or idle batch that dies just leaves nodes provisional, and the next checkpoint picks them up. Doing it this way means #172 (resume) needs no recovery logic for identity.
- **Checkpoint per merged unit, not per session.** LearnHarness commits coverage at the moment of each batch's merge, so a half-finished run keeps what merged. Broadly's "every fact whose teach turn landed is kept" (#167.6) is the live-write version of the same rule.
- **One writer behind one lock.** LearnHarness serialises audit + merge process-wide so two identity judgements never race on a graph the other is changing. Broadly's identity batch has the same hazard: two sessions ending at once could both decide "new" for the same idea. It needs a per-learner serialisation point, such as a row lock or a single-flight job keyed by learner. Broadly runs on serverless Postgres, not one long-lived process, so an in-memory lock like LearnHarness's won't carry over.

**Where Broadly must do more than LearnHarness.**

- **Broadly needs a real session-end or idle trigger, and LearnHarness shows why.** LearnHarness's threshold-only trigger leaves short or abandoned sessions unprocessed until the learner comes back or clicks Extract. That is acceptable in a single-user desktop tool, but not for Broadly's provisional nodes, which would stay provisional indefinitely if the learner never returns. Broadly's "at session end or idle" (#167.7) needs a server-side trigger that doesn't rely on the client: a scheduled sweep for "sessions idle > N minutes with provisional nodes", or a durable queue job enqueued at the last write and delayed. Un-awaited promises in a request handler are not reliable on Vercel functions once the response returns, so use `after()`/`waitUntil`, a queue or a workflow.
- **Cost is cheap per node but not free.** LearnHarness's auditor is an agent loop of 2–6 steps per batch, about 8–22k input tokens, because it *searches* the graph with tools. Broadly's design hands the model embedding-ranked candidates in one call (#161.2), which is much cheaper (~$0.0006/node, #161.8) and doesn't loop. LearnHarness's experience (it had to prescribe an exploration procedure because the auditor looped on `find`, KG note §7) is a reason to keep Broadly's design and not drift toward a tool-using linker.

**Resume (#172).**

- **LearnHarness's background work never blocks resume, except compaction.** Extraction can run while the learner is mid-session or away, and a resumed turn never waits for it. Compaction is the one thing a resumed turn awaits, and a cold, long session compacts synchronously on its first resumed turn. That is a real latency and cost spike at resume time.
- If Broadly summarises long Untangle transcripts, the same pattern applies:
  - **kick the summary at turn settle**, inside the learner's reading time;
  - **gate the next turn on it**;
  - **bill it to whichever budget the summarising model draws from.** In LearnHarness that's the conversation's own model, so it counts against the session, not the background pool.
- **Background identity should not count against the resumed session's budget.** LearnHarness's split (conversation model = learner-facing spend; cheap slot = system spend) supports Broadly's existing rule that identity sits outside the 40 calls.

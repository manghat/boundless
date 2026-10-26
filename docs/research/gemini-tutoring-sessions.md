# Can Gemini run a grounded tutoring session, and what does one cost?

Research note for issue #148 (parent map #146). Written 2026-10-27.

**Stack checked:** `ai@7.0.143`, `@ai-sdk/google@4.0.99` (installed in `apps/web/node_modules`). All four roles in `apps/web/lib/ai/models.ts` default to `gemini-3.8-flash`.

**Sources:** Google's docs were read live on 2026-10-27. The pricing page says "Last updated 2026-10-26 UTC". AI SDK facts come from the installed package's docs and source:

- [P] Pricing: https://ai.google.dev/gemini-api/docs/pricing
- [C] Context caching: https://ai.google.dev/gemini-api/docs/generate-content/caching, plus the API reference at https://ai.google.dev/api/caching
- [S] Structured output: https://ai.google.dev/gemini-api/docs/structured-output
- [G] Google Search grounding: https://ai.google.dev/gemini-api/docs/google-search
- [U] URL context: https://ai.google.dev/gemini-api/docs/url-context
- [T] Tool combination: https://ai.google.dev/gemini-api/docs/tool-combination
- [K] Thinking and signatures: https://ai.google.dev/gemini-api/docs/thinking
- [GD] `@ai-sdk/google/docs/15-google.mdx`
- [GP] `@ai-sdk/google/src/google-prepare-tools.ts`
- [GL] `@ai-sdk/google/src/google-language-model.ts`
- [GU] `@ai-sdk/google/src/convert-google-usage.ts`
- [AD] `ai/docs/03-ai-sdk-core/10-generating-structured-data.mdx`

No paid API calls were made for this note. Every claim below is either from these docs or from reading the SDK source.

---

## TL;DR

1. **Feasibility: yes.** Multi-turn sessions, typed streamed output, function tools and Google Search can all run in one `streamText` call on `gemini-3.8-flash`. Google marks the tool combinations and structured output with tools as **Preview** [S][T]. The real gotchas are thought signatures across HTTP turns, and the fact that `auto` tool mode is unavailable once built-in and function tools are mixed (see §1).
2. **Grounding.** Google Search on Gemini 3+ is billed **per search query** the model runs: 5,000 free per month, shared across all Gemini 3+ models, then **$14 per 1,000** [P][G]. URL context costs nothing as a tool; the fetched pages are billed as input tokens [P][U]. Both can be combined with each other and with function calling on Gemini 3 (Preview) [G][U][T].
3. **Caching.** Implicit caching is on by default. It needs a prefix of at least **4,096 tokens** on 3.8 Flash and gives **no guarantee** of a hit [C]. A cache hit is billed at **$0.075/M against $0.75/M** for normal input, a 90% discount [P]. Explicit caching works on 3.x but **not on Gemini 4 Argon or later** [C]. The AI SDK can *use* an explicit cache (`cachedContent`) but cannot *create* one; you need `@google/genai` for that [GD].
4. **Cost.** A typical 20–30 min teaching session is about **24 model calls, ~190k input and ~19k output tokens, about $0.12** at today's prices with implicit caching. A heavy one is about $0.33. Search adds about $0.08–0.17 once the free quota is used. A practice session is about **20 calls, ~$0.08** (heavy: $0.24). **On 1 January 2027 all 3.8 Flash token prices double** [P].
5. **Budget.** If one learner turn costs one budget unit (as `/api/coach` does today), one teaching session uses **~24 of the 40 daily units**. That leaves room for about one teaching session plus a short practice session per day. In dollars, 40 calls is only about $0.20–0.40 a day. The cap is binding on *sessions*, not on *spend*. Count sessions, or estimated spend, instead of calls.

---

## 1. Can the session run on the current stack?

### What works

- **Typed output plus tools in one call.** The AI SDK docs say: "Structured output generation is part of the `generateText` and `streamText` flow. This means you can combine it with tool calling in the same request." Producing the structured output counts as one step, so `stopWhen` must allow for it [AD]. When `output: Output.object(...)` is set, the Google provider sends `responseMimeType: application/json` plus `responseJsonSchema` [GL].
- **Streaming typed output.** Google streams structured output as "valid partial JSON strings that can be concatenated" [S]. The AI SDK exposes this as `partialOutputStream` [AD]. The repo already uses `Output.object` in five routes, for example `app/api/evidence/assess/route.ts`.
- **Gemini 3 structured output with tools.** Google: "Gemini 3 lets you combine Structured Outputs with built-in tools". The listed tools are Search, URL Context, Code Execution, File Search and Function Calling. The section is marked **Preview** [S].
- **Function tools mixed with built-in tools.** For Gemini 3+ model IDs, including unrecognised future `gemini-*` IDs, the provider merges both kinds of tool into one request. It sends `functionCallingConfig.mode: 'VALIDATED'` and `includeServerSideToolInvocations: true` [GP]. Google calls this combination **Preview** and says "`auto` mode is not supported" [T]. The provider already maps `toolChoice: 'auto'` to `VALIDATED`.
- **Model support.** The provider's capability table marks `gemini-3.8-flash` as supporting object generation, tool use, tool streaming, Google Search and URL Context [GD].

### Gotchas

1. **Thought signatures across turns.** Gemini 3+ returns signatures on thought blocks and on every tool call and tool result. "In stateless mode, you **MUST** always resend all `thought` blocks exactly as they were received", and the same goes for built-in tool result signatures [K][T].
   - Within a single `streamText` call the AI SDK handles this for you: signatures ride on `providerOptions.google.thoughtSignature` [GL/convert-to-google-messages].
   - Across HTTP turns it does not. `app/api/coach/messages.ts#toModelTurns` keeps **text only** and drops tool parts. That is fine for today's text-only coach. It would break, or at least degrade, a session that replays tool calls from earlier turns.
   - **Design implication:** either (a) keep each learner turn self-contained, so the model emits a typed "move" via `Output.object` and the server stores the move as app state while history is replayed as plain text, or (b) persist full model messages, including provider metadata, server-side. Option (a) matches the coach pattern and is simpler.
2. **No `auto` tool choice once Search is mixed with function tools** (see above). The model is in `VALIDATED` mode, so "call a tool or don't" is still possible, but expect Preview-grade behaviour [T].
3. **Schema limits.** Large, deeply nested, many-`anyOf` or many-enum schemas fail with `400 INVALID_ARGUMENT`. `minLength`, `maxLength` and similar keywords are **silently stripped**, while `minItems` and `maxItems` are enforced [S]. Keep the per-turn "move" schema flat, use a discriminated union with few branches, and validate on the server with Zod. There is an escape hatch: `providerOptions.google.structuredOutputs: false` sends JSON mode without the schema [GD].
4. **Thinking defaults to `medium` on 3.8 Flash.** It supports `low`, `medium` and `high`; there is **no `minimal`**. Thinking tokens are billed as output [K]. The coach already sets `thinkingLevel: "low"`, and session turns should too. Reserve `medium` for the plan call.
5. **The repo already separates search from typed output.** `lib/ai/find.ts` runs a `google_search` call without `output`, reads `groundingMetadata`, then runs separate `Output.object` calls. That pattern is safer than relying on the Preview combination, and it is the recommended shape for fact-checking too (see §2).
6. **Search on the free tier.** For 3.8 Flash, Search grounding is "Not available" on the Free tier [P]. Grounded sessions need the paid tier, which the Finder already depends on.
7. **`maxDuration = 60`** on the coach route. A turn that searches and then streams a teaching block fits easily, but a plan call with `medium` thinking plus search should get its own route or a longer limit.

## 2. Grounding options

| Option | AI SDK | Cost (Gemini 3+) | Limits | Combine with function calling? |
|---|---|---|---|---|
| **Google Search** | `google.tools.googleSearch({})`, already in `searchTools` | 5,000 search requests/month free, shared across all Gemini 3+ models, then **$14 / 1,000**. Billed **per query the model runs**; several queries in one prompt are each billed, empty ones are not [P][G]. (Gemini 2.5 was $35 / 1,000 *grounded prompts*.) | Not on the Free tier for 3.8 Flash [P]. Optional `timeRangeFilter` and `searchTypes` [GD]. Google refers you to the ToS for display rules on search suggestions; **check the ToS before showing grounded text to learners** [G]. | Yes on Gemini 3 (Preview) [G][T]. Also combines with URL context, code execution and Maps [G]. |
| **URL context** | `google.tools.urlContext({})` | Tool is free. Fetched content is billed as input tokens (`toolUsePromptTokenCount`, counted into `inputTokens` by the SDK) [P][U][GU]. | **20 URLs per request**, 34 MB per URL, public pages only. HTML, JSON, text, CSV, images and PDF are supported. **YouTube, video and audio, Google Workspace files and paywalled pages are not** [U]. | Yes on Gemini 3 (Preview) [U][T]. Combines with Search: the model searches, then reads the pages [U][GD]. |
| **File Search** | `google.tools.fileSearch({ fileSearchStoreNames })` | Not priced on the pages read. Needs our own indexed store. | Our own documents only. | Yes (listed with Gemini 3 structured-output tools) [S]. |
| **Code execution** | `google.tools.codeExecution({})` | Not separately priced on the pages read. Tokens only. | Python sandbox. | Yes on Gemini 3 [S][G]. Useful for *checking arithmetic* in maths or practice verdicts. |
| Enterprise Web Search, RAG Engine | Vertex only | — | Needs `@ai-sdk/google-vertex` [GD]. | — |

**Recommendation for goal-first, no-video sessions:**
- Ground **the plan** with one Search call, which is about 2–5 queries.
- Fact-check **teaching blocks** only when the step makes a checkable factual claim, at about one query per step.
- Use code execution, not search, for numeric verdicts in practice.
- Do not put Search on every turn. It is billed per query, and once the free quota is gone it can cost as much as all the tokens in the session (see §4).

## 3. Caching

**Implicit caching** [C][GD][P]
- On by default for Gemini 2.5 and newer, with no configuration.
- Minimum prefix: **4,096 tokens** for 3.8 Flash, 3.6 Flash, 3.1 Pro Preview and 4 Argon; 2,048 for 2.5 Flash and Pro.
- "No cost saving guarantee." A hit is billed at the cache rate: 3.8 Flash cache reads are **$0.075/M against $0.75/M** input, 90% off ($0.15 against $1.50 from 2027).
- To get hits, put stable content first (system prompt, outcome, plan), keep the per-turn variable content last, and send requests close together. A multi-turn chat that replays history is naturally prefix-stable.
- Gemini 4 note: a previous request is cached only if the new one adds at least 2,050 tokens [C]. This matters if we move to Argon.
- **The AI SDK reports hits.** `usage.inputTokens.cacheRead` comes from `cachedContentTokenCount`, and `noCache` is total minus cached [GU]. We can measure the real hit rate without extra code beyond logging `usage`.
- **Implication:** the coach's ~1k-token system prompt is **below the 4,096 minimum**, so the first several turns of a short chat get no implicit discount. A teaching session prompt that includes the plan and learner state will be about 3–5k tokens and crosses the line early.

**Explicit caching** [C][P][GD]
- Available on Gemini 3 and 2.5 under `v1beta`, and **not on Gemini 4 Argon or later**. Default TTL is 1 h.
- Billing: same reduced read rate, plus **storage at $0.50 per 1M tokens per hour** on 3.8 Flash ($1.00 from 2027).
- Google's pages do not state a minimum token count for explicit caches. The page says only that it "varies by model".
- The `CachedContent` resource holds `contents`, `systemInstruction`, `tools` and `toolConfig`, all immutable [C/api].
- **AI SDK:** it can only *reference* a cache via `providerOptions.google.cachedContent` [GD]. Creating one needs `@google/genai` (`ai.caches.create`). The provider still sends the request's own `systemInstruction` and `tools` alongside `cachedContent` [GL]. **Unverified:** whether the API rejects a request that sets those *and* a cache. If we ever adopt explicit caching, put the system prompt and tools in the cache, omit them from the call, and test that first.
- **Is it worth it?** On a 4k-token prefix over 24 calls, explicit caching saves at most about 24 × 4k × $0.675/M ≈ **$0.065 per session**. It costs storage of about $0.001 per 30 minutes, a new dependency, cache lifecycle code, and a path that ends at Gemini 4. **Not worth it.** Rely on implicit caching and measure `cacheRead`.

**Interactions API (alternative)** [GD][K]
- `google.interactions(model)` with `previousInteractionId` keeps the conversation and signatures server-side, so each turn sends only the new message.
- This would remove gotcha 1, but it is a different endpoint and event vocabulary from the rest of the app.
- Billing of server-held history was **not confirmed** on the pages read.
- Worth a spike only if signature handling becomes painful.

## 4. Session cost estimate

### Prices for `gemini-3.8-flash`, Standard tier [P]

| | Through 31 Dec 2026 | From 1 Jan 2027 |
|---|---|---|
| Input | $0.75 / M | $1.50 / M |
| Output, including thinking | $3.75 / M | $7.50 / M |
| Cache read | $0.075 / M | $0.15 / M |
| Cache storage | $0.50 / M / h | $1.00 / M / h |
| Flex / Batch | 50% of Standard | |
| Search | $14 / 1,000 queries after 5k free/month | |

Gemini 3.5 Flash-Lite is $0.30 in / $2.50 out, if a cheaper practice model is ever wanted [P].

### Call pattern

This follows the existing coach, which makes **one `streamText` call per learner turn** and replays history as text with the system prompt rebuilt each time (`app/api/coach/route.ts`).

**Teaching session, typical (20–30 min): 24 calls**
- Open probe: 1 call.
- Probe answers: 8 calls (range 6–10). Each call reads the answer (confidence + thinking) and returns the next adaptive question as a typed move.
- Plan: 1 call, `medium` thinking, plus about 2k extra output tokens. Search-grounded with about 3 queries.
- Steps: 5 reasoning steps × 2 calls = 10 calls.
  - The answer to the prediction triggers a call that streams the teaching and then the check question.
  - The answer to the check triggers a call that gives a verdict and the next prediction question.
  - About 3 of the steps fact-checked with one query each.
- Remediation and learner questions: 3 calls.
- Wrap-up: 1 call.

**Practice session, typical: 20 calls.** About 6 problems × roughly 3.3 calls each: pose, attempt and verdict, then 0–3 hint rungs (one call each), then a final verdict.

### Token assumptions

| | Teaching typical | Teaching heavy | Practice typical | Practice heavy |
|---|---|---|---|---|
| Calls | 24 | 32 | 20 | 28 |
| Stable prefix (system + outcome + plan + learner state) | 4,000 | 6,000 | 3,000 | 4,500 |
| History growth per exchange | 350 | 450 | 250 | 350 |
| Visible output per call | 300 | 400 | 200 | 300 |
| Thinking per call (`low`) | 400 | 800 | 400 | 800 |
| Implicit-cache hit share of input | 70% | 50% | 60% | 40% |
| Search queries | 6 | 12 | 0 | 4 |
| **Total input** | **193k** | **415k** | **108k** | **258k** |
| **Total output, incl. thinking** | **19k** | **42k** | **12k** | **31k** |

### Cost per session

Tokens are with implicit caching; the no-cache figure is in brackets.

| | 2026 prices | From 1 Jan 2027 |
|---|---|---|
| Teaching, typical | **$0.12** ($0.22) | **$0.25** ($0.43) |
| Teaching, heavy | **$0.33** ($0.47) | **$0.66** ($0.94) |
| Practice, typical | **$0.08** ($0.13) | **$0.16** ($0.25) |
| Practice, heavy | **$0.24** ($0.31) | **$0.48** ($0.62) |
| + Search, after the free quota | $0.08 typical, $0.17 heavy teaching; $0.06 heavy practice | same |

These are order-of-magnitude figures (±50%). The calculation was done with a small script: input is summed as prefix + history × call index, and output as calls × (visible + thinking). Per call, that comes to about **$0.004–0.010 today** and **$0.008–0.021 from 2027**.

Search is free for the first 5,000 queries a month. At about 6 queries per teaching session, that covers about 800 sessions a month. Beyond that, search can add 50–70% to a typical teaching session's cost.

### Validating these numbers

Log `result.usage` (`inputTokens.total`, `inputTokens.cacheRead`, `outputTokens.text`, `outputTokens.reasoning`) and `groundingMetadata.webSearchQueries.length` for each call. Today `ai_usage` stores only `learner_id`, `kind` and `created_at` (`lib/db/schema.ts`), so real per-session cost cannot be measured yet.

## 5. What this means for the 40-calls/day budget

- **The unit.** `spendAiBudget` writes one `ai_usage` row per *request*. That is one per coach turn and one per Finder search, regardless of how many model steps the request makes. Plan, assessment and understand calls are not budgeted at all.
- **With one unit per learner turn**, a typical teaching session uses **~24 units** and a heavy one ~32. A typical practice session uses ~20. With a 40/day cap that is roughly **one teaching session plus half a practice session**, before any coach chats or Finder searches. Two teaching sessions in a day are impossible.
- **In dollars the cap is generous.** 40 calls at $0.005–0.010 is about **$0.20–0.40 per learner per day** today, or $0.40–0.80 from 2027, plus search. The cap limits *learning*, not *spend*.
- **Options for the budget decision (#154):**
  1. **Count sessions, not turns.** For example, 2 teaching sessions or 3 practice sessions a day, with a per-session turn ceiling (like `MAX_LEARNER_TURNS = 30`) as the runaway guard. This is the simplest to explain to learners.
  2. **Budget in estimated spend.** Record tokens and search queries on `ai_usage` and cap at, say, $0.50 a day. This is the most accurate, and it adapts automatically to the 2027 price change and to model swaps.
  3. **Keep counting calls but raise the cap** to about 100 and give sessions their own `kind`. This is the least work, but it is still a proxy.
- **Plan for the 2027 doubling now.** Any dollar-based thresholds should read prices from one config place, next to `MODEL_IDS`.

## Open questions, not settled by docs

- The real implicit-cache hit rate for our prompt shape. Measure it via `usage.inputTokens.cacheRead`.
- Whether the Preview combination of Search, function tools and structured output is reliable enough in one call, or whether we keep `find.ts`'s two-call split. A short spike with a few owner-run sessions would settle it.
- Google Search grounding display requirements (Search Suggestions) under the ToS, if grounded text is shown to learners.
- Explicit caching: the minimum token count on 3.8 Flash, and whether `cachedContent` plus a request-level `systemInstruction` is rejected.

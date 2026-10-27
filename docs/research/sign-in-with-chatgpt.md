# Research: running Broadly's AI on the learner's ChatGPT plan

Researched 2026-10-27. No issue yet.

**Question.** OpenAI's "Sign in with ChatGPT" (announced at DevDay, 2026-09-29) lets a user sign in to an app with their ChatGPT account. It can optionally also let the app spend that user's ChatGPT plan allowance on Responses API calls. Could learners sign in with ChatGPT so that Broadly's LLM calls run on their plan instead of on our Gemini bill?

**Short answer.** Not today, and never fully.

1. **Hosted apps are gated.** Plan usage is self-serve only for open-source projects and personal projects that run locally. A hosted web app like Broadly needs OpenAI's approval through the interest form.
2. **Video isn't supported.** The flow rejects video input. Broadly's most important calls have Gemini watch the YouTube video directly, so they would stay on Gemini even after approval.

If we are approved, the coach, plan, evidence assessment, transfer challenge and Finder search could move to the learner's plan, with Gemini as the fallback. **Recommendation:** run the probe (§6), submit the interest form, and change no architecture until OpenAI answers.

Sources are listed at the end. Claims marked *(secondary)* come from a non-OpenAI source. Claims marked *(unverified)* are things the docs don't say, which the probe is designed to answer.

---

## 1. What is already in the repo

- **One model module.** `apps/web/lib/ai/models.ts` builds a single `createGoogleGenerativeAI` client from `GEMINI_API_KEY`. It exports four fixed models (`understand`, `reason`, `coach`, `find`), all `gemini-3.8-flash`, plus `searchTools` (Gemini's `google_search` grounding).
- **Calls that send the video itself** as `{ type: "file", data: <YouTube URL>, mediaType: "video/mp4" }`:
  - `app/api/resources/[resourceId]/understand/route.ts`: Understanding, via `streamText` with `Output.object`.
  - `lib/ai/facts.ts`: Facts and reasoning chains, via `generateText` with `Output.object`.
  - `lib/ai/find.ts`: each Resource Candidate check, via `generateText` with `Output.object` at `MEDIA_RESOLUTION_LOW`.
- **Text-only calls:**
  - `app/api/coach/route.ts`: coach chat, via `streamText`.
  - `app/api/attachments/[attachmentId]/plan/route.ts`: outcome plan, via `streamText` with `Output.object`.
  - `app/api/evidence/assess/route.ts`: evidence assessment, via `streamText` with `Output.object`.
  - `app/api/follow-ups/[followUpId]/challenge/route.ts`: transfer challenge, via `streamText` with `Output.object`.
  - `lib/ai/find.ts`: the search step, via `generateText` with Google Search grounding.
- All of these set Gemini `thinkingConfig` through `providerOptions`.
- **Auth.** `apps/web/lib/auth.ts` is Better Auth with Google as the only social provider, plus anonymous guests and `oAuthProxy` for Vercel previews.
- **Metering.** `apps/web/lib/learning/cost.ts` prices every call at Gemini 3.8 Flash rates, and the allowance (`allowance.ts`) counts estimated spend.
- `@ai-sdk/openai` is not installed.

## 2. What "Sign in with ChatGPT" is

There are two separate grants:

| Grant | Scopes | What it gives |
|---|---|---|
| Identity | `openid profile email` | Sign-in. An ID token with `sub`, email and profile claims. |
| Plan usage | `offline_access resource.invoke chatgpt.tokens.use.direct`, with `resource=https://api.openai.com/v1` | A bearer token for `POST https://api.openai.com/v1/responses` that bills the user's plan. |

- Plan usage is for **ChatGPT Plus and Pro** users. The calls count toward the "ChatGPT Work and Codex usage included in your plan."
- Neither grant exposes the user's conversations, memories or an API key.
- Users set a **weekly cap per app** at `chatgpt.com/settings/usage`.
- Signing out of the app does not cut the link. The user has to disconnect the app in ChatGPT settings *(secondary)*.

### Endpoints

These are taken from `https://auth.openai.com/.well-known/openid-configuration`, fetched 2026-10-27:

- authorize: `https://auth.openai.com/api/accounts/authorize`
- token: `https://auth.openai.com/api/accounts/oauth/token`
- revoke: `https://auth.openai.com/api/accounts/oauth/revoke`
- userinfo: `https://auth.openai.com/api/accounts/oauth/userinfo`
- JWKS: `https://auth.openai.com/.well-known/jwks.json`

The config accepts the auth methods `none`, `client_secret_basic` and `client_secret_post`. Its `scopes_supported` lists only `openid profile email offline_access`. The plan scopes are not advertised there.

## 3. Who may use plan usage

There are two documented paths, and Broadly fits neither of them as it stands.

**A. Open-source and local apps (self-serve).**

- The app registers itself on first sign-in by sending `client_id=dynamic_agent_client`, an `agent_name_hint` and a persistent, opaque `ext_agent_host_id` (`urn:uuid:…`, a JWK thumbprint, or `did:key`).
- OpenAI returns an issued `client_id` on the callback. That issued ID is the one to save.
- The redirect URI is **documented only as a loopback**, `http://127.0.0.1:<port>/auth/callback`. Only the port may change between sign-ins, and "Do not substitute with `localhost`."
- It is a public client with PKCE (S256) and no secret.
- Each client is "bound to the authenticated user and the workspace selected during registration." In other words, **one registration per user, per host.**
- The self-hosted VM guide moves a single user's credential file to their own VM. It is not a pattern for one service holding many users' tokens.

**B. Websites (commercial partners).**

- "Currently available to selected commercial partners through a limited trial." The site is issued an `oaiapp_…` client ID with registered HTTPS callbacks.
- The website guide covers **identity scopes only**, and says plan usage "has a separate authorization and registration flow."

**Gate.** The cookbook and overview both say paid or remotely hosted apps need the [interest form](https://openai.com/form/sign-in-with-chatgpt-interest/) before they ship. Launch partners include OpenCode, Devin, Amp, Warp, Conductor, Notion and Vercel *(secondary)*.

**Consequence for Broadly.** We are a hosted Next.js app on Vercel, and every learner would sign in through our domain. That means path B, plus plan usage approval that OpenAI does not offer self-serve. We cannot ship this without OpenAI saying yes.

## 4. What the plan-usage route can and cannot do

From the preview limitations and models-and-inference pages:

- **Required:** `store: false` and `stream: true` on every HTTP request. A call has succeeded only once `response.completed` arrives.
- **Supported:**
  - function and custom tools
  - `web_search`, "subject to model and account/workspace policy"
  - text, image and file inputs, where the model accepts them
- **Unsupported:**
  - **audio and video input**, the Files upload API and transcription
  - image generation, file search, Code Interpreter, computer use, hosted MCP, `tool_search`
- **Rejected fields:**
  - `max_output_tokens`, `temperature`, `top_p`
  - `previous_response_id` over HTTP, so history must be resent in `input`
  - `metadata`, `user`, `safety_identifier`, `prompt_cache_retention`, `background`, `truncation`, and others
  - explicit `system`-role messages (use `instructions` or developer messages instead)
- **Models.** `GET /v1/models` with the user's token returns `models[]`. Keep the entries with `visibility == "list"`, in server order, and send their `slug`. The catalog differs by account. The docs' example slug is `gpt-6.1-sol`.
- **Structured outputs (`text.format: json_schema`)** are **not mentioned anywhere** *(unverified)*. Every Broadly call except the coach depends on them.
- **Rate limits** are not published. Each user's weekly cap is the effective limit.

### Errors that shape the design

- `subscription_sharing_usage_limit_exceeded` (429). The user's cap is reached. This can arrive as `response.failed` **after streaming has started**. Pause plan calls and link to the usage settings.
- `subscription_sharing_user_not_eligible` (403). The user can't use plan usage, for example because they have no Plus or Pro plan. Don't retry and don't loop them through OAuth.
- `subscription_sharing_unsupported_capability` (400). Something in the request isn't allowed, and `error.param` names it. Don't resend the same body.
- `subscription_sharing_usage_unavailable` (503) and `subscription_sharing_user_unavailable` (503). Retry with bounded backoff.
- Refresh failures (`invalid_grant`, `refresh_token_reused`, …). Clear the tokens and sign in again with the saved `client_id`.

### Tokens

- Access tokens last 1 h. Refresh tokens last 30 days and **rotate on every refresh** with no limit on the chain.
- A refresh is `grant_type=refresh_token` with the saved `client_id` and `resource`.
- "Serialize refreshes per session so processes don't race a rotating token." On a serverless app, concurrent requests for the same learner would need a lock.
- Tokens must never go to browser storage, URLs or logs.

## 5. What Broadly could move

| Broadly call | Today | Could use the plan? | Why |
|---|---|---|---|
| Coach | `streamText`, text | **Yes** | Plain streamed chat. |
| Outcome plan | `streamText` + `Output.object` | **If structured outputs work** | Text only. |
| Evidence assessment | `streamText` + `Output.object` | **If structured outputs work** | Text only. |
| Transfer challenge | `streamText` + `Output.object` | **If structured outputs work** | Text only. |
| Finder search | `generateText` + Google Search | **Probably** | Would swap Google grounding for `web_search`, subject to policy. Must stream. |
| Finder candidate check | `generateText` + video file | **No** | Video input is unsupported. |
| Understanding | `streamText` + video file | **No** | Video input is unsupported. |
| Facts and chains | `generateText` + video file | **No** | Video input is unsupported. |

The three video calls each send a whole video, so they are likely the largest share of Broadly's token spend. Check this against `ai_usage` before deciding. Even with approval, the "free for us" outcome would only be partial.

There are also two product costs:

- **Inconsistency.** A learner's tutor would be GPT on some turns and Gemini on others. Prompts and output schemas would have to work on both models.
- **Audience.** Only Plus and Pro learners benefit. Guests and free-tier users stay on Gemini.

## 6. Probe

`spikes/siwc/probe.ts` (Bun, no dependencies) runs path A locally. That path is self-serve, so no approval is needed. The probe then tests the user's plan:

1. `GET /v1/models`
2. plain text
3. `text.format: json_schema` with `strict: true`
4. `reasoning.effort: "low"`
5. the `web_search` tool
6. a YouTube URL as `input_file`, which is expected to fail with `subscription_sharing_unsupported_capability`

Run it with:

```
bun spikes/siwc/probe.ts                 # signs in on first run
bun spikes/siwc/probe.ts --model <slug>
```

It needs a Plus or Pro account. Credentials are stored in `~/.config/broadly-siwc/` (mode 0600) and never printed. **It has not been run yet.** Record the results here when it has.

## 7. If OpenAI approves Broadly

1. **Auth.** Add OpenAI as a Better Auth generic OAuth provider with the `oaiapp_` client ID and the plan scopes. Tokens live on the existing `account` row (encrypted). The callback is on the production domain. Previews would need the same `oAuthProxy` treatment Google gets, if OpenAI's redirect rules allow it.
2. **Model choice per learner.** Replace the fixed `models` export with something like `modelsFor(learner)`:
   - If the learner has a live plan grant, `coach`, `reason` and the Finder search use `createOpenAI({ apiKey: <access token> }).responses(<slug>)` with `store: false`.
   - `understand`, `facts` and the candidate check always use Gemini.
   - This needs `@ai-sdk/openai`. Check that its Responses provider streams, honours `store: false`, and omits the rejected fields.
3. **Streaming.** `facts.ts` and the `find.ts` search currently use `generateText`. Any call that moves must stream.
4. **Prompts.** Move `system` content to `instructions` or developer messages. Drop `temperature` and `maxOutputTokens`. Map Gemini `thinkingConfig` to `reasoning.effort`.
5. **Metering.** Usage rows record a `paidBy` of `plan` or `broadly`. Calls paid by the plan don't count against the learner's allowance, and `cost.ts` doesn't price them.
6. **Failure.** On `usage_limit_exceeded` or `not_eligible`, fall back to Gemini. Count that call against the allowance and tell the learner once. A mid-stream failure restarts the call on Gemini.
7. **Token refresh.** Refresh just before expiry, using a per-learner lock (for example a Postgres advisory lock) so concurrent requests don't use the same rotating refresh token twice.
8. **Disconnect.** Signing out revokes the refresh token at `/oauth/revoke`. If revocation isn't confirmed, tell the learner to disconnect Broadly in ChatGPT settings.

## 8. Next steps

1. Run the probe and record whether structured outputs and `web_search` pass.
2. Pull the cost split from `ai_usage` to see what share of spend is video calls versus text calls.
3. Submit the interest form, describing Broadly as a hosted learning app that wants plan usage for its text and reasoning calls.
4. Make no architecture changes until OpenAI answers.

---

## Sources

- OpenAI, [Integrating Sign in with ChatGPT in your open-source app](https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt) (cookbook)
- OpenAI, [ChatGPT plan usage overview](https://developers.openai.com/siwc/token-sharing-open-source)
- OpenAI, [Registration and sign-in](https://developers.openai.com/siwc/token-sharing-open-source/sign-in)
- OpenAI, [Models and inference](https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference)
- OpenAI, [Preview limitations](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations)
- OpenAI, [Token reference](https://developers.openai.com/siwc/token-sharing-open-source/token-reference)
- OpenAI, [Accounts and sessions](https://developers.openai.com/siwc/token-sharing-open-source/profiles-and-sessions)
- OpenAI, [Errors and recovery](https://developers.openai.com/siwc/token-sharing-open-source/errors-and-recovery)
- OpenAI, [Self-hosted VMs](https://developers.openai.com/siwc/token-sharing-open-source/self-hosted-vms)
- OpenAI, [On your website](https://developers.openai.com/siwc/website)
- OpenAI, [Request a client ID](https://developers.openai.com/siwc/request-client-id)
- OpenAI, [OpenID configuration](https://auth.openai.com/.well-known/openid-configuration) (fetched 2026-10-27)
- OpenAI Help Center, [Using your ChatGPT plan in other apps and sites](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites)
- *(secondary)* The New Stack, [OpenAI makes "Sign in with ChatGPT" a way to use your subscription in third-party developer tools](https://thenewstack.io/sign-in-with-chatgpt/)
- *(secondary)* Flavio Copes, [How to use your ChatGPT subscription in other apps](https://flaviocopes.com/sign-in-with-chatgpt.md)

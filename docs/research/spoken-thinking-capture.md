# Research: capturing and transcribing spoken thinking

Issue: #165 (parent map #146, blocks #155). Researched 2026-10-27.

**Question.** A learner reads an Edge Finding question, an Untangle check or a practice problem and thinks aloud. The words appear in the thinking box, and the AI reads that box as its main signal about how they reason. How should Broadly capture and transcribe this on its stack (Next.js 16, AI SDK 7, Gemini)?

**Short answer.** Stream the microphone to **Gemini's dedicated transcription model, `gemini-3.5-transcribe-live`**, using `VERBATIM` mode and a `customVocabulary` built from the question's own terms. The installed `@ai-sdk/google` already supports it. If the live socket fails, fall back to the file model `gemini-3.5-transcribe` when the learner stops speaking. Don't use the browser's Web Speech API as the main path. Meter speaking time in its own **minutes allowance**, not the 40-call budget. Send the coach text plus pause markers, never raw audio.

Sources are listed at the end. Claims marked *(secondary)* come from a non-owner source because no primary statement could be found.

---

## 1. What is already in the repo

The installed versions in `apps/web/node_modules` are `ai` 7.0.143, `@ai-sdk/google` 4.0.99 and `@ai-sdk/react` 4.0.147.

- **`ai` exports `transcribe()` (stable), `experimental_streamTranscribe()` and `Experimental_RealtimeFactory`** (`ai/dist/index.d.ts`). `streamTranscribe` takes `audio: ReadableStream<Uint8Array|string>` plus an `inputAudioFormat`, and returns a stream of transcript parts.
- **`@ai-sdk/google` 4.0.99 exposes `google.transcription(id)`.** The model ids are `'gemini-3.5-transcribe' | 'gemini-3.5-transcribe-live'` (`@ai-sdk/google/dist/index.d.ts:620`).
  - Unary `doGenerate` POSTs base64 audio to `{baseURL}/interactions` (`dist/index.js:7463-7521`).
  - Streaming `doStream` opens the Live API WebSocket `…GenerativeService.BidiGenerateContent` with the **API key in the URL query** (`dist/index.js:7429-7433, 7522-7559`). It is only usable server-side.
  - Live input must be **16 kHz 16-bit PCM**. Any other format throws (`dist/index.js:7778-7782`).
  - Provider options are `languageCodes`, `customVocabulary`, `wordTimestamp`, `diarization` and `mode: 'SMART' | 'VERBATIM'` (`dist/index.js:7390-7419`).
- **`google.experimental_realtime`** can mint browser-safe ephemeral tokens through `v1alpha/auth_tokens` (`dist/index.js:7323-7345`). It is aimed at full Live conversation models, not transcription.
- **There is no Deepgram or AssemblyAI provider installed.** The AI SDK 7 line of `@ai-sdk/deepgram` (3.1.40, npm `latest`) has **no `doStream`**: zero occurrences in its `dist/index.js`. Through the AI SDK, Deepgram can only transcribe files. Live Deepgram would mean a hand-written WebSocket client.
- **Budget.** `apps/web/lib/learning/budget.ts` counts `AiUsageKind = "coach" | "find"` calls. Non-owners get 40 per rolling 24 h, and owners are never limited.

## 2. The options

### A. Browser Web Speech API (`SpeechRecognition`)

- **Support** (MDN browser-compat-data):
  - Chrome has it unprefixed since 139, and as `webkitSpeechRecognition` since 33.
  - Safari has it only as `webkitSpeechRecognition`, since 14.1. iOS mirrors this, so every iOS browser gets WebKit's version.
  - **Firefox has it only in preview.** It is not in stable Firefox.
  - **On Chrome Android, `continuous` "can be set, but has no effect."** Recognition stops at the first pause, which is a poor fit for someone thinking aloud with pauses. You would need an auto-restart loop, and words get lost at each seam.
- **Where audio goes.**
  - MDN: "By default … your audio is sent to a web service for recognition processing, so it won't work offline."
  - Chrome sends it to Google's speech servers *(secondary, citing the Chrome Privacy Whitepaper)*.
  - Safari routes it through Apple/Siri speech recognition. macOS shows an "Access Speech Recognition" prompt to send audio to Apple *(secondary)*.
  - Broadly has no contract or data terms with either vendor for this traffic.
- **On-device.** `processLocally = true`, `SpeechRecognition.available()` and `install()` keep audio and text on the device, after a one-time language-pack download. BCD lists this as **Chrome desktop 139+ only**: `chrome_android: false`, `safari: false`.
- **Vocabulary biasing.** `recognition.phrases`, a list of `SpeechRecognitionPhrase(phrase, boost 0–10)`, is in **Chrome desktop 142+ only**. MDN shows it only in the on-device demo.
- **Latency.** Interim results arrive as you speak (`interimResults`, broadly supported). No figure is published.
- **Cost.** $0 to Broadly.
- **Stack.** No dependencies and no server. You still need a fallback for Firefox, and per-browser quirks handling (prefix, Android restarts).
- **Signal.** Text only. No word timestamps, and in practice no filler words. Timing between `result` events is the only hesitation signal.

### B. Gemini

Two shapes are relevant.

**B1. Dedicated transcription models (recommended shape)**

- `gemini-3.5-transcribe` handles files up to 1 h. `gemini-3.5-transcribe-live` streams over the Live API WebSocket, with **10-minute sessions**. Google advertises "low-latency, accurate transcription" across 85+ locales. The model page was last updated 2026-09-01 and carries no WER figures.
- **Vocabulary.** `custom_vocabulary` takes up to 1,000 terms, and "best results … with up to 100 terms." Google explicitly calls it out for "technical jargon." It **cannot be combined with diarization or word timestamps**.
- **Modes.**
  - `VERBATIM` is the default and keeps fillers, repetitions and false starts. It is required for timestamps and diarization.
  - `SMART` removes disfluencies and formats numbers and lists. It is incompatible with timestamps and diarization.
- **Price** (Google pricing page, paid tier):

  | Model | Audio in | Text out | Approx. total |
  |---|---|---|---|
  | `gemini-3.5-transcribe` | $2.00/M tok ≈ $0.003/min | $12/M ≈ $0.002/min | **≈ $0.005/min** |
  | `gemini-3.5-transcribe-live` | $3.50/M ≈ $0.005/min | $21/M ≈ $0.004/min | **≈ $0.009/min** |

  **Neither row has a 2027-01-01 change.** The doubling applies to `gemini-3.8-flash` and others, not to the transcribe or Live rows.
- **Privacy.** Audio goes to Google under the Gemini API terms. Paid tier: "Content **not** used to improve our products". Free tier: used. Broadly already sends learner text and resources to Gemini, so this **adds no new data processor**.
- **Getting audio there from a browser.** `experimental_streamTranscribe` is server-side, because the key goes in the URL. There are two ways in:
  - **Relay.** The browser opens a WebSocket to a Broadly route, which pipes to Gemini. This needs WebSocket-capable hosting.
  - **Ephemeral token.** The browser connects straight to Google. Ephemeral tokens are Preview and "only compatible with Live API". By default you get 1 min to open a session and 30 min to send. The docs only show `gemini-3.8-live`. **Whether a token can open a `gemini-3.5-transcribe-live` session is not documented. Spike this first.**

  Both ways need an AudioWorklet that downsamples the mic to 16 kHz PCM16.

**B2. General model with audio input (e.g. `gemini-3.8-flash`)**

- Audio is 32 tokens/s, i.e. 1,920 tokens/min. The pricing page lists one input price for 3.8 Flash ("$0.75 through December 31, 2026 … $1.50 starting January 1, 2027") with no separate audio row.
- Cost: input ≈ $0.0014/min now and $0.0029/min from 2027, plus output and any thinking tokens.
- It is not streaming: you upload a clip and wait. It can follow instructions ("transcribe; mark pauses; note hesitancy"), and the audio docs list "emotion detection in speech."
- It is the only option that gives audio-level signal beyond words. It costs roughly the same as the transcribe model, which has vocabulary and modes built for the job.

### C. Dedicated STT vendor: Deepgram (as LearnHarness uses)

- **Price** (pay-as-you-go):
  - Nova-3 streaming: $0.0048/min.
  - Keyterm prompting add-on: +$0.0013/min, so **≈ $0.0061/min** with keyterms.
  - Flux (turn-taking model, "~260ms end-of-turn detection"): $0.0065/min.
  - $200 free credit.
- **Vocabulary.** Keyterm prompting (Nova-3 and Flux) allows up to 500 tokens per request. Deepgram recommends 20–50 terms and makes no maths-specific claims.
- **Privacy.** Audio goes to Deepgram. Its Model Improvement Partnership Program "stores fractional increments of data" unless each request sends `mip_opt_out=true`, which limits retention to "the duration necessary to process the request." This would be a **new data processor** for Broadly.
- **Browser path.** A server mints a temporary token via `POST /v1/auth/grant`: 30 s TTL by default, up to 3600 s. The browser then streams over WebSocket directly.
- **How LearnHarness wires it** (read as data only, AGPL, not copied):
  - A Next route mints a 300 s grant (`app/api/stt/token/route.ts`).
  - The client runs a shared `AudioContext({sampleRate:16000})` with a PCM AudioWorklet, and connects directly to `wss://api.deepgram.com/v1/listen?model=nova-3&encoding=linear16&sample_rate=16000&smart_format=true…` with `interim_results=false` and `endpointing=300` (`components/dictation.tsx`). Their words therefore appear per phrase, not letter by letter.
  - Their comments describe real-world pain points: a cold-start race that dropped the first words, and Deepgram's 10 s idle timeout.
- **Stack.** A new vendor, key, grant route, worklet and hand-written socket client. `@ai-sdk/deepgram` cannot stream (§1).

### C2. Second vendor for comparison: AssemblyAI

- **Price.**
  - Universal-Streaming (English or multilingual): **$0.15/hr ≈ $0.0025/min**. Keyterms add +$0.04/hr for English and are included for multilingual.
  - Universal-3.6 Pro Realtime: $0.45/hr ≈ $0.0075/min, keyterms included (up to 100).
  - **Billed on how long the socket is open, not on audio sent.** Idle thinking time costs money.
  - $50 free credit.
- It is the cheapest per minute. It brings the same stack and new-processor costs as Deepgram, and `@ai-sdk/assemblyai` has the same file-only limitation in AI SDK 7 (not separately verified).

## 3. Comparison by criterion

| | Web Speech | Gemini transcribe-live | Deepgram Nova-3 | AssemblyAI U-Streaming |
|---|---|---|---|---|
| Live words as you speak | Yes (interims) | Yes (interim text; no published latency) | Yes (interims optional; Flux ~260 ms end of turn) | Yes |
| Tech/maths vocabulary help | `phrases` on Chrome desktop 142+ only | `customVocabulary` ≤1,000 (best ≤100), every browser | Keyterms ≤500 tokens | Keyterms ≤100 |
| Cost / min | $0 | ≈ $0.009 (file model ≈ $0.005); no 2027 doubling | ≈ $0.0061 with keyterms | ≈ $0.0025 + keyterms, billed on open time |
| Audio leaves device | Yes, to Google or Apple, no contract (on-device only Chrome desktop) | Yes, to Google (existing processor; paid tier not used for training) | Yes, to Deepgram (new processor; opt out per request) | Yes, to AssemblyAI (new processor) |
| Mobile Safari / Chrome | iOS: webkit-prefixed, Apple servers. Android: no `continuous`. Firefox: none | Any browser with `getUserMedia` + AudioWorklet | Same | Same |
| Adds to stack | Nothing (plus quirk handling) | Worklet + token/relay route; already in `@ai-sdk/google` | Vendor, key, grant route, worklet, custom socket | Same as Deepgram |
| Session limits | Browser-defined | 10 min per live session | 10 s idle timeout (per LearnHarness) | — |

**Accuracy on maths and technical speech.** No vendor publishes word-error rates for spoken maths or classroom technical speech. Every accuracy claim above is the vendor's own. What actually decides accuracy here is **biasing towards the question's terms**:

- Gemini gives this on every browser.
- Deepgram and AssemblyAI give it through keyterms.
- Web Speech gives it only on Chrome desktop.

How a model writes spoken maths ("x squared plus two x") as words or symbols isn't documented for any option. `SMART` formats "numbers" but makes no maths claim. This needs a small bake-off on real learner clips (§6).

## 4. Should transcription count against the AI budget?

**Not as calls. Give it its own minutes meter.**

- The 40-call budget counts discrete coach turns and finder searches. One think-aloud is one minute or more of streaming, which is a different unit.
- Costing it as "one call" would either make speech cripplingly expensive in the budget or hide its real cost.
- At ≈ $0.009/min, a 30-minute daily allowance caps live-transcription spend at about $0.27 per learner per day. That figure is a tuning knob for the owner, not a recommendation.
- Owners stay unlimited, matching `withinBudget`. Running out should fall back to typing, with a warm message, never a lost thought.
- With Web Speech the marginal cost is $0, but you'd be trading privacy and accuracy for it (above).

## 5. Does raw audio carry useful signal beyond text?

**Some, but text plus timing is enough for now.**

- **What the text loses.** Hesitation, false starts, "um… wait, no", long pauses before a step, and rising uncertainty all say something about how the learner reasons.
  - `VERBATIM` keeps most of it: fillers, repetitions and self-corrections stay in the text.
  - Pauses can be marked cheaply. The live stream delivers segments over time, so the client can insert a marker such as `…(6s)…` between segments, with no word timestamps needed. Word timestamps are documented to "degrade transcription accuracy" and are incompatible with custom vocabulary.
- **What only audio gives.** Tone and emotion. Gemini's general models can detect emotion in speech. But sending audio to the coach multiplies cost: 1,920 tokens per minute on every turn, at prices that double in 2027. It also creates the question of storing audio.
- **Recommendation.** Never store audio. Send the coach the verbatim transcript plus pause markers. Revisit audio understanding only if a coach eval shows it misreads confidence in ways that tone would fix.

## 6. Recommendation and trade-offs

**Build on `gemini-3.5-transcribe-live`:**

1. **Capture.** Use `getUserMedia` and a shared AudioWorklet that downsamples to 16 kHz PCM16. Warm it before the learner taps, to avoid the cold-start word loss LearnHarness hit.
2. **Transport.** First spike whether a Gemini ephemeral token can open a `gemini-3.5-transcribe-live` session from the browser.
   - If yes: the browser connects directly, and a Next route mints tokens and checks the minutes allowance.
   - If no: relay through a server WebSocket route using `experimental_streamTranscribe`, which needs WebSocket-capable hosting.
3. **Config.** Use `mode: 'VERBATIM'`, `languageCodes` from the learner, and `customVocabulary` of about 20–100 terms taken from the current question, outcome and resource. Roll a new session before the 10-minute cap.
4. **Fallback.** On socket failure, record with MediaRecorder and send the clip to the file model `gemini-3.5-transcribe` with the same vocabulary via `transcribe()`. The learner sees words when they stop speaking instead of live.
5. **The box stays editable.** The learner can always fix a misheard word before submitting, which is the real accuracy backstop for maths.
6. **Budget.** Add a separate per-learner daily speaking-minutes meter beside `AI_DAILY_LIMIT`.

**Why this one.**

- It is the only option that brings vocabulary biasing to every browser (including iOS and Firefox) **without a new vendor or data processor**.
- It is already in the installed provider.
- Its price is not part of the 2027 doubling.
- Paid-tier data is not used for training.

**Trade-offs accepted.**

- It costs about 1.5–3.5× more per minute than Deepgram or AssemblyAI, and is not free like Web Speech.
- The live path is new: `experimental_` in the AI SDK, ephemeral tokens in Preview, and token compatibility unverified.
- The 10-minute session cap needs handling.
- Google publishes no latency or WER numbers.
- Before committing, run a **15-minute bake-off**: about 10 recorded think-alouds containing maths, comparing `gemini-3.5-transcribe` against Deepgram Nova-3 with keyterms. Use free credits only. If Deepgram is clearly more accurate on maths, swapping the transport is contained: the worklet and PCM16 capture are shared.

**Rejected as the main path: Web Speech.**

- It doesn't exist in Firefox and can't run continuously on Chrome Android.
- It has vocabulary biasing and on-device mode only on Chrome desktop.
- Audio still leaves the device, to Google or Apple, with no terms between Broadly and either vendor.

It could still be a zero-cost "preview" layer later, but it shouldn't be what the AI reads.

## Sources

- MDN, *Using the Web Speech API*: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API
- MDN browser-compat-data, `api/SpeechRecognition.json`: https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json
- Chrome audio to Google *(secondary, citing Chrome Privacy Whitepaper)*: https://levelup.gitconnected.com/create-web-apps-that-listen-e44002e0b4dd ; Mozilla wiki: https://wiki.mozilla.org/Special:MobileDiff/1219974
- Safari audio to Apple *(secondary)*: https://blog.addpipe.com/a-deep-dive-into-the-web-speech-api/ ; https://developer.apple.com/forums/thread/690575
- Gemini API pricing: https://ai.google.dev/gemini-api/docs/pricing
- Gemini audio understanding: https://ai.google.dev/gemini-api/docs/audio
- Gemini transcription guide: https://ai.google.dev/gemini-api/docs/generate-content/transcribe
- Gemini 3.5 Transcribe model page: https://ai.google.dev/gemini-api/docs/models/gemini-3.5-transcribe
- Gemini ephemeral tokens: https://ai.google.dev/gemini-api/docs/ephemeral-tokens
- Installed source: `apps/web/node_modules/ai/dist/index.d.ts`, `apps/web/node_modules/@ai-sdk/google/dist/index.{d.ts,js}`; npm `@ai-sdk/deepgram@3.1.40` tarball
- Deepgram pricing: https://deepgram.com/pricing ; keyterms: https://developers.deepgram.com/docs/keyterm ; Flux: https://developers.deepgram.com/docs/flux/quickstart ; MIP: https://developers.deepgram.com/docs/the-deepgram-model-improvement-partnership-program ; token auth: https://developers.deepgram.com/guides/fundamentals/token-based-authentication
- AssemblyAI pricing: https://www.assemblyai.com/pricing
- LearnHarness (AGPL, read as data only): https://github.com/amosblomqvist/learnharness, `app/api/stt/token/route.ts`, `components/dictation.tsx`

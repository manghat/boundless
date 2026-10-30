# Generated-HTML fallback (#247, spec #244, decisions on #243)

Off by default. Phase 1 (this folder) builds, checks and meters a generated document. Phase 2 wires it into the Untangle:

- `lib/ai/untangle-tutor.ts` marks a teaching `htmlPending` only when the learner asked through *Let me play with it*, the kit found no widget, and the flag is `fallback`. Never for a first teaching: a paid build is for a learner who asked to play. (This narrows decision #243-2, which also allowed a first teaching the kit gave no widget.)
- `lib/learning/untangle-html-build.ts` `scheduleHtmlBuilds()`, called by `app/api/untangles/[untangleId]/route.ts` (`maxDuration` 300), builds the newly pending step (at most one per request) in `after()`, admitted quietly with `tryAiBudget(learner, "interactive")` (`budget` drop when refused). Its meter is held: the `ai_usage` row is written at the build's estimate and settled to the real usage in one write when it closes, so a build cut off stays charged at the estimate, never half-metered.
- `lib/learning/untangle-html.ts` holds the step fields' pure logic. The step stores `htmlInteractive` (unwrapped) or `htmlDropped { reason, detail }`. A pending step carries `htmlPendingSince`; past `HTML_BUILD_TIMEOUT_MS` (5 min) it reads as dropped (`timeout`), on the server (`untangleView`) and the page alike. `storeUntangleHtmlBuild` writes it without moving `rev`, under a row lock; `saveUntangleState` carries a stored build into a step saved from an older read, and returns the state as stored.
- `components/untangle/html-interactive.tsx`: the placeholder, `<SandboxFrame>`, or "Couldn’t build this one." The page polls `GET /api/untangles/:id` while a build is pending, folds in only the builds, and stops once each pending build has timed out.
- Measured locally (2026-10-30, Chrome, gemini-3.8-flash): a whole build took 39–47 s and cost about $0.02.

- `flag.ts`: `htmlInteractivesMode(env)` reads `BROADLY_INTERACTIVES_HTML=off|fallback` and `BROADLY_SANDBOX_ORIGIN`. Production refuses `fallback` without a separate https sandbox origin, and says why in `refused`.
- `build.ts`: `buildHtmlInteractive({ fact, brief, record, headless?, env? })` returns `{ html }` or `{ dropped, detail }`, and never throws. It generates the document, scans it statically, runs it headless, and has Gemini judge three screenshots. Any failure drops it. Off means no model call.
- `chromium.ts`: the real `HeadlessBrowser`. On Vercel it uses `@sparticuz/chromium`; elsewhere it uses `BROADLY_CHROMIUM_PATH` or a local Chrome. Real-browser tests are opt-in: `BROADLY_HEADLESS_TEST=1 bun run test`.
- `wrap.ts`: the CSP, tokens and hook, plus `SANDBOX_HOST_PAGE` for the sandbox origin.
- `sandbox-frame.tsx`: the learner's frame.
- `prompt.ts`: the builder and vision prompts.

## Phase 2: wiring it into the Untangle

1. **When:** `play` finds no widget, and `htmlInteractivesMode().mode === "fallback"`. Not for a first teaching the kit gave no widget. When it's off, don't touch anything: the app behaves as it did.
2. **Admit quietly:** use `admitCall({ kind: "interactive", ... })` against the learner's spend. When it refuses, skip the build without a 429 or an `AiBudgetReached` event. `spendAiBudget` throws on refusal, so add a non-throwing variant in `lib/learning/service.ts` that returns `null` instead of a meter. Owners are never refused.
3. **Build in the background:** call it from the untangle route inside `after()` (from `next/server`), once the words have been sent. Pass the meter as `record`. Use the stored Fact as `fact`, and as `brief` say what the teaching wanted the learner to do. Set the route's `maxDuration` to at least 90 s: generation takes ~36 s, the check ~5 s, and vision a few more.
4. **Store:** put `{ html }` on the Untangle step as an optional field, or the drop reason with its detail (`interactiveDropped`). Store the unwrapped document; wrap it only when it's shown, so CSP or token fixes apply to old builds too.
5. **UI:** while the build runs, show a placeholder ("building something you can play with"). Then show `<SandboxFrame html target={mode.frame} title>`, or "couldn't build this one". Key the frame by step: in origin mode the host page replaces itself, so a new document needs a new frame.
6. **Vercel bundle:** `playwright-core` and `@sparticuz/chromium` are already among Next's default `serverExternalPackages`. Make sure the Chromium binaries ship with the route that builds, with `outputFileTracingIncludes: { "/api/untangle/**": ["./node_modules/@sparticuz/chromium/bin/**"] }` in `next.config.ts` (adjust the route glob). Check the deployed function's size and cold start, and record both on #247.
7. **Production:** this needs the user step in `.env.example`: a separate domain serving `SANDBOX_HOST_PAGE`, set as `BROADLY_SANDBOX_ORIGIN`.

Bundle note (measured 2026-10-30): `@sparticuz/chromium@153.0.0` is 67 MB on disk, almost all of it the Brotli-packed Chromium (`bin/chromium.br`, 64 MB, which doesn't compress any further). `playwright-core@1.64.1` adds 13 MB. Together that's about 80 MB in the function that builds, a third of Vercel's 250 MB limit. On a cold start Chromium unpacks into `/tmp`; SwiftShader is skipped (`setGraphicsMode = false`). Locally, against Chrome, a whole check (launch, load, using every control, three screenshots) took 4–7 s.

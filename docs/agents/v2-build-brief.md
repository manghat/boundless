# v2 Build Brief (for build agents)

You are one of several agents building Broadly v2 in parallel, coordinated by a lead. Read, in order:

1. `docs/VISION.md` — the product and experience. This is the bar.
2. `GLOSSARY.md` — domain language. Use these terms in code and UI copy.
3. `apps/web/lib/learning/schemas.ts` — the contract. Never change existing fields; ask the lead (in your final report) if you need a change.
4. `apps/web/app/globals.css` — design tokens. Use them (`bg-paper`, `text-ink-soft`, `text-living`, `bg-dusk-wash`, `.display`, `.eyebrow`, `.card`, `.pattern-useful`, `.pattern-skip`, …). Don't invent new colours.
5. `apps/web/lib/learning/service.ts`, `map.ts`, `lib/ai/*`, existing `app/api/*` routes.

## Ground rules

- Work only inside `apps/web/`, and only in the files/directories your slice owns (below). You may *read* anything. If you need a small change in a shared file, describe it in your final report instead of editing it.
- **Do not** run `bun run dev` / `next dev` — the lead runs the dev server on **http://localhost:3100** (hot reload). Use it to check your pages (curl, or describe what to verify).
- **Do not** `bun add` dependencies. Available: next 16, react 19, motion (`import { motion, AnimatePresence, useReducedMotion } from "motion/react"`), d3-force, lucide-react, zod, ai 7, @ai-sdk/react 4 (`useObject`, `useChat`), clsx/tailwind-merge (`cn` from `@/lib/cn`). Docs: `apps/web/node_modules/ai/docs/` (read `04-ai-sdk-ui/` for useObject/useChat in v7 — APIs changed from older versions; verify, don't guess).
- **Do not** commit, push, or touch git state. The lead commits.
- Typecheck with `cd apps/web && bunx tsc --noEmit`. Other agents are mid-flight; only fix errors in your files. Your files must be error-free when you finish. Run `bun run test` if you add tests (vitest, `*.test.ts`).
- Fixtures with real AI output for UI development: `@/lib/learning/fixtures` (`sampleUnderstanding`, `samplePlan`, `sampleVideoId`).
- Server components load data via `lib/learning/service.ts` + `getLearner()` from `lib/learner.ts` (render `<SignInScreen />` if null). Route handlers wrap with `route()` from `lib/http.ts` and use `requireLearner()`.
- Client components: `"use client"`, use `@/` imports.
- Accessibility: keyboard-reachable, visible focus, aria labels on icon buttons, never colour alone for meaning, respect reduced motion.
- Copy: warm, candid, specific, second person. No grades/scores/streaks/pass-fail. Use progress states: not yet / in view / engaged / demonstrated.
- Quality bar: this is a showcase. Craft the details — empty states, loading/streaming states, errors with recovery, hover/focus states, mobile layout, dark mode. Make it beautiful and alive, with restraint.

## Slices

### A · Desk & Reading Room
Owns: `app/page.tsx`, `app/read/**`, `components/desk/**`, `components/reading/**`.
- `/` Desk: hero import input (paste a YouTube URL → `POST /api/resources` → navigate to `/read/[id]`), 3-4 curated sample videos to try (good educational picks, e.g. 3Blue1Brown `aircAruvnKk`), active outcomes as tiles (use `<LivingMap variant="mini">` from `components/map/living-map.tsx` + `deriveNodeStates`), recent resources. Data: `listOutcomes`, `listResources`.
- `/read/[resourceId]` Reading Room: server-load the resource; client streams `POST /api/resources/[id]/understand` via `useObject({ schema: resourceUnderstanding })` (cached → arrives in one chunk). Render the stream progressively per VISION §2: watching state, one-liner, concepts blooming, segments laying onto a timeline ribbon (demonstrations marked), candidates rising in. Then candidate pick + rewrite-in-your-own-words (or write your own), then calibration (3 tap questions from `calibration` schema), then `POST /api/outcomes` → `router.push('/o/' + outcomeId)`. Handle failure (status `failed`) with a retry. If the resource already has outcomes, offer them too.

### B · Living Map
Owns: `components/map/**`, `app/dev/map/**` (a dev playground page using fixtures).
- Replace the stub in `components/map/living-map.tsx`, keeping `LivingMapProps` intact. SVG + d3-force: organic, stable layout (seeded / deterministic so it doesn't jump between renders; settle quickly), goal node at the heart, roles arranged meaningfully (prerequisites "below/before", next-level "beyond"). Typed edges with distinct, subtle styles. Node visuals encode progress state AND coverage (not-covered/gap = dashed dusk ring). `highlight` softly pulses; `celebrate` plays a one-time growth animation (ring bloom + fill). The map should subtly breathe. Full variant: hover/focus/tap → detail card (label, description, Bloom lens, state, coverage); keyboard navigable (tab through nodes, Enter selects, Esc clears); responsive (ResizeObserver). Mini variant: tiny, static, gorgeous as a thumbnail. Reduced motion → no breathing/animations.
- Playground `/dev/map`: fixture map with toggles for states/highlight/celebrate.

### C · Study View
Owns: `app/o/[outcomeId]/watch/**`, `components/study/**`, `app/api/attachments/[attachmentId]/playback/**`.
- Route `/o/[outcomeId]/watch/[attachmentId]`: server-load via `getAttachment` (verify outcome id matches); if no plan yet, redirect to `/o/[outcomeId]`.
- YouTube IFrame Player API (load script once; hook `useYouTubePlayer`) — big, rounded video. Fit ribbon below: segments as core/useful/skip (colour + pattern), demonstration markers, watched coverage overlay, live playhead, hover tooltip with title + time, click to seek. Guidance rail following the playhead (current segment title, guidance, on-screen note; upcoming segment preview). Skip segments → gentle "Skip ahead" prompt. Concepts of the current segment highlighted on `<LivingMap variant="mini" highlight=…>` (or a compact list). Resume from `lastPositionSeconds`.
- Playback tracking: while playing, accumulate contiguous ranges; flush to `POST /api/attachments/[id]/playback` `{ range: [a,b], position }` every ~10s, on pause, and on `visibilitychange`/unmount (sendBeacon). Use `recordPlayback` from service. Also accept `{ duration }` to call `setResourceDuration`.
- Challenge offers: when the learner has watched most of the segments for a challenge's `nodeIds`, surface the challenge; opening it renders `<CoachPanel>` (from `components/coach/coach-panel.tsx`) with `segmentIndex`.
- Header: back to outcome, outcome label, resource coverage (as a ring or phrase, not a score).

### D · Coach & Evidence
Owns: `components/coach/**`, `app/api/coach/**`, `app/api/evidence/**`.
- Replace the stub in `components/coach/coach-panel.tsx`, keeping `CoachPanelProps`. A side panel/sheet (right on desktop, bottom sheet on mobile), not a page. Opens with the challenge (title, prompt, payoff, rubric preview). Streaming coach chat via `useChat` (AI SDK 7 — read the docs) → `POST /api/coach` using `streamText` with `models.coach` and `coachSystemPrompt` (load outcome/attachment server-side; never trust client-sent context beyond ids + messages).
- "See what I showed" → stream an `evidenceAssessment` (`POST /api/evidence/assess` with `assessPrompt` + `models.reason`) and render progressively: headline, rubric rows (shown/partly/not yet with notes), demonstrated nodes with learner quotes, suspected misconceptions with repair activities, proposed map updates as accept/decline toggles. Persist with `saveEvidence` (pick a robust way to get the evidence id to the client, e.g. pre-generate server-side and return it in a response header read via a custom fetch). "Accept" → `POST /api/evidence/[id]/accept` (`acceptProgress`) → call `onProgressAccepted` → `router.refresh()`.
- Tone of every string matters here. This is where learners feel seen.

### E · Outcome Workspace
Owns: `app/o/[outcomeId]/page.tsx`, `app/o/[outcomeId]/loading.tsx`, `components/workspace/**`, `app/api/outcomes/[outcomeId]/**`, `app/api/attachments/[attachmentId]/route.ts`.
- Server-load `getOutcomeWorkspace`. Hero: the outcome label in Fraunces, refinable in place (`PATCH /api/outcomes/[id]` → `refineOutcome`); origin candidate + Bloom lens as quiet metadata.
- For each attachment without a plan, stream `POST /api/attachments/[id]/plan` (`useObject({ schema: outcomePlan })`) and render progressively: fit headline first, then map growing, queue, gaps. After finish, `router.refresh()`.
- Layout: `<LivingMap variant="full">` as hero with `deriveNodeStates`; "Next up" queue (items link to the Study View at the segment: `/o/[id]/watch/[attachmentId]?t=<seconds>`; create/reflect items open `<CoachPanel>` with that challenge); Fit (verdict headline, rationale on tap, confidence words, salvage); Gaps → Exploration Pockets with resource criteria + "Add a resource for this" (paste URL → `POST /api/resources` then `POST /api/outcomes/[id]/attach` → stream its plan; it merges into the map); Resources list with coverage (`resourceCoverage`) and detach; Evidence history.
- Stale snapshot: if `attachment.planForLabel !== outcome.label`, show "This plan was made for your earlier wording" + Refresh (`{ refresh: true }`).
- Celebrate: when returning from accepted evidence, pass recently-updated node ids (progress `updatedAt` within last minute) to `celebrate`.

## Final report

When done, reply with: what you built (files), anything you couldn't finish, any shared-file changes you need from the lead, and how to verify it at http://localhost:3100.

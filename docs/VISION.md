# Broadly v2 — Vision & Experience

> Turn anything you're learning from into a living map of what you can do.

Broadly is for self-directed learners. You bring a resource — today a YouTube video — and say what you want to be able to *do*. Broadly watches the resource with you in mind, tells you candidly which parts are worth your time, draws a living map of the capability you're building, and helps you *show yourself* you've got it.

It must never feel like Coursera (institutional), Duolingo (streaks, gamification), a generic AI chatbot, or a productivity dashboard. It should feel like a warm, sharp friend's desk where your map is always being redrawn.

## The five promises (from PRODUCT.md, sharpened)

1. **The map is alive.** Every learner input visibly changes something: a node lights, a segment recolours, the queue reorders. Motion has meaning.
2. **The learner owns meaning.** Their words name the outcome. Generated suggestions are offers, never impositions. Progress only moves when the learner accepts it.
3. **Candid, never clinical.** "About a third of this is gold for you" beats "Relevance: 34%". We say *skip this* out loud.
4. **Visible value within seconds.** We stream. The learner watches Broadly understand, judge and plan in real time — never a spinner and a wall of text.
5. **Warmth with evidence.** Every claim has a reason one tap away. Confidence is expressed in words (tentative / fairly sure / confident).

No grades, scores, streaks, percentages-as-judgement, or pass/fail. Progress states describe movement: *not yet → in view → engaged → demonstrated*.

## Why v2 (what changed from v1)

v1 was built architecture-first: 34 ADRs, 8 packages, an outbox, a worker fleet and projection versioning — while the learner loop never fully came together and depended on scraping YouTube transcripts. v2 is experience-first:

- **Gemini watches the video itself** (native YouTube input). Broadly sees diagrams, code and demos on screen, so *Demonstration Segments* are real, and there is no transcript dependency.
- **Streaming everywhere.** AI SDK 7 streams typed partial objects straight into the UI, validated by one shared contract (`apps/web/lib/learning/schemas.ts`).
- **One app, honest tables.** Next.js 16 + Postgres (Neon, `broadly` schema) via Drizzle. AI snapshots are typed JSON documents; learner-owned state (labels, progress, coverage) is stored separately so regenerating never erases meaning. A plain `learning_events` log keeps durable history.
- **Try first, sign in to keep it.** A visitor asks a question and is taught straight away as a guest, with a small AI allowance. Signing in with Google keeps everything they made. (Reverses #168, 2026-11-12: a curiosity-led product cannot open with a sign-in wall.)

## The journey

### 1. The Desk — `/`
A warm paper desk. It opens with one question: *"What are you wondering about?"* Asking it starts an Untangle on the question, in the learner's own words, with no statement to articulate first; sharpening it into an Outcome Statement can come later, once they know enough to say what they want. Pasting a video is the second way in. A visitor with no session sees the same box on a landing page and becomes a guest when they ask. A few beautiful sample videos to try. Below, your active outcomes as small living-map tiles, then recent resources. First-time learners see a short, confident promise of what will happen.

### 2. The Reading Room — `/read/[resourceId]`
The signature moment. Broadly watches the video and you watch it think:
- Instantly: thumbnail, title, creator. A calm "watching" state that feels like attention, not loading.
- As the stream arrives: the one-liner types in; concepts bloom as nodes in a small constellation; segments lay down along a timeline ribbon, demonstrations marked distinctly; then outcome candidates rise in.
- Candidates are offers: *supported* vs *extension* (needs more than this video), each a capability with a plain-words kind (Recall it · Explain it · Use it · Take it apart · Weigh it up · Build with it) and a few ways the learner could show it. Picking one expands it into the **Outcome Reflection**: *"Sounds like you want to ___, ___, and you'd know because ___. Close?"*, each part a tappable slot. The learner can rewrite any part in their own words, start from a kind, or write their own from scratch.
- At most three taps: why they want it (Outcome Purpose, never drafted for them), how they'd show it (Shown By), and where they're starting. Not a test.
- "Open this outcome" → creates the outcome and goes to the workspace, where the plan streams in.

### 3. The Outcome Workspace — `/o/[outcomeId]`
Your outcome, in your words, as a headline you can refine in place, with a quieter "Shown by: …" line and its kind. When the headline is vague, "Here's what I'll plan for" shows the capability Broadly aims at.
- **The Living Map** is the hero: an organic, force-laid concept graph. Goal node at the heart; prerequisites, core concepts and next-level nodes around it. Node style encodes progress state (outline → tinted → filled → glowing) *and* coverage (dashed = not covered by any resource = gap). Edges are typed. Hover/tap a node for its description, the segments that teach it, and its state.
- **Next up**: the Learning Queue — a short ordered list mixing watch, skip-ahead, reflect and create. Each item says why, in one warm sentence, with an honest time estimate.
- **Fit**: the candid verdict headline, rationale behind a tap, confidence in words, salvage note when partial.
- **Gaps** → Exploration Pockets: what this resource won't give you, and what kind of resource would. "Add another resource" attaches a new video; its plan merges into the same map (the map evolves, it isn't replaced).
- **Resources**: attached resources with coverage rings.
- Rewording the headline saves quietly. An Outcome Refinement (a changed capability, Shown By or kind) marks existing plans stale (Analysis Snapshot) with a gentle "Refresh for your new wording", never auto-recomputed. An edit that points somewhere new offers to start it separately.

### 4. The Study View — `/o/[outcomeId]/watch/[attachmentId]`
Watching with a friend who's seen it.
- The video, large, with a **fit ribbon** under it: segments coloured and patterned core / useful / skip, demonstration markers, your watched coverage filling in, a live playhead. Click to seek.
- **Segment guidance follows the playhead**: "Notice how the 784 pixels become the input layer — that's the whole trick." Entering a skip segment offers a gentle "Skip 1:12 — you already know this" button.
- Concepts taught in the current segment glow on a mini map; nodes move to *engaged* as you watch.
- Coverage is recorded as you watch (Playback Activity → Resource Coverage).
- Challenges are offered at natural moments ("You've just seen weights and biases — want to try explaining one neuron?").

### 5. The Evidence Conversation
A coach panel (not a chatbot page). The coach opens with the challenge, asks one short question at a time, draws out the learner's own thinking, probes suspected misconceptions with questions. When there's enough, "See what I showed" streams an assessment: a warm specific headline, rubric criteria (shown / partly / not yet — with notes quoting the learner), suspected misconceptions with repair activities, and **proposed map updates the learner accepts or declines**. Accepting animates the map: nodes fill and glow. That moment should feel earned and quietly delightful.

## Design language

See `apps/web/app/globals.css` for tokens. Summary:
- **Voice: quirky.** Moments get playful names (a teaching session is an *Untangle* or a *Scribble* while we try both; a prediction might be a *Hunch*). Warmth wins over cleverness, and a verdict is always plain, never cute.
- **Paper & ink**: warm paper surfaces, warm-black ink, hairline rules, subtle grain. Not white SaaS.
- **Type**: Fraunces (display, editorial, used with restraint for outcome names, headlines and moments) + Geist (UI) + Geist Mono (eyebrows, timestamps).
- **Meaning colours**: living (viridian) = growth/core/demonstrated/primary; ember (amber) = useful-with-caveats/in progress; dusk (violet) = gaps/extensions/next-level; clay = skip/rest. Always paired with pattern, shape or label.
- **Motion**: purposeful, springy-soft, staggered reveals as streams arrive; the map breathes subtly. Respect `prefers-reduced-motion` (motion's `useReducedMotion`).
- **Layout**: generous, editorial; no cards-in-cards; dividers and tonal bands over boxes. Mobile works.
- Banned: gradient text, glassmorphism stacks, side-stripe accent borders, identical icon-card grids, hero metric templates, confetti, streaks.

## Architecture in one screen

```
apps/web (Next.js 16, React 19, Tailwind 4)
  app/                     routes (server components load data; client components stream)
  app/api/                 route handlers: commands + AI streams
  lib/learning/schemas.ts  THE contract (zod) — AI output, DB JSON, UI props
  lib/learning/service.ts  all data access, learner-scoped
  lib/learning/map.ts      pure map/coverage/progress logic (tested)
  lib/ai/models.ts         which Gemini model does what (env-overridable)
  lib/ai/prompts.ts        versioned prompts = product voice
  lib/db/schema.ts         Drizzle schema in Postgres schema `broadly`
  lib/auth.ts              Better Auth: Google sign-in
```

AI streams: `streamText({ output: Output.object({ schema }) })` → `createTextStreamResponse` → `useObject` on the client. Final objects are persisted in `after()` so navigation never loses work. Cached results are returned as a single JSON chunk through the same endpoint, so the client code path is identical.

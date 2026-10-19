# Broadly

**Turn anything you're learning from into a living map of what you can do.**

Paste a YouTube video and say what you want to be able to *do*. Broadly watches the video with you in mind — what's said *and* what's shown on screen — tells you candidly which parts are worth your time, draws a living map of the capability you're building, and helps you show yourself you've got it through a short coached conversation. Progress only moves when you accept it. No grades, no streaks.

See [`docs/VISION.md`](docs/VISION.md) for the full product and experience, and [`GLOSSARY.md`](GLOSSARY.md) for the domain language.

## The loop

1. **Desk** — paste a resource, or pick up an outcome you're working on.
2. **Reading Room** — watch Broadly understand the video live: concepts bloom, segments lay down on a timeline, outcome candidates rise in. Pick one, put it in your own words, answer three quick questions.
3. **Outcome Workspace** — a candid fit verdict, a living concept map of your outcome, a short queue of what to do next, and the gaps this resource won't close.
4. **Study View** — the video with a fit ribbon (core / useful / skip), guidance that follows the playhead, skip-ahead prompts, and your coverage filling in.
5. **Evidence Conversation** — a coach draws out your own thinking on a challenge, then gives a specific, quote-grounded read of what you showed. Accept the map updates you agree with and watch your map grow.

## Stack

| | |
|---|---|
| App | Next.js 16 (App Router), React 19, Tailwind CSS 4, motion, d3-force |
| AI | AI SDK 7 streaming typed objects; Gemini (native YouTube video understanding) |
| Data | Postgres (Neon) in schema `broadly`, Drizzle ORM + reviewed migrations |
| Auth | Better Auth — instant guest sessions, Google to keep your maps |
| Tooling | Bun, TypeScript (strict), Vitest |

The shared contract between AI, database and UI is [`apps/web/lib/learning/schemas.ts`](apps/web/lib/learning/schemas.ts). Prompts — Broadly's voice — are versioned in [`apps/web/lib/ai/prompts.ts`](apps/web/lib/ai/prompts.ts).

## Run it

```bash
bun install
cp apps/web/.env.example apps/web/.env.local   # fill in values
cd apps/web
bun run db:migrate                             # creates schema `broadly`
bun run dev                                    # http://localhost:3100
```

Environment:

- `DATABASE_URL` — Postgres connection string.
- `GEMINI_API_KEY` — Google AI Studio key. Optional overrides: `BROADLY_MODEL_UNDERSTAND`, `BROADLY_MODEL_REASON`, `BROADLY_MODEL_COACH`.
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (`http://localhost:3100`).
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — for "Keep my maps". Add `http://localhost:3100/api/auth/callback/google` as an authorized redirect URI. Guest mode works without it.

Checks: `bun run typecheck` and `bun run test` from the repo root.

## History

v1 (an event-sourced, worker-based architecture) lives in git history; its ADRs and specs are archived in [`docs/archive/v1/`](docs/archive/v1/) for reference.

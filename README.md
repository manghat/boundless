# Broadly

Broadly is a tutor for self-directed learners. You type what you're wondering about, and it teaches the answer one reasoning step at a time, checks that each step landed, and brings it back days later so it stays.

It is a Next.js app that uses Gemini. It is early, it has had very few learners, and nothing yet shows that it improves learning. The sections below say what it does, which research it leans on, and what we don't know.

## How a session works

A teaching session is called an **Untangle**. It starts from one box: *"What are you wondering about?"* You can try it without an account; signing in with Google keeps what you've done.

1. **Find the edge.** A few skippable questions locate where your understanding of the question runs out, so teaching starts there and not at the beginning.
2. **Plan from sources.** Broadly runs a grounded web search and builds a route of small facts from the pages it found. Each fact records the page and the passage it came from; a fact that needs an exact claim and has no source is dropped.
3. **Hunch.** Before each step you guess what comes next. The guess is never marked right or wrong; the teaching that follows answers it.
4. **Teach one step.** One fact, in plain words, taught from its source.
5. **Check.** A multiple-choice question in which every wrong option stands for a common wrong idea about that step. You can say how sure you are (guessing, think so, sure) and think out loud beside it.
6. **Teach it differently.** If the check doesn't land, the step is taught again from a different angle, not repeated louder.
7. **Explain the whole thing back.** Before the session closes you explain the answer in your own words, start to finish. Any fact you miss or get wrong is taught again.
8. **Practice after a gap.** Facts come back in a separate practice sitting at 3, 10, 30 and 90 days, in situations unlike the one you learned them in: plain recall, spotting the mistake in someone's worked answer, telling similar ideas apart, and putting several facts together. Once every fact under a concept has landed, you write a one-sentence definition of it in your own words.

What you've learned builds into one map across everything you've asked about.

**From a video.** You can also paste a YouTube link. Gemini watches the video itself (what is said and what is shown on screen, not a transcript), tells you plainly which parts are worth your time for what you want and which you can skip, and maps the concepts it teaches. You watch with that guidance beside the video, and the gaps it won't fill are listed.

## What it deliberately does not do

- **No streaks, points, scores or grades.** Answers are called plainly ("that's it", "partly", "not quite"), and the verdict is about the answer, not you. Progress describes movement, not rank.
- **It doesn't hand out answers to do your work for you.** In a randomised study of about 1,000 high-school maths students (Bastani et al., PNAS 2025), plain GPT-4 access raised practice scores by 48% but cut later unaided exam scores by about 17%. A tutor prompted to give hints instead of answers removed that harm, but did not produce a gain on the exam. Broadly takes the lesson as "don't do the learner's work", not "never explain": it explains each step directly, then asks you to use it.
- **It doesn't count watching as learning.** Watching a video, or reading a teaching step, marks nothing as known. Only checks, explaining back and later practice count.

## The evidence it leans on

Each line says what the research shows and how Broadly uses it. Broadly applies these findings; it has not itself been tested against them.

- **Retrieval practice.** Recalling something strengthens memory more than re-reading it (Roediger & Karpicke 2006; meta-analyses Rowland 2014, Adesope et al. 2017). Practice asks you to produce the idea, not to recognise it again.
- **Delayed and spaced retrieval.** Retrieval after a longer gap does more for long-term retention (Pyc & Rawson 2009; Karpicke & Roediger 2007). Teaching checks happen immediately, but only practice after a gap (3/10/30/90 days) counts as holding.
- **Pretesting and prediction.** Guessing before being taught helps, even when the guess is wrong, provided the answer follows straight away (Richland, Kornell & Kao 2009; Kornell, Hays & Bjork 2009; Brod, Hasselhorn & Bunge 2018). This is the Hunch, and the next teaching step always answers it.
- **Hypercorrection.** Errors made with high confidence are more likely to be corrected after feedback than low-confidence ones (Butterfield & Metcalfe 2001; Metcalfe 2017). The optional "how sure are you" tap tells Broadly where a correction is worth spending explanation on.
- **Self-explanation.** Explaining your reasoning in your own words improves learning (Chi et al. 1989, 1994; meta-analysis Bisra et al. 2018). You think out loud beside checks, explain the whole answer before a session closes, and write a one-sentence definition in practice.
- **Guided, not unguided, discovery.** Beginners learn less from discovering things alone than from explicit teaching, and more from guided discovery (Kirschner, Sweller & Clark 2006; Alfieri et al. 2011). Broadly poses the question, lets you guess, then teaches the step outright.

### What we don't know yet

There is no learning-gain result for Broadly. The evals (below) measure how the tutor behaves, not what learners retain. The plan is to measure **held at three days**: the share of facts that come back unprompted at the first practice sitting. It will be compared against a plain read-through arm, where the same facts are shown as a single explanation without hunches, checks or re-teaching. [`docs/evals/learning-metrics.md`](docs/evals/learning-metrics.md) will describe the measure and the comparison; it is not written yet.

## How it works

```
apps/web (Next.js 16, React 19, Tailwind 4)
  app/                         routes (server components load data; client components stream)
  app/api/                     route handlers: commands and AI streams
  lib/learning/schemas.ts      the shared contract (zod): AI output, stored JSON, UI props
  lib/learning/service.ts      data access, scoped to one learner
  lib/learning/untangle.ts     the teaching session as a pure, tested state machine
  lib/learning/practice.ts     practice sittings and the hint ladder
  lib/learning/learner-map-due.ts  what is due, on the 3/10/30/90-day spacing
  lib/learning/budget.ts       per-learner and per-guest AI allowances
  lib/ai/models.ts             which Gemini model does what (env-overridable)
  lib/ai/prompts.ts            versioned prompts
  lib/ai/grounded-search.ts    the grounded search an Untangle is planned from
  lib/db/schema.ts             Drizzle schema in Postgres schema `broadly`
  lib/auth.ts                  Better Auth: guest sessions and Google sign-in
  lib/harness/                 the eval harness: personas, rubric, gate
  scripts/tutor-harness.ts     runs the harness and writes a report
```

- **AI**: Gemini through the AI SDK. Calls stream typed partial objects into the UI, validated by the same zod schemas that describe what is stored. Every call is logged with its cost.
- **Data**: Postgres via Drizzle, in the schema `broadly`, with reviewed migrations. AI output is stored as typed JSON snapshots; what belongs to the learner (their words, their evidence, their definitions) is stored separately, so regenerating an AI snapshot never erases it.
- **Auth**: Better Auth. A visitor gets a guest session with a small AI allowance (about one Untangle); signing in with Google moves their work to the account.
- **Evals**: a harness plays learner personas against the real tutor and grades every session (see [Evals](#evals)).

[`docs/VISION.md`](docs/VISION.md) describes the product and [`GLOSSARY.md`](GLOSSARY.md) defines the domain words used in code and docs. 

## Running it locally

You need [Bun](https://bun.sh), a Postgres database, a Gemini API key from Google AI Studio, and a Google OAuth client.

```sh
bun install
cp apps/web/.env.example apps/web/.env.local   # then fill it in
cd apps/web
bun run db:migrate                             # creates and migrates the schema `broadly`
bun run dev                                    # http://localhost:3100
```

Environment, in `apps/web/.env.local`:

- `DEV_DATABASE_URL`: the Postgres database for local runs. A local `bun run dev`, the tests and `bun run db:migrate` use it whenever it is set.
- `DATABASE_URL`: the production database. Only a production build reads it in preference to `DEV_DATABASE_URL`. For a purely local setup, set `DEV_DATABASE_URL` and either leave this empty or point both at the same local database.
- `GEMINI_API_KEY`: Google AI Studio key.
- `BETTER_AUTH_SECRET` (any long random string) and `BETTER_AUTH_URL` (`http://localhost:3100`).
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: a Google OAuth client with `http://localhost:3100/api/auth/callback/google` as an authorised redirect URI. Guests can use the app without signing in, but sign-in needs these.
- Optional: `BROADLY_OWNER_EMAILS` (exempt from the daily AI allowance), `BROADLY_SPEND_ALERT_USD`, and the interactives settings described in `.env.example`.

Checks, from the repo root:

```sh
bun run test        # Vitest
bun run typecheck
```

Tests named `*.db.test.ts` run against `DEV_DATABASE_URL` inside a rolled-back transaction, and are skipped when it isn't set.

**Cost.** A teaching session costs about $0.07 of Gemini on average. In the latest eval run ([`docs/evals/untangle-2026-11-04-283-learner-context.md`](docs/evals/untangle-2026-11-04-283-learner-context.md)), ten sessions cost $0.67 for the tutor, ranging from $0.03 for a learner who already half knew the answer to $0.15 for a lost beginner. Watching a video is a separate cost, not included here.

## Evals

The tutor's behaviour is tested by a harness that plays learner personas (a lost beginner, a confidently wrong learner, an expert, and others) against the real tutor, then has a separate model grade each whole transcript on a rubric: did it move on before a step landed, give away the answer in a hunch, accept an echo as understanding, state anything false; did re-teaching use a new angle; did the goal land. Scripted checks also measure wording (sentence length, rare words, negations) and the quality of the wrong options.

A change to the tutor's prompt version or teaching policy has to pass a gate before it merges: no rise in those faults against the committed baseline, no fewer sessions where the goal landed, no faulty options, plain wording within set bounds, and tutor spend per session up by no more than 20%. The report is committed and linked from the pull request.

Every run's eval set, transcripts and graded items are committed under [`docs/evals/runs/`](docs/evals/runs/) beside its report, with the model ids, prompt versions and git commit that produced it. That way a new model, prompt or judge can be run on the same material later and read against earlier runs. See [`docs/evals/README.md`](docs/evals/README.md).

## Status and limits

- **Early.** v2 is a few weeks old and has had almost no learners other than its author. Expect rough edges and changing data models.
- **English only.**
- **Understanding more than skill.** Checks and practice are evidence that you can explain an idea. They are not evidence that you can use it in practice or build with it.
- **Single vendor.** Every model call goes to Gemini.
- **Built by one person working with AI coding agents.** Most of the code, and the specs and evals it was built against, were written by agents and reviewed by that person.
- Broadly is part of [The Fourth R](https://www.thefourthr.now/first-question).

v1 (an event-sourced, worker-based design) is in git history; its decision records are in [`docs/archive/v1/`](docs/archive/v1/) for reference only.

## Licence

Broadly is licensed under the [GNU Affero General Public License v3.0](LICENSE) (`AGPL-3.0-only`). If you run a modified version as a network service, you must offer its source to the people who use it.

## Acknowledgements

- **LearnHarness** by Eero Alvar ([github.com/amosblomqvist/learnharness](https://github.com/amosblomqvist/learnharness), AGPL-3.0) shaped several of Broadly's ideas: teaching one reasoning step at a time from a probe of what the learner already holds, predictions before each step, a check per step, a separate practice engine with a graduated hint ladder and a hidden difficulty band, and drawing knowledge as reasoning chains. Broadly's implementation and prompts are its own. Before adopting these ideas we checked which of LearnHarness's learning claims the research supports; some (such as "feels obviously true" as the point to stop teaching) were rejected.
- **mattpocock/skills** ([github.com/mattpocock/skills](https://github.com/mattpocock/skills)) supplied the agent workflow this repo is built with: the issue, triage and domain-docs setup in [`docs/agents/`](docs/agents/), and the glossary and decision-record practice. Those files keep its MIT licence: see [`docs/agents/LICENSE-mattpocock-skills`](docs/agents/LICENSE-mattpocock-skills).
- The researchers whose work is cited above.

# Evaluation harness

Plays learner personas against the real Untangle tutor and scores every session, so changes to the tutor's prompts and teaching policy are measured, not guessed.

- **Cases** (personas, outcomes, rubric) live in one place: `apps/web/lib/harness/cases.ts`.
- **Driver**: `apps/web/lib/harness/play.ts` runs the Untangle engine in memory (reducer and real tutor). No database is touched; the script clears every `*DATABASE_URL` before loading anything.
- **Models**: a persona model answers Edge Finding, hunches, checks and contrast questions in character; a grader model reads the whole transcript (Broadly's private reading included) and scores it. Their cost is reported apart from the tutor's.
- **Report**: Markdown, one row per session, totals, tutor cost per struggling Fact, and each session's findings by step.

## Run it

From `apps/web`, with `GEMINI_API_KEY` in `.env.local`:

```sh
bun --conditions=react-server --env-file=.env.local scripts/tutor-harness.ts \
  --title "Untangle after <change>" --out ../../docs/evals/untangle-<date>.md \
  [--personas lost-beginner,expert] [--outcomes seasons] [--runs 2] [--transcripts <dir>]
```

The default run (4 personas × 2 outcomes, once each) costs about $0.40: roughly $0.18 of tutor calls and $0.20 of persona and grader calls. It is not part of CI.

## The gate

**A prompt-version bump to the Untangle (`UNTANGLE_PROMPT_VERSION` in `apps/web/lib/ai/prompts.ts`), or a change to its teaching policy, needs a harness run that doesn't regress before it merges.** Commit the run's report next to the baseline and link it from the PR.

Doesn't regress means, against [the baseline](untangle-baseline.md):

- No more premature advances, hunch leaks, echoes accepted or factual errors in total.
- No fewer sessions where the goal landed.
- Re-teaches, when there are any, use a new angle.
- No session ends `stuck`, `turn-cap` or `error` that didn't before.
- Tutor cost per struggling Fact is called out in the PR when it rises.

The grader and the personas are models, so a single run is noisy: when a count moves by one, re-run the sessions concerned (`--personas`, `--outcomes`, `--runs`) before calling it. When the cases in `cases.ts` change, record a new baseline: old reports no longer compare.

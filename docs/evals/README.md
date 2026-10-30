# Evaluation harness

Plays learner personas against the real Untangle tutor and scores every session, so changes to the tutor's prompts and teaching policy are measured, not guessed.

- **Cases** (personas, outcomes, rubric) live in one place: `apps/web/lib/harness/cases.ts`.
- **Driver**: `apps/web/lib/harness/play.ts` runs the Untangle engine in memory (reducer and real tutor). No database is touched; the script clears every `*DATABASE_URL` before loading anything.
- **Models**: a persona model answers Edge Finding, hunches, checks and contrast questions in character; a grader model reads the whole transcript (Broadly's private reading included) and scores it. Their cost is reported apart from the tutor's.
- **Report**: Markdown, one row per session, totals, tutor cost per struggling Fact, and each session's findings by step.
- **Interactives** (spec #244): the rubric scores *Interactive wrong/leaks* (an interactive shown that is wrong, doesn't show the Fact, or gives away the hunch's or check's answer). A second table counts, per session, the teachings shown with an interactive, with none (null) and with one dropped by the checks, and gives latency and cost per teaching for the call that wrote it (`teaching`) and its fact-check (`teachingcheck`). Below it: the interactive rate and null rate (of teachings), and the drop rate (of interactives the tutor gave) with the drop reasons. Latency comes from the `latencyMs` on every call record.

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

The interactives' check is held to about +1 s and +$0.001 per teaching over the fact-check without them (#242). Reports from before harness prompt version 1.1.0 have no latency, so measure that overhead against a run of the same harness on the last prompt version without interactives.

The grader and the personas are models, so a single run is noisy: when a count moves by one, re-run the sessions concerned (`--personas`, `--outcomes`, `--runs`) before calling it. When the cases in `cases.ts` change, record a new baseline: old reports no longer compare.

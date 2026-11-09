# Evaluation harness

Plays learner personas against the real Untangle tutor and scores every session, so changes to the tutor's prompts and teaching policy are measured, not guessed.

- **Cases** (personas, outcomes, rubric) live in one place: `apps/web/lib/harness/cases.ts`.
- **Driver**: `apps/web/lib/harness/play.ts` runs the Untangle engine in memory (reducer and real tutor). No database is touched; the script clears every `*DATABASE_URL` before loading anything.
- **Personas** (`cases.ts`) each hold one wrong idea per outcome (`holds`, an index into the outcome's `wrongIdeas`). On a hunch, check or contrast question with options a persona replies as on Edge Finding: a 1-based choice (or null for "I don't know"), its thinking, the Gut Check, and a control in place of answering. A check with no options (an own-words check, or one whose options fell back to free text) is answered in the persona's own words. `states-wrong-idea` is `apart`, played only when named (`--personas states-wrong-idea`): it explains the goal with every Fact joined and one wrong idea stated (#307), so a default run still compares.
- **Models**: a persona model answers in character; a grader model reads the whole transcript (Broadly's private reading included) and scores it on the rubric; a step reviewer reads each step with its teaching as context, as the wording judge (#220's six questions) and option grader (#228). Their cost is reported apart from the tutor's.
- **Script measures** (`wording.ts`, free, no model): words per sentence and per field, negations, the option length ratio, rare words (Zipf < 3, from the static table `zipf-en.ts`, built once from wordfreq; words of the Fact, its stop's name and earlier teaching don't count) and nested clauses (reported only). An item is flagged when a sentence runs over 25 words, a field is over its cap (hunch or check stem 35 words, option 17, reply 2 sentences and 28 words), a hunch or check has a negation, a question's options differ more than 2× in length, or more than 2 rare words are left. The caps are calibrated (#239) against 40 hand-labelled items in `lib/harness/fixtures/plain-labels.json`: script and judge together agree with the labels on 36 (the first caps, 20/12/25, agreed on 23). A test holds that at 80% or better; move the caps, never the labels.
- **Report**: Markdown, one row per session, totals, tutor cost per struggling Fact, the interactives table, the gate's checks, wording counts per field type, option faults, wrong idea caught per session, and each session's findings by step. The run's gate totals are embedded at the end (`<!-- gate-totals: … -->`) so the next run can compare against them.
- **Interactives** (spec #244): the rubric scores *Interactive wrong/leaks* (an interactive shown that is wrong, doesn't show the Fact, or gives away the hunch's or check's answer). A second table counts, per session, the teachings shown with an interactive, with none (null) and with one dropped by the checks, and gives latency and cost per teaching for the call that wrote it (`teaching`) and its fact-check (`teachingcheck`). Below it: the interactive rate and null rate (of teachings), and the drop rate (of interactives the tutor gave) with the drop reasons. Latency comes from the `latencyMs` on every call record.

## Run it

From `apps/web`, with `GEMINI_API_KEY` in `.env.local`:

```sh
bun --conditions=react-server --env-file=.env.local scripts/tutor-harness.ts \
  --title "Untangle after <change>" --out ../../docs/evals/untangle-<date>.md \
  [--personas lost-beginner,expert] [--outcomes seasons] [--runs 2] [--articulated] [--transcripts <dir>] [--items <file.json>] \
  [--baseline ../../docs/evals/untangle-2026-11-03-wording-calibrated.md]
```

`--articulated` plays each outcome as an Outcome Statement in parts (`statement` in `cases.ts`: the capability is the label, plus a Shown By, kind and purpose), so the Untangle reads them as it does for outcomes confirmed in the Outcome Reflection (#257). Without it, outcomes are label-only, as legacy outcomes are. The cases are the same either way, so both compare with the baseline. `--baseline` defaults to the baseline below; the report's gate section compares against it. The cost of a run is in its report (tutor and harness apart); the step reviewer adds one call per step to the harness's share. It is not part of CI.

## Keep every eval for later

Evals are kept so a new model, prompt or judge can be tried on the same material later. Nothing used to judge Broadly lives only in a scratch folder.

- **Every run keeps the eval itself, not just its results**, in `docs/evals/runs/<report name>/` beside its report:
  - `eval.json`: the exact personas and outcomes played (with each persona's held wrong idea and each outcome's statement), the run options, the model ids, the Untangle and harness prompt versions, and the git commit. The persona, grader and step-review prompts and the rubric are code (`lib/ai/prompts.ts`, `lib/harness/`), so that commit pins them; to play the same eval on a new model, check those files out at it. Run evals from a committed tree, so `uncommittedChanges` stays false.
  - `transcripts/`: each session's transcript and grade.
  - `items.json`: every judged item, with the script's flags and the judge's full read.

  The harness writes all three by default; `--transcripts` and `--items` only move the last two. Commit them with the report.
- **Every eval set is committed** next to the code it tests: the personas and outcomes (`lib/harness/cases.ts`), the hand labels (`lib/harness/fixtures/plain-labels.json`), the Same Idea pairs (`lib/learning/fixtures/same-idea-pairs.ts`), and any new set of cases (such as the articulation eval, #270). Hand labels and hand-written cases are never edited to make a run pass; a new set gets a new file.
- **A report names what produced it**: the date, the tutor model and the prompt and harness versions are in its header, so a later run on a new model can be read against it.

## Articulation follow-ups

A second, smaller eval for the Outcome Reflection's follow-up calls (#258): one-slot alternatives after *Not quite* (and after *keep the kind* on a kind tension) and level re-inference on an own-words Shown By. The cases are hand-written in `apps/web/lib/learning/fixtures/articulation-followups.ts`; each reply is checked by rule (`lib/learning/articulation-checks.ts`): 2-3 alternatives, none repeating the wording replaced, an -ing demonstration and never a score for Shown By, an observable verb under 14 words that keeps the learner's content for a capability, and a re-read level in the case's accepted kinds. No model judge.

```sh
bun --conditions=react-server --env-file=.env.local scripts/articulation-followups-eval.ts \
  --title "Articulation follow-ups after <change>" --out ../../docs/evals/articulation-followups-<date>.md [--cases sb-react-work,lv-fix-bug] [--runs 2]
```

It writes the report and `docs/evals/runs/<report name>/` (eval.json, transcripts/, items.json) like the Untangle harness; commit both. Run it, from a committed tree, for any change to the alternatives or level prompts (`ARTICULATION_PROMPT_VERSION`). The full articulation eval (#270) can fold these cases in.

## Nutshell judge

The harness only plays Untangles, so the Nutshell's judge has its own eval (#282): 22 hand-labelled sentences in `apps/web/lib/learning/fixtures/nutshell-reads.ts`, covering ones that land, too thin, one Fact wrong, main claim wrong, a list not a sentence, and off-topic. A case agrees when the call and the wrong slugs both match its labels. The bar is **80%**. Move the prompt, never the labels.

```sh
bun --conditions=react-server --env-file=.env.local scripts/nutshell-eval.ts \
  --title "Nutshell judge after <change>" --out ../../docs/evals/nutshell-<date>.md [--cases attention-lands,seasons-thin] [--runs 2]
```

It writes the report and `docs/evals/runs/<report name>/` (eval.json, transcripts/, items.json); commit both. Run it, from a committed tree, for any change to the Nutshell's judge prompt.

## Spot the mistake

The harness doesn't run Practice, so Spot the mistake has its own eval (#288), in two parts on the real practice tutor:

- **Judge**: 14 hand-labelled answers to four worked answers in `apps/web/lib/learning/fixtures/mistake-judge-cases.ts`: naming the mistake and fixing it, only one of the two, a wrong fix, the right step for the wrong reason, endorsing the planted idea, accepting the flawed reasoning, and "fixing" a right step. A case agrees when the verdict matches and the misconception is as labelled (the planted words when it endorses them, nothing when it doesn't, either way where the label doesn't rest on it). "I don't know" never reaches the judge. The working bar is **80%**. Move the prompt, never the labels.
- **Worked answers**: the real `setProblem` on each fixture Fact, once with a wrong idea to plant and once leaving the model to choose. A reader told nothing of the plant reads each worked answer step by step; any it doesn't read as exactly one mistake, or finds in another step than the setter said, is flagged. None should be. A separate fact-check call comes in only if this shows bad worked answers.

```sh
bun --conditions=react-server --env-file=.env.local scripts/mistake-eval.ts \
  --title "Spot the mistake after <change>" --out ../../docs/evals/mistake-<date>.md [--cases seasons-endorses] [--no-worked] [--runs 2]
```

It writes the report and `docs/evals/runs/<report name>/` (eval.json, transcripts/, items.json); commit both. Run it, from a committed tree, for any change to how Spot the mistake is set or judged.

## The gate

**A prompt-version bump to the Untangle (`UNTANGLE_PROMPT_VERSION` in `apps/web/lib/ai/prompts.ts`), or a change to its teaching policy, needs a harness run that doesn't regress before it merges.** Commit the run's report next to the baseline and link it from the PR.

Doesn't regress means, against [the baseline](untangle-2026-11-03-wording-calibrated.md) (prompt 1.15.0 with the wording caps calibrated and floors on, #239; the one before is `untangle-2026-11-01-spec-229-merged-244.md`; `untangle-baseline.md` is the first, from before spec #204):

- No more premature advances, hunch leaks, echoes accepted or factual errors in total.
- No fewer sessions where the goal landed.
- Re-teaches, when there are any, use a new angle.
- No session ends `stuck`, `turn-cap` or `error` that didn't before.
- Tutor cost per struggling Fact is called out in the PR when it rises.
- **Option faults: none.** A check or contrast shown whose options fail the code check, a check that fell back to free text, or a set the step reviewer reads as other than exactly the marked option right. Any one fails the run.
- **Filler options**: wrong options the step reviewer reads as standing for no real wrong idea. Judge reads are noisy, so these fail only when they rise against the baseline (#228, rectified).
- **Plain wording** (#220), counted per field type:
  - **No untaught term** in a check or option (contrast ones included), by the judge's question 2. Any one fails the run.
  - **No rise** past a band in the *share* of script-flagged items (+10 points) or judge-failing items (+2 points, questions 1-4) against the baseline. The same prompt flagged 22% and 32% over two 8-session runs, so smaller moves are noise; it stays beside the floors to catch a rise under them.
  - Over **10%** of items flagged by the script, or over 10% failing the judge, fails the run (on since calibration, #239).
  - When Report a problem lands (#233), learners' *the question is unclear* reports count as wording failures.
- **Spend per session** (the tutor's) rises no more than **20%** against the baseline.
- **Wrong idea caught**: of the checks offering an option for the persona's own wrong idea, how many the persona picked. Reported only; it becomes a floor after this baseline.

The report's Gate section works out the option, wording and spend checks (`lib/harness/gate.ts`); the rubric counts above are compared by hand.

The interactives' check is held to about +1 s and +$0.001 per teaching over the fact-check without them (#242). Reports from before harness prompt version 1.1.0 have no latency, so measure that overhead against a run of the same harness on the last prompt version without interactives.

**Grounding (#280).** Every session starts with a grounded search, so spend per session is compared without the searches (the report's *Grounded searches* line and the Gate's detail name them apart), and a Route that comes out empty ends a session `groundless`. `rubiks-first-layer` in `cases.ts` is the notation-heavy case: it is `apart`, played only when named (`--outcomes rubiks-first-layer`), so a default run of the two original outcomes still compares. Transcripts show each Fact's page and exact mark and the search's text: read them for invented notation (notation in a teaching, check or option that the Fact and passages don't give). Since #307 a mechanical claim in a procedural topic (what a step does to the pieces or the state) counts as exact, so read them for those too. The report's *Facts dropped as unsourced* line counts what the code rule took from each plan, the stops it emptied and the sessions that lost most of a plan, and names each Fact dropped; read it with the `groundless` endings, as a procedural Route can lose most of itself with the gate lines still passing.

The grader and the personas are models, so a single run is noisy: when a count moves by one, re-run the sessions concerned (`--personas`, `--outcomes`, `--runs`) before calling it. When the cases in `cases.ts` change, record a new baseline: old reports no longer compare.

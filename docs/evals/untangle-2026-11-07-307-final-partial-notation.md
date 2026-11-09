# After #307: notation case and the states-wrong-idea persona

> **Incomplete run.** The Gemini key's prepaid credits ran out part-way (HTTP 402), so sessions marked `error` never finished. Don't read this run's totals or gate as a result; only the finished sessions count.

Run 2026-11-06 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.23.0` · harness prompt version `2.3.0` · 6 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | error | 0 | 35 | $0.157 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | error | 0 | 33 | $0.184 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 13 | 22 | $0.117 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 12 | 16 | $0.120 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | error | 0 | 2 | $0.013 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | error | 0 | 1 | $0.007 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| **All (6)** | | | 25 | 109 | $0.597 | 0 | 0 | 1 | 0 | 0 | 0/0 | 2/2 | 0 |

Tutor cost per struggling Fact: $0.597 (0 of 7 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.196. Whole run: $0.793.

Grounded searches: 4, 15 queries (at most 5 in one), $0.235 of the tutor's cost. Facts on a page: 7 of 11 on the Routes as they ended.

Facts dropped as unsourced: 0 of 7 planned (0%), 0 stop(s) emptied, 0 of 6 sessions losing most of a plan. Groundless endings: 0.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 0 | 0 | 0 | 0 | 7.7 s | 3.1 s | $0.005 | $0.001 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 0 | 0 | 0 | 0 | 8.0 s | 7.1 s | $0.005 | $0.004 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 6.6 s | 2.2 s | $0.004 | $0.001 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 3 | 0 | 3 | 0 | 7.0 s | 2.3 s | $0.004 | $0.001 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 0 | 0 | 0 | 0 | – | – | – | – |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 0 | 0 | 0 | 0 | – | – | – | – |
| **All (6)** | | 7 | 0 | 7 | 0 | 7.4 s | 4.2 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-04-280-merged-notation.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 15 of 172 (9%) |
| Judge-failing items | pass | 1 of 71 (1%) |
| Wording no-regress | pass | flagged 9% (baseline 9%, +10 points fails), judge-failing 1% (baseline 2%, +2 points fails) |
| Spend per session | pass | $0.060 against $0.095 (-37%; over +20% fails), without $0.039 a session on grounded searches |
| Wrong idea caught | report | 0 of 3 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.157 | – | – |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.184 | – | – |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.117 | 0/2 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.120 | 0/1 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.013 | – | – |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.007 | – | – |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 12 | 2 | 0 | 0 | 2 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 36 | 0 | 0 | 0 | 0 | 0 | 0 | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 7 | 1 | 0 | 0 | 1 | 0 | 0 | 2 | 7 | 1 | 0 | 1 | 0 | 0 | 0 | 4.7 |
| hunch option | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 53 | 5 | 5 | 0 | 0 | 0 | 0 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 7 | 2 | 0 | 2 | 0 | 0 | 0 | 2 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| option | 21 | 5 | 0 | 5 | 0 | 0 | 0 | 1 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| **All** | 172 | 15 | 5 | 7 | 3 | 0 | 0 | 58 | 71 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 4, hunch: "What move sequence brings a prepared corner down into its bottom-right slot while keeping the cross safe?" · hardest: "prepared corner" → "corner positioned above its slot"

Rare words seen (Zipf < 3, not taught): realigning, mismatched, consecutively, displaces, displace.

<!-- gate-totals: {"sessions":6,"tutorCostUsd":0.5972,"searchCostUsd":0.2353,"wording":{"items":172,"flagged":15,"judged":71,"judgeFailing":1,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":3,"caught":0}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Not graded: harness goal-reply call: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Not graded: harness check-reply call: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The teaching successfully helped the learner overcome the misconception of solving individual stickers by emphasizing whole-piece positioning relative to fixed centers. Through concrete scenario checks, the learner grasped the mechanics of both the cross and corner insertion, culminating in an accurate final explanation.

- Nothing flagged.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The teaching effectively helped the learner understand the mechanics of building the first layer, successfully catching and fixing a misconception during the goal explanation. By addressing how pieces temporarily step aside to insert corners, the learner was able to articulate the complete solution in their own words.

- Echo accepted, step 1: The correct option merely repeated the teaching's phrasing ('does not match the side center piece beside it') rather than requiring reasoning about why the white-orange edge did not match the red center.

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

Not graded: harness edge-reply call: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

Not graded: harness edge-reply call: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

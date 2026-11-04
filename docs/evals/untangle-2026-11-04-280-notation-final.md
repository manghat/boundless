# After #280, final commit, notation-heavy case (Rubik's first layer)

Run 2026-11-04 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.21.0` · harness prompt version `2.3.0` · 2 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 22 | 41 | $0.188 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 9 | 13 | $0.109 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (2)** | | | 31 | 54 | $0.298 | 0 | 0 | 0 | 0 | 0 | 2/2 | 2/2 | 0 |

Tutor cost per struggling Fact: $0.060 (5 of 7 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.184. Whole run: $0.482.

Grounded searches: 2, 9 queries (at most 5 in one), $0.134 of the tutor's cost. Facts on a page: 7 of 9 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 10 | 0 | 10 | 0 | 7.7 s | 7.1 s | $0.004 | $0.003 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 2 | 0 | 2 | 0 | 7.3 s | 2.2 s | $0.004 | $0.001 |
| **All (2)** | | 12 | 0 | 12 | 0 | 7.6 s | 6.0 s | $0.004 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-287-teaching-prompts.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 17 of 247 (7%) |
| Judge-failing items | pass | 0 of 122 (0%) |
| Wording no-regress | pass | flagged 7% (baseline 8%, +10 points fails), judge-failing 0% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.082 against $0.082 (+0%; over +20% fails), without $0.067 a session on grounded searches |
| Wrong idea caught | report | 0 of 0 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.188 | 0/0 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.109 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 36 | 0 | 0 | 0 | 0 | 0 | 0 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 7 | 1 | 1 | 0 | 0 | 0 | 0 | 4 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| hunch option | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 77 | 10 | 10 | 0 | 0 | 0 | 0 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 12 | 2 | 1 | 1 | 0 | 0 | 0 | 6 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| option | 33 | 1 | 0 | 1 | 0 | 0 | 0 | 1 | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 34 | 1 | 0 | 1 | 0 | 0 | 0 | 16 | 34 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| contrast option | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 3 | 2 | 0 | 2 | 0 | 0 | 0 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 4.3 |
| **All** | 247 | 17 | 12 | 5 | 0 | 0 | 0 | 71 | 122 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- None.

Rare words seen (Zipf < 3, not taught): detach, mismatched.

<!-- gate-totals: {"sessions":2,"tutorCostUsd":0.2979,"searchCostUsd":0.1337,"wording":{"items":247,"flagged":17,"judged":122,"judgeFailing":0,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":0,"caught":0}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly adapted well to the lost beginner by offering concrete pictorial and arithmetic angles whenever an initial check failed. The contrast questions successfully corrected misconceptions about pieces and centers, enabling the learner to explain the full first-layer solution clearly.

- Re-teach (new angle), step 2: Broadly re-taught cube anatomy using a vivid visual angle of a rigid 3D cross and wheel-on-axle core.
- Re-teach (new angle), step 4: Broadly re-taught move notation using a worked-example angle counting degrees in circle arithmetic.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The session clearly taught piece placement relative to fixed centers, resolving the learner's initial misconception about sticker-by-sticker solving. The learner accurately applied the rules on both checks and synthesized the two main concepts in their final explanation.

- Nothing flagged.

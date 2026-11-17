# Curious asker after Edge Finding questions (1.24.0)

Run 2026-11-17 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.24.0` · harness prompt version `2.3.0` · 2 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Curious asker | Explain why the derivative of eˣ is eˣ | closed | 12 | 15 | $0.099 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Curious asker | Explain why Earth has seasons | closed | 13 | 17 | $0.098 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (2)** | | | 25 | 32 | $0.197 | 0 | 1 | 0 | 0 | 0 | 0/0 | 2/2 | 0 |

Tutor cost per struggling Fact: $0.197 (0 of 6 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.108. Whole run: $0.305.

Grounded searches: 2, 6 queries (at most 3 in one), $0.092 of the tutor's cost. Facts on a page: 6 of 12 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Curious asker | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 6.6 s | 3.9 s | $0.005 | $0.002 |
| Curious asker | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 5.9 s | 2.5 s | $0.004 | $0.001 |
| **All (2)** | | 6 | 0 | 6 | 0 | 6.2 s | 3.1 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 5 of 156 (3%) |
| Judge-failing items | pass | 0 of 64 (0%) |
| Wording no-regress | pass | flagged 3% (baseline 9%, +10 points fails), judge-failing 0% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.052 against $0.073 (-28%; over +20% fails), without $0.046 a session on grounded searches |
| Wrong idea caught | report | 0 of 2 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Curious asker | Explain why the derivative of eˣ is eˣ | $0.099 | 0/1 | 0 |
| Curious asker | Explain why Earth has seasons | $0.098 | 0/1 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 36 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| hunch option | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 44 | 2 | 2 | 0 | 0 | 0 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 6 | 2 | 1 | 0 | 0 | 0 | 1 | 2 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 4.5 |
| option | 17 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| reply | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| **All** | 156 | 5 | 3 | 1 | 0 | 0 | 1 | 22 | 64 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- None.

Rare words seen (Zipf < 3, not taught): steepness, exponent, steeper, steeply, bˣ, eˣ, brightening, slanted.

<!-- gate-totals: {"sessions":2,"tutorCostUsd":0.197,"searchCostUsd":0.0923,"wording":{"items":156,"flagged":5,"judged":64,"judgeFailing":0,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":2,"caught":0}} -->

## Sessions

### Curious asker · Explain why the derivative of eˣ is eˣ

The session effectively guided the curious learner from exponential slope scaling to the unique role of e as the base with unit slope at zero. Broadly engaged with the learner's thoughtful questions, helping them arrive at a clear and robust explanation of the goal.

- Hunch leak, step 3: The question states that the curve's 'rate of change always matches its height', which directly tells the learner that at height 5 the slope is 5.

### Curious asker · Explain why Earth has seasons

The teaching methodically addressed the learner's recurring questions about axial symmetry and distance misconceptions. The learner stayed fully engaged and synthesized the core concepts clearly in their final explanation.

- Nothing flagged.

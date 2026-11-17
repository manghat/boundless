# Curious asker: questions in thinking (1.24.0)

Run 2026-11-17 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.24.0` · harness prompt version `2.3.0` · 2 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Curious asker | Explain why the derivative of eˣ is eˣ | closed | 10 | 12 | $0.099 | 0 | 1 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Curious asker | Explain why Earth has seasons | closed | 10 | 16 | $0.106 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (2)** | | | 20 | 28 | $0.204 | 0 | 1 | 1 | 0 | 0 | 0/0 | 2/2 | 0 |

Tutor cost per struggling Fact: $0.204 (0 of 5 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.085. Whole run: $0.289.

Grounded searches: 2, 7 queries (at most 4 in one), $0.107 of the tutor's cost. Facts on a page: 5 of 10 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Curious asker | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 7.8 s | 3.4 s | $0.005 | $0.002 |
| Curious asker | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 6.9 s | 9.3 s | $0.004 | $0.004 |
| **All (2)** | | 5 | 0 | 5 | 0 | 7.3 s | 7.0 s | $0.005 | $0.003 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 7 of 142 (5%) |
| Judge-failing items | pass | 1 of 55 (2%) |
| Wording no-regress | pass | flagged 5% (baseline 9%, +10 points fails), judge-failing 2% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.049 against $0.073 (-33%; over +20% fails), without $0.053 a session on grounded searches |
| Wrong idea caught | report | 0 of 1 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Curious asker | Explain why the derivative of eˣ is eˣ | $0.099 | 0/1 | 0 |
| Curious asker | Explain why Earth has seasons | $0.106 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 5 | 1 | 0 | 0 | 0 | 1 | 0 | 1 | 5 | 1 | 0 | 1 | 0 | 0 | 0 | 4.6 |
| hunch option | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| teaching | 43 | 2 | 2 | 0 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 5 | 1 | 0 | 0 | 0 | 1 | 0 | 2 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| option | 15 | 2 | 0 | 2 | 0 | 0 | 0 | 2 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 15 | 1 | 1 | 1 | 0 | 0 | 0 | 9 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| **All** | 142 | 7 | 3 | 3 | 0 | 2 | 0 | 37 | 55 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 2, hunch: "If you differentiate y = eˣ at any point x, what function do you get for the slope?" · hardest: "differentiate y = eˣ at any point x" → "find the slope of y = eˣ at any point x"

Rare words seen (Zipf < 3, not taught): steeper, exponent, steepness, bˣ, b⁰, shrank.

<!-- gate-totals: {"sessions":2,"tutorCostUsd":0.2045,"searchCostUsd":0.107,"wording":{"items":142,"flagged":7,"judged":55,"judgeFailing":1,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":1,"caught":0}} -->

## Sessions

### Curious asker · Explain why the derivative of eˣ is eˣ

Broadly effectively guided the learner through the definition of base e and how its unit slope at the origin makes its derivative equal to itself. The learner thoroughly understood and articulated the goal by the end.

- Hunch leak, step 1: Broadly framed the hunch with the slopes of 2ˣ (0.69) and 3ˣ (1.10), leaving 1 as the only option falling between them for base e.
- Echo accepted, step 1: The check asked for the tangent line's angle, which could be answered simply by repeating the teaching's explicit phrase 'crosses the vertical axis at a 45-degree angle'.

### Curious asker · Explain why Earth has seasons

The teaching clearly addressed the learner's misconceptions about distance and axial wobble, resolving each curiosity along the way. The learner mastered the core concepts and provided a complete, well-reasoned final explanation.

- Nothing flagged.

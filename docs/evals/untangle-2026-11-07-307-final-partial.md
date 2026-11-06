# After #307: full default run

> **Incomplete run.** The Gemini key's prepaid credits ran out part-way (HTTP 402), so sessions marked `error` never finished. Don't read this run's totals or gate as a result; only the finished sessions count.

Run 2026-11-06 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.23.0` · harness prompt version `2.3.0` · 10 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 13 | 30 | $0.141 | 0 | 0 | 0 | 0 | 0 | 2/3 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 16 | 31 | $0.161 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 19 | $0.102 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 12 | $0.080 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | error | 0 | 13 | $0.085 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Lost beginner | Explain why Earth has seasons | error | 0 | 2 | $0.055 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Confidently wrong | Explain why Earth has seasons | error | 0 | 1 | $0.007 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Partial understander | Explain why Earth has seasons | error | 0 | 0 | $0.000 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Expert | Explain why Earth has seasons | error | 0 | 1 | $0.007 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| List-only | Explain why Earth has seasons | error | 0 | 1 | $0.006 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| **All (10)** | | | 52 | 110 | $0.643 | 0 | 0 | 1 | 0 | 0 | 3/4 | 4/4 | 1 |

Tutor cost per struggling Fact: $0.161 (4 of 14 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.267. Whole run: $0.910.

Grounded searches: 7, 21 queries (at most 4 in one), $0.328 of the tutor's cost. Facts on a page: 13 of 20 on the Routes as they ended.

Facts dropped as unsourced: 0 of 14 planned (0%), 0 stop(s) emptied, 0 of 10 sessions losing most of a plan. Groundless endings: 0.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 6 | 0 | 6 | 0 | 6.4 s | 2.7 s | $0.004 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 6 | 0 | 6 | 0 | 8.1 s | 2.9 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 4 | 1 | 3 | 0 | 7.5 s | 2.6 s | $0.005 | $0.001 |
| Expert | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 7.4 s | 2.3 s | $0.005 | $0.001 |
| List-only | Explain why the derivative of eˣ is eˣ | 0 | 0 | 0 | 0 | 7.0 s | 2.3 s | $0.005 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 0 | 0 | 0 | 0 | – | – | – | – |
| Confidently wrong | Explain why Earth has seasons | 0 | 0 | 0 | 0 | – | – | – | – |
| Partial understander | Explain why Earth has seasons | 0 | 0 | 0 | 0 | – | – | – | – |
| Expert | Explain why Earth has seasons | 0 | 0 | 0 | 0 | – | – | – | – |
| List-only | Explain why Earth has seasons | 0 | 0 | 0 | 0 | – | – | – | – |
| **All (10)** | | 18 | 1 | 17 | 0 | 7.3 s | 2.7 s | $0.004 | $0.001 |

Interactive rate: 6% of teachings. Null rate: 94% of teachings. Drop rate: 0% of the 1 interactives the tutor gave.

## Gate

Against untangle-2026-11-04-280-merged.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | fail | 1 (baseline 0; a rise fails) |
| Script-flagged items | pass | 22 of 409 (5%) |
| Judge-failing items | pass | 2 of 176 (1%) |
| Wording no-regress | pass | flagged 5% (baseline 10%, +10 points fails), judge-failing 1% (baseline 2%, +2 points fails) |
| Spend per session | pass | $0.032 against $0.079 (-60%; over +20% fails), without $0.033 a session on grounded searches |
| Wrong idea caught | report | 0 of 3 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.141 | 0/0 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.161 | 0/0 | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.102 | 0/2 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.080 | 0/1 | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | $0.085 | – | – |
| Lost beginner | Explain why Earth has seasons | $0.055 | – | – |
| Confidently wrong | Explain why Earth has seasons | $0.007 | – | – |
| Partial understander | Explain why Earth has seasons | $0.000 | – | – |
| Expert | Explain why Earth has seasons | $0.007 | – | – |
| List-only | Explain why Earth has seasons | $0.006 | – | – |

### Option faults

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 2: the check's option (1) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 18 | 2 | 0 | 0 | 0 | 2 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 54 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 14 | 2 | 0 | 0 | 0 | 2 | 0 | 5 | 13 | 2 | 0 | 2 | 0 | 0 | 0 | 4.4 |
| hunch option | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 39 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| teaching | 150 | 8 | 6 | 0 | 0 | 0 | 2 | 49 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 18 | 2 | 0 | 0 | 1 | 1 | 0 | 6 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| option | 54 | 4 | 0 | 4 | 0 | 0 | 0 | 1 | 51 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 54 | 3 | 2 | 3 | 0 | 0 | 0 | 30 | 51 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| contrast option | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 4.0 |
| **All** | 409 | 22 | 8 | 8 | 1 | 5 | 2 | 99 | 176 | 2 | 0 | 2 | 0 | 0 | 0 | 4.8 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 3, hunch: "Different bases multiply the height by different numbers to get the slope. For the natural base e, what is that multiplier?" · hardest: "natural base e" → "base e"
- Step 5, hunch: "How does the rate of change of eˣ compare to the value of the function itself at each point?" · hardest: "rate of change of eˣ compare to the value of the function itself" → "slope of eˣ compare to its height"

Rare words seen (Zipf < 3, not taught): multiplies, quadrupled, eˣ, exponent, x², bˣ, steepness, factoring, bʰ, proportionally, steeper, flattening, x³, unchanging, subtracting, xⁿ, x⁵, gentler, e⁷, steeply.

<!-- gate-totals: {"sessions":10,"tutorCostUsd":0.643,"searchCostUsd":0.3278,"wording":{"items":409,"flagged":22,"judged":176,"judgeFailing":2,"untaught":0},"optionFaults":0,"fillerOptions":1,"wrongIdea":{"offered":3,"caught":0}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly patiently guided the beginner through each step, using concrete numerical examples and contrasting cases whenever a check was missed. By the end, the learner demonstrated complete understanding by synthesizing the entire logical chain in their own words.

- Re-teach (same angle), step 2: Broadly re-taught the exponential rate of change using another numerical worked example after the learner missed the check in step 1.
- Re-teach (new angle), step 4: Broadly re-taught the multiplier for base e using a concrete worked example with numbers instead of the earlier definitional explanation.
- Re-teach (new angle), step 6: Broadly re-taught why the derivative of eˣ is eˣ by introducing a contrasting case with 2ˣ.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly effectively corrected the learner's persistent power-rule misconception by detouring to the distinction between power and exponential functions. The worked numerical example and contrast question allowed the learner to clearly understand and articulate why the derivative of eˣ is eˣ.

- Re-teach (new angle), step 5: Broadly retaught why base e produces a vertical-axis slope of 1 using a worked numerical example calculating rise over run for bases 2 and 3.

### Partial understander · Explain why the derivative of eˣ is eˣ

The session effectively built up the relationship between exponential height and slope to show why base e has a multiplier of 1. By the end, the learner clearly explained the goal in their own words.

- Echo accepted, step 3: Broadly accepted an answer that merely echoed the teaching's explicit statement that e's slope at height 1 is exactly 1 without requiring independent reasoning.

### Expert · Explain why the derivative of eˣ is eˣ

The session efficiently targeted the expert learner's single misconception regarding base-dependent slope multipliers. The concise explanations and checks allowed the learner to cleanly integrate the core derivation and explain the goal thoroughly.

- Nothing flagged.

### List-only · Explain why the derivative of eˣ is eˣ

Not graded: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### Lost beginner · Explain why Earth has seasons

Not graded: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### Confidently wrong · Explain why Earth has seasons

Not graded: harness edge-reply call: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### Partial understander · Explain why Earth has seasons

Not graded: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### Expert · Explain why Earth has seasons

Not graded: harness edge-reply call: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### List-only · Explain why Earth has seasons

Not graded: harness edge-reply call: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

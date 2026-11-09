# Control for #307: master fa5af66, notation case

Run 2026-11-09 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.22.1` · harness prompt version `2.3.0` · 4 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | error | 0 | 43 | $0.179 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | error | 0 | 41 | $0.182 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 11 | 17 | $0.092 | 0 | 0 | 0 | 1 | 0 | 0/0 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 12 | 21 | $0.123 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (4)** | | | 23 | 122 | $0.576 | 0 | 0 | 0 | 1 | 0 | 0/0 | 2/2 | 0 |

Tutor cost per struggling Fact: $0.576 (0 of 7 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.227. Whole run: $0.803.

Grounded searches: 4, 11 queries (at most 3 in one), $0.172 of the tutor's cost. Facts on a page: 7 of 10 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 0 | 0 | 0 | 0 | 7.5 s | 3.2 s | $0.005 | $0.001 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 0 | 0 | 0 | 0 | 7.6 s | 4.2 s | $0.004 | $0.002 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 3 | 0 | 3 | 0 | 7.2 s | 3.3 s | $0.004 | $0.001 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.0 s | 13.9 s | $0.004 | $0.007 |
| **All (4)** | | 7 | 0 | 7 | 0 | 7.4 s | 5.4 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-04-280-merged-notation.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 11 of 174 (6%) |
| Judge-failing items | pass | 0 of 77 (0%) |
| Wording no-regress | pass | flagged 6% (baseline 9%, +10 points fails), judge-failing 0% (baseline 2%, +2 points fails) |
| Spend per session | pass | $0.101 against $0.095 (+6%; over +20% fails), without $0.043 a session on grounded searches |
| Wrong idea caught | report | 0 of 2 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.179 | – | – |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.182 | – | – |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.092 | 0/2 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.123 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 11 | 2 | 1 | 0 | 1 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 7 | 1 | 1 | 0 | 0 | 0 | 0 | 3 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| hunch option | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 53 | 4 | 4 | 0 | 0 | 0 | 0 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 7 | 1 | 0 | 1 | 0 | 0 | 0 | 1 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| option | 21 | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| reply | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 174 | 11 | 6 | 4 | 1 | 0 | 0 | 33 | 77 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- None.

Rare words seen (Zipf < 3, not taught): misaligned.

<!-- gate-totals: {"sessions":4,"tutorCostUsd":0.5762,"searchCostUsd":0.1718,"wording":{"items":174,"flagged":11,"judged":77,"judgeFailing":0,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":2,"caught":0}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Not graded: harness check-reply call: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Not graded: Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay. .

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The session successfully addressed the learner's misconception about matching only single stickers, guiding them to understand multi-sticker piece alignment for both edges and corners. The learner passed all application checks and accurately explained the first-layer procedure in their own words.

- Factual error, step 0: Broadly tells the learner to "turn the cube upside down to place the edges of the middle layer", which is misleading because the white cross and first layer were already built on the bottom.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The session was logically structured, starting by confirming foundational knowledge and systematically walking through edge alignment, cross construction, and corner insertion. The learner understood the mechanics at each step and accurately synthesized the full first-layer solution.

- Nothing flagged.

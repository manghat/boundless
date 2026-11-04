# After #280, notation-heavy case (Rubik's first layer)

Run 2026-11-04 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.21.0` · harness prompt version `2.3.0` · 2 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 33 | 65 | $0.256 | 0 | 0 | 0 | 1 | 0 | 3/3 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 10 | 14 | $0.098 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| **All (2)** | | | 43 | 79 | $0.354 | 0 | 0 | 1 | 1 | 0 | 3/3 | 2/2 | 0 |

Tutor cost per struggling Fact: $0.044 (8 of 10 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.339. Whole run: $0.693.

Grounded searches: 2, 7 queries (at most 4 in one), $0.107 of the tutor's cost. Facts on a page: 9 of 14 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 16 | 0 | 16 | 0 | 8.1 s | 6.1 s | $0.005 | $0.003 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 2 | 0 | 2 | 0 | 7.3 s | 3.0 s | $0.004 | $0.001 |
| **All (2)** | | 18 | 0 | 18 | 0 | 7.9 s | 5.5 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-287-teaching-prompts.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 2 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | fail | 40 of 353 (11%), over the 10% floor |
| Judge-failing items | pass | 2 of 184 (1%) |
| Wording no-regress | pass | flagged 11% (baseline 8%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | fail | $0.123 against $0.082 (+50%; over +20% fails), without $0.054 a session on grounded searches |
| Wrong idea caught | report | 0 of 1 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.256 | 0/0 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.098 | 0/1 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 12 | 4 | 0 | 0 | 4 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 36 | 1 | 0 | 1 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 10 | 1 | 1 | 0 | 0 | 0 | 0 | 2 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| hunch option | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 121 | 15 | 15 | 0 | 0 | 0 | 0 | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 18 | 3 | 0 | 1 | 2 | 0 | 0 | 8 | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| option | 50 | 7 | 0 | 7 | 0 | 0 | 0 | 7 | 50 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| reply | 51 | 6 | 0 | 6 | 0 | 0 | 0 | 20 | 51 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 5 | 1 | 1 | 1 | 0 | 0 | 0 | 4.2 |
| contrast option | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 5 | 3 | 0 | 3 | 0 | 0 | 0 | 1 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 353 | 40 | 16 | 18 | 6 | 0 | 0 | 78 | 184 | 2 | 1 | 2 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- Lost beginner · Solve the first layer of a Rubik's cube using standard move notation, step 1, contrast: "green and blue color scheme" in "You hold a scrambled cube with the green center on top. Where is the blue center?"
- Partial understander · Solve the first layer of a Rubik's cube using standard move notation, step 1, option: "middle layer" in "The edge is finished because turning the middle layer later will align all the colors."

### Judge fails, first few

- Step 1, contrast: "You hold a scrambled cube with the green center on top. Where is the blue center?" · hardest: "Where is the blue center?" → "Where does the blue center stay?"
- Step 1, option: "The edge is finished because turning the middle layer later will align all the colors." · hardest: "turning the middle layer later will align all the colors" → "turning the middle layer later fixes it"

Rare words seen (Zipf < 3, not taught): reorient, rubik's, disassembled, mismatched, reorienting, diagonally, resetting.

<!-- gate-totals: {"sessions":2,"tutorCostUsd":0.3537,"searchCostUsd":0.1071,"wording":{"items":353,"flagged":40,"judged":184,"judgeFailing":2,"untaught":2},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":1,"caught":0}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

The structured explanations and concrete contrasting cases effectively guided this beginner through cube geometry and notation. The learner was able to fully explain the entire first-layer solving process in their own words by the end.

- Factual error, step 11: Broadly stated that turning 'F clockwise' lifts the edge 'to the left side', but a clockwise turn of the front face moves the top edge to the right side.
- Re-teach (new angle), step 4: Broadly re-taught edge and corner piece identification using a contrasting case between a two-face border and a three-face vertex.
- Re-teach (new angle), step 8: Broadly re-taught move notation turns using a step-by-step worked example counting quarter turns on the front face.
- Re-teach (new angle), step 14: Broadly re-taught corner placement using contrasting cases comparing a mismatched drop to a matched drop.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

Broadly effectively targeted the learner's gap regarding edge placement and the daisy method to complete the first layer. The learner was able to explain the entire first-layer sequence in their own words at the end.

- Echo accepted, step 2: The correct option "Turn the yellow layer until the edge's side color matches its side center" nearly duplicated the bullet "Turn the yellow layer until the edge piece's side color sits directly over its matching side center", allowing the learner to pass by phrase-matching without applying reasoning.

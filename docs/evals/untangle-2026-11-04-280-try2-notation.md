# After #280, try 2, notation-heavy case (prompt 1.21.2)

Run 2026-11-04 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.21.2` · harness prompt version `2.3.0` · 2 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 27 | 49 | $0.215 | 0 | 0 | 0 | 1 | 0 | 3/3 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 13 | 20 | $0.103 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (2)** | | | 40 | 69 | $0.318 | 0 | 0 | 0 | 1 | 0 | 3/3 | 2/2 | 0 |

Tutor cost per struggling Fact: $0.053 (6 of 10 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.281. Whole run: $0.599.

Grounded searches: 2, 7 queries (at most 4 in one), $0.107 of the tutor's cost. Facts on a page: 9 of 12 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 12 | 0 | 12 | 0 | 7.4 s | 5.2 s | $0.005 | $0.002 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.3 s | 4.2 s | $0.004 | $0.002 |
| **All (2)** | | 16 | 0 | 16 | 0 | 7.4 s | 4.8 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-287-teaching-prompts.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 27 of 330 (8%) |
| Judge-failing items | pass | 1 of 165 (1%) |
| Wording no-regress | pass | flagged 8% (baseline 8%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | fail | $0.105 against $0.082 (+28%; over +20% fails), without $0.054 a session on grounded searches |
| Wrong idea caught | report | 0 of 0 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.215 | 0/0 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.103 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 14 | 1 | 0 | 0 | 1 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 10 | 2 | 1 | 0 | 1 | 0 | 0 | 4 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 109 | 11 | 11 | 0 | 0 | 0 | 0 | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 16 | 2 | 1 | 1 | 0 | 0 | 0 | 6 | 16 | 1 | 0 | 1 | 0 | 0 | 0 | 4.7 |
| option | 47 | 5 | 0 | 5 | 0 | 0 | 0 | 7 | 47 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 47 | 3 | 1 | 2 | 0 | 0 | 0 | 23 | 47 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| contrast option | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 3 | 3 | 0 | 3 | 0 | 0 | 0 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| **All** | 330 | 27 | 14 | 11 | 2 | 0 | 0 | 91 | 165 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- Lost beginner · Solve the first layer of a Rubik's cube using standard move notation, step 5, check: "algorithm" in "You see the move U2 written in an algorithm. How far do you turn the top face?"

### Judge fails, first few

- Step 5, check: "You see the move U2 written in an algorithm. How far do you turn the top face?" · hardest: "written in an algorithm" → "written down"

Rare words seen (Zipf < 3, not taught): disassemble, rubik's, hoisted, realign, resetting.

<!-- gate-totals: {"sessions":2,"tutorCostUsd":0.3178,"searchCostUsd":0.1072,"wording":{"items":330,"flagged":27,"judged":165,"judgeFailing":1,"untaught":1},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":0,"caught":0}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly supported this lost beginner effectively by providing clear contrasting cases and visual analogies whenever a check was missed. By the end, the learner was able to articulate the complete first-layer method accurately in their own words.

- Factual error, step 12: Broadly stated that the R turn carries the white cross edge "into the top layer" and leaves it "stuck on the top layer", when a single 90-degree R turn actually moves the bottom edge to the middle layer (FR).
- Re-teach (new angle), step 4: Broadly re-taught notation by contrasting plain U with U' ("Case one: the plain letter U... Case two: the letter with an apostrophe, U'").
- Re-teach (new angle), step 10: Broadly re-taught the F2 turn using the picture of a clock face swinging from 12 o'clock to 6 o'clock ("Picture the front face like a clock face").
- Re-teach (new angle), step 12: Broadly re-taught corner insertion using an elevator analogy for the right wall ("carrying the white cross edge into the top layer like an open elevator").

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The session addressed the learner's misconception about solving single stickers rather than full pieces through targeted checks and clear mechanical explanations. The learner successfully answered all application checks and accurately synthesized the full first-layer solving process in their own words.

- Nothing flagged.

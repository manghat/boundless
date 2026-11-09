# After #307: notation case and the states-wrong-idea persona

Run 2026-11-09 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.23.0` · harness prompt version `2.3.0` · 6 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 29 | 64 | $0.261 | 0 | 1 | 0 | 0 | 0 | 7/7 | yes | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 34 | 70 | $0.282 | 0 | 0 | 0 | 0 | 0 | 6/6 | yes | 1 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 15 | 20 | $0.120 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 15 | 18 | $0.131 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | closed | 13 | 21 | $0.126 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | closed | 19 | 34 | $0.158 | 0 | 0 | 1 | 1 | 0 | 2/2 | no | 0 |
| **All (6)** | | | 125 | 227 | $1.078 | 0 | 1 | 2 | 1 | 0 | 16/16 | 5/6 | 1 |

Tutor cost per struggling Fact: $0.067 (16 of 32 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.887. Whole run: $1.965.

Grounded searches: 6, 18 queries (at most 3 in one), $0.299 of the tutor's cost. Facts on a page: 30 of 44 on the Routes as they ended.

Facts dropped as unsourced: 0 of 30 planned (0%), 0 stop(s) emptied, 0 of 6 sessions losing most of a plan. Groundless endings: 0.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 16 | 0 | 16 | 0 | 7.6 s | 5.3 s | $0.005 | $0.003 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 17 | 0 | 17 | 0 | 7.7 s | 4.8 s | $0.005 | $0.002 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.2 s | 5.2 s | $0.005 | $0.002 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.6 s | 15.0 s | $0.005 | $0.007 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.9 s | 7.2 s | $0.005 | $0.004 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 7 | 1 | 6 | 0 | 8.2 s | 3.4 s | $0.005 | $0.001 |
| **All (6)** | | 52 | 1 | 51 | 0 | 7.7 s | 5.7 s | $0.005 | $0.003 |

Interactive rate: 2% of teachings. Null rate: 98% of teachings. Drop rate: 0% of the 1 interactives the tutor gave.

## Gate

Against untangle-2026-11-04-280-merged-notation.md. Fail: any option fault, untaught term or core stop emptied, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 101 of 1077 (9%) |
| Judge-failing items | pass | 1 of 493 (0%) |
| Wording no-regress | pass | flagged 9% (baseline 9%, +10 points fails), judge-failing 0% (baseline 2%, +2 points fails) |
| Spend per session | fail | $0.130 against $0.095 (+37%; over +20% fails), without $0.050 a session on grounded searches |
| Core stops emptied | pass | 0 core stops left with no Fact by unsourced drops (any fails) |
| Wrong idea caught | report | 1 of 9 checks offering the persona's wrong idea (11%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.261 | 0/0 | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.282 | 1/2 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.120 | 0/2 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.131 | 0/1 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.126 | 0/3 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.158 | 0/1 | 0 |

### Option faults

- None.

### Core stops emptied

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 42 | 2 | 0 | 1 | 1 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 126 | 3 | 0 | 3 | 0 | 0 | 0 | 32 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 32 | 4 | 2 | 0 | 2 | 0 | 0 | 7 | 32 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| hunch option | 86 | 0 | 0 | 0 | 0 | 0 | 0 | 11 | 86 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 416 | 51 | 51 | 0 | 0 | 0 | 0 | 140 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 52 | 13 | 5 | 6 | 5 | 0 | 0 | 21 | 52 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| option | 149 | 19 | 0 | 19 | 0 | 0 | 0 | 13 | 149 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 149 | 6 | 0 | 6 | 0 | 0 | 0 | 77 | 149 | 1 | 1 | 1 | 0 | 1 | 0 | 4.9 |
| contrast | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast option | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 5 | 3 | 0 | 3 | 0 | 0 | 0 | 2 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 4.6 |
| **All** | 1077 | 101 | 58 | 38 | 8 | 0 | 0 | 312 | 493 | 1 | 1 | 1 | 0 | 1 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 2, reply: "A quarter-turn lands in the equator layer rather than reaching the cross. The piece only reaches the bottom face after a full half-turn." · hardest: "lands in the equator layer rather than reaching the cross" → "stops in the middle layer instead of reaching the bottom"

Rare words seen (Zipf < 3, not taught): reorient, rubik's, unambiguous, appending, mismatched, solver, modifier, overshoots, misaligns, realigns, reinsert, counterclockwise, unmoved, diagonally, workspace, detach, ejects, reorder, anchoring.

<!-- gate-totals: {"sessions":6,"tutorCostUsd":1.0782,"searchCostUsd":0.2987,"wording":{"items":1077,"flagged":101,"judged":493,"judgeFailing":1,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":9,"caught":1},"coreStopsEmptied":0} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly effectively supported a lost beginner by consistently pivoting to concrete analogies, worked numerical examples, and contrasting cases whenever a check failed. This patient scaffolding allowed the learner to independently and accurately explain the complete first-layer solution at the end.

- Hunch leak, step 13: The hunch asks where a 'white, red, and green' piece belongs, making option 1 obvious simply by matching the same three color names: 'Between the white, red, and green centers'.
- Re-teach (new angle), step 2: Broadly re-teaches fixed centers using the visual picture of a rigid internal six-armed spindle.
- Re-teach (new angle), step 4: Broadly re-teaches corner versus edge piece anatomy by contrasting three faces meeting at a corner tip with two faces meeting along a border.
- Re-teach (new angle), step 6: Broadly re-teaches move notation by contrasting moves in the same direction that accumulate with moves in opposite directions that cancel out.
- Re-teach (new angle), step 8: Broadly re-teaches 180-degree turns using a worked numerical example adding angles (0 + 180 = 180, 180 + 180 = 360).
- Re-teach (new angle), step 10: Broadly re-teaches the white cross staging area using the visual picture of a daisy with yellow center and white petals on top.
- Re-teach (new angle), step 12: Broadly re-teaches 180-degree cross insertion by contrasting turning a mismatched edge versus turning an aligned edge.
- Re-teach (new angle), step 14: Broadly re-teaches corner placement by contrasting a near-miss slot where side colors clash with a correctly matched slot.

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly adapted well to the lost learner by using clear physical analogies and taking an appropriate detour to address the underlying misconception about turn directions. The concrete explanations enabled the learner to thoroughly explain the first-layer solution process in their own words.

- Re-teach (new angle), step 4: Broadly re-taught move notation using a side-by-side contrasting case comparing F and F'.
- Re-teach (new angle), step 6: Broadly re-taught the number-two modifier using a worked example adding two 90-degree turns.
- Re-teach (new angle), step 10: Broadly re-taught cross insertion using the picture of a spinning wheel hub and rim.
- Re-teach (new angle), step 12: Broadly re-taught corner placement using a contrasting case and an elevator picture.
- Re-teach (new angle), step 16: Broadly re-taught right-face turn direction using an analogy of rolling a bicycle wheel forward and backward.
- Re-teach (new angle), step 17: Broadly re-taught the R U R' sequence through a step-by-step worked example after returning from the detour.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The teaching effectively resolved the learner's initial misconception about solving single stickers independently. Concrete multi-color scenarios allowed the learner to clearly explain both cross and corner steps of the first layer.

- Nothing flagged.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The structured sequence helped the learner overcome misconceptions about single-sticker solving and successfully explain how to complete the first layer using standard notation. However, the check on corner placement permitted a superficial echo of the rule without demanding genuine geometric deduction.

- Echo accepted, step 3: The check asked where a corner with white, green, and orange stickers belongs, allowing the learner to pass simply by matching the teaching's phrasing that a piece belongs 'between the three centers that share its three colors'.

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

Broadly structured the progression well and accurately checked understanding at each step. When the learner expressed a persistent misconception during the goal explanation, Broadly appropriately re-taught the concept using a worked example.

- Re-teach (new angle), step 4: Broadly re-taught corner placement using a specific worked example with white, orange, and green stickers to counter the sticker-by-sticker misconception.

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

Broadly covered the mechanics of the corner sequence, but repeatedly retaught fixed center anatomy rather than addressing the learner's misconception that pieces are solved sticker-by-sticker. The session then ended abruptly with a mismatched closing hook, leaving the goal unlanded.

- Echo accepted, step 1: The check asked why you must finish with R' and U', and the correct option merely repeated the teaching's phrasing ('needed to drop and twist the corner toward its home in the bottom layer') without providing the underlying reasoning.
- Factual error, step 0: Broadly stated in the close that 'The next step starts right there with a four-move loop that twists that stubborn corner into place', which was already taught in Steps 1 to 3.
- Re-teach (new angle), step 5: Broadly retaught that center pieces remain fixed using an interactive figure with a layer rotation slider.
- Re-teach (new angle), step 7: Broadly retaught that center pieces remain fixed by describing a mental picture of a three-dimensional internal spindle.

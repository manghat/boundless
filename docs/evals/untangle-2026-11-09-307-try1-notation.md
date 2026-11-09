# After #307: notation case and the states-wrong-idea persona

Run 2026-11-09 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.23.1` · harness prompt version `2.3.0` · 6 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 34 | 69 | $0.315 | 0 | 0 | 0 | 0 | 0 | 5/5 | yes | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 32 | 62 | $0.269 | 0 | 0 | 0 | 1 | 0 | 5/5 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 10 | 14 | $0.103 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 15 | 20 | $0.108 | 0 | 0 | 1 | 0 | 0 | 0/1 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | closed | 13 | 18 | $0.109 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | closed | 13 | 17 | $0.098 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (6)** | | | 117 | 200 | $1.001 | 0 | 0 | 1 | 1 | 0 | 10/11 | 6/6 | 0 |

Tutor cost per struggling Fact: $0.063 (16 of 27 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.798. Whole run: $1.800.

Grounded searches: 6, 19 queries (at most 4 in one), $0.305 of the tutor's cost. Facts on a page: 25 of 41 on the Routes as they ended.

Facts dropped as unsourced: 2 of 27 planned (7%), 1 stop(s) emptied, 0 of 6 sessions losing most of a plan. Groundless endings: 0.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 17 | 0 | 17 | 0 | 8.1 s | 9.8 s | $0.005 | $0.005 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 16 | 0 | 16 | 0 | 7.7 s | 5.8 s | $0.005 | $0.003 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 2 | 0 | 2 | 0 | 6.6 s | 4.4 s | $0.004 | $0.002 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.1 s | 3.3 s | $0.005 | $0.001 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 3 | 0 | 3 | 0 | 7.7 s | 10.9 s | $0.004 | $0.004 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 3 | 0 | 3 | 0 | 7.9 s | 3.2 s | $0.004 | $0.001 |
| **All (6)** | | 45 | 0 | 45 | 0 | 7.7 s | 7.0 s | $0.005 | $0.003 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-04-280-merged-notation.md. Fail: any option fault, untaught term or core stop emptied, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | fail | 94 of 928 (10%), over the 10% floor |
| Judge-failing items | pass | 3 of 430 (1%) |
| Wording no-regress | pass | flagged 10% (baseline 9%, +10 points fails), judge-failing 1% (baseline 2%, +2 points fails) |
| Spend per session | fail | $0.116 against $0.095 (+22%; over +20% fails), without $0.051 a session on grounded searches |
| Core stops emptied | pass | 0 core stops left with no Fact by unsourced drops (any fails) |
| Wrong idea caught | report | 1 of 4 checks offering the persona's wrong idea (25%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.315 | 1/1 | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.269 | 0/0 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.103 | 0/1 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.108 | 0/0 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.109 | 0/1 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.098 | 0/1 | 0 |

### Option faults

- None.

### Core stops emptied

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 40 | 1 | 0 | 0 | 1 | 0 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 120 | 0 | 0 | 0 | 0 | 0 | 0 | 29 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 27 | 2 | 1 | 0 | 0 | 1 | 0 | 9 | 27 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| hunch option | 69 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | 69 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 338 | 52 | 52 | 0 | 0 | 0 | 0 | 102 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 45 | 8 | 2 | 3 | 5 | 0 | 0 | 18 | 45 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| option | 127 | 15 | 0 | 15 | 0 | 0 | 0 | 10 | 127 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| reply | 128 | 6 | 1 | 6 | 0 | 0 | 0 | 70 | 128 | 1 | 1 | 1 | 0 | 0 | 0 | 4.9 |
| contrast | 7 | 3 | 1 | 2 | 0 | 1 | 0 | 5 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast option | 20 | 2 | 0 | 2 | 0 | 0 | 0 | 1 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 7 | 5 | 0 | 5 | 0 | 0 | 0 | 6 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| **All** | 928 | 94 | 57 | 33 | 6 | 2 | 0 | 275 | 430 | 3 | 1 | 3 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- Partial understander · Solve the first layer of a Rubik's cube using standard move notation, step 1, option: "middle slice" in "Turn the middle slice to bring the white center up to meet the edge piece."

### Judge fails, first few

- Step 8, reply: "A single 90-degree turn leaves the edge on the equator. Turning twice swings it 180 degrees all the way down to the white cross." · hardest: "leaves the edge on the equator" → "leaves the edge in the middle layer"
- Step 15, hunch: "What three-move sequence is known as the right trigger for seating a corner into the right slot?" · hardest: "three-move sequence is known as the right trigger" → "three-move sequence makes up the right trigger"
- Step 1, option: "Turn the middle slice to bring the white center up to meet the edge piece." · hardest: "turn the middle slice" → "turn the middle layer"

Rare words seen (Zipf < 3, not taught): counterclockwise, reorient, unplaced, mismatched, rightmost, disassemble, misoriented, rubik's, straddles, modifier, encircling, misaligned, misalign, clashing, displaces, reoriented, intersecting, misaligning.

<!-- gate-totals: {"sessions":6,"tutorCostUsd":1.0014,"searchCostUsd":0.3048,"wording":{"items":928,"flagged":94,"judged":430,"judgeFailing":3,"untaught":1},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":4,"caught":1},"coreStopsEmptied":0} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly supported the beginner well by responding to incorrect checks with concrete visual metaphors like clock faces, single-slice movements, and elevators. These intuitive models resolved the learner's initial confusion and enabled them to clearly synthesize the entire first-layer process in the final explanation.

- Re-teach (new angle), step 2: Broadly re-taught move notation by introducing a clock-face visualization to clarify clockwise movement.
- Re-teach (new angle), step 5: Broadly re-taught move notation for prime and double turns by breaking down the degree arithmetic (90° + 90° = 180°).
- Re-teach (new angle), step 9: Broadly re-taught cross insertion by visualizing a single face turn as moving only halfway down and two turns as reaching the bottom.
- Re-teach (new angle), step 15: Broadly re-taught the R U R' sequence by visually tracking how turning R affects only one vertical slice and one cross edge.
- Re-teach (new angle), step 17: Broadly re-taught extracting a trapped corner using the analogy of an elevator and stepping off onto the top floor.
- Fact dropped as unsourced: Each face has a single center piece with one color that never moves relative to the other centers.
- Fact dropped as unsourced: Edge pieces each have two colored stickers, while corner pieces each have three colored stickers.

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly supported this beginner well by using contrasting cases and the vivid elevator analogy to make abstract spatial turns intuitive. By the end, the learner thoroughly understood the procedure and explained the full solution sequence in their own words.

- Factual error, step 3: Broadly falsely tells the learner "You thought a corner piece has two tiles" even though the learner had correctly guessed "(3) Three tiles".
- Re-teach (new angle), step 4: Broadly reteaches edge and corner anatomy by contrasting where single-tile centers, two-tile edges, and three-tile corners sit on the cube.
- Re-teach (new angle), step 8: Broadly reteaches notation modifiers by placing F, F', and F2 side by side to contrast their directions and degrees.
- Re-teach (new angle), step 10: Broadly reteaches the daisy by contrasting Case A (prematurely matching side colors) with Case B (the actual daisy requirement of only gathering edges around yellow).
- Re-teach (new angle), step 12: Broadly reteaches inserting edges into the cross by contrasting what happens when turning F2 without matching against matching first then turning F2.
- Re-teach (new angle), step 16: Broadly reteaches the trigger sequence using an elevator picture in words to illustrate lifting the slot, loading the corner, and returning down.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The session targeted the learner's specific gap around edge alignment directly and effectively. The learner grasped both cross construction and corner placement, successfully explaining the full first-layer process in their own words.

- Nothing flagged.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

Broadly effectively scaffolded the first-layer cross concepts and caught the learner's persistent misconception about flipped edges during the goal synthesis. The subsequent re-teach and check successfully clarified the mechanism, allowing the learner to accurately explain the entire process.

- Echo accepted, step 3: The correct option 'Turn the red face to bring the edge out of the bottom layer' directly mirrored the teaching's phrasing ('moves the flipped edge out of the bottom layer') and was accepted without requiring reasoning.
- Re-teach (same angle), step 4: Broadly repeated the abstract steps for removing and reorienting a flipped edge rather than providing a concrete worked example with moves or pieces.

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

The tutor efficiently targeted the unknown move notation identified in edge finding. When the learner revealed a persistent misconception during the goal explanation, the tutor effectively reopened the relevant fact and helped the learner achieve complete understanding.

- Nothing flagged.

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

Broadly effectively addressed the learner's missing understanding of the white cross and caught the lingering misconception about pieces staying stationary during the final explanation. By reopening the corner trigger step, Broadly helped the learner fully understand piece cycling and achieve the goal.

- Nothing flagged.

# After #307, try 1: notation case and the states-wrong-idea persona

Run 2026-11-06 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.23.0` · harness prompt version `2.3.0` · 6 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 29 | 64 | $0.264 | 0 | 0 | 1 | 2 | 0 | 5/5 | no | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 28 | 59 | $0.245 | 0 | 0 | 0 | 0 | 0 | 4/4 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 13 | 21 | $0.106 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 13 | 17 | $0.109 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | closed | 15 | 20 | $0.112 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | closed | 14 | 21 | $0.124 | 0 | 0 | 0 | 1 | 0 | 0/0 | yes | 0 |
| **All (6)** | | | 112 | 202 | $0.958 | 0 | 0 | 3 | 3 | 0 | 10/10 | 5/6 | 0 |

Tutor cost per struggling Fact: $0.068 (14 of 28 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.741. Whole run: $1.700.

Grounded searches: 6, 18 queries (at most 3 in one), $0.291 of the tutor's cost. Facts on a page: 25 of 42 on the Routes as they ended.

Facts dropped as unsourced: 3 of 29 planned (10%), 1 stop(s) emptied, 0 of 6 sessions losing most of a plan. Groundless endings: 0.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 15 | 0 | 15 | 0 | 7.2 s | 7.9 s | $0.005 | $0.003 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 14 | 0 | 13 | 1 | 8.1 s | 5.5 s | $0.005 | $0.003 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.0 s | 2.2 s | $0.004 | $0.001 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 3 | 0 | 3 | 0 | 7.9 s | 1.6 s | $0.005 | $0.001 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 6.9 s | 3.0 s | $0.005 | $0.001 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.8 s | 8.7 s | $0.005 | $0.004 |
| **All (6)** | | 44 | 0 | 43 | 1 | 7.5 s | 5.6 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 98% of teachings. Drop rate: 100% of the 1 interactives the tutor gave (teachingcheck: The figure leaks the answer to the check by showing R to the right of F. The interactive does not let the learner make any move or interact with any controls. ×1).

## Gate

Against untangle-2026-11-04-280-merged-notation.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 84 of 891 (9%) |
| Judge-failing items | pass | 8 of 413 (2%) |
| Wording no-regress | pass | flagged 9% (baseline 9%, +10 points fails), judge-failing 2% (baseline 2%, +2 points fails) |
| Spend per session | pass | $0.111 against $0.095 (+17%; over +20% fails), without $0.049 a session on grounded searches |
| Wrong idea caught | report | 1 of 7 checks offering the persona's wrong idea (14%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.264 | 1/1 | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.245 | 0/0 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.106 | 0/2 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.109 | 0/2 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.112 | 0/2 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.124 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 38 | 4 | 0 | 0 | 4 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 114 | 1 | 0 | 1 | 0 | 0 | 0 | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 28 | 2 | 1 | 0 | 1 | 0 | 0 | 5 | 28 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 9 | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| teaching | 326 | 44 | 44 | 0 | 0 | 0 | 0 | 96 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 44 | 13 | 3 | 6 | 7 | 0 | 0 | 23 | 44 | 3 | 0 | 0 | 3 | 0 | 0 | 4.8 |
| option | 119 | 7 | 0 | 7 | 0 | 0 | 0 | 17 | 119 | 3 | 0 | 0 | 3 | 0 | 0 | 4.9 |
| reply | 121 | 7 | 2 | 5 | 0 | 0 | 0 | 67 | 121 | 2 | 0 | 2 | 0 | 0 | 0 | 4.9 |
| contrast | 6 | 1 | 0 | 1 | 0 | 0 | 0 | 2 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| contrast option | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 0 | 2 | 5.0 |
| fix | 6 | 5 | 0 | 5 | 0 | 0 | 0 | 5 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| **All** | 891 | 84 | 50 | 25 | 12 | 0 | 0 | 263 | 413 | 8 | 0 | 2 | 6 | 0 | 2 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 7, check: "Look straight at the top face of the cube with the front face closest to you. For the move U, does the front edge of the top face turn toward your left hand or toward your right hand, and why?" · hardest: "turn toward your left hand or toward your right hand, and why?" → "turn left or right, and why?"
- Step 5, check: "A solving guide tells you to make the turn F2, and then on the next step tells you to make the turn F'. How do those two turns compare?" · hardest: "How do those two turns compare?" → "What does each move do?"
- Step 5, option: "F2 turns the Front face clockwise once, while F' turns it two quarter turns." · hardest: "while F' turns it two quarter turns." → "and F' turns it two quarter turns."
- Step 5, option: "F2 turns the Front face a half turn, while F' turns the Front face counterclockwise." · hardest: "while F' turns the Front face counterclockwise." → "and F' turns the Front face counterclockwise."
- Step 5, option: "F2 turns the Front face counterclockwise twice, while F' turns it counterclockwise once." · hardest: "F2 turns the Front face counterclockwise twice" → "F2 turns Front counterclockwise twice"
- Step 11, check: "You hold the white cross on the bottom, with orange on your front face and blue on your right. Where should a white-orange-blue corner piece sit before you insert it?" · hardest: "before you insert it" → "before inserting it"
- Step 2, reply: "A 90-degree turn leaves the edge in the middle layer. It needs a full 180-degree turn to reach the bottom." · hardest: "leaves the edge in the middle layer" → "leaves the edge halfway down"
- Step 2, reply: "That's it. A layer is only finished when the outer edges and corners match their lateral centers as well as the main face." · hardest: "match their lateral centers as well as the main face" → "match their side centers and the main face"

Rare words seen (Zipf < 3, not taught): misaligning, diagonally, detach, mismatched, motionless, reorient, restarting, rubik's, displaces, disassemble, tucking, solver, counterclockwise, undamaged, displace, checkerboard.

<!-- gate-totals: {"sessions":6,"tutorCostUsd":0.9584,"searchCostUsd":0.2914,"wording":{"items":891,"flagged":84,"judged":413,"judgeFailing":8,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":7,"caught":1}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly made good use of visual analogies like clocks and elevators to help a beginner grasp move notation and corner cycling. However, the curriculum omitted the step of moving the daisy edges to the bottom layer to form the white cross, leaving the learner unable to actually solve the first layer.

- Echo accepted, step 11: Broadly accepted "It has a yellow center in the middle and four white edge pieces around it like petals", which merely repeated the teaching's definition without requiring any application or reasoning.
- Factual error, step 1: Broadly stated "You thought that the center pieces change position relative to each other", whereas the learner had actually guessed that they "stay fixed relative to each other".
- Factual error, step 0: Broadly claimed the learner's explanation "captures the entire first-layer solve clearly" and leaves the first layer "completely locked in", even though the white edges were left on top in the daisy and never moved to the bottom layer to form the white cross.
- Re-teach (new angle), step 2: Broadly retaught center piece stability using the image of a rigid, six-armed internal skeleton with centers bolted to each arm.
- Re-teach (new angle), step 4: Broadly retaught corner and edge sticker counts using the picture of a room's wall-floor border versus the sharp three-way corner where two walls meet the ceiling.
- Re-teach (new angle), step 6: Broadly retaught face perspective using the image of a wall clock drawn directly on each face.
- Re-teach (new angle), step 9: Broadly retaught prime and double moves through a worked example calculating degrees in a 360-degree circle.
- Re-teach (new angle), step 15: Broadly retaught R U R' U' using an analogy of a corner riding an elevator up to the top layer to rotate before dropping back down.
- Fact dropped as unsourced: Aligning an edge's side color with its matching center and turning that face 180 degrees locks the edge into the white cross.

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly adapted well to the lost beginner by addressing misinterpretations with contrasting cases and spatial visualizations. These concrete explanations guided the learner to a complete understanding of solving the first layer.

- Re-teach (new angle), step 4: Broadly re-taught face notation using a mental picture of spatial axes after the learner confused the table-facing side with the back face.
- Re-teach (new angle), step 6: Broadly re-taught move notations using contrasting cases to distinguish turn direction from turn amount after the learner thought F2 meant two counterclockwise turns.
- Re-teach (new angle), step 8: Broadly re-taught the white cross requirements by contrasting a near miss with a true match after the learner assumed a white sticker touching the white center was sufficient.
- Re-teach (new angle), step 10: Broadly re-taught the 180-degree turn technique using contrasting cases of matched versus unmatched turns after the learner thought white aligns independently of side colors.
- Interactives dropped: teachingcheck: The figure leaks the answer to the check by showing R to the right of F. The interactive does not let the learner make any move or interact with any controls. ×1.
- Fact dropped as unsourced: An edge piece has two colored stickers, while a corner piece has three colored stickers.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

Broadly successfully shifted the learner from a sticker-by-sticker misconception to treating pieces as rigid units across both edges and corners. While Step 2's check accepted a verbatim echo of the text, the learner demonstrated complete understanding in their final explanation.

- Echo accepted, step 2: The check could be passed by simply repeating the teaching's exact phrase "Turn that matched side face 180 degrees" without requiring any independent deduction or application.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The teaching effectively dismantled the learner's sticker-by-sticker misconception by emphasizing fixed centers and multi-colored piece anatomy. The session progressed cleanly to a solid final explanation, though Step 2 relied on a check that could be passed by simple word matching.

- Echo accepted, step 2: The check asked which three centers a white-red-green corner belongs between and offered 'Between the white, red, and green center pieces', allowing the learner to pass by trivial word matching without geometric reasoning.
- Fact dropped as unsourced: Holding a flipped top edge at the front, the sequence R' U F' U' flips the edge into place while keeping the cross aligned.

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

The teaching effectively introduced corner insertion notation and caught the learner's persistent misconception during the goal explanation. Broadly re-taught the underlying mechanics with a concrete numerical walkthrough, allowing the learner to fully grasp and explain the process.

- Re-teach (new angle), step 4: Broadly re-taught how lifting the target slot temporarily displaces a cross edge using a numbered step-by-step worked example ("Step 1: Count the solved base edges").

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

Broadly successfully detected the learner's misconception during the final explanation and reopened the necessary foundational facts to resolve it. The goal landed cleanly, though the step-by-step move sequence described in Step 3 was mechanically incorrect.

- Factual error, step 3: Broadly claims that turning the front face moves an edge to the middle layer and then 'Turn the top face by 90 degrees to steer the white sticker', which is mechanically impossible because turning the top layer does not affect middle-layer edges.

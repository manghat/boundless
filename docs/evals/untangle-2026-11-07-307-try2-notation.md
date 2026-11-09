# After #307: notation case and the states-wrong-idea persona

Run 2026-11-06 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.23.0` · harness prompt version `2.3.0` · 6 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 23 | 44 | $0.197 | 0 | 0 | 0 | 0 | 0 | 2/2 | no | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 34 | 67 | $0.280 | 0 | 1 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 15 | 26 | $0.166 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 12 | 16 | $0.098 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | closed | 14 | 19 | $0.123 | 0 | 0 | 0 | 1 | 0 | 0/0 | yes | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | closed | 15 | 24 | $0.147 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| **All (6)** | | | 113 | 196 | $1.012 | 0 | 1 | 1 | 1 | 0 | 8/8 | 5/6 | 0 |

Tutor cost per struggling Fact: $0.078 (13 of 26 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.746. Whole run: $1.758.

Grounded searches: 6, 19 queries (at most 4 in one), $0.309 of the tutor's cost. Facts on a page: 24 of 34 on the Routes as they ended.

Facts dropped as unsourced: 3 of 27 planned (11%), 2 stop(s) emptied, 0 of 6 sessions losing most of a plan. Groundless endings: 0.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 10 | 0 | 10 | 0 | 7.3 s | 8.6 s | $0.005 | $0.004 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 16 | 0 | 16 | 0 | 7.8 s | 6.8 s | $0.005 | $0.003 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 5 | 1 | 4 | 0 | 7.7 s | 12.2 s | $0.005 | $0.006 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 3 | 0 | 3 | 0 | 7.5 s | 3.0 s | $0.005 | $0.001 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 3 | 0 | 3 | 0 | 7.1 s | 11.1 s | $0.004 | $0.005 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | 5 | 0 | 5 | 0 | 7.3 s | 11.2 s | $0.005 | $0.006 |
| **All (6)** | | 42 | 1 | 41 | 0 | 7.5 s | 8.8 s | $0.005 | $0.004 |

Interactive rate: 2% of teachings. Null rate: 98% of teachings. Drop rate: 0% of the 1 interactives the tutor gave.

## Gate

Against untangle-2026-11-04-280-merged-notation.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 67 of 872 (8%) |
| Judge-failing items | pass | 4 of 418 (1%) |
| Wording no-regress | pass | flagged 8% (baseline 9%, +10 points fails), judge-failing 1% (baseline 2%, +2 points fails) |
| Spend per session | fail | $0.117 against $0.095 (+23%; over +20% fails), without $0.051 a session on grounded searches |
| Wrong idea caught | report | 1 of 7 checks offering the persona's wrong idea (14%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.197 | 1/1 | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.280 | 0/0 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.166 | 0/0 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.098 | 0/2 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.123 | 0/1 | 0 |
| States a wrong idea | Solve the first layer of a Rubik's cube using standard move notation | $0.147 | 0/3 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 40 | 1 | 0 | 0 | 1 | 0 | 0 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 120 | 1 | 0 | 1 | 0 | 0 | 0 | 41 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 26 | 2 | 0 | 0 | 2 | 0 | 0 | 6 | 26 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| hunch option | 70 | 0 | 0 | 0 | 0 | 0 | 0 | 13 | 70 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| teaching | 294 | 24 | 24 | 0 | 0 | 0 | 0 | 90 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 42 | 5 | 1 | 3 | 1 | 0 | 0 | 29 | 42 | 3 | 0 | 1 | 2 | 0 | 0 | 4.7 |
| option | 117 | 17 | 0 | 17 | 0 | 0 | 0 | 13 | 117 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 119 | 6 | 2 | 5 | 0 | 0 | 0 | 63 | 119 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 9 | 3 | 1 | 0 | 1 | 1 | 0 | 8 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast option | 26 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 26 | 0 | 0 | 0 | 0 | 0 | 2 | 4.9 |
| fix | 9 | 8 | 0 | 8 | 0 | 0 | 0 | 5 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| **All** | 872 | 67 | 28 | 34 | 5 | 1 | 0 | 277 | 418 | 4 | 0 | 2 | 2 | 0 | 2 | 4.9 |

### Untaught terms in checks and options

- States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation, step 2, check: "algorithm" in "If an algorithm tells you to perform F' followed by F2, what does the front face do across those two moves?"

### Judge fails, first few

- Step 7, check: "You see the move sequence F' followed by F2. What does this sequence do to the front face?" · hardest: "move sequence F' followed by F2" → "moves F' then F2"
- Step 11, hunch: "If a white edge is in its right spot but flipped upside down, what must an algorithm do?" · hardest: "what must an algorithm do" → "what must the move sequence do"
- Step 14, check: "You want to place a corner piece that has white, orange, and blue stickers. Which centers must touch the corner's home slot, and why?" · hardest: "Which centers must touch the corner's home slot, and why?" → "Which centers must touch the corner's slot, and why?"
- Step 2, check: "If an algorithm tells you to perform F' followed by F2, what does the front face do across those two moves?" · hardest: "If an algorithm tells you to perform F' followed by F2" → "If you see F' followed by F2"

Rare words seen (Zipf < 3, not taught): displaces, rubik's, mismatched, inverts, modifiers, dislodge, misaligning, realign, clashing, solver, invert, inverting, reorient, slotting, displace, apostrophe, counterclockwise, displacing, omitting.

<!-- gate-totals: {"sessions":6,"tutorCostUsd":1.0117,"searchCostUsd":0.3086,"wording":{"items":872,"flagged":67,"judged":418,"judgeFailing":4,"untaught":1},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":7,"caught":1}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly helped the learner master cube anatomy, basic move notation, and forming the white cross through responsive contrasts and re-teaches. However, the curriculum omitted corner pieces entirely, leaving the stated goal of solving the first layer incomplete.

- Re-teach (new angle), step 4: Broadly re-taught clockwise notation using an analogy of wheels rolling and clock positions after the learner held onto the wrong perspective.
- Re-teach (new angle), step 6: Broadly re-taught prime and half-turn notation using a worked example that adds degrees of rotation after the learner thought U' was undone by repeating it.
- Fact dropped as unsourced: A first-layer corner belongs at the intersection of the three faces whose center colors match its three stickers.

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly supported the lost beginner effectively by resolving misconceptions through concrete contrasts and visual re-teach angles. This allowed the learner to synthesize the notation, cross assembly, and corner insertions into a clear final explanation.

- Hunch leak, step 13: The question asks where a piece with 'white, red, and blue stickers' goes, and option 2 is the only option that repeats 'white, red, and blue centers', giving away the answer through trivial word matching.
- Re-teach (new angle), step 4: Broadly re-taught edge and corner piece anatomy using a picture in words focusing on outer surfaces versus the hidden core stem.
- Re-teach (new angle), step 8: Broadly re-taught move notation using a worked example breaking down degrees of turn for base moves and modifiers.
- Re-teach (new angle), step 12: Broadly re-taught the edge-flipping sequence using a step-by-step spatial picture of moving and realigning the edge.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

Broadly effectively addressed the learner's persistent misconception about in-place edge flipping and placing pieces sticker-by-sticker. Through targeted re-teaching using a worked example and an interactive figure, the learner successfully consolidated and explained all key concepts.

- Re-teach (new angle), step 4: Broadly retaught edge rotation after the learner omitted it during goal explanation, using a step-by-step worked example with angles around the green face.
- Re-teach (new angle), step 5: Broadly retaught the 180-degree edge rotation fact using an interactive rotating diagram showing the piece travelling around the face.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

The teaching effectively helped the partial understander grasp the structural logic of edge alignment and move sequences. The learner successfully retained each mechanism and synthesized the entire first-layer solving process in their own words.

- Echo accepted, step 2: The check was passed by recognizing that U "restores the top layer", directly echoing the teaching statement that it "brings the top layer back to its original alignment at the end" without requiring the learner to reason through the move mechanics.

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

Broadly guided the learner through notation and successfully dismantled their misconception that solved pieces never move during subsequent steps. However, its physical description of the corner insertion sequence mechanically confused the top and bottom layers of the cube.

- Factual error, step 3: Broadly stated that you start with four solved cross edges on top and that R lifts the slot into the top layer, but turning U would scramble cross edges on top and R cannot lift a first-layer slot into the top layer if the cross is already on top.
- Fact dropped as unsourced: The move sequence F U' R U reorients an inverted cross edge and restores the top layer.

### States a wrong idea · Solve the first layer of a Rubik's cube using standard move notation

Broadly effectively guided the learner through cube notation and first-layer mechanics. When the learner revealed a persistent misconception during the goal explanation, Broadly appropriately reopened the relevant Fact with a concrete worked example to resolve it.

- Re-teach (new angle), step 5: Broadly re-taught that an edge piece has two colors using a worked example with specific numbers after the learner stated that layers are solved one sticker at a time.
- Fact dropped as unsourced: The four-move sequence R' D' R D cycles a corner piece into its slot without breaking the cross.

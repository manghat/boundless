# Before #307: notation case on prompt 1.22.0, counting Facts dropped

Run 2026-11-06 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.22.0` · harness prompt version `2.3.0` · 4 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 31 | 73 | $0.269 | 0 | 1 | 0 | 0 | 0 | 8/8 | yes | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 32 | 63 | $0.243 | 0 | 0 | 0 | 1 | 0 | 5/5 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 15 | 20 | $0.125 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 13 | 21 | $0.112 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| **All (4)** | | | 91 | 177 | $0.749 | 0 | 1 | 2 | 1 | 0 | 13/13 | 4/4 | 0 |

Tutor cost per struggling Fact: $0.047 (16 of 24 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.739. Whole run: $1.488.

Grounded searches: 4, 13 queries (at most 4 in one), $0.200 of the tutor's cost. Facts on a page: 22 of 30 on the Routes as they ended.

Facts dropped as unsourced: 0 of 24 planned (0%), 0 stop(s) emptied, 0 of 4 sessions losing most of a plan. Groundless endings: 0.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 17 | 0 | 17 | 0 | 7.6 s | 3.3 s | $0.005 | $0.001 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 16 | 0 | 16 | 0 | 8.4 s | 4.4 s | $0.005 | $0.002 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.4 s | 2.1 s | $0.005 | $0.001 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 4 | 0 | 4 | 0 | 7.4 s | 3.5 s | $0.004 | $0.001 |
| **All (4)** | | 41 | 0 | 41 | 0 | 7.8 s | 3.5 s | $0.005 | $0.001 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-04-280-merged-notation.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | fail | 2 (baseline 1; a rise fails) |
| Script-flagged items | pass | 73 of 831 (9%) |
| Judge-failing items | pass | 3 of 406 (1%) |
| Wording no-regress | pass | flagged 9% (baseline 9%, +10 points fails), judge-failing 1% (baseline 2%, +2 points fails) |
| Spend per session | fail | $0.137 against $0.095 (+45%; over +20% fails), without $0.050 a session on grounded searches |
| Wrong idea caught | report | 0 of 1 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.269 | 0/0 | 1 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.243 | 0/0 | 1 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.125 | 0/1 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.112 | 0/0 | 0 |

### Option faults

- Lost beginner · Solve the first layer of a Rubik's cube using standard move notation, step 3: the check's option (3) stands for no real wrong idea
- Lost beginner · Solve the first layer of a Rubik's cube using standard move notation, step 7: the check's option (2) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 26 | 2 | 0 | 0 | 2 | 0 | 0 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 78 | 1 | 0 | 1 | 0 | 0 | 0 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 24 | 1 | 1 | 0 | 0 | 0 | 0 | 5 | 24 | 1 | 0 | 1 | 0 | 0 | 0 | 4.7 |
| hunch option | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 8 | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 321 | 37 | 37 | 0 | 0 | 0 | 0 | 92 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 41 | 5 | 2 | 4 | 0 | 0 | 0 | 20 | 41 | 2 | 0 | 0 | 2 | 0 | 1 | 4.8 |
| option | 122 | 16 | 0 | 16 | 0 | 0 | 0 | 14 | 122 | 0 | 0 | 0 | 0 | 0 | 2 | 4.9 |
| reply | 122 | 6 | 2 | 6 | 0 | 0 | 0 | 49 | 122 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 5 | 1 | 0 | 0 | 1 | 0 | 0 | 4 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast option | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 15 | 0 | 0 | 0 | 0 | 0 | 1 | 4.9 |
| fix | 5 | 4 | 0 | 4 | 0 | 0 | 0 | 3 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 4.6 |
| **All** | 831 | 73 | 42 | 31 | 3 | 0 | 0 | 229 | 406 | 3 | 0 | 1 | 2 | 0 | 4 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 3, check: "You hold a cube with the green center on top and the red center facing you. Which center is on the bottom face?" · hardest: "green center on top and the red center facing you" → "green on top and red facing front"
- Step 11, check: "A white-blue edge sits in the top yellow layer with its white sticker facing up and its blue sticker aligned with the green front center. If you perform an F2 turn right now, what happens to that edge?" · hardest: "its blue sticker aligned with the green front center" → "its blue side sitting over the green center"
- Step 15, hunch: "Where should a bottom-layer corner be placed on the top layer before using an algorithm to insert it?" · hardest: "using an algorithm to insert it" → "turning faces to insert it"

Rare words seen (Zipf < 3, not taught): rubik's, counterclockwise, clashing, diagonally, mismatched, inverts, undisturbed, workspace.

<!-- gate-totals: {"sessions":4,"tutorCostUsd":0.7491,"searchCostUsd":0.1996,"wording":{"items":831,"flagged":73,"judged":406,"judgeFailing":3,"untaught":0},"optionFaults":0,"fillerOptions":2,"wrongIdea":{"offered":1,"caught":0}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly effectively supported this beginner by offering concrete pictures, analogies, and worked examples whenever an initial check was missed. By the final explanation, the learner showed a clear understanding of the mechanics and standard notation needed to solve the first layer.

- Hunch leak, step 13: The hunch asks which centers surround a corner with "white, red, and blue stickers" and offers "White, red, and blue centers" as an option, plainly giving away the answer.
- Re-teach (new angle), step 2: Broadly re-taught cube anatomy using contrasting cases of outer stickers traveling versus the center piece staying locked.
- Re-teach (new angle), step 4: Broadly re-taught opposite color pairs using a visual picture of three crossing rods running through the core.
- Re-teach (new angle), step 6: Broadly re-taught move notation using an analogy of a wall clock whose hands sweep clockwise.
- Re-teach (new angle), step 8: Broadly re-taught prime and double moves using a clock dial picture showing stepping backward versus continuing forward.
- Re-teach (new angle), step 12: Broadly re-taught the F2 cross move using contrasting cases where the side color was not aligned versus aligned first.
- Re-teach (new angle), step 14: Broadly re-taught corner placement using contrasting cases of a misplaced corner matching only one face versus matching all three centers.
- Re-teach (new angle), step 16: Broadly re-taught corner insertion triggers using an elevator picture showing the bottom slot and cross edge rising to meet the corner.
- Re-teach (new angle), step 17: Broadly re-taught corner insertion using a step-by-step worked example with numbered counts and specific moves.

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

The tutor supported the beginner well by providing concrete visual comparisons and contrasting cases whenever initial checks failed. Despite a minor mechanical inaccuracy describing which layer a cross edge moves to during an R turn, the learner successfully mastered and articulated the entire first-layer process.

- Factual error, step 15: Broadly stated that an R move pulls a white cross edge into the top layer, whereas an R turn moves the bottom cross edge (DR) into the middle layer (FR).
- Re-teach (new angle), step 6: Broadly re-taught move notation using the visual image of looking directly at a wall clock on each face.
- Re-teach (new angle), step 8: Broadly re-taught notation modifiers using a worked example that added and subtracted degrees of rotation.
- Re-teach (new angle), step 12: Broadly re-taught edge transfer with a mental picture of the front face turning like a wheel rim.
- Re-teach (new angle), step 14: Broadly re-taught corner positioning using contrasting cases of turning the bottom layer versus the top layer.
- Re-teach (new angle), step 16: Broadly re-taught corner insertion using a clock face picture on the right side showing how the turn sweeps upward.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

Broadly successfully guided the learner through each stage of solving the first layer, replacing their initial sticker-by-sticker misconception with a piece-oriented approach. By the end, the learner clearly explained the entire sequence from the daisy cross to corner placement in their own words.

- Echo accepted, step 3: Option 3 directly mirrored the teaching's phrasing ('bordered by the three centers whose colors match') by just inserting the colors, allowing the learner to pass via trivial text matching without reasoning.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

Broadly guided the learner through each component of solving the first layer, culminating in a clear, accurate learner explanation at the end. Step 2's check, however, could be passed by direct echo of the taught text rather than requiring novel application.

- Echo accepted, step 2: The check could be passed simply by matching the option's wording ('lets you spin the top layer freely to position corners without breaking the cross') directly to the teaching without requiring independent reasoning.

# After #280 merged with #283, notation-heavy case (Rubik's first layer)

Run 2026-11-04 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.22.0` · harness prompt version `2.3.0` · 4 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 24 | 46 | $0.192 | 0 | 0 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | closed | 29 | 54 | $0.210 | 0 | 1 | 1 | 0 | 0 | 2/2 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 11 | 12 | $0.077 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | closed | 12 | 15 | $0.087 | 1 | 0 | 0 | 1 | 0 | 0/0 | no | 0 |
| **All (4)** | | | 76 | 127 | $0.567 | 1 | 1 | 1 | 1 | 0 | 5/5 | 3/4 | 0 |

Tutor cost per struggling Fact: $0.052 (11 of 16 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.464. Whole run: $1.031.

Grounded searches: 4, 12 queries (at most 3 in one), $0.187 of the tutor's cost. Facts on a page: 11 of 22 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 11 | 0 | 11 | 0 | 8.0 s | 4.9 s | $0.005 | $0.002 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | 13 | 0 | 13 | 0 | 7.2 s | 4.2 s | $0.005 | $0.002 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 2 | 0 | 2 | 0 | 7.7 s | 2.8 s | $0.004 | $0.001 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | 3 | 0 | 3 | 0 | 6.9 s | 3.7 s | $0.004 | $0.001 |
| **All (4)** | | 29 | 0 | 29 | 0 | 7.5 s | 4.3 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-287-teaching-prompts.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 1 (baseline 1; a rise fails) |
| Script-flagged items | pass | 52 of 562 (9%) |
| Judge-failing items | pass | 6 of 293 (2%) |
| Wording no-regress | pass | flagged 9% (baseline 8%, +10 points fails), judge-failing 2% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.095 against $0.082 (+16%; over +20% fails), without $0.047 a session on grounded searches |
| Wrong idea caught | report | 0 of 1 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.192 | 0/0 | 0 |
| Lost beginner | Solve the first layer of a Rubik's cube using standard move notation | $0.210 | 0/0 | 1 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.077 | 0/1 | 0 |
| Partial understander | Solve the first layer of a Rubik's cube using standard move notation | $0.087 | 0/0 | 0 |

### Option faults

- Lost beginner · Solve the first layer of a Rubik's cube using standard move notation, step 10: the check's option (1) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 24 | 1 | 0 | 0 | 1 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 16 | 2 | 1 | 0 | 1 | 0 | 0 | 3 | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| hunch option | 48 | 1 | 0 | 1 | 0 | 0 | 0 | 6 | 48 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 173 | 27 | 27 | 0 | 0 | 0 | 0 | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 29 | 3 | 0 | 2 | 1 | 0 | 0 | 13 | 29 | 2 | 0 | 0 | 2 | 0 | 0 | 4.9 |
| option | 79 | 5 | 0 | 5 | 0 | 0 | 0 | 14 | 79 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| reply | 81 | 3 | 0 | 3 | 0 | 0 | 0 | 42 | 81 | 2 | 0 | 2 | 0 | 0 | 0 | 4.9 |
| contrast | 8 | 4 | 1 | 4 | 0 | 0 | 0 | 1 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 4.6 |
| contrast option | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 24 | 1 | 1 | 0 | 0 | 0 | 1 | 5.0 |
| fix | 8 | 6 | 0 | 6 | 0 | 0 | 0 | 2 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| **All** | 562 | 52 | 29 | 21 | 3 | 0 | 0 | 183 | 293 | 6 | 1 | 3 | 2 | 0 | 1 | 4.9 |

### Untaught terms in checks and options

- Lost beginner · Solve the first layer of a Rubik's cube using standard move notation, step 10, option: "middle layer" in "It takes two turns because one turn only moves the edge to the middle layer."

### Judge fails, first few

- Step 1, check: "Suppose you locate a piece on the cube that has both red and green on it. What kind of piece is it, and where can it travel?" · hardest: "What kind of piece is it, and where can it travel?" → "What piece is it, and where can it move?"
- Step 9, contrast option: "The side colors turn into white as well." · hardest: "The side colors turn into white as well." → "The side colors magically turn white."
- Step 10, check: "A corner piece has white, red, and blue stickers. Where does this piece belong on the cube, and why?" · hardest: "Where does this piece belong on the cube, and why?" → "Where does this piece belong, and why?"
- Step 4, reply: "That's it. A corner piece touches three faces at a vertex, so only a piece with three colors can fill that spot." · hardest: "touches three faces at a vertex" → "touches three faces at a corner point"
- Step 10, option: "It takes two turns because one turn only moves the edge to the middle layer." · hardest: "moves the edge to the middle layer" → "moves the piece to the middle"
- Step 10, reply: "A face turn does not move edges into the middle layer. A 180-degree turn takes it straight from top to bottom." · hardest: "into the middle layer" → "into the middle"

Rare words seen (Zipf < 3, not taught): unmoved, rubik's, modifier, mismatched, resetting, displaces.

<!-- gate-totals: {"sessions":4,"tutorCostUsd":0.5666,"searchCostUsd":0.1865,"wording":{"items":562,"flagged":52,"judged":293,"judgeFailing":6,"untaught":1},"optionFaults":0,"fillerOptions":1,"wrongIdea":{"offered":1,"caught":0}} -->

## Sessions

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

Broadly supported this beginner effectively, utilizing concrete contrasts and clock analogies whenever notation proved difficult. Catching and reteaching the lingering misconception during the final explanation allowed the learner to clearly understand and articulate the entire process.

- Re-teach (new angle), step 4: Broadly retaught cube face notation using contrasting cases of turning the whole cube so blue or green faced right.
- Re-teach (new angle), step 6: Broadly retaught turn modifiers by contrasting what U2 does versus how U' reverses a move.
- Re-teach (new angle), step 11: Broadly retaught clockwise face turns using a clock-face worked example to clarify that an R turn moves away from the solver.

### Lost beginner · Solve the first layer of a Rubik's cube using standard move notation

The tutor effectively used contrasts and fresh checks to guide a lost beginner through cube mechanics and notation. Although one hunch leaked its answer and a check invited an echo, targeted reteaching ensured the learner could fully explain the entire goal by the end.

- Hunch leak, step 11: The hunch asks where a corner with "white, blue, and red stickers" goes and option 1 provides the obvious lexical match "Between the white, blue, and red center pieces".
- Echo accepted, step 12: The check asks which three centers touch a piece with "white, blue, and orange stickers", allowing the learner to pass simply by repeating "the white, blue, and orange centers" without demonstrating independent reasoning.
- Re-teach (new angle), step 4: Broadly retaught piece anatomy using a descriptive mental picture of vertices versus borders across the cube.
- Re-teach (new angle), step 13: Broadly retaught notation using a worked example of tracking a sticker through R, R', and R2 turns.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

Broadly effectively diagnosed the learner's misconception about moving already-solved pieces and taught the corner positioning and insertion mechanics cleanly. The learner demonstrated solid understanding on both checks and gave a clear, accurate explanation of the entire process.

- Nothing flagged.

### Partial understander · Solve the first layer of a Rubik's cube using standard move notation

Broadly covered basic edge and corner alignment concepts but completely omitted move notation and the mechanics of corner insertion. As a result, the learner finished the session retaining the explicit misconception that solved pieces never move again.

- Premature advance, step 0: Broadly closed after the learner explicitly expressed the wrong idea that "Once an edge is placed, it stays solved and never needs to move again" and thought corners are just "lift[ed] straight up".
- Factual error, step 3: Broadly stated that "Moving a corner into the top layer only lifts it straight up into the spot directly above it without disturbing the rest of the layer", which is physically impossible on a Rubik's cube without multi-move algorithms that temporarily displace other pieces.

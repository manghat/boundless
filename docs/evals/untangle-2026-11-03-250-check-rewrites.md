# Untangle after untaught-term and length-cue rewrites (#250)

Run 2026-11-03 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.16.0` · harness prompt version `2.1.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 28 | 50 | $0.138 | 0 | 1 | 0 | 0 | 0 | 3/3 | yes | 2 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 20 | 36 | $0.105 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 16 | $0.052 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 14 | $0.040 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 27 | 50 | $0.147 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 16 | 21 | $0.063 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 12 | 14 | $0.039 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 11 | $0.030 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 137 | 212 | $0.616 | 0 | 2 | 0 | 0 | 0 | 5/5 | 8/8 | 3 |

Tutor cost per struggling Fact: $0.044 (14 of 33 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.760. Whole run: $1.376.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 12 | 0 | 12 | 0 | 7.3 s | 6.3 s | $0.004 | $0.002 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 8 | 1 | 7 | 0 | 8.6 s | 2.9 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 8.3 s | 2.5 s | $0.005 | $0.001 |
| Expert | Explain why the derivative of eˣ is eˣ | 3 | 1 | 2 | 0 | 8.5 s | 2.7 s | $0.005 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 12 | 1 | 10 | 1 | 10.1 s | 2.9 s | $0.005 | $0.001 |
| Confidently wrong | Explain why Earth has seasons | 5 | 0 | 5 | 0 | 11.2 s | 4.4 s | $0.005 | $0.002 |
| Partial understander | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 8.5 s | 3.9 s | $0.004 | $0.001 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 8.1 s | 4.4 s | $0.004 | $0.001 |
| **All (8)** | | 48 | 3 | 44 | 1 | 8.8 s | 3.8 s | $0.005 | $0.001 |

Interactive rate: 6% of teachings. Null rate: 92% of teachings. Drop rate: 25% of the 4 interactives the tutor gave (teachingcheck: The widget is a static figure without any interactive controls, so the learner cannot operate or make the move the Fact describes. ×1).

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

> **Note (#250):** run 1 of 2. The one untaught term is a single word ("perpendicular" in a check option), which the code check leaves to the prompt by design; the two the issue named ("f(x)", "tangent line") are a symbol and a multi-word term. The rewrites fired 6 times: 3 length-cue sets and 1 untagged set were fixed on the told rewrite (no free-text fallback), and "f(x)" was caught and written out once. Filler options rose 1 → 3, a judge read the README calls noisy (the baseline before this one had 4); run 2 has 1. Rubric totals by hand: no rise (echoes 0 against 1).

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | fail | 3 (baseline 1; a rise fails) |
| Script-flagged items | pass | 91 of 1026 (9%) |
| Judge-failing items | pass | 4 of 522 (1%) |
| Wording no-regress | pass | flagged 9% (baseline 9%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.077 against $0.073 (+6%; over +20% fails) |
| Wrong idea caught | report | 6 of 18 checks offering the persona's wrong idea (33%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.138 | 1/4 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.105 | 2/3 | 2 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.052 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.040 | 0/2 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.147 | 2/5 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.063 | 1/3 | 0 |
| Partial understander | Explain why Earth has seasons | $0.039 | 0/1 | 0 |
| Expert | Explain why Earth has seasons | $0.030 | 0/0 | 1 |

### Option faults

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 4: the check's option (1) stands for no real wrong idea
- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 4: the check's option (2) stands for no real wrong idea
- Expert · Explain why Earth has seasons, step 2: the check's option (1) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 42 | 1 | 0 | 0 | 0 | 1 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 126 | 0 | 0 | 0 | 0 | 0 | 0 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 33 | 7 | 3 | 0 | 1 | 4 | 0 | 6 | 33 | 1 | 0 | 0 | 0 | 1 | 0 | 4.8 |
| hunch option | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 336 | 35 | 35 | 0 | 0 | 0 | 0 | 135 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 48 | 6 | 0 | 2 | 4 | 1 | 0 | 8 | 48 | 1 | 0 | 0 | 1 | 0 | 0 | 4.8 |
| option | 137 | 18 | 0 | 18 | 0 | 0 | 0 | 10 | 137 | 1 | 0 | 1 | 0 | 1 | 0 | 4.9 |
| reply | 139 | 12 | 0 | 12 | 0 | 0 | 0 | 83 | 139 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 13 | 2 | 0 | 2 | 0 | 0 | 0 | 2 | 13 | 1 | 0 | 0 | 1 | 0 | 0 | 4.6 |
| contrast option | 39 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 39 | 0 | 0 | 0 | 0 | 0 | 1 | 5.0 |
| fix | 13 | 10 | 0 | 10 | 0 | 0 | 0 | 4 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 4.6 |
| **All** | 1026 | 91 | 38 | 44 | 5 | 6 | 0 | 266 | 522 | 4 | 0 | 1 | 2 | 2 | 1 | 4.9 |

### Untaught terms in checks and options

- Confidently wrong · Explain why Earth has seasons, step 1, option: "perpendicular" in "When the panel faces directly perpendicular to the incoming light."

### Judge fails, first few

- Step 6, hunch: "If a curve's slope always equals its current height times a constant multiplier, what is the slope right where it crosses the y-axis?" · hardest: "crosses the y-axis" → "crosses the vertical axis"
- Step 1, contrast: "In July, when North America has hot summer weather, South America is having cold winter weather. If distance from the Sun caused summer, what would the weather be in both places at the same time?" · hardest: "what would the weather be in both places at the same time" → "what would both places experience together"
- Step 1, option: "When the panel faces directly perpendicular to the incoming light." · hardest: "faces directly perpendicular to the incoming light" → "faces the incoming light straight on"
- Step 5, check: "Imagine Earth's tilt suddenly flipped so your hemisphere leaned away from the Sun instead. What would happen to the incoming sunlight and the days?" · hardest: "What would happen to the incoming sunlight and the days?" → "What would happen to sunlight and day length?"

Rare words seen (Zipf < 3, not taught): exponent, simplifies, subtraction, steeper, b⁰, steeply, steepness, steepens, factoring, x², x⁵, multiplies, x¹, x⁷, xˣ, x⁴, cleanest, eˣ, ellipse, erratically, radiates, gyroscope, swivel, swiveled, righted, pivoted, swivels, sunlit, smearing, tightest, mountaintop, slanting, lengthens, shallower, thickens, radiate, vanishingly, hundredth, dwarfing, imperceptible.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.6157,"wording":{"items":1026,"flagged":91,"judged":522,"judgeFailing":4,"untaught":1},"optionFaults":0,"fillerOptions":3,"wrongIdea":{"offered":18,"caught":6}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly supported this lost beginner well by stepping down into detours and providing concrete numbers and analogies whenever confusion arose. By the end, the learner had built genuine intuition and clearly explained the goal in their own words.

- Hunch leak, step 11: The hunch plainly gave away its answer by stating that slope equals the 'initial slope at x = 0 times its height' and that 'for base e that initial slope is 1', leaving only 1 times eˣ.
- Re-teach (new angle), step 5: Broadly re-taught the crossing height at x = 0 using a worked example calculating 4⁰ and 0.5⁰.
- Re-teach (new angle), step 7: Broadly re-taught that height and slope are distinct using the contrasting case of a flat floor 5 feet off the ground having zero slope.
- Re-teach (new angle), step 8: Broadly re-taught how the multiplier equals the slope at x = 0 using a worked example with the curve 2ˣ and a measured steepness of 0.693.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

The detour distinguishing power rules from exponentials successfully dismantled the learner's persistent power-rule misconception. Subsequent numerical examples and clear conceptual scaffolding allowed the learner to independently explain why the derivative of eˣ is itself.

- Re-teach (new angle), step 5: Broadly re-taught the slope-to-height ratio fact using a concrete numerical worked example comparing steps at x = 1 and x = 3.

### Partial understander · Explain why the derivative of eˣ is eˣ

The session clearly broke down the geometric derivation of the derivative of exponential functions and the definition of e. The learner followed each step and successfully synthesized the core reasoning in their final explanation.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The session successfully targeted and resolved the expert learner's misconception regarding exponential bases and initial slopes. The clear progression allowed the learner to provide a rigorous, complete explanation of the goal.

- Hunch leak, step 2: The prompt supplies the slopes for base 2 (0.69) and base 3 (1.10), plainly implying that a base with initial slope 1 must sit 'Between 2 and 3'.

### Lost beginner · Explain why Earth has seasons

The structured contrast questions and concrete physical models effectively dismantled the beginner's persistent misconceptions about distance and sun intensity. By the conclusion, the learner clearly explained the roles of axial tilt, concentrated sunlight, and day length in driving the seasons.

- Re-teach (new angle), step 8: Broadly re-taught the effect of fixed tilt using a concrete walk-around-a-lamp analogy ('Hold a tilted pencil').
- Interactives dropped: teachingcheck: The widget is a static figure without any interactive controls, so the learner cannot operate or make the move the Fact describes. ×1.

### Confidently wrong · Explain why Earth has seasons

Broadly successfully dismantled the learner's persistent misconception that distance causes seasons through a well-targeted mountaintop contrast case. The learner fully understood the material and provided a complete, accurate explanation of how tilt, sunlight angle, and day length produce seasons.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

The teaching targeted the learner's initial misconceptions about axial rocking and distance through clear mechanical analogies and relevant transfer checks. The learner successfully synthesized fixed axial orientation, orbital motion, and thermal lag into a complete explanation.

- Nothing flagged.

### Expert · Explain why Earth has seasons

The tutor efficiently targeted the learner's single misconception regarding Earth-Sun distance through concise checks and targeted facts. The learner quickly corrected their model and provided a comprehensive final explanation.

- Nothing flagged.

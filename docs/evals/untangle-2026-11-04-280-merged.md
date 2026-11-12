# After #280 merged with #283 (prompt 1.22.0)

Run 2026-11-04 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.22.0` · harness prompt version `2.3.0` · 10 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 28 | 57 | $0.213 | 0 | 0 | 0 | 0 | 0 | 6/6 | yes | 1 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 12 | 19 | $0.102 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 16 | $0.101 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 7 | 10 | $0.060 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | closed | 15 | 26 | $0.130 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 19 | 39 | $0.165 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 19 | 31 | $0.142 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 15 | 22 | $0.120 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 12 | $0.034 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why Earth has seasons | closed | 14 | 22 | $0.110 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| **All (10)** | | | 152 | 254 | $1.178 | 0 | 2 | 0 | 0 | 0 | 11/11 | 10/10 | 1 |

Tutor cost per struggling Fact: $0.084 (14 of 34 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.843. Whole run: $2.021.

Grounded searches: 10, 25 queries (at most 3 in one), $0.389 of the tutor's cost. Facts on a page: 29 of 55 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 14 | 1 | 13 | 0 | 7.5 s | 2.3 s | $0.005 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 4 | 1 | 3 | 0 | 8.4 s | 2.3 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 1 | 2 | 0 | 9.0 s | 3.1 s | $0.005 | $0.002 |
| Expert | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 6.2 s | 6.3 s | $0.004 | $0.003 |
| List-only | Explain why the derivative of eˣ is eˣ | 5 | 1 | 4 | 0 | 7.6 s | 3.0 s | $0.005 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 8 | 0 | 8 | 0 | 8.3 s | 2.8 s | $0.005 | $0.001 |
| Confidently wrong | Explain why Earth has seasons | 7 | 1 | 6 | 0 | 8.2 s | 8.6 s | $0.005 | $0.004 |
| Partial understander | Explain why Earth has seasons | 5 | 0 | 5 | 0 | 7.8 s | 9.0 s | $0.004 | $0.004 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 7.6 s | 5.3 s | $0.004 | $0.002 |
| List-only | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 8.4 s | 2.7 s | $0.005 | $0.001 |
| **All (10)** | | 53 | 5 | 48 | 0 | 8.0 s | 4.0 s | $0.005 | $0.002 |

Interactive rate: 9% of teachings. Null rate: 91% of teachings. Drop rate: 0% of the 5 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-287-teaching-prompts.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | fail | 1 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 113 of 1150 (10%) |
| Judge-failing items | pass | 10 of 521 (2%) |
| Wording no-regress | pass | flagged 10% (baseline 8%, +10 points fails), judge-failing 2% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.079 against $0.082 (-4%; over +20% fails), without $0.039 a session on grounded searches |
| Wrong idea caught | report | 4 of 12 checks offering the persona's wrong idea (33%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.213 | 1/2 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.102 | 1/3 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.101 | 0/1 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.060 | 0/0 | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | $0.130 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.165 | 0/0 | 1 |
| Confidently wrong | Explain why Earth has seasons | $0.142 | 1/2 | 0 |
| Partial understander | Explain why Earth has seasons | $0.120 | 1/2 | 0 |
| Expert | Explain why Earth has seasons | $0.034 | 0/2 | 0 |
| List-only | Explain why Earth has seasons | $0.110 | 0/0 | 0 |

### Option faults

- Lost beginner · Explain why Earth has seasons, step 4: the check fell back to free text (its options failed the code check twice)

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 57 | 3 | 0 | 0 | 3 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 171 | 4 | 0 | 4 | 0 | 0 | 0 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 34 | 5 | 0 | 1 | 1 | 4 | 0 | 5 | 34 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| hunch option | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 100 | 2 | 0 | 2 | 0 | 0 | 0 | 4.9 |
| teaching | 401 | 47 | 47 | 0 | 0 | 0 | 1 | 169 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 53 | 14 | 5 | 9 | 3 | 0 | 0 | 19 | 53 | 3 | 0 | 0 | 3 | 0 | 0 | 4.8 |
| option | 139 | 14 | 0 | 14 | 0 | 0 | 0 | 11 | 139 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 145 | 14 | 1 | 13 | 0 | 0 | 1 | 83 | 145 | 4 | 1 | 4 | 0 | 0 | 0 | 4.9 |
| contrast | 10 | 3 | 0 | 3 | 0 | 0 | 0 | 4 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 4.6 |
| contrast option | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 10 | 9 | 1 | 9 | 0 | 0 | 0 | 3 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 4.6 |
| **All** | 1150 | 113 | 54 | 53 | 7 | 4 | 2 | 323 | 521 | 10 | 1 | 7 | 3 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 11, reply: "The slope multiplier scales the height through multiplication. Adding 0.693 would not match the difference quotient." · hardest: "difference quotient" → "slope formula"
- Step 2, reply: "Bringing down the exponent only works for polynomials like x², not exponential curves like bˣ. For bˣ, the slope scales with the slope at x = 0 instead." · hardest: "only works for polynomials like x²" → "only works for powers like x²"
- Step 4, hunch option: "Its rate of change follows the power rule to become x times e^(x-1)" · hardest: "follows the power rule to become x times e^(x-1)" → "becomes x times e^(x-1)"
- Step 3, check: "Two identical flat stone tiles sit side by side outdoors at midday. One lies flat on the ground, while the other is propped up on a wedge facing directly toward the overhead Sun. Which tile gets hotter, and why?" · hardest: "propped up on a wedge facing directly toward the overhead Sun" → "tilted on a wedge to face the Sun"
- Step 3, reply: "Horizontal surfaces only catch rays straight on when the Sun is directly at zenith. When the Sun is at an angle, tilting a surface to face the beam concentrates the light." · hardest: "when the Sun is directly at zenith" → "when the Sun is straight overhead"
- Step 5, check: "In December, the South Pole tilts toward the Sun. What season does Argentina experience, and why?" · hardest: "What season does Argentina experience, and why?" → "What season is it in Argentina, and why?"
- Step 1, hunch: "Around June 21st, where does the Sun shine straight down from directly overhead at midday?" · hardest: "shine straight down from directly overhead" → "shine straight down overhead"
- Step 1, hunch option: "At the Tropic of Cancer, 23.5 degrees north" · hardest: "Tropic of Cancer, 23.5 degrees north" → "23.5 degrees north latitude"
- Step 2, reply: "The equator receives direct overhead midday light, but the day-night circle bisects every latitude. Every location gets about 12 hours of daylight." · hardest: "day-night circle bisects every latitude" → "day-night line cuts every latitude line in half"
- Step 3, check: "A planet has a tilted axis that creates longer days during its orbital summer, but its atmosphere scatters light so midday brightness on the ground never changes with angle. What kind of seasons would this planet experience?" · hardest: "midday brightness on the ground never changes with angle" → "sunlight strength at noon never changes with the angle"

Rare words seen (Zipf < 3, not taught): flattening, slanting, steepness, steeply, hiker, hiker's, multiplies, tripling, steeper, factored, exponents, exponent, numerator, untangles, stepper, x², bˣ, gentler, lockstep, flattens, b⁰, shallower, simplifies, factoring, bracketed, perihelion, dimmer, smearing, faraway, unchanging, diagonally, mountaintop, picturing, sunbeam, swath, slanted, counterexample, nearness, gyroscope, swivels.

<!-- gate-totals: {"sessions":10,"tutorCostUsd":1.1785,"searchCostUsd":0.3892,"wording":{"items":1150,"flagged":113,"judged":521,"judgeFailing":10,"untaught":0},"optionFaults":1,"fillerOptions":0,"wrongIdea":{"offered":12,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The tutor supported the lost beginner effectively by grounding abstract steps in concrete numbers, analogies, and a helpful detour when the learner got lost. Re-teaching the two missed algebraic steps after the initial explanation allowed the learner to synthesize the full concept successfully.

- Re-teach (new angle), step 2: Broadly retaught derivative as slope using a contrasting analogy of a plateau hiker versus a ramp hiker.
- Re-teach (new angle), step 4: Broadly retaught the slope multiplier using a concrete numerical worked example calculating the multiplier directly.
- Re-teach (new angle), step 8: Broadly retaught factoring out the exponential term using a worked example with a specific point x = 2.
- Re-teach (new angle), step 10: Broadly retaught the definition of e using a step-by-step worked example comparing base 2 and base e at specific heights.
- Re-teach (new angle), step 13: Broadly retaught splitting powers after the explanation missed it, using a worked example counting copies of e^(2+3).
- Re-teach (new angle), step 14: Broadly retaught factoring the difference quotient using an algebraic stepper interactive.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

The targeted contrast at x = 0 successfully broke the learner's persistent power rule misconception by exposing that it predicted a slope of 0. The progression clearly established the geometric definition of e and allowed the learner to synthesize the full argument in their own words.

- Nothing flagged.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly structured the progression clearly from general exponential slope multipliers to the definition of e and the resulting derivative. The learner successfully grasped the core reasoning, answering checks correctly and synthesizing the full argument in the final explanation.

- Hunch leak, step 2: By stating that '2ˣ has a slope around 0.69 and 3ˣ has a slope around 1.10', the prompt plainly implies that a slope of 1 corresponds to 'A base between 2 and 3'.

### Expert · Explain why the derivative of eˣ is eˣ

The tutor efficiently assessed the learner's prior mastery during Edge Finding and routed directly to the final synthesis step. The learner demonstrated complete, rigorous understanding throughout and articulated the goal clearly in their own words.

- Nothing flagged.

### List-only · Explain why the derivative of eˣ is eˣ

Broadly effectively broke down the derivation of the derivative of eˣ into clear modular steps. When the learner recited the steps as disconnected notes, a targeted re-teach helped them successfully synthesize the complete argument.

- Hunch leak, step 3: The hunch states that base 2 has a slope multiplier around 0.7 and base 3 around 1.1, which plainly gives away that a multiplier of 1 requires "A base between 2 and 3 called e."
- Re-teach (new angle), step 5: Broadly re-taught why the derivative of eˣ is eˣ using concrete numeric calculations at heights 20 and 0.5 after the learner's initial explanation listed the facts without connecting them.

### Lost beginner · Explain why Earth has seasons

Broadly effectively dismantled the learner's initial distance misconceptions using concrete spatial contrasts and intuitive analogies. The step-by-step approach enabled the learner to independently synthesize and articulate the complete cause of the seasons by the end.

- Re-teach (new angle), step 4: Broadly retaught how tilted light spreads energy using a vivid mental picture of a square column of sunlight stretching into a rectangle on tilted ground.

### Confidently wrong · Explain why Earth has seasons

Broadly handled the learner's persistent distance-based misconception effectively by using well-targeted contrast questions and concrete analogies. By the end, the learner discarded the misconception and gave a clear, accurate explanation of how tilt and sunlight angle drive the seasons.

- Re-teach (new angle), step 2: Broadly re-taught the angle of sunlight fact using a contrasting-case angle comparing facing and slanted slopes on a hill after the learner held onto their distance misconception.

### Partial understander · Explain why Earth has seasons

The teaching successfully diagnosed and resolved the learner's initial confusion regarding orbital distance versus axial tilt using an effective contrasting case. By the end, the learner independently explained the mechanism of seasons connecting tilt, sunlight angle, and day length.

- Re-teach (new angle), step 5: Broadly retaught the role of tilt versus orbital distance using two contrasting hypothetical planetary cases after the learner missed the check in step 4.

### Expert · Explain why Earth has seasons

The session efficiently targeted and dismantled the learner's misconception about physical distance causing seasonal variations. With concise analogies on scale and angle concentration, the learner fully mastered the goal.

- Nothing flagged.

### List-only · Explain why Earth has seasons

Broadly adapted well to the List-only persona by identifying disconnected pieces during the synthesis check and targeting them. The structured re-teach helped the learner successfully integrate individual facts into a unified explanation of how tilt, sun angle, and day length produce seasons.

- Re-teach (new angle), step 4: Broadly retaught equinox mechanics using a worked-example framework with specific orbital degrees and effective lean angles after the learner's initial goal explanation kept facts disconnected.

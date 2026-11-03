# Before #287 (master, prompt 1.16.0)

Run 2026-11-03 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.16.0` · harness prompt version `2.1.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 24 | 41 | $0.112 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 20 | 34 | $0.099 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 11 | 15 | $0.050 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 9 | 11 | $0.030 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | error | 0 | 44 | $0.142 | 0 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 13 | 15 | $0.041 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 10 | 11 | $0.029 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 11 | $0.032 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 98 | 182 | $0.536 | 0 | 2 | 0 | 0 | 0 | 1/1 | 7/7 | 1 |

Tutor cost per struggling Fact: $0.067 (8 of 22 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.527. Whole run: $1.063.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 10 | 1 | 9 | 0 | 8.4 s | 3.2 s | $0.005 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 8 | 0 | 7 | 1 | 9.6 s | 4.3 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 8.4 s | 6.0 s | $0.005 | $0.002 |
| Expert | Explain why the derivative of eˣ is eˣ | 2 | 1 | 1 | 0 | 8.1 s | 5.3 s | $0.005 | $0.002 |
| Lost beginner | Explain why Earth has seasons | 0 | 0 | 0 | 0 | 8.6 s | 6.0 s | $0.005 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 8.5 s | 4.1 s | $0.005 | $0.001 |
| Partial understander | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 7.9 s | 3.2 s | $0.004 | $0.001 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 9.2 s | 4.7 s | $0.005 | $0.002 |
| **All (8)** | | 30 | 2 | 27 | 1 | 8.7 s | 4.8 s | $0.005 | $0.001 |

Interactive rate: 7% of teachings. Null rate: 90% of teachings. Drop rate: 33% of the 3 interactives the tutor gave (teachingcheck: The readout for the ratio is hard-coded as ln(2) rather than computed from an independently shown slope and height, making it circular rather than showing the Fact. ×1).

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 44 of 668 (7%) |
| Judge-failing items | pass | 5 of 309 (2%) |
| Wording no-regress | pass | flagged 7% (baseline 9%, +10 points fails), judge-failing 2% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.067 against $0.073 (-8%; over +20% fails) |
| Wrong idea caught | report | 4 of 8 checks offering the persona's wrong idea (50%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.112 | 1/1 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.099 | 2/5 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.050 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.030 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.142 | – | – |
| Confidently wrong | Explain why Earth has seasons | $0.041 | 1/2 | 0 |
| Partial understander | Explain why Earth has seasons | $0.029 | 0/0 | 0 |
| Expert | Explain why Earth has seasons | $0.032 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 38 | 2 | 1 | 0 | 0 | 1 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 114 | 2 | 0 | 2 | 0 | 0 | 0 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 64 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 64 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| teaching | 207 | 10 | 10 | 0 | 0 | 0 | 0 | 80 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 30 | 7 | 1 | 3 | 4 | 0 | 0 | 15 | 30 | 4 | 0 | 1 | 3 | 0 | 0 | 4.7 |
| option | 74 | 8 | 0 | 8 | 0 | 0 | 0 | 8 | 74 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 79 | 8 | 3 | 5 | 0 | 0 | 0 | 43 | 79 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| contrast | 8 | 2 | 0 | 0 | 0 | 2 | 0 | 2 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast option | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 8 | 5 | 0 | 5 | 0 | 0 | 0 | 7 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 668 | 44 | 15 | 23 | 4 | 3 | 0 | 177 | 309 | 5 | 0 | 2 | 3 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 2, check: "differentiated" in "Which of these functions can be differentiated using the power rule?"

### Judge fails, first few

- Step 6, check: "Suppose you look at the curves 2ˣ and 7ˣ at the point where both have a height of 8. Which curve has the larger slope there, and why?" · hardest: "Which curve has the larger slope there, and why?" → "Which curve is steeper there, and why?"
- Step 10, check: "Say the curve eˣ reaches a height of 12 at a new spot. What is the derivative there, and why?" · hardest: "What is the derivative there, and why?" → "What is the derivative there, and why?"
- Step 2, check: "Which of these functions can be differentiated using the power rule?" · hardest: "differentiated using the power rule" → "handled by the power rule"
- Step 3, reply: "The peak and valley sit at practically the same latitude, so sunlight strikes them from the same angle." · hardest: "practically the same latitude" → "almost the exact same spot on Earth"
- Step 1, check: "Imagine Earth's axis straightened completely upright, so every place received exactly 12 hours of light every day with sun angles that never changed. What would happen to the seasons?" · hardest: "sun angles that never changed" → "sunlight hitting at unchanged angles"

Rare words seen (Zipf < 3, not taught): steepness, steeply, steeper, flattens, multiplies, tripling, eˣ, subtracting, gentler, simplifies, unpredictably, bˣ, exponent, proportionality, swivels, thickest, lengthens, smearing, midwinter, mountaintop, hundredth, shallower, sunlit, denser, gyroscope, swivel, identically, radiated.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.5356,"wording":{"items":668,"flagged":44,"judged":309,"judgeFailing":5,"untaught":1},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":8,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Effective contrast questions helped resolve misconceptions after initial errors on each fact. The learner gained a solid conceptual understanding and clearly explained why the derivative of eˣ is eˣ in their own words.

- Hunch leak, step 7: The question states that base 2 is less than 1 and base 3 is greater than 1, making 'A base between 2 and 3' the only logical choice.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly successfully dismantled the learner's entrenched power-rule misconception by detouring to show the contradiction of predicting a slope of zero at x = 0. The subsequent worked-example re-teach solidified the concept of a constant slope multiplier, allowing the learner to clearly explain why the derivative of eˣ is eˣ.

- Re-teach (new angle), step 5: Broadly re-taught the constant slope multiplier for exponentials using a concrete worked-example calculating slopes at x = 0 and x = 3 on 2^x.
- Interactives dropped: teachingcheck: The readout for the ratio is hard-coded as ln(2) rather than computed from an independently shown slope and height, making it circular rather than showing the Fact. ×1.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly sequenced the concepts logically from constant height-to-slope ratios to the definition of base e. The learner followed each step cleanly and was able to articulate the complete explanation in their own words.

- Hunch leak, step 2: Broadly states that base 2 has a multiplier around 0.69 and base 3 has 1.10, which plainly implies that a multiplier of 1 corresponds to a base between 2 and 3.

### Expert · Explain why the derivative of eˣ is eˣ

The session successfully targeted and resolved the expert's single misconception regarding why exponential functions equal their own derivatives. The direct questioning and clean route allowed the learner to demonstrate thorough understanding without unnecessary friction.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Not graded: harness check-reply call: Failed after 3 attempts. Last error: AI_APICallError: Cannot connect to API: The socket connection was closed unexpectedly. For more information, pass `verbose: true` in the second argument to fetch().

### Confidently wrong · Explain why Earth has seasons

Broadly successfully broke the learner's persistent misconception that physical proximity causes seasons by using an effective mountain-elevation contrast. The learner demonstrated solid conceptual understanding in the fresh check and provided a complete, accurate final synthesis in their own words.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly effectively diagnosed the learner's misconception about axial movement during edge finding and addressed it across two concise steps. The learner grasped the spatial reasoning and delivered a complete explanation of the seasons in their own words.

- Nothing flagged.

### Expert · Explain why Earth has seasons

The teaching effectively cleared the expert learner's residual misconception about physical distance by directly addressing it in the heating cycle step. The learner demonstrated complete, rigorous understanding in their final explanation.

- Nothing flagged.

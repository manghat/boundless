# Control for #307: master fa5af66, full default run

Run 2026-11-09 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.22.1` · harness prompt version `2.3.0` · 10 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 22 | 43 | $0.163 | 0 | 0 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 18 | 28 | $0.131 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 15 | $0.094 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 7 | 10 | $0.074 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | closed | 11 | 18 | $0.100 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 16 | 27 | $0.134 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 14 | 19 | $0.105 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 15 | 20 | $0.106 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 20 | 33 | $0.164 | 0 | 0 | 0 | 0 | 1 | 4/4 | yes | 0 |
| List-only | Explain why Earth has seasons | closed | 14 | 23 | $0.115 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| **All (10)** | | | 149 | 236 | $1.186 | 0 | 0 | 0 | 0 | 1 | 10/10 | 10/10 | 0 |

Tutor cost per struggling Fact: $0.099 (12 of 32 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.783. Whole run: $1.969.

Grounded searches: 10, 29 queries (at most 3 in one), $0.449 of the tutor's cost. Facts on a page: 27 of 51 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 10 | 2 | 8 | 0 | 8.1 s | 3.0 s | $0.005 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 6 | 0 | 6 | 0 | 7.4 s | 3.4 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 6.3 s | 6.2 s | $0.004 | $0.002 |
| Expert | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 6.6 s | 4.8 s | $0.004 | $0.002 |
| List-only | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 25.8 s | 2.4 s | $0.005 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 6 | 0 | 6 | 0 | 8.1 s | 45.1 s | $0.005 | $0.005 |
| Confidently wrong | Explain why Earth has seasons | 4 | 1 | 3 | 0 | 8.8 s | 3.3 s | $0.006 | $0.002 |
| Partial understander | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 7.3 s | 5.6 s | $0.004 | $0.002 |
| Expert | Explain why Earth has seasons | 8 | 1 | 6 | 1 | 8.8 s | 6.4 s | $0.005 | $0.003 |
| List-only | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 8.3 s | 3.9 s | $0.005 | $0.002 |
| **All (10)** | | 49 | 4 | 44 | 1 | 9.8 s | 6.8 s | $0.005 | $0.002 |

Interactive rate: 8% of teachings. Null rate: 90% of teachings. Drop rate: 20% of the 5 interactives the tutor gave (checks: param d ("Distance to Sun") changes nothing; drop it, or name it as the contrast ×1).

## Gate

Against no baseline. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | report | 0 wrong options read as standing for no real wrong idea; no count in the baseline |
| Script-flagged items | pass | 93 of 1079 (9%) |
| Judge-failing items | pass | 7 of 487 (1%) |
| Wording no-regress | report | no wording counts in the baseline: this run records them |
| Spend per session | report | $0.074, without $0.045 a session on grounded searches; no baseline to compare |
| Wrong idea caught | report | 4 of 10 checks offering the persona's wrong idea (40%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.163 | 1/2 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.131 | 1/3 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.094 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.074 | 0/0 | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | $0.100 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.134 | 0/1 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.105 | 1/1 | 0 |
| Partial understander | Explain why Earth has seasons | $0.106 | 0/1 | 0 |
| Expert | Explain why Earth has seasons | $0.164 | 1/2 | 0 |
| List-only | Explain why Earth has seasons | $0.115 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 58 | 3 | 0 | 0 | 1 | 1 | 1 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 174 | 1 | 0 | 1 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 32 | 7 | 2 | 0 | 2 | 3 | 0 | 9 | 32 | 3 | 0 | 3 | 0 | 1 | 0 | 4.7 |
| hunch option | 88 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 88 | 2 | 0 | 2 | 0 | 1 | 0 | 4.9 |
| teaching | 360 | 43 | 43 | 0 | 0 | 0 | 0 | 101 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 49 | 6 | 1 | 2 | 1 | 2 | 0 | 17 | 49 | 1 | 0 | 0 | 1 | 0 | 0 | 4.7 |
| option | 132 | 12 | 0 | 12 | 0 | 0 | 0 | 8 | 132 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 136 | 11 | 3 | 10 | 0 | 0 | 0 | 63 | 136 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| contrast | 10 | 3 | 0 | 2 | 0 | 1 | 0 | 5 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| contrast option | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 10 | 7 | 0 | 7 | 0 | 0 | 0 | 3 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 1079 | 93 | 49 | 34 | 4 | 7 | 1 | 233 | 487 | 7 | 0 | 6 | 1 | 2 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 9, hunch: "How does the slope of eˣ at any point compare to the function's value there?" · hardest: "compare to the function's value there" → "compare to its height there"
- Step 9, hunch option: "It equals the function's value" · hardest: "function's value" → "height"
- Step 10, check: "At a point where the curve y = eˣ reaches a height of 50, what is its slope and why?" · hardest: "what is its slope and why?" → "what is its slope?"
- Step 5, hunch: "At what point on the curve b^x does the slope equal the multiplier c itself?" · hardest: "the multiplier c itself" → "the slope multiplier"
- Step 1, hunch: "When you factor b^x out of the limit for the derivative, what remains multiplying b^x?" · hardest: "factor b^x out of the limit for the derivative" → "pull b^x out of the derivative formula"
- Step 1, hunch option: "The step size h" · hardest: "The step size h" → "The small step h"
- Step 1, reply: "Tilt points sideways at an equinox, not a solstice. Here, the north leans directly away." · hardest: "Tilt points sideways at an equinox" → "Earth tilts sideways at an equinox"

Rare words seen (Zipf < 3, not taught): steepness, bˣ, exponent, picturing, speedometer, altimeter, hiker, mountaintop, underfoot, steeper, tripling, multiplies, b⁰, proportionally, shallower, e², eˣ, factoring, factored, numerator, unchanging, squaring, steeply, quotient, slanted, blistering, dimmer, swivels, slanting, radiates, eraser, overpowers, sunlit, subtracting, hundredth, ellipse, readout, shrank, thickens, steepest.

<!-- gate-totals: {"sessions":10,"tutorCostUsd":1.1861,"searchCostUsd":0.4489,"wording":{"items":1079,"flagged":93,"judged":487,"judgeFailing":7,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":10,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly effectively supported a lost beginner by pivoting to intuitive analogies, concrete numerical examples, and contrasting cases whenever checks were missed. By the end, the learner built a clear conceptual understanding and explained why the derivative of eˣ is eˣ in their own words.

- Re-teach (new angle), step 2: Broadly re-taught derivative as slope using the analogy of a car's altimeter versus its speedometer.
- Re-teach (new angle), step 6: Broadly re-taught exponential slope proportionality using a concrete worked example with numbers on 2ˣ.
- Re-teach (new angle), step 8: Broadly re-taught the definition of base e using contrasting cases comparing 2ˣ and 3ˣ.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

The teaching effectively dismantled the learner's persistent power-rule misconception by directly contrasting power functions with exponential functions. Consequently, the learner achieved a clear conceptual understanding of why the derivative of eˣ is eˣ.

- Re-teach (new angle), step 4: Broadly re-taught that the slope multiplier is constant by contrasting a power curve like x^3 with an exponential curve like 3^x.

### Partial understander · Explain why the derivative of eˣ is eˣ

The session guided the learner effectively through the relationship between exponential height, slope multipliers, and the definition of e. The learner succeeded on every check and provided a clear, complete explanation of the goal in their own words.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The tutor efficiently assessed the expert learner's prior knowledge during edge finding and skipped directly to the final concept. The learner demonstrated mastery throughout and gave a thorough explanation of the goal.

- Nothing flagged.

### List-only · Explain why the derivative of eˣ is eˣ

Broadly effectively skipped the learner's known edge and guided them step-by-step through how exponential derivatives scale with height. The learner successfully connected each concept and delivered a clear, complete explanation of why the derivative of eˣ is eˣ.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

The structured contrast questions effectively broke the learner's initial misconceptions about distance and tilt. Concrete examples like the flashlight angle helped the beginner build strong intuition, leading to a complete final explanation in their own words.

- Nothing flagged.

### Confidently wrong · Explain why Earth has seasons

Broadly successfully broke the learner's persistent distance misconception using the contrast of Northern Hemisphere winter occurring when Earth is closest to the Sun in January. The subsequent steps on light angle and tilt allowed the learner to synthesize the concepts and explain the season mechanism accurately.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly appropriately guided the learner through the geometric mechanics of Earth's tilt and addressed common misconceptions about orbital distance. When the learner omitted the tilt-versus-distance comparison in the initial synthesis, Broadly effectively re-taught the concept using quantitative data to solidify complete understanding.

- Re-teach (new angle), step 4: Broadly re-taught orbital distance versus axial tilt using a worked numerical example comparing solar distance percentages to solar angles in London.

### Expert · Explain why Earth has seasons

Broadly successfully caught and dismantled the learner's blind spot regarding orbital distance through a numerical contrast and targeted follow-up steps. By the end, the expert learner demonstrated comprehensive understanding of axial tilt, solar concentration, and seasonal markers.

- Interactive wrong/leaks, step 5: The interactive offsets the Sun to cx=210 against an orbit centered at cx=200, which visually places Earth farthest from the Sun at m=1 (January) and closest at m=7 (July), contradicting both the readout and the teaching.
- Re-teach (new angle), step 5: Broadly retaught Earth's January perihelion using an interactive figure after the learner's explanation reopened orbital distance.
- Re-teach (new angle), step 6: Broadly retaught that opposite seasons disprove distance causing seasons by framing the thought experiment of both hemispheres heating simultaneously.
- Re-teach (new angle), step 7: Broadly retaught solstices using a worked numerical example calculating the 23.5-degree axial tilt alignment.
- Re-teach (new angle), step 8: Broadly retaught equinox daylight balance using a worked example calculating daylight hours along a 45-degree latitude circle.
- Interactives dropped: checks: param d ("Distance to Sun") changes nothing; drop it, or name it as the contrast ×1.

### List-only · Explain why Earth has seasons

Broadly successfully identified gaps in synthesis when the list-only learner presented unconnected facts, reopening and reteaching the key relationships. This enabled the learner to deliver a fully integrated explanation of the seasonal mechanism.

- Re-teach (new angle), step 4: Broadly retaught equinox daylight balance using a worked example with rotational degrees and hourly spin rates after reopening it from the initial explanation.

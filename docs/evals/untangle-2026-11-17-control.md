# Untangle control on master (1.22.1), same day as 1.24.0

Run 2026-11-17 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.22.1` · harness prompt version `2.3.0` · 10 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 25 | 50 | $0.211 | 0 | 0 | 0 | 0 | 0 | 5/5 | yes | 1 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 13 | 20 | $0.103 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 16 | $0.093 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 13 | 19 | $0.104 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | closed | 11 | 16 | $0.088 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 18 | 36 | $0.174 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 12 | 17 | $0.097 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 15 | 21 | $0.110 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 12 | 16 | $0.089 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| List-only | Explain why Earth has seasons | closed | 13 | 17 | $0.096 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| **All (10)** | | | 144 | 228 | $1.165 | 0 | 0 | 2 | 0 | 0 | 11/11 | 10/10 | 1 |

Tutor cost per struggling Fact: $0.083 (14 of 32 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.751. Whole run: $1.916.

Grounded searches: 10, 29 queries (at most 3 in one), $0.448 of the tutor's cost. Facts on a page: 29 of 59 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 12 | 2 | 10 | 0 | 8.3 s | 4.2 s | $0.005 | $0.002 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 4 | 0 | 4 | 0 | 8.6 s | 4.3 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 9.1 s | 3.5 s | $0.004 | $0.001 |
| Expert | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 8.0 s | 5.0 s | $0.005 | $0.001 |
| List-only | Explain why the derivative of eˣ is eˣ | 3 | 1 | 2 | 0 | 27.1 s | 3.0 s | $0.005 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 8 | 0 | 8 | 0 | 7.3 s | 11.0 s | $0.004 | $0.005 |
| Confidently wrong | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 9.2 s | 16.0 s | $0.005 | $0.006 |
| Partial understander | Explain why Earth has seasons | 5 | 0 | 5 | 0 | 7.2 s | 3.5 s | $0.005 | $0.002 |
| Expert | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 6.6 s | 2.2 s | $0.004 | $0.001 |
| List-only | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 7.5 s | 2.3 s | $0.005 | $0.001 |
| **All (10)** | | 47 | 3 | 44 | 0 | 9.2 s | 5.6 s | $0.005 | $0.002 |

Interactive rate: 6% of teachings. Null rate: 94% of teachings. Drop rate: 0% of the 3 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 2 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | fail | 106 of 1052 (10%), over the 10% floor |
| Judge-failing items | pass | 9 of 451 (2%) |
| Wording no-regress | pass | flagged 10% (baseline 9%, +10 points fails), judge-failing 2% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.072 against $0.073 (-1%; over +20% fails), without $0.045 a session on grounded searches |
| Wrong idea caught | report | 2 of 10 checks offering the persona's wrong idea (20%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.211 | 1/2 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.103 | 1/3 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.093 | 0/1 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.104 | 0/0 | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | $0.088 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.174 | 0/2 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.097 | 0/1 | 0 |
| Partial understander | Explain why Earth has seasons | $0.110 | 0/0 | 0 |
| Expert | Explain why Earth has seasons | $0.089 | 0/1 | 0 |
| List-only | Explain why Earth has seasons | $0.096 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 57 | 3 | 0 | 0 | 0 | 3 | 0 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 171 | 1 | 0 | 1 | 0 | 0 | 0 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 32 | 5 | 0 | 0 | 1 | 4 | 0 | 12 | 32 | 2 | 0 | 2 | 0 | 0 | 0 | 4.8 |
| hunch option | 90 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 90 | 3 | 0 | 3 | 0 | 0 | 0 | 4.9 |
| teaching | 373 | 50 | 50 | 0 | 0 | 0 | 0 | 179 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 47 | 11 | 2 | 8 | 0 | 1 | 0 | 17 | 47 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| option | 127 | 20 | 0 | 20 | 0 | 0 | 0 | 13 | 127 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 130 | 11 | 5 | 8 | 0 | 0 | 0 | 96 | 130 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| contrast | 5 | 3 | 1 | 2 | 1 | 1 | 0 | 4 | 5 | 1 | 0 | 1 | 0 | 0 | 0 | 4.2 |
| contrast option | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| fix | 5 | 2 | 0 | 2 | 0 | 0 | 0 | 2 | 5 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| **All** | 1052 | 106 | 58 | 41 | 2 | 9 | 0 | 355 | 451 | 9 | 0 | 9 | 0 | 0 | 0 | 4.8 |

### Untaught terms in checks and options

- Lost beginner · Explain why the derivative of eˣ is eˣ, step 1, contrast: "origin" in "A straight line passes right through the origin at (0, 0) with a slope of 5. What is the derivative of the line at that point?"
- Lost beginner · Explain why the derivative of eˣ is eˣ, step 1, contrast option: "origin" in "1, because any line through the origin starts with a slope of 1"

### Judge fails, first few

- Step 1, contrast: "A straight line passes right through the origin at (0, 0) with a slope of 5. What is the derivative of the line at that point?" · hardest: "passes right through the origin at (0, 0)" → "crosses the center at (0, 0)"
- Step 1, contrast option: "1, because any line through the origin starts with a slope of 1" · hardest: "any line through the origin starts with a slope of 1" → "lines crossing (0,0) have slope 1"
- Step 1, fix: "At the origin, the height of the line is 0, but its steepness is 5. The derivative measures that steepness, not the height." · hardest: "At the origin, the height of the line is 0" → "At (0, 0), the line height is 0"
- Step 1, hunch: "When you write the rise-over-run formula for bˣ and factor out bˣ, where does bˣ end up?" · hardest: "factor out bˣ, where does bˣ end up?" → "pull out bˣ, where does it go?"
- Step 1, hunch option: "Completely outside the limit as a multiplier" · hardest: "Completely outside the limit as a multiplier" → "Outside the limit multiplying the rest"
- Step 1, hunch option: "Subtracted from the whole limit" · hardest: "Subtracted from the whole limit" → "Subtracted from the entire limit"
- Step 4, hunch: "When is Earth at its closest distance to the Sun during the year?" · hardest: "During both equinoxes" → "In spring and autumn"
- Step 4, hunch option: "During both equinoxes" · hardest: "During both equinoxes" → "During spring and fall"
- Step 1, reply: "That describes the equinoxes, which happen a quarter of an orbit away. At both solstices, the axis aligns directly along the Earth-Sun line." · hardest: "happen a quarter of an orbit away" → "happen three months later"

Rare words seen (Zipf < 3, not taught): steepness, exponent, picturing, mountaintop, steeply, steeper, subtracting, flattens, flatten, x², speedometer, multiplies, e³, e⁴, factoring, bracketed, generalize, multiplicative, tripling, x³, factored, quadrupled, quadrupling, shallower, quotient, bʰ, e⁵, eˣ, subtracted, gentler, b⁰, numerator, h⁴, e², lopsided, sunbeam, radiates, slanted, hundredth, sunlit.

<!-- gate-totals: {"sessions":10,"tutorCostUsd":1.1651,"searchCostUsd":0.4479,"wording":{"items":1052,"flagged":106,"judged":451,"judgeFailing":9,"untaught":2},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":10,"caught":2}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The tutor effectively supported a lost beginner by detouring to foundational slope concepts and shifting to concrete worked examples whenever symbolic explanations failed. This enabled the learner to thoroughly understand the derivation and explain the goal in their own words.

- Re-teach (new angle), step 2: Broadly re-taught that derivative measures steepness rather than height using a contrasting case of two people at 3,000 feet.
- Re-teach (new angle), step 7: Broadly re-taught the shrinking step concept using a worked numerical example on y = x².
- Re-teach (new angle), step 8: Broadly re-taught the exponential slope scaling rule using a worked example with numbers on 2ˣ at x = 0 and x = 3.
- Re-teach (new angle), step 10: Broadly re-taught why base e is chosen using a worked example contrasting base 2, base 3, and base e.
- Re-teach (new angle), step 12: Broadly re-taught that the derivative of eˣ is eˣ using a worked example evaluating points at x = 0, 2, and 5.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly handled the learner's stubborn power-rule misconception well by using an effective contrast between variable bases and variable exponents. The learner successfully abandoned the wrong idea and produced an accurate, comprehensive final explanation of why the derivative of eˣ is eˣ.

- Re-teach (new angle), step 3: Broadly re-taught why an exponential curve's slope scales with its height by contrasting variable-base power curves (x³) with variable-exponent curves (3ˣ).

### Partial understander · Explain why the derivative of eˣ is eˣ

The progression effectively broke down the derivation of the exponential derivative from the general base multiplier to the special choice of e. By the end, the learner was able to clearly explain the full reasoning in their own words.

- Echo accepted, step 2: The check asking where e sits could be passed simply by matching the teaching's verbatim statement that 'Between 2 and 3 sits a single number near 2.718' without reasoning about the slopes.

### Expert · Explain why the derivative of eˣ is eˣ

The session moved efficiently through the limit derivation for an expert learner, accurately catching their underlying misconception about the definition of e during the goal explanation. Broadly cleanly retargeted the natural base concept and confirmed complete understanding on the second explanation.

- Nothing flagged.

### List-only · Explain why the derivative of eˣ is eˣ

Broadly effectively detected that the learner held isolated facts without connecting the intercept slope to the derivative everywhere. By reopening and teaching that connecting step, Broadly enabled the learner to synthesize the full chain of reasoning.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

The teaching effectively guided a lost beginner by using concrete analogies, real numbers, and targeted contrast questions whenever misconceptions arose. As a result, the learner successfully synthesized all key concepts into a clear, accurate explanation of Earth's seasons.

- Re-teach (new angle), step 2: Broadly re-taught the fact with a worked example using specific orbital distance measurements (147 million vs 152 million kilometers).
- Re-teach (new angle), step 8: Broadly re-taught the fact using the contrasting case of winter in Canada versus summer on the beach in Australia in December.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's persistent misconception that seasonal warming is caused by physical distance to the Sun. Through concrete numerical comparisons and an apt analogy, the learner abandoned their prior belief and thoroughly explained the true mechanism.

- Re-teach (new angle), step 2: Broadly re-taught the fact with a quantitative worked example and a campfire analogy, showing that tilting forward brings a hemisphere closer by only 0.003 percent ("stepping one millimeter closer to a campfire across an entire soccer field").

### Partial understander · Explain why Earth has seasons

Broadly effectively supported the learner, notably catching superficial recall in Step 2 and verifying real understanding with an analogy check. By the end of the session, the learner was able to clearly explain in their own words how axial tilt, orbital position, light angle, and day length produce the seasons.

- Echo accepted, step 1: Broadly accepted option 2 as understanding even though it merely repeated the teaching's phrasing ("exact same direction in space") and could be answered without independent reasoning.

### Expert · Explain why Earth has seasons

Broadly effectively spotted and corrected the learner's subtle misconception that tilt warms a hemisphere by moving it physically closer to the Sun. The numerical re-teach in Step 2 successfully resolved the blind spot, enabling the learner to synthesize the complete mechanism accurately.

- Re-teach (new angle), step 2: Broadly re-taught the distance Fact using a numerical worked example comparing Earth's 5,000,000 km orbital variation with the under 5,000 km shift from tilt.

### List-only · Explain why Earth has seasons

The instruction effectively met the learner at their edge and supported the list-only persona by re-opening the equinox concept with a quantitative derivation. This allowed the learner to move beyond isolated facts and fully articulate the interconnected mechanisms behind the seasons.

- Re-teach (new angle), step 3: Broadly retaught the equinox fact using a worked-example angle with degree calculations and hours per rotation ("Earth completes 1 full rotation of 360 degrees every 24 hours").

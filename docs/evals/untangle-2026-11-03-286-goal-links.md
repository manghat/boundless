# Untangle after #286 (goal connects the Facts)

Run 2026-11-03 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.17.0` · harness prompt version `2.2.0` · 10 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 19 | 37 | $0.108 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 21 | 38 | $0.104 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 14 | $0.041 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 10 | 15 | $0.044 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | closed | 11 | 20 | $0.054 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 28 | 55 | $0.153 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 1 |
| Confidently wrong | Explain why Earth has seasons | closed | 18 | 24 | $0.072 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 15 | 17 | $0.049 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 11 | $0.031 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why Earth has seasons | closed | 5 | 5 | $0.017 | 0 | 0 | 0 | 0 | 0 | 0/0 | no | 0 |
| **All (10)** | | | 150 | 236 | $0.673 | 0 | 0 | 1 | 0 | 0 | 5/5 | 9/10 | 2 |

Tutor cost per struggling Fact: $0.052 (13 of 36 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.754. Whole run: $1.427.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 8 | 1 | 7 | 0 | 9.3 s | 8.3 s | $0.004 | $0.003 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 9 | 0 | 9 | 0 | 8.5 s | 4.0 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 7.4 s | 5.1 s | $0.005 | $0.002 |
| Expert | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 10.4 s | 6.1 s | $0.004 | $0.001 |
| List-only | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 9.3 s | 3.4 s | $0.004 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 12 | 0 | 12 | 0 | 8.5 s | 5.3 s | $0.004 | $0.001 |
| Confidently wrong | Explain why Earth has seasons | 6 | 0 | 6 | 0 | 10.2 s | 10.4 s | $0.005 | $0.002 |
| Partial understander | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 7.4 s | 4.8 s | $0.004 | $0.001 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 9.9 s | 3.9 s | $0.005 | $0.001 |
| List-only | Explain why Earth has seasons | 0 | 0 | 0 | 0 | – | – | – | – |
| **All (10)** | | 50 | 1 | 49 | 0 | 8.9 s | 5.7 s | $0.004 | $0.002 |

Interactive rate: 2% of teachings. Null rate: 98% of teachings. Drop rate: 0% of the 1 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 2 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 72 of 1095 (7%) |
| Judge-failing items | pass | 10 of 530 (2%) |
| Wording no-regress | pass | flagged 7% (baseline 9%, +10 points fails), judge-failing 2% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.067 against $0.073 (-7%; over +20% fails) |
| Wrong idea caught | report | 4 of 12 checks offering the persona's wrong idea (33%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.108 | 1/2 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.104 | 1/2 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.041 | 0/1 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.044 | 0/0 | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | $0.054 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.153 | 1/2 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.072 | 1/1 | 0 |
| Partial understander | Explain why Earth has seasons | $0.049 | 0/4 | 0 |
| Expert | Explain why Earth has seasons | $0.031 | 0/0 | 0 |
| List-only | Explain why Earth has seasons | $0.017 | 0/0 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 50 | 2 | 0 | 0 | 0 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 150 | 1 | 0 | 1 | 0 | 0 | 0 | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 36 | 5 | 2 | 0 | 0 | 3 | 0 | 9 | 36 | 2 | 0 | 2 | 0 | 0 | 0 | 4.8 |
| hunch option | 108 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 108 | 2 | 0 | 2 | 0 | 0 | 0 | 4.9 |
| teaching | 365 | 33 | 32 | 0 | 0 | 0 | 1 | 123 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 50 | 7 | 2 | 1 | 5 | 1 | 0 | 18 | 50 | 3 | 0 | 2 | 1 | 0 | 0 | 4.7 |
| option | 139 | 4 | 0 | 4 | 0 | 0 | 0 | 5 | 139 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 142 | 8 | 1 | 6 | 0 | 0 | 1 | 87 | 142 | 2 | 0 | 2 | 0 | 0 | 0 | 4.8 |
| contrast | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast option | 33 | 1 | 0 | 1 | 0 | 0 | 0 | 2 | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 11 | 11 | 0 | 11 | 0 | 0 | 0 | 6 | 11 | 1 | 0 | 1 | 0 | 0 | 0 | 4.5 |
| **All** | 1095 | 72 | 37 | 24 | 5 | 6 | 2 | 277 | 530 | 10 | 0 | 9 | 1 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- List-only · Explain why the derivative of eˣ is eˣ, step 3, check: "f(x)" in "Suppose you know the height of a function f(x) at input x = 3 is 20.09, and its derivative is d/dx(f(x)) = 2 · f(x). What is the slope at x = 3?"
- Confidently wrong · Explain why Earth has seasons, step 4, check: "solar noon" in "A solar panel produces less power in the late afternoon than at solar noon on a clear day. What explains this drop in power?"

### Judge fails, first few

- Step 7, reply: "The power rule is only for curves like x^n, not exponentials like e^x. For e^x, the slope equals 1 times its current height." · hardest: "The power rule is only for curves like x^n" → "Rules for x^n don't apply to e^x"
- Step 1, fix: "Stretching a graph vertically multiplies every rise by ten while the run stays unchanged, so the steepness simply multiplies by ten. The power rule only applies when x is in the base, not when x is the exponent." · hardest: "The power rule only applies when x is in the base, not when x is the exponent." → "The power rule only works when the changing variable is at the bottom."
- Step 2, hunch: "What does the remaining fraction (bʰ - 1) / h represent geometrically as h gets tiny?" · hardest: "represent geometrically as h gets tiny" → "show on a graph as h shrinks near zero"
- Step 2, hunch option: "The slope at the y-intercept" · hardest: "slope at the y-intercept" → "slope where the curve crosses the vertical axis"
- Step 2, hunch option: "The curvature at high values of x" · hardest: "curvature at high values of x" → "how much it bends far to the right"
- Step 1, reply: "That is what the power rule would give for x⁴, not eˣ. For base e, the slope matches the height." · hardest: "what the power rule would give" → "the result of using the power rule"
- Step 2, hunch: "Given that the slope of eˣ always equals eˣ, how is that statement written in standard derivative notation?" · hardest: "standard derivative notation" → "calculus symbols for slope"
- Step 3, check: "Suppose you know the height of a function f(x) at input x = 3 is 20.09, and its derivative is d/dx(f(x)) = 2 · f(x). What is the slope at x = 3?" · hardest: "its derivative is d/dx(f(x)) = 2 · f(x)" → "its slope formula is 2 times its height"
- Step 6, check: "Imagine Earth's axis points toward a distant star. Where does Earth's axis point after completing half an orbit around the Sun, and why?" · hardest: "completing half an orbit around the Sun, and why" → "going halfway around the Sun, and why"
- Step 4, check: "A solar panel produces less power in the late afternoon than at solar noon on a clear day. What explains this drop in power?" · hardest: "at solar noon on a clear day" → "at midday on a clear day"

Rare words seen (Zipf < 3, not taught): rescales, exponent, exponents, multiplies, steepness, steeper, lockstep, quadrupling, tripling, tenfold, hundredfold, proportionally, steeply, eˣ, equaled, b⁰, factored, bʰ, numerator, geometrically, simplifies, kˣ, bˣ, e⁴, e³, x⁴, x², e², dimmer, bobbing, flagpole, gyroscope, swivel, swivels, slanted, snowmen, overpower, blistering, swelter, radiate.

<!-- gate-totals: {"sessions":10,"tutorCostUsd":0.6728,"wording":{"items":1095,"flagged":72,"judged":530,"judgeFailing":10,"untaught":2},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":12,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The structured contrast questions and concrete numerical re-teaching helped this beginner build solid intuition step by step. By the end, the learner clearly explained why the derivative of eˣ is eˣ in their own words.

- Re-teach (new angle), step 8: Broadly re-taught that the derivative of eˣ is eˣ using a worked numerical example after the learner confused the multiplier with the slope value itself.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly effectively dismantled the learner's persistent power-rule misconception via a well-placed detour before returning to exponential slope proportionality. The use of clear counterexamples and a numerical worked example enabled the learner to thoroughly explain the goal in their own words.

- Re-teach (new angle), step 5: Broadly re-taught that doubling height doubles slope using a step-by-step numerical worked example calculating rises on 2^x.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly structured the conceptual progression clearly, allowing the learner to grasp how the multiplier relates height and slope across exponential bases. By the final prompt, the learner synthesized all core elements to thoroughly explain why the derivative of eˣ is eˣ.

- Echo accepted, step 2: The check asks which base has a tangent slope of 1 at (0, 1), which could be passed simply by selecting the label "e" directly from the teaching ("The base e is chosen specifically so that its multiplier is exactly 1, meaning its slope at x = 0 is 1") without independent reasoning.

### Expert · Explain why the derivative of eˣ is eˣ

The progression was smooth and mathematically rigorous, addressing the derivative of exponential functions cleanly. The learner demonstrated complete mastery through application checks and a comprehensive final explanation.

- Nothing flagged.

### List-only · Explain why the derivative of eˣ is eˣ

Broadly identified that the learner had catalogued the concepts as disconnected facts and successfully used a numerical worked example to help them synthesize the steps. By the end, the learner clearly explained the goal and the reasoning behind each component.

- Re-teach (new angle), step 3: Broadly re-taught the derivative rule using a worked numerical example at specific points (x = 2 and x = 3) after the explanation missed connecting the notation to the slope behavior.

### Lost beginner · Explain why Earth has seasons

Broadly served the learner exceptionally well by systematically dismantling intuitive misconceptions using contrast questions, physical analogies, and concrete worked examples. By the end, the learner had overcome initial confusion about tilt and distance to explain the full mechanism of seasons in their own words.

- Re-teach (new angle), step 2: Broadly re-taught the flat orbit plane using the analogy of a tilted driver in a car on a flat track.
- Re-teach (new angle), step 12: Broadly re-taught the heating effect of tilt using a worked example with numbers calculating wattage per square meter.

### Confidently wrong · Explain why Earth has seasons

The tutor quickly dislodged the learner's strong misconception about orbital distance using an effective scale comparison during a contrast question. The progression through beam concentration and day length led to a comprehensive understanding, demonstrated by the learner's thorough final explanation.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly effectively dismantled the learner's misconceptions about distance and simultaneous global seasons through clear physical logic and well-targeted checks. By the end, the learner synthesized the role of axial tilt, sunlight concentration, and day length into an accurate explanation of the goal.

- Nothing flagged.

### Expert · Explain why Earth has seasons

The session matched the learner's existing competence cleanly, diagnosing mastery early and covering the remaining synthesis smoothly. The learner explained the full mechanism with precision at the end.

- Nothing flagged.

### List-only · Explain why Earth has seasons

Broadly skipped all instruction and closed after the learner correctly answered all edge-finding questions. Because the learner was never guided to synthesize the separate concepts into a coherent explanation, the overarching goal did not land.

- Nothing flagged.

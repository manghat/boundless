# Untangle after questions in thinking (1.24.0)

Run 2026-11-17 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.24.0` · harness prompt version `2.3.0` · 10 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 21 | 43 | $0.188 | 0 | 0 | 0 | 0 | 0 | 4/4 | yes | 1 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 16 | 33 | $0.151 | 0 | 1 | 1 | 0 | 0 | 2/2 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 15 | $0.089 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 9 | 9 | $0.086 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | closed | 11 | 12 | $0.080 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 21 | 43 | $0.180 | 0 | 0 | 0 | 0 | 0 | 4/4 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 11 | 14 | $0.092 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 11 | 15 | $0.085 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 14 | 21 | $0.125 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| List-only | Explain why Earth has seasons | closed | 18 | 25 | $0.126 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (10)** | | | 144 | 230 | $1.203 | 0 | 1 | 1 | 0 | 0 | 12/12 | 10/10 | 2 |

Tutor cost per struggling Fact: $0.093 (13 of 32 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.713. Whole run: $1.916.

Grounded searches: 12, 32 queries (at most 4 in one), $0.497 of the tutor's cost. Facts on a page: 28 of 64 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 10 | 0 | 10 | 0 | 7.5 s | 4.3 s | $0.005 | $0.002 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 6 | 0 | 6 | 0 | 7.9 s | 5.2 s | $0.005 | $0.002 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 7.5 s | 3.3 s | $0.005 | $0.001 |
| Expert | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 7.8 s | 3.1 s | $0.005 | $0.001 |
| List-only | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 7.5 s | 3.6 s | $0.005 | $0.002 |
| Lost beginner | Explain why Earth has seasons | 10 | 0 | 10 | 0 | 7.5 s | 4.5 s | $0.005 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 8.7 s | 4.3 s | $0.005 | $0.002 |
| Partial understander | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 6.8 s | 3.7 s | $0.004 | $0.001 |
| Expert | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 8.2 s | 11.0 s | $0.005 | $0.005 |
| List-only | Explain why Earth has seasons | 6 | 0 | 6 | 0 | 7.3 s | 4.9 s | $0.005 | $0.002 |
| **All (10)** | | 47 | 0 | 47 | 0 | 7.6 s | 5.0 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | fail | 2 (baseline 1; a rise fails) |
| Script-flagged items | pass | 95 of 1080 (9%) |
| Judge-failing items | pass | 3 of 468 (1%) |
| Wording no-regress | pass | flagged 9% (baseline 9%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.071 against $0.073 (-3%; over +20% fails), without $0.050 a session on grounded searches |
| Wrong idea caught | report | 4 of 8 checks offering the persona's wrong idea (50%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.188 | 0/0 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.151 | 1/2 | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.089 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.086 | 0/0 | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | $0.080 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.180 | 0/0 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.092 | 1/1 | 0 |
| Partial understander | Explain why Earth has seasons | $0.085 | 0/2 | 0 |
| Expert | Explain why Earth has seasons | $0.125 | 2/3 | 1 |
| List-only | Explain why Earth has seasons | $0.126 | 0/0 | 0 |

### Option faults

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 4: the check's option (1) stands for no real wrong idea
- Expert · Explain why Earth has seasons, step 3: the check's option (2) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 56 | 3 | 0 | 0 | 1 | 2 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 168 | 2 | 0 | 2 | 0 | 0 | 0 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 32 | 3 | 0 | 0 | 1 | 2 | 0 | 9 | 32 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| hunch option | 90 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 90 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| teaching | 388 | 34 | 33 | 0 | 0 | 0 | 1 | 115 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 47 | 16 | 6 | 10 | 3 | 1 | 0 | 16 | 47 | 1 | 0 | 1 | 0 | 0 | 0 | 4.7 |
| option | 134 | 25 | 0 | 25 | 0 | 0 | 0 | 5 | 134 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 135 | 7 | 0 | 7 | 0 | 0 | 0 | 63 | 135 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| contrast | 6 | 1 | 0 | 1 | 0 | 0 | 0 | 1 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| contrast option | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 18 | 0 | 0 | 0 | 0 | 0 | 1 | 5.0 |
| fix | 6 | 4 | 2 | 4 | 0 | 0 | 1 | 1 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 1080 | 95 | 41 | 49 | 5 | 5 | 2 | 237 | 468 | 3 | 0 | 3 | 0 | 0 | 1 | 4.8 |

### Untaught terms in checks and options

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 3, check: "differentiated" in "Which of these expressions can be differentiated using the power rule?"

### Judge fails, first few

- Step 2, reply: "That treats e^x like a polynomial using the power rule. For an exponential curve, the slope is height times 1, giving e^4." · hardest: "treats e^x like a polynomial using the power rule" → "applies the power rule to e^x"
- Step 3, check: "Which of these expressions can be differentiated using the power rule?" · hardest: "differentiated using the power rule" → "handled by the power rule"
- Step 1, hunch option: "Pointed perpendicular to the Sun" · hardest: "Pointed perpendicular to the Sun" → "Pointing straight upright"

Rare words seen (Zipf < 3, not taught): bˣ, exponent, steepness, multiplies, squaring, duplicating, steeper, b⁰, flattens, steepen, cleanest, e², b¹, shallower, aˣ, steeply, factored, exponents, eʰ, numerator, factoring, bʰ, overpower, gyroscope, flagpole, swiveling, pivoting, seesaw, slanted, gentler, smearing, sunlit, thickens, orbited, sunbeam, overrules, slanting, thousandth, equidistant, ellipse.

<!-- gate-totals: {"sessions":10,"tutorCostUsd":1.2029,"searchCostUsd":0.4969,"wording":{"items":1080,"flagged":95,"judged":468,"judgeFailing":3,"untaught":1},"optionFaults":0,"fillerOptions":2,"wrongIdea":{"offered":8,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly effectively supported the lost beginner by detouring to foundational intuition about growth rates and providing concrete numerical worked examples whenever checks were missed. This allowed the learner to build a solid geometric understanding and explain the goal clearly in their own words.

- Re-teach (new angle), step 3: Broadly retaught Exponential Growth Rate using a worked example comparing dollar yields on savings accounts with identical interest rates.
- Re-teach (new angle), step 4: Broadly retaught how exponential slope scales with height using a concrete worked example of a cell population growing over an hour.
- Re-teach (new angle), step 6: Broadly retaught the slope at zero as a multiplier using a step-by-step numerical worked example with powers of 2.
- Re-teach (new angle), step 10: Broadly retaught why the derivative of eˣ is eˣ by introducing a contrasting worked example between the base 2 and the base e.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly successfully detected and dismantled the learner's power-rule misconception by detouring into the structural difference between variable bases and variable exponents. This detour allowed the learner to cleanly explain why the derivative of e^x matches its height.

- Hunch leak, step 1: The question asks what slope was chosen 'between them' (referring to 0.69 and 1.10), and 1 is the only option between those two numbers.
- Echo accepted, step 5: The correct option 'Because the exponent is changing while the base stays fixed' is a verbatim echo of the teaching text.
- Re-teach (new angle), step 4: Broadly retaught the difference between powers and exponentials using a contrasting case between x^5 and 5^x.
- Re-teach (new angle), step 6: Broadly retaught the derivative of e^x using a concrete worked example with numbers at x = 2.

### Partial understander · Explain why the derivative of eˣ is eˣ

The session guided the learner cleanly through how exponential slopes scale with height and why base e sets that multiplier to one. The learner applied the concepts on each check and articulated the complete reasoning independently in the final explanation.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The edge-finding questions efficiently verified the learner's background knowledge and placed them at the final synthesis step. The single check and explanation confirmed thorough understanding without unnecessary re-teaching.

- Nothing flagged.

### List-only · Explain why the derivative of eˣ is eˣ

The session was clear, accurate, and moved efficiently from edge finding to limit mechanics. The learner successfully unified the chain of reasoning and explained the goal clearly in their own words.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly supported a lost beginner well by deploying intuitive analogies and contrasting examples whenever checks were missed. By the end, the learner synthesized all core concepts into an accurate, complete explanation in their own words.

- Re-teach (new angle), step 2: Broadly retaught distance and seasons using a contrasting-case comparison to an imaginary planet where distance drives seasons.
- Re-teach (new angle), step 6: Broadly retaught opposite hemispheric tilt using an analogy of a rigid playground seesaw.
- Re-teach (new angle), step 8: Broadly retaught energy density using a contrasting-case comparison between direct and shallow light beams of equal power.
- Re-teach (new angle), step 10: Broadly retaught daylight variation with a picture of a 24-hour circular path shifting mostly into the illuminated half of the globe.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's strong misconception regarding physical distance by using a clear campfire contrast question. This allowed the learner to understand the true drivers—sunlight angle and daylight duration—and synthesize the goal cleanly in their own words.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly addressed the learner's misconceptions regarding simultaneous seasons and solar distance through clear mechanical analogies and direct counterexamples. The learner demonstrated solid conceptual understanding across all checks and successfully explained the full mechanism of the seasons at the end.

- Nothing flagged.

### Expert · Explain why Earth has seasons

Broadly effectively dismantled the expert learner's persistent blind spot regarding tilt distance versus solar concentration. By deploying a quantitative worked example, Broadly guided the learner to an accurate and comprehensive final synthesis.

- Re-teach (new angle), step 3: Broadly re-taught why summer is warmer using a logical derivation and the perihelion paradox after the learner persisted in attributing warmth to distance.
- Re-teach (new angle), step 4: Broadly re-taught the concept using a worked numerical example comparing the 0.003% distance shift to solar angle wattage calculations.

### List-only · Explain why Earth has seasons

The session was well-structured and adapted effectively when the learner's first synthesis omitted the edge facts bypassed earlier. Covering those remaining points allowed the learner to synthesize the full picture accurately.

- Nothing flagged.

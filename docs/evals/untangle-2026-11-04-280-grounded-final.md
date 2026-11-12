# After #280, final commit (prompt 1.21.0)

Run 2026-11-04 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.21.0` · harness prompt version `2.3.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 20 | 34 | $0.145 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 20 | 38 | $0.198 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 16 | $0.092 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 15 | $0.072 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 20 | 35 | $0.160 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 17 | 25 | $0.125 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 13 | 20 | $0.107 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 19 | 29 | $0.140 | 0 | 0 | 1 | 0 | 0 | 2/2 | yes | 0 |
| **All (8)** | | | 132 | 212 | $1.038 | 0 | 2 | 1 | 0 | 0 | 5/5 | 8/8 | 1 |

Tutor cost per struggling Fact: $0.094 (11 of 33 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.744. Whole run: $1.782.

Grounded searches: 9, 26 queries (at most 4 in one), $0.401 of the tutor's cost. Facts on a page: 32 of 41 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 8 | 1 | 7 | 0 | 8.2 s | 2.4 s | $0.005 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 8 | 1 | 7 | 0 | 8.0 s | 2.6 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 7.1 s | 1.9 s | $0.004 | $0.001 |
| Expert | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 7.6 s | 2.6 s | $0.005 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 8 | 0 | 7 | 1 | 8.4 s | 4.6 s | $0.005 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 5 | 0 | 5 | 0 | 8.3 s | 4.5 s | $0.005 | $0.002 |
| Partial understander | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 7.6 s | 2.5 s | $0.004 | $0.001 |
| Expert | Explain why Earth has seasons | 7 | 1 | 6 | 0 | 8.4 s | 3.2 s | $0.005 | $0.001 |
| **All (8)** | | 46 | 3 | 42 | 1 | 8.0 s | 3.1 s | $0.005 | $0.001 |

Interactive rate: 7% of teachings. Null rate: 91% of teachings. Drop rate: 25% of the 4 interactives the tutor gave (teachingcheck: The figure directly depicts Earth at opposite sides of its orbit with both North poles tilting rightward, leaking the answer to the check question. ×1).

## Gate

Against untangle-2026-11-03-287-teaching-prompts.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | fail | 2 (baseline 1; a rise fails) |
| Script-flagged items | pass | 83 of 965 (9%) |
| Judge-failing items | pass | 7 of 477 (1%) |
| Wording no-regress | pass | flagged 9% (baseline 8%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.080 against $0.082 (-3%; over +20% fails), without $0.050 a session on grounded searches |
| Wrong idea caught | report | 3 of 9 checks offering the persona's wrong idea (33%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.145 | 1/2 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.198 | 1/4 | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.092 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.072 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.160 | 1/1 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.125 | 0/0 | 0 |
| Partial understander | Explain why Earth has seasons | $0.107 | 0/1 | 1 |
| Expert | Explain why Earth has seasons | $0.140 | 0/1 | 0 |

### Option faults

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 4: the check's option (1) stands for no real wrong idea
- Partial understander · Explain why Earth has seasons, step 3: the check's option (3) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 45 | 1 | 0 | 0 | 0 | 1 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 135 | 2 | 0 | 2 | 0 | 0 | 0 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 33 | 4 | 1 | 0 | 0 | 3 | 0 | 6 | 33 | 1 | 1 | 1 | 0 | 0 | 0 | 4.8 |
| hunch option | 97 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 97 | 2 | 1 | 2 | 0 | 0 | 0 | 4.9 |
| teaching | 308 | 35 | 34 | 0 | 0 | 0 | 1 | 102 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 46 | 5 | 1 | 4 | 1 | 0 | 0 | 13 | 46 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| option | 124 | 18 | 0 | 18 | 0 | 0 | 0 | 12 | 124 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| reply | 127 | 11 | 0 | 10 | 0 | 0 | 1 | 80 | 127 | 3 | 1 | 3 | 0 | 0 | 0 | 4.9 |
| contrast | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast option | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 10 | 7 | 0 | 7 | 0 | 0 | 0 | 2 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| **All** | 965 | 83 | 36 | 41 | 1 | 4 | 2 | 231 | 477 | 7 | 3 | 7 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- Partial understander · Explain why Earth has seasons, step 3, option: "magnetic shield" in "Midday summer rays pass through Earth's magnetic shield without losing any of their warmth."

### Judge fails, first few

- Step 2, hunch: "In the fraction for the slope of an exponential curve, what happens algebraically to the current height?" · hardest: "out of the difference quotient" → "out of the slope formula"
- Step 2, hunch option: "It factors cleanly out of the difference quotient" · hardest: "out of the difference quotient" → "out of the slope formula"
- Step 2, reply: "The base is 5, but (5^h - 1) / h is a difference quotient. It evaluates to the slope at x = 0, not the base itself." · hardest: "is a difference quotient" → "is a slope formula"
- Step 4, reply: "Earth's tilt changes daylight hours through the year. Only on the equinoxes does every place see twelve hours of daylight." · hardest: "Only on the equinoxes does every place see twelve hours of daylight." → "Days are twelve hours long only on two special dates each year."
- Step 3, option: "Midday summer rays pass through Earth's magnetic shield without losing any of their warmth." · hardest: "Earth's magnetic shield without losing any of their warmth" → "the atmosphere without losing warmth"
- Step 3, reply: "Earth's magnetic shield affects charged particles, not warmth. Ground heating changes because steep rays hit smaller areas." · hardest: "affects charged particles, not warmth" → "blocks space particles, not heat"
- Step 4, hunch option: "It stays perpendicular" · hardest: "stays perpendicular" → "stands straight upright"

Rare words seen (Zipf < 3, not taught): exponent, slanting, steepness, flattens, steeper, multiplies, shallower, bʰ, bracketed, lockstep, fourfold, x³, x⁵, eˣ, b⁰, steeply, e², xⁿ, logarithm, proportionally, algebraically, quotient, numerator, exponents, bˣ, midwinter, sunbeam, compactly, slanted, tightest, gyroscope, swivels, dimmer, centimeter, fiercer, diluting, radiates, overpower, ellipse.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":1.0383,"searchCostUsd":0.401,"wording":{"items":965,"flagged":83,"judged":477,"judgeFailing":7,"untaught":1},"optionFaults":0,"fillerOptions":2,"wrongIdea":{"offered":9,"caught":3}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The structured progression from the geometric meaning of slope to the multiplier property of exponentials and base e supported the beginner well. Contrast questions effectively cleared up misconceptions along the way, enabling the learner to fully explain the concept in their own words.

- Nothing flagged.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly successfully dismantled the learner's persistent power-rule misconception through a well-timed detour and concrete numerical cases. The learner ended up fully understanding the mechanism and clearly explained the goal in their own words.

- Hunch leak, step 8: The hunch asks what the slope is if it equals 'current height times 1' when the height is eˣ, which directly calculates its own answer 'eˣ'.
- Re-teach (new angle), step 5: Broadly re-taught exponential growth rates using a worked numerical example comparing heights and slopes on 2ˣ.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly led the learner clearly through the connection between the slope at zero and the derivative of an exponential function. The learner grasped each step and provided a complete, well-reasoned final explanation.

- Hunch leak, step 2: The hunch asks what slope at x = 0 defines the base e between 0.69 and 1.10, but 'Exactly 1' is the only option between those two numbers.

### Expert · Explain why the derivative of eˣ is eˣ

The session smoothly addressed the learner's initial misconception about all bases having the same slope-to-height ratio. Broadly structured the steps logically, allowing the learner to fully synthesize and articulate the goal proof by the end.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly supported the lost beginner well by using targeted contrasts to resolve misconceptions about distance and beam angles. Concrete analogies helped the learner build clear intuition, culminating in a thorough and accurate final explanation.

- Re-teach (new angle), step 6: Broadly re-taught Earth's axial tilt using a concrete mental picture of walking around a lamp while keeping a pencil pointed at a distant wall clock.
- Interactives dropped: teachingcheck: The figure directly depicts Earth at opposite sides of its orbit with both North poles tilting rightward, leaking the answer to the check question. ×1.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's persistent proximity misconception using a concrete numerical comparison of distances and beam footprints. The learner followed the reasoning through the remaining concepts and delivered an accurate final explanation.

- Re-teach (new angle), step 2: Broadly re-taught the effect of sun angle using a worked numerical example comparing orbital distance scales to beam concentration in watts.

### Partial understander · Explain why Earth has seasons

The structured progression effectively dismantled the learner's initial misconceptions about orbital distance and uniform global seasons. By using clear physical analogies and scenario-based checks, Broadly guided the learner to a complete understanding of how axial tilt drives seasonal differences.

- Nothing flagged.

### Expert · Explain why Earth has seasons

Broadly effectively detected the learner's persistent misconception that axial tilt causes seasons by bringing a hemisphere physically closer to the Sun. Through numerical worked examples during re-teaching, Broadly successfully resolved the misconception and enabled the learner to explain the goal thoroughly.

- Echo accepted, step 1: The check asked what month Earth reaches its greatest distance, which the learner passed by simply echoing the teaching's direct statement that the farthest point falls in July.
- Re-teach (new angle), step 6: Broadly retaught the calendar timing of orbital distances using concrete kilometer distances as a worked example after the learner re-introduced distance into their explanation.
- Re-teach (new angle), step 7: Broadly retaught why distance does not cause seasons by comparing the 5-million-kilometer orbital difference to the negligible displacement from axial tilt using specific numbers.

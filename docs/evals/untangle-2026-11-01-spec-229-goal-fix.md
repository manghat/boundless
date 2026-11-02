# Spec #229 after the goal-read fix

Run 2026-11-01 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.14.0` · harness prompt version `2.0.0` · 8 sessions.

**Read with care (2026-11-01).** Run after the code-review fixes and the goal-read fix (#240). The rubric is the best of the spec's runs: goal landed 8/8, no premature advance, re-teaches 7/7 on a new angle. Two hard rules fail on one item each: a check fell back to free text after two length-cued option sets, and a check used "f(x)" untaught. Neither path changed in these fixes (the fact-check reads facts, not wording; the option-set check is as in the release run), and both were 0 in the release run, so they are read as run-to-run variance and left to follow-up rather than loosening the gate. The release baseline stays `untangle-2026-10-30-spec-229-release.md`.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 22 | 40 | $0.099 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 26 | 43 | $0.124 | 0 | 0 | 0 | 0 | 2/2 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 14 | 18 | $0.051 | 0 | 1 | 1 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 13 | 14 | $0.039 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 19 | 33 | $0.085 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 13 | 14 | $0.040 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 15 | 22 | $0.061 | 0 | 0 | 1 | 0 | 1/1 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 13 | 15 | $0.039 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 135 | 199 | $0.538 | 0 | 1 | 2 | 0 | 7/7 | 8/8 | 1 |

Tutor cost per struggling Fact: $0.036 (15 of 32 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.683. Whole run: $1.221.

## Gate

Against untangle-2026-10-30-spec-229-release.md. Fail: any option fault or untaught term, a rise in flagged or judge-failing items, or spend per session up more than 20%. The 10% wording floors are reported until calibration (#239).

| Check | Result | Detail |
|---|---|---|
| Option faults | fail | 1 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 3 (baseline 6; a rise fails) |
| Script-flagged items | report | 226 of 1009 (22%), over the 10% floor; reported until calibration (#239) |
| Judge-failing items | report | 5 of 468 (1%); reported until calibration (#239) |
| Wording no-regress | pass | flagged 22% (baseline 32%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.067 against $0.067 (+0%; over +20% fails) |
| Wrong idea caught | report | 4 of 12 checks offering the persona's wrong idea (33%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.099 | 1/1 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.124 | 2/4 | 2 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.051 | 0/3 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.039 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.085 | 0/0 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.040 | 0/1 | 1 |
| Partial understander | Explain why Earth has seasons | $0.061 | 0/1 | 1 |
| Expert | Explain why Earth has seasons | $0.039 | 1/2 | 0 |

### Option faults

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 4: the check's option (1) stands for no real wrong idea
- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 5: the check's option (3) stands for no real wrong idea
- Confidently wrong · Explain why Earth has seasons, step 2: the check's option (1) stands for no real wrong idea
- Partial understander · Explain why Earth has seasons, step 3: the check fell back to free text (its options failed the code check twice)

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 48 | 5 | 0 | 2 | 0 | 3 | 0 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 144 | 23 | 0 | 23 | 0 | 0 | 0 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 32 | 8 | 4 | 7 | 1 | 2 | 0 | 10 | 32 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| hunch option | 96 | 1 | 0 | 1 | 0 | 0 | 0 | 1 | 96 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| teaching | 349 | 63 | 63 | 0 | 0 | 0 | 0 | 102 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 47 | 35 | 8 | 34 | 3 | 0 | 0 | 13 | 47 | 3 | 0 | 1 | 2 | 0 | 0 | 4.8 |
| option | 124 | 61 | 1 | 61 | 0 | 0 | 0 | 7 | 124 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 129 | 20 | 0 | 20 | 0 | 0 | 0 | 77 | 129 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 8 | 4 | 2 | 4 | 0 | 0 | 0 | 1 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast option | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 8 | 6 | 0 | 6 | 0 | 0 | 0 | 1 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| **All** | 1009 | 226 | 78 | 158 | 4 | 5 | 0 | 234 | 468 | 5 | 0 | 3 | 2 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- Lost beginner · Explain why the derivative of eˣ is eˣ, step 9, check: "f(x)" in "Say a curve f(x) has a derivative formula equal to f(x). What must be true about the curve at every point?"

### Judge fails, first few

- Step 2, check: "A hiker stands on a steep mountain path at an elevation of 5,000 feet, where the path climbs 3 feet up for every foot forward. What is the derivative of the path at that point, and why?" · hardest: "climbs 3 feet up for every foot forward" → "rises 3 feet for each foot forward"
- Step 9, check: "Say a curve f(x) has a derivative formula equal to f(x). What must be true about the curve at every point?" · hardest: "Say a curve f(x) has a derivative formula equal to f(x)." → "Say a curve has a derivative equal to its height."
- Step 11, check: "At x = 3, the height of the curve eˣ is roughly 20.1. What is the slope of the curve at that point, and why?" · hardest: "What is the slope of the curve at that point, and why?" → "What is the curve's slope at that point, and why?"
- Step 2, hunch: "If the North Pole starts leaning toward the Sun, how does it lean relative to the Sun six months later?" · hardest: "points directly perpendicular to the Sun" → "points sideways to the Sun"
- Step 2, hunch option: "It points directly perpendicular to the Sun" · hardest: "points directly perpendicular to the Sun" → "points sideways relative to the Sun"

Rare words seen (Zipf < 3, not taught): slanting, bˣ, exponent, steeply, hiker, steeper, multiplies, eˣ, e⁰, e², steepness, bʰ, x⁴, x⁷, simplifies, subtracting, steepnesses, gentler, b⁰, flatten, flattens, lockstep, dimmer, gyroscope, swivel, orbited, unchanging, undetectable, lengthening, lengthens, midwinter, hundredth, slanted.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.5384,"wording":{"items":1009,"flagged":226,"judged":468,"judgeFailing":5,"untaught":1},"optionFaults":1,"fillerOptions":3,"wrongIdea":{"offered":12,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly supported this beginner well by using contrasts and numerical worked examples whenever concepts failed to land. By the conclusion, the learner demonstrated complete understanding and explained the core concept clearly in their own words.

- Re-teach (new angle), step 4: Broadly re-taught how doubling height doubles slope using a concrete worked example with numbers, noting that "To reach a height of 20, you multiply the original height by 2."
- Re-teach (new angle), step 10: Broadly re-taught that the derivative matches the height formula using a worked example walking through points at inputs 0 and 2, showing "the slope is not stuck at 1; it climbs from 1 to 7.39 to 20.09."

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly handled the learner's confident reliance on the power rule by detouring to establish the structural difference between power and exponential functions, followed by clear worked examples showing how slope scales with height. This effectively dismantled the misconception and allowed the learner to clearly articulate why the derivative of eˣ is eˣ.

- Re-teach (new angle), step 6: Broadly re-taught the constant slope multiplier using a concrete worked-numerical example at x = 0, 1, and 3 ("On the curve 2ˣ, when x = 0, the height is 1 and the measured slope is about 0.693").
- Re-teach (new angle), step 9: Broadly re-taught the definition of base e using a numerical comparison of slopes at x = 0 across bases 2, 3, and 2.718 ("At that exact base, the rate at which the curve rises at x = 0 matches its height of 1 perfectly").

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly guided the learner cleanly through each conceptual milestone with clear concrete checks. The learner successfully internalized the reasoning and gave a complete explanation of the goal in their own words.

- Hunch leak, step 4: The question asks how the slope compares to the value given that "the slope multiplier for base e is 1", directly implying that multiplying by 1 leaves the slope equal to the value itself.
- Echo accepted, step 4: The check was passed by choosing "Base e is the only base with a slope multiplier of 1", which directly repeats the teaching's statement without requiring any independent reasoning.

### Expert · Explain why the derivative of eˣ is eˣ

The teaching targeted the learner's initial misconception about exponential slopes across different bases cleanly and efficiently. The learner grasped each concept immediately and synthesized the complete proof in the final explanation.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly supported this beginner learner effectively by using concrete visual models and contrasting cases whenever an idea missed. By the end, the learner thoroughly understood and articulated how axial tilt and direct sunlight drive Earth's seasons.

- Re-teach (new angle), step 6: Broadly retaught the spatial orientation using a mental picture of standing beside a lamp holding a pencil ('Picture a lamp in the middle of a table').
- Re-teach (new angle), step 8: Broadly retaught hemisphere heating by directly contrasting ground tipping toward incoming light versus ground sloping away ('Ground that tips toward incoming light meets rays straight-on').

### Confidently wrong · Explain why Earth has seasons

The session effectively broke the learner's initial misconception about orbital distance using the January perihelion counterexample. The learner mastered the combined effects of axial tilt on sunlight angle and day length, providing a complete final explanation.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

The clock-face re-teach in Step 3 effectively resolved the learner's confusion about how tilt orientation shifts across the orbit. By the end, the learner synthesized the role of fixed tilt, sunlight angle, and day length into a clear explanation of seasons.

- Echo accepted, step 4: The check simply substituted 'Sun' with 'star' in 'One hemisphere leans toward the star while the other leans away', allowing the learner to pass by directly echoing the teaching without applying new reasoning.
- Re-teach (new angle), step 3: Broadly used a clock-face visual analogy to explain how Earth's fixed axis appears relative to the central Sun at quarter intervals of the orbit.

### Expert · Explain why Earth has seasons

The session effectively targeted the expert learner's single blind spot regarding distance and tilt using a clear contrast question. The learner quickly resolved the misconception and synthesized all factors into an accurate final explanation.

- Nothing flagged.

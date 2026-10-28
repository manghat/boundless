# Untangle after spec #204 review fixes (gate run)

Run 2026-10-28 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.9.0` · harness prompt version `1.0.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 39 | 52 | $0.146 | 0 | 1 | 0 | 1 | 8/9 | yes | 2 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 28 | 35 | $0.106 | 0 | 0 | 0 | 0 | 4/4 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 14 | 15 | $0.039 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 9 | $0.024 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 36 | 45 | $0.126 | 0 | 0 | 0 | 0 | 8/8 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 19 | 21 | $0.055 | 1 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 14 | 13 | $0.032 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 9 | $0.020 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 172 | 199 | $0.548 | 1 | 1 | 0 | 1 | 25/26 | 8/8 | 3 |

Tutor cost per struggling Fact: $0.022 (25 of 41 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.602. Whole run: $1.149.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly supported this beginner well by providing concrete numerical examples and taking appropriate detours when the learner struggled. This grounded approach enabled the learner to independently and accurately explain the core goal in their own words.

- Hunch leak, step 8: The hunch asks how population size next year relates to current size after stating that it "doubles every year", giving away that it doubles.
- Factual error, step 14: Broadly stated that "tripling 10 or halving 30 lands on the exact same value" of 15, but tripling 10 equals 30, not 15.
- Re-teach (new angle), step 2: Broadly switched from an abstract step definition with h to a concrete worked example with distances and climbing numbers.
- Re-teach (same angle), step 6: Broadly repeated the same angle of testing candidate multipliers against zero (0, 4, 99) as used in the previous step (7, 0, -12).
- Re-teach (new angle), step 7: Broadly replaced the geometric tangent description with a numerical worked example computing slopes of y = x² as the gap shrinks.
- Re-teach (new angle), step 9: Broadly moved from algebraic exponent rules to a worked numerical example comparing 2³ to 2⁷.
- Re-teach (new angle), step 12: Broadly switched from buying apples with variables to a worked example counting groups of marbles in bags.
- Re-teach (new angle), step 14: Broadly switched from an abstract fraction slice model to a worked numerical calculation with 6 / 2.
- Re-teach (new angle), step 15: Broadly switched from a symbolic derivation of (b^h - 1)/h to a numerical worked example evaluating 2ˣ at heights 1 and 8 over a gap of 0.001.
- Re-teach (new angle), step 17: Broadly showed the explicit difference quotient calculation across a 0.001 gap for bases 2 and 3 rather than just asserting their constants.
- Re-teach (new angle), step 19: Broadly provided a numerical worked example calculating the height and slope of eˣ at x = 2 and contrasting it with base 2.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly systematically dismantled the learner's persistent misconceptions about height versus rate, the power rule, and base e using targeted contrast cases and numerical worked examples. By the end, the learner successfully synthesized and explained the complete derivation in their own words.

- Re-teach (new angle), step 4: Broadly re-taught the secant slope fact using a worked numerical example of a flat roof at 50 feet rather than a general conceptual description.
- Re-teach (new angle), step 7: Broadly re-taught factoring bˣ using a numerical worked example with 2ˣ at x = 3 and h = 1 instead of abstract algebraic manipulation.
- Re-teach (new angle), step 9: Broadly re-taught the constant limit multiplier by evaluating 2ˣ with step 0.001 at x = 3 versus x = 0 with concrete calculations.
- Re-teach (new angle), step 11: Broadly re-taught e's defining limit by showing step-by-step ratio calculations with h = 0.001 for base 2 and base 3 to pinpoint why e lands on 1.

### Partial understander · Explain why the derivative of eˣ is eˣ

The tutor effectively diagnosed when the partial understander merely echoed phrases and provided distinct worked examples to build genuine intuition. By the end, the learner successfully explained the entire chain of reasoning in their own words.

- Re-teach (new angle), step 3: Broadly re-taught the fact using a worked numerical example comparing the slope factors of 2ˣ and 3ˣ.
- Re-teach (new angle), step 5: Broadly re-taught the fact using a worked numerical example calculating slopes at heights 7 and 42.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly effectively diagnosed the expert learner's mastery during edge finding and focused directly on the core derivation steps. The learner demonstrated complete, rigorous understanding throughout, culminating in a clear explanation of the goal.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly effectively supported the lost beginner by systematically following each misconception with targeted contrast questions and concrete numerical worked examples. This approach successfully grounded abstract astronomical geometry, enabling the learner to independently explain the complete mechanism of seasons.

- Re-teach (new angle), step 2: Broadly re-teaches light spread using a worked example with a 100-ray beam expanding from a 2-inch circle to a 2.8-inch oval.
- Re-teach (new angle), step 4: Broadly re-teaches energy distribution using numerical calculations dividing 100 units across 10 versus 50 square inches.
- Re-teach (new angle), step 6: Broadly re-teaches solar intensity using a worked numerical example of 1,000 watts spread over 1 versus 5 square meters.
- Re-teach (new angle), step 8: Broadly re-teaches axis orientation using a compass coordinate example of walking 180 degrees while keeping a 0-degree heading.
- Re-teach (new angle), step 10: Broadly re-teaches hemispheric exposure using clock-face orbital positions at 12 o'clock and 6 o'clock with specific degree angles.
- Re-teach (new angle), step 12: Broadly re-teaches sun angle versus distance using exact calculations comparing 93 million miles against sun angles and beam footprints.
- Re-teach (new angle), step 14: Broadly re-teaches daylight length by converting 360-degree daily spin paths into degrees of sunlight and exact hours of day versus night.
- Re-teach (new angle), step 16: Broadly re-teaches the seasonal compounding effect using daily watt-hour totals comparing summer, winter, and a zero-tilt planet.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's persistent distance-based misconception through numerical worked examples and a decisive orbital contrast. By the end, the learner thoroughly articulated how fixed tilt drives seasonal heating via solar ray concentration and daylight duration.

- Premature advance, step 1: Broadly moved on to Step 2 after the contrast question left the learner's distance misconception held ("[wrong idea held]").
- Re-teach (new angle), step 4: Broadly retaught light concentration using a worked example with specific energy and area numbers.
- Re-teach (new angle), step 6: Broadly retaught hemispheric ray concentration using a worked numerical example comparing 90-degree and 30-degree solar angles.

### Partial understander · Explain why Earth has seasons

The session effectively corrected the learner's initial misconception about orbital distance and clarified how axial tilt governs both day length and solar concentration. The worked-example re-teach successfully solidified the underlying mechanisms before a complete and independent final explanation.

- Re-teach (new angle), step 4: Broadly re-taught the dual mechanism of seasonal change using a worked numerical example comparing solar angle, irradiance, and daylight hours in London between June and December.

### Expert · Explain why Earth has seasons

Broadly recognized the learner's existing mastery from edge-finding, skipping directly to the advanced points of the seasonal cycle. The expert learner engaged with precise physical reasoning throughout, concluding with a comprehensive explanation of the goal.

- Nothing flagged.

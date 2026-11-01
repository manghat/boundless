# Untangle after spec #244 interactives (prompt 1.11.0)

Run 2026-10-30 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.11.0` · harness prompt version `1.1.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 27 | 46 | $0.119 | 0 | 0 | 0 | 0 | 0 | 6/6 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 13 | 17 | $0.051 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 9 | 8 | $0.018 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 9 | 8 | $0.018 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 29 | 50 | $0.135 | 0 | 0 | 0 | 0 | 0 | 7/7 | yes | 1 |
| Confidently wrong | Explain why Earth has seasons | closed | 16 | 24 | $0.057 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 14 | 18 | $0.049 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 11 | $0.025 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 128 | 182 | $0.471 | 0 | 0 | 0 | 0 | 0 | 17/17 | 8/8 | 1 |

Tutor cost per struggling Fact: $0.031 (15 of 26 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.377. Whole run: $0.848.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 12 | 1 | 11 | 0 | 6.4 s | 3.9 s | $0.003 | $0.002 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 4 | 1 | 3 | 0 | 6.8 s | 5.2 s | $0.004 | $0.003 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 6.1 s | 2.0 s | $0.003 | $0.000 |
| Expert | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 5.1 s | 2.8 s | $0.003 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 13 | 2 | 11 | 0 | 6.9 s | 3.8 s | $0.004 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 6 | 0 | 6 | 0 | 5.9 s | 3.5 s | $0.003 | $0.001 |
| Partial understander | Explain why Earth has seasons | 4 | 1 | 3 | 0 | 6.8 s | 3.7 s | $0.004 | $0.002 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 5.5 s | 2.6 s | $0.003 | $0.001 |
| **All (8)** | | 43 | 5 | 38 | 0 | 6.5 s | 3.8 s | $0.004 | $0.002 |

Interactive rate: 12% of teachings. Null rate: 88% of teachings. Drop rate: 0% of the 5 interactives the tutor gave.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly consistently adapted to the lost beginner by offering clear contrast questions and concrete numerical worked examples whenever concepts failed to land. This enabled the learner to build a solid intuitive foundation and synthesize the full argument in their own words.

- Re-teach (new angle), step 2: Broadly re-taught exponent rules using a worked numerical calculation evaluating 3² and 3³ to 9 and 27 before factoring 243.
- Re-teach (new angle), step 4: Broadly re-taught derivative as slope using a worked numerical example with mile markers and elapsed seconds.
- Re-teach (new angle), step 6: Broadly re-taught the exponential growth rate using a concrete worked calculation scaling from height 5 to 20.
- Re-teach (new angle), step 8: Broadly re-taught the vertical intercept constant using a numerical worked example with y = 2ˣ and starting slope 0.693.
- Re-teach (new angle), step 10: Broadly re-taught the definition of e using a worked numerical comparison of slopes at height 10 for bases 2, 3, and e.
- Re-teach (new angle), step 12: Broadly re-taught why the derivative of eˣ is eˣ with a worked example comparing slopes at height 10 across bases 2, 3, and e.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

The structured sequence effectively guided the learner through distinguishing height from slope, exponential scaling, and why base e has a derivative identical to itself. The learner engaged thoughtfully with each check and synthesized the overall concept accurately in their final explanation.

- Nothing flagged.

### Partial understander · Explain why the derivative of eˣ is eˣ

The learner demonstrated solid prerequisite mastery in edge finding, allowing Broadly to focus efficiently on the final synthesis step. The learner successfully applied the concept to a new base and clearly explained the overarching goal.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly recognized the expert learner's solid background through edge finding and routed straight to the final fact. The learner gave rigorous, complete explanations throughout and clearly demonstrated full mastery of the goal.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly guided the lost beginner effectively by deploying worked examples with concrete numbers and an appropriate detour when the learner became confused. This structured remediation addressed common distance and orientation misconceptions, allowing the learner to clearly explain the goal.

- Re-teach (new angle), step 2: Broadly re-taught Earth's fixed orientation using a worked example with orbital days, distances, and exact degree measurements.
- Re-teach (new angle), step 4: Broadly re-taught axial tilt orientation using a worked example tracking degree headings at 0 and 180 degrees along the orbit.
- Re-teach (new angle), step 6: Broadly re-taught fixed direction in motion using a coordinate-grid worked example tracking sightlines from south, east, and north.
- Re-teach (new angle), step 7: Broadly re-taught axial tilt by introducing an interactive diagram with an orbital slider to visualize the fixed tilt.
- Re-teach (new angle), step 9: Broadly re-taught sunlight angle and intensity using numerical calculations comparing orbital scale and beam spread across square meters.
- Re-teach (new angle), step 11: Broadly re-taught day length variation using a worked numerical example converting degrees of daily rotation to daylight hours.
- Re-teach (new angle), step 13: Broadly re-taught the cause of seasons using a comparative worked example contrasting Melbourne and Montreal across angles, spread, and day length.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's persistent misconception that seasons stem from physical proximity to the Sun by deploying targeted contrast questions and quantitative worked examples. By the end, the learner clearly and independently explained how fixed axial tilt drives seasonal differences through sunlight angle and daylight duration.

- Re-teach (new angle), step 2: Broadly re-taught the fixed axis concept using a worked example with orbital coordinates and degree measurements after the learner thought the axis must point away in December.
- Re-teach (new angle), step 6: Broadly re-taught the hemisphere opposition using a quantitative worked example comparing the negligible distance shift to sunlight concentration and daylight hours.

### Partial understander · Explain why Earth has seasons

Broadly handled the partial understander persona well by catching an echoed answer and refusing to accept it without reasoning. Through clear worked examples and an interactive model, the learner was able to fully articulate why seasons and seasonal temperature lags occur.

- Re-teach (new angle), step 3: Broadly re-taught the seasonal lag using a worked example with explicit numerical energy balances.
- Re-teach (new angle), step 4: Broadly re-taught the seasonal lag using an interactive heat-balance plot with a slider after it was missed in the goal explanation.

### Expert · Explain why Earth has seasons

The edge finding accurately placed the expert learner at the final advanced concept of seasonal energy balance and thermal lag. The learner answered all checks with rigorous explanations, resulting in a smooth and flawless progression to mastery.

- Nothing flagged.

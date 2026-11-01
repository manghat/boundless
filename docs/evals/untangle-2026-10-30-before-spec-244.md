# Untangle before spec #244 interactives (prompt 1.10.0, with latency)

Run 2026-10-30 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.10.0` · harness prompt version `1.1.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 30 | 52 | $0.124 | 0 | 0 | 0 | 0 | 0 | 6/6 | yes | 1 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 18 | 26 | $0.068 | 0 | 0 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 13 | 14 | $0.035 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 9 | 8 | $0.020 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 37 | 64 | $0.161 | 0 | 0 | 0 | 0 | 0 | 8/8 | yes | 2 |
| Confidently wrong | Explain why Earth has seasons | closed | 15 | 18 | $0.039 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 11 | 11 | $0.023 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 11 | $0.022 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 144 | 204 | $0.491 | 0 | 1 | 0 | 0 | 0 | 18/18 | 8/8 | 3 |

Tutor cost per struggling Fact: $0.031 (16 of 30 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.423. Whole run: $0.914.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 13 | 0 | 13 | 0 | 5.0 s | 4.3 s | $0.003 | $0.002 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 6 | 0 | 6 | 0 | 5.4 s | 4.0 s | $0.003 | $0.002 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 4.7 s | 5.8 s | $0.003 | $0.002 |
| Expert | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 4.7 s | 4.2 s | $0.003 | $0.002 |
| Lost beginner | Explain why Earth has seasons | 17 | 0 | 17 | 0 | 5.1 s | 4.2 s | $0.003 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 5.0 s | 3.7 s | $0.003 | $0.001 |
| Partial understander | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 4.3 s | 3.8 s | $0.002 | $0.002 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 5.0 s | 2.7 s | $0.003 | $0.001 |
| **All (8)** | | 48 | 0 | 48 | 0 | 5.0 s | 4.2 s | $0.003 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly supported this lost beginner exceptionally well by shifting to concrete worked examples whenever abstract explanations caused confusion. The systematic remediation and detour allowed the learner to master each foundation step and accurately explain the final goal in their own words.

- Re-teach (new angle), step 2: Broadly retaught slope using a worked example comparing specific numbers for Trail A and Trail B.
- Re-teach (new angle), step 4: Broadly retaught the derivative using a worked numerical example on the curve y = x² at x = 1 and x = 3.
- Re-teach (new angle), step 7: Broadly retaught exponential step scaling using a worked example tracking 2ˣ from input 3 to input 7.
- Re-teach (new angle), step 9: Broadly retaught rate proportionality using a worked example on 3ˣ with concrete step and rise values.
- Re-teach (new angle), step 11: Broadly retaught the definition of e using a worked example testing bases 2.7, 2.8, and 2.71828.
- Re-teach (new angle), step 13: Broadly retaught the derivative of eˣ using a worked numerical example comparing base slopes and heights.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly effectively dismantled the learner's persistent misconceptions around curve height, the power rule, and base size through sharp contrast prompts and concrete numerical worked examples. By the end, the learner independently explained the derivation and the special role of base e with complete clarity.

- Re-teach (new angle), step 2: Broadly re-taught the factoring of bˣ from the difference quotient using a concrete numerical worked example with 3ˣ.
- Re-teach (new angle), step 4: Broadly re-taught that the derivative of bˣ equals bˣ times its slope at x = 0 using a numerical worked example with 2ˣ.
- Re-teach (new angle), step 6: Broadly re-taught why eˣ equals its own derivative using numerical worked examples comparing the slope-to-height multipliers of 2ˣ, 3ˣ, and eˣ.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly led the learner cleanly through factoring the difference quotient and connecting the resulting base-dependent limit to the tangent slope at zero. The learner answered all checks with appropriate reasoning and synthesized the complete explanation independently at the end.

- Hunch leak, step 3: The question asks what the derivative looks like if the slope at zero is 1 after stating that 'the slope of an exponential curve's tangent at x = 0 scales its derivative everywhere', directly giving away that the derivative is scaled by 1.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly recognized the expert learner's mastery during edge finding and routed directly to the final synthesis step. The learner demonstrated complete conceptual and mathematical understanding at every stage.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly supported this beginner exceptionally well by recognizing confusion, taking necessary detours to build foundational geometry, and switching to clear numerical worked examples whenever concepts failed to land. This enabled the learner to thoroughly understand the mechanisms and synthesize the complete explanation of seasons independently.

- Re-teach (new angle), step 3: Broadly re-taught sunlight concentration using a numerical worked example with 100 units of heat across 1 and 2 square feet.
- Re-teach (new angle), step 5: Broadly re-taught the fixed axial tilt using a worked example tracking compass headings at 0 and 180 degrees orbital positions.
- Re-teach (new angle), step 7: Broadly re-taught alternating hemisphere tilt using a worked example of a rigid 12-inch rod pivoted 23.5 degrees.
- Re-teach (new angle), step 11: Broadly re-taught spin rings using a worked example tracking a sticker held at a constant 3-inch radius through 360 degrees.
- Re-teach (new angle), step 13: Broadly re-taught light division of a sphere using a concrete numerical example with a 100-square-inch globe split into 50 lit and 50 dark square inches.
- Re-teach (new angle), step 14: Broadly re-taught tilted spin paths using a worked example measuring a 24-inch ring shifting from 12/12 to 16/8 inches.
- Re-teach (new angle), step 15: Broadly re-taught day length variation using a worked calculation of 15 degrees per hour and a 210-degree lit arc.
- Re-teach (new angle), step 17: Broadly re-taught the cause of seasons using a real-world worked comparison of London's sun angles and day lengths in June versus December.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's persistent misconception that distance drives seasons through a concrete numerical comparison. The learner then grasped the role of axial tilt, sunlight angle, and daylight hours, successfully explaining the full mechanism.

- Re-teach (new angle), step 2: Broadly re-taught the Fact using a numerical worked example comparing orbital distance changes to Earth's physical diameter.

### Partial understander · Explain why Earth has seasons

The tutor efficiently placed the learner based on prior knowledge and covered the remaining concepts with targeted counterfactual checks. The learner demonstrated solid reasoning and gave a complete final synthesis of how tilt, orbit, sunlight angle, and day length create the seasons.

- Nothing flagged.

### Expert · Explain why Earth has seasons

Broadly accurately diagnosed the expert learner's knowledge during Edge Finding, skipping straight to synthesis-level concepts. The check questions provided strong conceptual application scenarios that validated the learner's deep understanding without friction.

- Nothing flagged.

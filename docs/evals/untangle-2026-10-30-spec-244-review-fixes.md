# Untangle after spec #244 interactives with review fixes (prompt 1.11.0)

Run 2026-10-30 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.11.0` · harness prompt version `1.1.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 28 | 47 | $0.131 | 0 | 2 | 0 | 1 | 0 | 6/6 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 13 | 18 | $0.049 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 14 | $0.041 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 9 | 8 | $0.019 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 26 | 42 | $0.106 | 0 | 0 | 0 | 0 | 0 | 5/5 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 13 | 18 | $0.043 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 15 | 21 | $0.057 | 0 | 0 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 11 | $0.025 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 127 | 179 | $0.472 | 0 | 2 | 0 | 1 | 0 | 19/19 | 8/8 | 0 |

Tutor cost per struggling Fact: $0.029 (16 of 23 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.384. Whole run: $0.856.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 12 | 3 | 9 | 0 | 6.7 s | 4.6 s | $0.004 | $0.002 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 4 | 1 | 3 | 0 | 7.4 s | 3.7 s | $0.004 | $0.002 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 6.8 s | 7.2 s | $0.004 | $0.003 |
| Expert | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 5.9 s | 3.6 s | $0.003 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 11 | 1 | 10 | 0 | 7.1 s | 3.3 s | $0.004 | $0.001 |
| Confidently wrong | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 6.4 s | 4.7 s | $0.003 | $0.002 |
| Partial understander | Explain why Earth has seasons | 5 | 1 | 4 | 0 | 7.2 s | 4.0 s | $0.004 | $0.002 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 6.2 s | 2.9 s | $0.003 | $0.001 |
| **All (8)** | | 42 | 6 | 36 | 0 | 6.9 s | 4.2 s | $0.004 | $0.002 |

Interactive rate: 14% of teachings. Null rate: 86% of teachings. Drop rate: 0% of the 6 interactives the tutor gave.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly effectively supported this beginner by offering concrete numerical worked examples whenever concepts failed to land on the first attempt. By the conclusion, the learner demonstrated solid grasp and articulated the core goal clearly in their own words.

- Hunch leak, step 9: Broadly asked what base would give a factor of 1 right after stating that base 2 gives ~0.69 and base 3 gives ~1.10, plainly implying 'some number between 2 and 3'.
- Hunch leak, step 11: Broadly's hunch stated that rate of climb is height times a multiplier and that the multiplier is 1 for eˣ, directly leaking that slope equals height.
- Factual error, step 1: Broadly stated that dividing vertical height by horizontal distance for roads climbing 10 feet and 20 feet over 100 feet 'tells you exactly how steep each road is, making both roads equally steep', when they have slopes of 0.1 and 0.2.
- Re-teach (new angle), step 2: Broadly re-taught slope using a worked numerical example comparing climb per foot on two ramps.
- Re-teach (new angle), step 4: Broadly re-taught tangent slope at a peak using a concrete worked example with the function y = 4 - x^2.
- Re-teach (new angle), step 6: Broadly re-taught exponential growth using a day-by-day numerical worked example subtracting starting amounts from totals.
- Re-teach (new angle), step 8: Broadly re-taught how slope scales with height using a worked numerical example with heights 10 and 30.
- Re-teach (new angle), step 10: Broadly re-taught the definition of e using worked comparison values for bases 2, 2.5, and 3.
- Re-teach (new angle), step 12: Broadly re-taught derivative equality for eˣ with numerical evaluations of slope and height at x = 0, 2, and 4.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly successfully dismantled the learner's core misconceptions by using concrete worked examples to distinguish height from slope and illustrate fixed proportionality constants across different exponential bases. The learner demonstrated strong conceptual understanding by the end, explaining the goal accurately in their own words.

- Re-teach (new angle), step 2: Broadly retaught the distinction between height and slope using a numerical worked example on a constant horizontal line after the learner equated the two.
- Re-teach (new angle), step 4: Broadly retaught the derivative of eˣ using worked examples comparing bases 2, 3, and e across specific points after the learner claimed other bases would eventually catch up.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly diagnosed the learner's superficial initial answer and effectively used a concrete numerical re-teach to bridge algebraic intuition. As a result, the learner successfully synthesized both core components in their own final explanation.

- Re-teach (new angle), step 2: Broadly re-taught the factoring property using a worked numerical example with base 3 and step size 0.01 after the learner gave an incomplete explanation in Step 1.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly recognized the expert learner's comprehensive prior knowledge in edge finding and fast-tracked directly to the terminal concept. The single check question effectively probed the proportionality principle, allowing the learner to demonstrate complete mastery smoothly.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly effectively guided the lost beginner by systematically dismantling misconceptions using vivid contrasts, worked numerical examples, and an interactive model. This approach allowed the learner to master the geometric concepts and fully explain the cause of the seasons in their own words.

- Re-teach (new angle), step 3: Broadly retaught orbital distance using concrete mileage figures and temperature contrasts instead of general descriptions.
- Re-teach (new angle), step 5: Broadly retaught Earth's fixed tilt using a numerical worked example comparing orbital width to the distance to Polaris.
- Re-teach (new angle), step 6: Broadly retaught Earth's fixed tilt using an interactive figure demonstrating how the axis remains parallel throughout the orbit.
- Re-teach (new angle), step 8: Broadly retaught how opposite hemispheres tilt using explicit angle measurements and a 180-degree orbital progression.
- Re-teach (new angle), step 10: Broadly retaught day length variation with a worked numerical example comparing London's daylight hours to an equivalent southern latitude.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's stubborn misconceptions regarding axial wobble and distance-based seasons through clear physical analogies and numerical worked examples. By the conclusion, the learner demonstrated solid understanding and articulated the complete mechanism in their own words.

- Re-teach (new angle), step 2: Broadly retaught axial stability using a worked example with specific orbital distances and zero degrees of wobble.
- Re-teach (new angle), step 4: Broadly retaught the hemisphere tilt shift after the goal explanation revealed a distance misconception, using a numerical worked example comparing orbital distance to Earth's radius.

### Partial understander · Explain why Earth has seasons

The teaching adapted effectively to this learner's tendency to repeat formulas without reasoning, pushing them with concrete worked examples and hypothetical scenarios. When the learner omitted orbital distance in the final synthesis, Broadly appropriately reopened the topic and ensured complete understanding before closing.

- Re-teach (new angle), step 2: Broadly retaught daily energy balance using a worked example comparing wattage and surface area between 70-degree summer light and 20-degree winter light.
- Re-teach (new angle), step 4: Broadly retaught why distance does not cause seasons using a numerical comparison of January solar energy received in Melbourne versus London.
- Re-teach (new angle), step 5: Broadly retaught the distance concept after the learner missed it in the goal explanation, using an interactive plot showing hemispheric solar energy across orbital distances.

### Expert · Explain why Earth has seasons

The teaching adapted well to the expert learner, using edge finding to bypass early foundations and move directly to synthesis. The learner demonstrated complete mastery through high-level hypothetical checks and a precise final explanation.

- Nothing flagged.

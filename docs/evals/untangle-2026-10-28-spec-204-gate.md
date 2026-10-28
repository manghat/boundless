# Untangle after spec #204 (gate run)

Run 2026-10-28 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.8.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 31 | 39 | $0.113 | 0 | 2 | 0 | 0 | 7/7 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 20 | 23 | $0.068 | 0 | 0 | 0 | 0 | 4/4 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 11 | $0.029 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 9 | 7 | $0.017 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 18 | 21 | $0.058 | 0 | 0 | 0 | 0 | 4/4 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 9 | 7 | $0.015 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 12 | 11 | $0.027 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 9 | $0.020 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 122 | 128 | $0.347 | 0 | 2 | 0 | 0 | 17/17 | 8/8 | 0 |

Tutor cost per struggling Fact: $0.023 (15 of 23 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.344. Whole run: $0.691.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The tutor served the beginner well by consistently pivoting to clear, numerical worked examples whenever abstract concepts failed to land. This allowed the learner to successfully overcome initial confusion and articulate the complete derivation in their own words.

- Hunch leak, step 9: Broadly asked what must happen between a slope under 1 and a slope over 1, plainly implying the intermediate slope is 1.
- Hunch leak, step 13: Broadly stated that y = eˣ and that slope equals the y-value, plainly giving away that the derivative formula is eˣ.
- Re-teach (new angle), step 2: Broadly re-taught tangent slope using a concrete worked example with numbers on the curve y = x² at (2, 4).
- Re-teach (new angle), step 4: Broadly re-taught exponential scaling using a step-by-step numerical worked example with heights 50, 100, and 200.
- Re-teach (new angle), step 6: Broadly re-taught the proportionality multiplier using a numerical worked example calculating 14 / 10 = 1.4.
- Re-teach (new angle), step 8: Broadly re-taught exponent splitting by numerically calculating 2³⁺² as 32 versus adding powers to get 12.
- Re-teach (new angle), step 10: Broadly re-taught the definition of e using a numerical worked example over a tiny step of 0.01.
- Re-teach (new angle), step 12: Broadly re-taught the multiplier of 1 using concrete numerical heights of 1, 7, and 20.
- Re-teach (new angle), step 14: Broadly re-taught the derivative formula using a concrete numerical point at x = 2 with height and slope 7.389.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

The tutor steadily broke down the learner's persistent power-rule and height-as-derivative misconceptions by introducing concrete numerical worked examples on each failed check. The learner fully engaged with the contrasting cases and articulated an accurate synthesis of the goal at the end.

- Re-teach (new angle), step 2: Broadly retaught derivative as slope using a worked numerical example with coordinates on the line y = 500.
- Re-teach (new angle), step 4: Broadly retaught the exponential difference quotient using concrete numerical calculations of slopes for 2ˣ at x = 3 and x = 0.
- Re-teach (new angle), step 6: Broadly retaught base-dependent scaling using numerical slope comparisons between 2ˣ and 4ˣ at x = 0.
- Re-teach (new angle), step 8: Broadly retaught why the derivative of eˣ is eˣ using a numerical worked example at x = 3.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly effectively caught the learner's initial echoing in step 1 and used a numerical worked example to ground the algebraic reasoning. This allowed the learner to fully grasp and clearly articulate why the derivative of eˣ is eˣ.

- Re-teach (new angle), step 2: Broadly retaught the proportionality property using a concrete numerical worked example with base 2 instead of the general algebraic derivation.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly correctly assessed the expert learner's edge and moved briskly through the final synthesis step. The learner demonstrated mastery throughout, culminating in an exact and complete explanation of the goal.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly adapted well to the lost beginner by offering varied, concrete reteaches using worked numbers and visual models whenever an explanation failed to land. This step-by-step scaffolding allowed the learner to independently synthesize all key mechanisms in the final explanation.

- Re-teach (new angle), step 2: Broadly retaught Earth's fixed axis using a day-by-day numerical worked example after the learner pressed 'I'm lost'.
- Re-teach (new angle), step 4: Broadly retaught hemisphere leaning using a worked example tracking angles along a rigid 180-degree rod after a partly correct answer.
- Re-teach (new angle), step 5: Broadly retaught hemisphere leaning using a clock-face visual analogy after the learner struggled with the three-month orientation.
- Re-teach (new angle), step 8: Broadly retaught seasonal temperatures using a worked example comparing daily watt-hours after a wrong idea about rapid rotation was broken.

### Confidently wrong · Explain why Earth has seasons

The edge finding accurately identified the learner's prior knowledge, allowing Broadly to focus solely on thermal lag before the final synthesis. The learner demonstrated genuine understanding by independently transferring the concept to winter cooling.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly accurately diagnosed extensive prior knowledge in edge finding and efficiently targeted the final cycle mechanics. When the learner missed the underlying cause on the first check, Broadly successfully resolved it with a concrete worked-example re-teach.

- Re-teach (new angle), step 2: Broadly re-taught the alternating seasonal cycle using a worked example with orbital months and degrees after the learner gave an incomplete answer.

### Expert · Explain why Earth has seasons

The teaching served this expert learner efficiently with thoughtful counterfactual application questions that respected their existing knowledge. The learner clearly demonstrated thorough mastery from start to finish.

- Nothing flagged.

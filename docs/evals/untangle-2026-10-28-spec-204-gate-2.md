# Untangle after spec #204 gate fixes (gate run 2)

Run 2026-10-28 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.10.0` · harness prompt version `1.0.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 24 | 40 | $0.112 | 0 | 0 | 0 | 0 | 5/5 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 17 | 22 | $0.056 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | error | 0 | 1 | $0.005 | 0 | 0 | 0 | 0 | 0/0 | – | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 11 | $0.024 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 22 | 36 | $0.085 | 0 | 0 | 0 | 0 | 4/4 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 20 | 30 | $0.071 | 0 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 10 | 11 | $0.021 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 11 | $0.023 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 115 | 162 | $0.396 | 0 | 1 | 0 | 0 | 14/14 | 7/7 | 0 |

Tutor cost per struggling Fact: $0.030 (13 of 24 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.308. Whole run: $0.704.

The Partial understander · eˣ session errored on a harness (persona) call, not a tutor call; it was re-run alone in [untangle-2026-10-28-spec-204-gate-2-rerun.md](untangle-2026-10-28-spec-204-gate-2-rerun.md): closed, 6 turns, 4 calls, $0.009, nothing flagged, goal landed. With it, the run totals 0 premature advances, 1 hunch leak, 0 echoes accepted, 0 factual errors, re-teaches 14/14 on a new angle, goal landed 8/8.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly guided a lost beginner effectively by resolving misconceptions with contrast questions and pivoting to concrete numerical worked examples whenever an idea did not land. This allowed the learner to build a solid geometric intuition and explain the entire concept clearly in their own words.

- Re-teach (new angle), step 2: Broadly re-taught the concept using a concrete worked example with rocket altitude numbers rather than the initial qualitative explanation.
- Re-teach (new angle), step 4: Broadly walked through numerical values for y = 2ˣ at heights 1, 2, and 4 to illustrate proportional scaling instead of relying on the general conceptual explanation.
- Re-teach (new angle), step 6: Broadly used a numerical bracket between base 2 and base 3 crossing 1 rather than the broader comparison with base 4.
- Re-teach (new angle), step 8: Broadly demonstrated how a tiny horizontal step of 0.001 produces an identical vertical rise for base e instead of the abstract definition.
- Re-teach (new angle), step 10: Broadly calculated specific slope values at heights 1, 10, and 50 to contrast multiplying by 1 against having a constant slope.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly successfully broke the learner's persistent power rule misconception by using concrete numerical counterexamples during re-teaches. By the end, the learner independently explained why eˣ serves as its own derivative.

- Re-teach (new angle), step 2: Broadly re-taught the derivative of exponentials using a concrete worked example with 2ˣ at x = 3 instead of the general limit explanation.
- Re-teach (new angle), step 4: Broadly re-taught why the power rule fails on exponentials by computing numerical counterexamples comparing actual slopes of 2ˣ to power rule outputs.

### Partial understander · Explain why the derivative of eˣ is eˣ

Not graded: harness edge-reply call: Request contains an invalid argument..

### Expert · Explain why the derivative of eˣ is eˣ

Broadly adapted well to the expert learner by quickly verifying edge knowledge and progressing directly to the core conceptual derivation. The learner answered all checks with complete mathematical justification and provided an articulate final explanation.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly supported this lost beginner exceptionally well by using concrete numbers, physical analogies, and contrast questions whenever confusion arose. By the end, the learner synthesized all components into an accurate, complete explanation in their own words.

- Re-teach (new angle), step 2: Broadly retaught the angle of sunlight using a numerical worked example with units of heat and area instead of general qualitative descriptions.
- Re-teach (new angle), step 4: Broadly retaught the fixed axial tilt using a compass heading worked example (0 degrees vs 180 degrees) instead of the spinning top analogy.
- Re-teach (new angle), step 6: Broadly retaught opposing hemispheric lean using specific angular measurements (23.5, 66.5, and 113.5 degrees) along a rigid straight rod.
- Re-teach (new angle), step 9: Broadly retaught the seasonal cycle with a worked numerical example calculating total watt-hours from watts per square meter and daylight hours.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's strong misconceptions about orbital distance and physical proximity using concrete scale analogies and worked examples. By the end, the learner clearly explained how Earth's fixed tilt drives seasons through concentrated solar angle and daylight duration.

- Re-teach (new angle), step 4: Broadly re-taught the distance fact using specific numbers and calculations after the learner claimed seasons would vanish without changing distance.
- Re-teach (new angle), step 5: Broadly re-taught the distance fact using an image of a beach ball and grain of sand across a football field after the learner maintained that leaning brought a hemisphere closer.
- Re-teach (new angle), step 8: Broadly re-taught combining angle and daylight with a worked calculation comparing summer and winter heat units after the learner believed equal day lengths eliminated seasons.

### Partial understander · Explain why Earth has seasons

Broadly effectively diagnosed the learner's single gap regarding the fixed tilt of Earth's axis and targeted it directly. The learner developed a clear conceptual model of the orbital geometry and successfully synthesized the entire mechanism.

- Hunch leak, step 1: The question asks whether the tilt rotates or points at the same wall "without twisting it in your hands", plainly implying it stays fixed, as reflected in the learner's reply "if you don't twist it".

### Expert · Explain why Earth has seasons

Broadly diagnosed the expert learner's existing mastery efficiently and focused only on the final advanced stop. The learner answered all checks and the final explanation with deep, accurate physical reasoning.

- Nothing flagged.

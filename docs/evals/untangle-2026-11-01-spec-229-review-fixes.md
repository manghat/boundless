# Spec #229 after code-review fixes

Run 2026-11-01 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.14.0` · harness prompt version `2.0.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 24 | 40 | $0.107 | 0 | 3 | 1 | 0 | 0/0 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 13 | 16 | $0.050 | 0 | 1 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 9 | 8 | $0.020 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 7 | 8 | $0.019 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 23 | 41 | $0.116 | 0 | 0 | 1 | 0 | 2/2 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 11 | 11 | $0.029 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 10 | 11 | $0.027 | 1 | 0 | 1 | 0 | 0/0 | no | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 13 | $0.045 | 1 | 0 | 0 | 0 | 1/1 | no | 0 |
| **All (8)** | | | 108 | 148 | $0.413 | 2 | 4 | 3 | 0 | 4/4 | 6/8 | 0 |

Tutor cost per struggling Fact: $0.038 (11 of 19 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.524. Whole run: $0.937.

## Gate

Against untangle-2026-10-30-spec-229-release.md. Fail: any option fault or untaught term, a rise in flagged or judge-failing items, or spend per session up more than 20%. The 10% wording floors are reported until calibration (#239).

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 1 (baseline 6; a rise fails) |
| Script-flagged items | report | 198 of 701 (28%), over the 10% floor; reported until calibration (#239) |
| Judge-failing items | report | 3 of 314 (1%); reported until calibration (#239) |
| Wording no-regress | pass | flagged 28% (baseline 32%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.052 against $0.067 (-23%; over +20% fails) |
| Wrong idea caught | report | 2 of 6 checks offering the persona's wrong idea (33%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.107 | 1/1 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.050 | 1/3 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.020 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.019 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.116 | 0/1 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.029 | 0/1 | 0 |
| Partial understander | Explain why Earth has seasons | $0.027 | 0/0 | 0 |
| Expert | Explain why Earth has seasons | $0.045 | 0/0 | 1 |

### Option faults

- Expert · Explain why Earth has seasons, step 2: the check's option (2) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 46 | 11 | 1 | 7 | 1 | 3 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 138 | 36 | 0 | 36 | 0 | 0 | 0 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 19 | 6 | 2 | 6 | 0 | 2 | 0 | 2 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 57 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 57 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 203 | 43 | 43 | 0 | 0 | 0 | 0 | 61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 31 | 25 | 4 | 25 | 0 | 3 | 0 | 11 | 31 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| option | 79 | 49 | 2 | 49 | 0 | 0 | 0 | 6 | 79 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 83 | 11 | 0 | 11 | 0 | 0 | 0 | 48 | 83 | 2 | 1 | 2 | 0 | 0 | 0 | 4.8 |
| contrast | 9 | 8 | 2 | 8 | 1 | 1 | 0 | 0 | 9 | 0 | 0 | 0 | 0 | 0 | 1 | 4.9 |
| contrast option | 27 | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 27 | 0 | 0 | 0 | 0 | 0 | 2 | 5.0 |
| fix | 9 | 6 | 0 | 6 | 0 | 0 | 0 | 6 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 701 | 198 | 54 | 151 | 2 | 9 | 0 | 155 | 314 | 3 | 1 | 3 | 0 | 0 | 3 | 4.9 |

### Untaught terms in checks and options

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 1, check: "tangent line" in "At a certain point, the tangent line to the curve eˣ has a slope of 12. How high is the curve above the horizontal axis at that point?"

### Judge fails, first few

- Step 6, reply: "The slope is proportional to height, not added to it. You multiply the multiplier 3 by the height 4." · hardest: "The slope is proportional to height, not added to it." → "Slope multiplies by height instead of adding to it."
- Step 1, check: "At a certain point, the tangent line to the curve eˣ has a slope of 12. How high is the curve above the horizontal axis at that point?" · hardest: "the tangent line to the curve eˣ has a slope of 12" → "the curve eˣ has a slope of 12"
- Step 1, reply: "Power rules belong to polynomials, not exponentials like eˣ. For eˣ, the height simply equals the slope without extra powers." · hardest: "Power rules belong to polynomials" → "The power rule only applies to powers of x"

Rare words seen (Zipf < 3, not taught): exponent, underfoot, steeper, multiplies, skateboarder, bˣ, multiplicative, equaling, steeply, flattens, steepness, subtracting, x³, x⁵, x⁴⁰, steepnesses, gentler, overpower, gyroscope, lengthens, thickens, halve, sunlit, wobbling, swiveled, sunward, cresting, sunbeams, radiates, lengthening, lengthen.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.4133,"wording":{"items":701,"flagged":198,"judged":314,"judgeFailing":3,"untaught":1},"optionFaults":0,"fillerOptions":1,"wrongIdea":{"offered":6,"caught":2}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The structured use of contrast questions helped this beginner overcome persistent misconceptions about slope versus height. As a result, the learner finished with a clear understanding and explained the entire concept accurately in their own words.

- Hunch leak, step 5: The hunch sets up the formula as slope = (multiplier) × (height) with height = 1, plainly giving away that the slope equals the multiplier.
- Hunch leak, step 7: The hunch notes that base 2 has slope under 1 and base 3 has slope over 1, directly giving away option (1) which specifies "A base right between 2 and 3, called e".
- Hunch leak, step 9: The hunch states that the multiplier linking slope to height is 1, directly implying that the slope equals 1 times height, or simply height.
- Echo accepted, step 8: The check asked why e was chosen and accepted option (3), which merely repeated the exact wording of the Fact ("slope of the curve equal to 1 at x = 0").

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly successfully dismantled the learner's power-rule misconception by introducing a contrasting-case re-teach. By the end, the learner clearly explained the relationship between the base multiplier, slope, and derivative in their own words.

- Hunch leak, step 1: Broadly stated 'the slope multiplier is 1' immediately before asking for the slope at a height of 5, plainly implying the answer 5.
- Re-teach (new angle), step 2: Broadly re-taught the Fact by contrasting how the power rule applies to polynomials like x⁵ versus exponentials like eˣ.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly accurately identified the learner's single misconception regarding base-specific multipliers and addressed it directly. The learner quickly grasped the concept and provided a complete, self-reasoned final explanation.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly accurately assessed the expert learner's mastery during edge finding and skipped directly to the final synthesis step. The learner demonstrated thorough understanding on the transfer check and provided an articulate, complete final explanation.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly supported a lost beginner well by using concrete numbers, physical analogies, and targeted contrasts to clear up intuitive misconceptions. By the end, the learner confidently synthesized how fixed axial tilt drives seasonal differences in both sunlight angle and daylight hours.

- Echo accepted, step 4: Broadly accepted 'It points in the exact same direction both times' on a check that could be passed by simply repeating the fact without providing any reasoning.
- Re-teach (new angle), step 2: Broadly re-taught orbital distance using a worked example with exact mileage numbers and percentage differences.
- Re-teach (new angle), step 6: Broadly re-taught how tilt creates six-month periods using a visual analogy of walking a tilted pencil around a circular track with a lamp.

### Confidently wrong · Explain why Earth has seasons

Broadly accurately identified the learner's starting edge and efficiently targeted the remaining misconceptions regarding orbital distance versus tilt. The learner engaged with clear reasoning throughout and provided a thorough, complete explanation of the goal.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly used clear analogies to explain axial tilt, but its checks failed to test application to Earth's hemispheres. Consequently, the session closed with the learner still holding the misconception that summer happens worldwide at once.

- Premature advance, step 0: Broadly closed the session even though the learner's explanation stated that tilt makes it 'summer for the world', displaying the misconception that both hemispheres experience summer simultaneously.
- Echo accepted, step 2: The check transposed the teaching's lamp analogy directly onto a campfire and arrow, allowing the learner to pass simply by matching 'points toward... on one side and points away' without reasoning about Earth's hemispheres.

### Expert · Explain why Earth has seasons

Broadly successfully addressed seasonal lag using a worked-example energy budget. However, it prematurely ended the session without correcting the learner's core misconception that seasonal temperature changes are caused by physical distance to the Sun.

- Premature advance, step 0: Broadly closed the session despite noting 'You still hold that a hemisphere is physically closer or farther from the Sun, so we'll look at that piece together', leaving the distance misconception unaddressed.
- Re-teach (new angle), step 2: Broadly re-taught seasonal lag using a worked-example balance sheet with numerical heat units in and out.

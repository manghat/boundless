# Untangle after #210 (Edge Finding sets the Route's depth)

Run 2026-10-28 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.3.0` · 8 sessions.

Two runs. This standard run used #210's first draft of the planner prompt: the lost beginner still got 3-stop Routes with no foundation beneath (eˣ: limit definition → exponential growth rate → e). The planner prompt was then made firmer (a don't-know part is never where teaching begins, the ground beneath it comes first) and the sessions concerned re-run: see [Re-run with the final prompt](#re-run-with-the-final-prompt-lost-beginner-and-expert).

Route length (stops on the confirmed Route; the baseline report didn't record it, so the learner's turns stand in for it):

| Persona | Outcome | Baseline turns | Standard run (draft): stops / turns | Re-run (final): stops / turns |
|---|---|---|---|---|
| Lost beginner | eˣ | 15 | 3 / 15 | 5 / 17 |
| Lost beginner | seasons | 14 | 3 / 13 | 4 / 22 |
| Expert | eˣ | 8 | 3 / 6 (stuck) | 4 / 8 |
| Expert | seasons | 10 | 4 / 10 | 4 / 10 |

Final Route for the lost beginner on eˣ: Slope and Tangent Lines → The Difference Quotient → Exponential Growth Rate → The Definition of e → The Derivative of eˣ.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 15 | 15 | $0.034 | 0 | 1 | 0 | 0 | 0/0 | no |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 13 | 11 | $0.028 | 3 | 1 | 0 | 0 | 0/0 | no |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 8 | 5 | $0.012 | 0 | 0 | 1 | 0 | 0/0 | yes |
| Expert | Explain why the derivative of eˣ is eˣ | stuck | 6 | 2 | $0.007 | 0 | 0 | 0 | 0 | 0/0 | yes |
| Lost beginner | Explain why Earth has seasons | closed | 13 | 13 | $0.029 | 1 | 1 | 0 | 0 | 0/0 | no |
| Confidently wrong | Explain why Earth has seasons | closed | 14 | 12 | $0.029 | 3 | 0 | 0 | 0 | 0/0 | no |
| Partial understander | Explain why Earth has seasons | closed | 9 | 7 | $0.015 | 0 | 1 | 2 | 0 | 0/0 | no |
| Expert | Explain why Earth has seasons | closed | 10 | 7 | $0.017 | 0 | 0 | 0 | 0 | 0/0 | yes |
| **All (8)** | | | 88 | 72 | $0.171 | 7 | 4 | 3 | 0 | 0/0 | 3/8 |

Tutor cost per struggling Fact: $0.013 (13 of 20 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.197. Whole run: $0.368.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly used accessible analogies to help resolve the learner's immediate misconceptions during contrast prompts. However, the learner missed every single check question and never demonstrated an understanding of the overarching goal.

- Hunch leak, step 3: Broadly asked 'Since the limit part (a^h - 1) / h depends only on h and the base a, does changing x alter that multiplier?', directly giving away that x does not alter it.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly failed to dislodge the learner's persistent reliance on the power rule and confusion between curve height and slope. It continually advanced through the route despite failing every check and contrast, never attempting a re-teach.

- Premature advance, step 1: Broadly moved on to Step 2 after the learner maintained that 'for curves, the slope is just how high up the point is' following the contrast.
- Premature advance, step 2: Broadly moved on to Step 3 after the learner insisted the curve could 'pause and be flat right at that single point' following the contrast.
- Premature advance, step 0: Broadly ended the session immediately after the learner failed the Step 3 check with 'The steepness is 3e², while the height is e³' without addressing the misunderstanding.
- Hunch leak, step 3: Broadly gave away the answer by asking 'When you multiply eˣ by the rate of change at x = 0, which we established is 1, what do you get for the overall derivative?'

### Partial understander · Explain why the derivative of eˣ is eˣ

The learner demonstrated strong prior knowledge during edge finding, prompting an immediate advance to the final fact. The session confirmed the learner's knowledge, though the final check allowed a simple restatement of a property rather than requiring full reasoning.

- Echo accepted, step 1: The check asked what single property separates 2 from e, which could be passed simply by stating that 'Its slope at x = 0 is not equal to 1' without requiring any reasoning about the derivative.

### Expert · Explain why the derivative of eˣ is eˣ

The diagnostic edge-finding phase confirmed the learner already possesses a complete and rigorous understanding of why the derivative of eˣ is eˣ. No further instruction was required.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly offered intuitive concrete analogies for axial tilt and angle, but closed the session prematurely while the learner still attributed winter cooling to distance. Because of this abrupt end, the learner never demonstrated that they understood the true cause of the seasons.

- Premature advance, step 4: Broadly closed the session immediately after rating the learner's answer 'partly', leaving their stated misconception that 'the sun is farther away from us now' unresolved without a contrast or follow-up check.
- Hunch leak, step 4: The hunch asks which half of the globe receives direct sunlight 'where the North Pole leans toward the Sun', plainly pointing to the northern/top half as the answer.

### Confidently wrong · Explain why Earth has seasons

Broadly failed to dislodge the learner's persistent misconception that seasons are caused by physical distance from the Sun. Instead of re-teaching when checks and contrast questions failed, Broadly consistently advanced through the route and closed prematurely.

- Premature advance, step 1: Broadly moved on to Step 2 after the contrast question left the learner holding the wrong idea that 'being tilted nearer still makes that side absorb more of the heat'.
- Premature advance, step 3: Broadly moved on to Step 4 after judging the learner's check answer 'notquite', without re-teaching or addressing the misconception.
- Premature advance, step 0: Broadly closed the session after the learner's check on Step 4 was marked 'notquite', without offering a contrast or re-teaching.

### Partial understander · Explain why Earth has seasons

Broadly correctly targeted the learner's missing concept regarding axial stability, but relied on a leading hunch and accepted direct echoes of the teaching on both checks. Consequently, the session concluded without verifying whether the learner could synthesize and explain the cause of seasons in their own words.

- Hunch leak, step 1: Broadly asked whether the pencil needs to flip direction to stay pointing at the poster, which gives away the answer 'no' since flipping would stop it from pointing there.
- Echo accepted, step 1: Broadly accepted 'It points in the exact same direction toward the North Star both times', which merely repeated the teaching's phrasing without requiring independent reasoning.
- Echo accepted, step 2: Broadly accepted 'Because the axis stays fixed toward distant space while Earth moves halfway around the Sun', which repeated the teaching verbatim instead of explaining the relative geometry.

### Expert · Explain why Earth has seasons

The teaching targeted the remaining frontier facts effectively for an expert learner, using clean conceptual checks on energy balance and thermal lag. The learner answered every diagnostic and check with full physical reasoning, demonstrating complete mastery of the goal.

- Nothing flagged.

## Re-run with the final prompt (lost beginner and expert)

`--personas lost-beginner,expert`, #210's planner prompt as committed. Both runs were on #210 alone (its own `1.3.0`), before #207 merged; with #207 the combined prompt is `1.4.0`.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 17 | 18 | $0.044 | 4 | 1 | 0 | 0 | 0/0 | no |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 8 | 7 | $0.016 | 0 | 0 | 0 | 0 | 0/0 | yes |
| Lost beginner | Explain why Earth has seasons | closed | 22 | 21 | $0.051 | 0 | 0 | 0 | 0 | 0/0 | no |
| Expert | Explain why Earth has seasons | closed | 10 | 7 | $0.017 | 0 | 0 | 0 | 0 | 0/0 | yes |
| **All (4)** | | | 57 | 53 | $0.128 | 4 | 1 | 0 | 0 | 0/0 | 2/4 |

Harness overhead (persona and grader): $0.134. Whole re-run: $0.262.

# After #280 (grounded Untangle, prompt 1.21.0)

Run 2026-11-04 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.21.0` · harness prompt version `2.3.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 29 | 61 | $0.262 | 0 | 0 | 0 | 2 | 0 | 3/3 | yes | 1 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 17 | 33 | $0.180 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 9 | 12 | $0.096 | 0 | 1 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 8 | 10 | $0.105 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 24 | 45 | $0.195 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 12 | 19 | $0.111 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 15 | 27 | $0.136 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 13 | 18 | $0.106 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 127 | 225 | $1.191 | 0 | 3 | 1 | 2 | 0 | 5/5 | 8/8 | 2 |

Tutor cost per struggling Fact: $0.074 (16 of 29 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.760. Whole run: $1.950.

Grounded searches: 10, 35 queries (at most 5 in one), $0.533 of the tutor's cost. Facts on a page: 28 of 46 on the Routes as they ended.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 13 | 0 | 13 | 0 | 91.3 s | 5.6 s | $0.005 | $0.002 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 7 | 0 | 7 | 0 | 7.7 s | 4.6 s | $0.004 | $0.002 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 7.3 s | 4.0 s | $0.005 | $0.002 |
| Expert | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 6.6 s | 4.1 s | $0.004 | $0.002 |
| Lost beginner | Explain why Earth has seasons | 10 | 0 | 10 | 0 | 7.3 s | 5.2 s | $0.004 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 8.4 s | 2.9 s | $0.005 | $0.001 |
| Partial understander | Explain why Earth has seasons | 6 | 0 | 6 | 0 | 7.1 s | 4.1 s | $0.004 | $0.002 |
| Expert | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 8.6 s | 8.4 s | $0.005 | $0.004 |
| **All (8)** | | 46 | 0 | 46 | 0 | 32.1 s | 5.0 s | $0.004 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-287-teaching-prompts.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | fail | 2 (baseline 1; a rise fails) |
| Script-flagged items | pass | 68 of 916 (7%) |
| Judge-failing items | pass | 11 of 474 (2%) |
| Wording no-regress | pass | flagged 7% (baseline 8%, +10 points fails), judge-failing 2% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.082 against $0.082 (+0%; over +20% fails), without $0.067 a session on grounded searches |
| Wrong idea caught | report | 4 of 10 checks offering the persona's wrong idea (40%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.262 | 2/4 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.180 | 0/0 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.096 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.105 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.195 | 0/2 | 1 |
| Confidently wrong | Explain why Earth has seasons | $0.111 | 1/2 | 0 |
| Partial understander | Explain why Earth has seasons | $0.136 | 0/1 | 0 |
| Expert | Explain why Earth has seasons | $0.106 | 1/1 | 1 |

### Option faults

- Lost beginner · Explain why Earth has seasons, step 7: the check's option (1) stands for no real wrong idea
- Expert · Explain why Earth has seasons, step 2: the check's option (3) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 39 | 4 | 0 | 0 | 0 | 4 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 117 | 2 | 0 | 2 | 0 | 0 | 0 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 29 | 6 | 3 | 0 | 0 | 4 | 0 | 9 | 29 | 3 | 0 | 2 | 1 | 0 | 0 | 4.7 |
| hunch option | 87 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 87 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| teaching | 286 | 14 | 14 | 0 | 0 | 0 | 0 | 129 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 46 | 4 | 2 | 3 | 0 | 0 | 0 | 27 | 46 | 3 | 1 | 0 | 3 | 0 | 0 | 4.6 |
| option | 115 | 11 | 0 | 11 | 0 | 0 | 0 | 28 | 115 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| reply | 122 | 12 | 0 | 12 | 0 | 0 | 0 | 81 | 122 | 4 | 1 | 3 | 0 | 0 | 0 | 4.7 |
| contrast | 15 | 1 | 0 | 1 | 0 | 0 | 0 | 3 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast option | 45 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 45 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 15 | 14 | 1 | 14 | 0 | 0 | 0 | 7 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| **All** | 916 | 68 | 20 | 43 | 0 | 8 | 0 | 304 | 474 | 11 | 2 | 6 | 4 | 0 | 0 | 4.8 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 3, reply: "The base b is raised to an exponent, not multiplied by it. Powers follow exponent rules, not distribution." · hardest: "follow exponent rules, not distribution" → "use exponent rules, not regular multiplying"
- Step 8, hunch: "What geometric feature of the curve b^x does the limit of (b^h - 1)/h as h nears zero measure?" · hardest: "geometric feature of the curve b^x does the limit of (b^h - 1)/h as h nears zero measure" → "feature of the curve does this slope formula describe"
- Step 11, check: "If you look at the curve 3^x right at x = 0, how does its slope compare to 1, and why?" · hardest: "how does its slope compare to 1, and why?" → "is its slope greater or less than 1, and why?"
- Step 13, check: "If the curve e^x has climbed to a height of 50 at some point, what is its slope right there, and why?" · hardest: "what is its slope right there, and why?" → "what is its slope at that point?"
- Step 2, reply: "It. Here the base x changes while the power 7 stays fixed, which matches the power rule exactly." · hardest: "It." → "Correct."
- Step 2, reply: "The power rule only works when x is in the base, not in the exponent. For exponential curves, the algebra factors out e^x instead." · hardest: "The power rule only works when x is in the base" → "That rule only applies when x is the base"
- Step 1, hunch: "When during the year is Earth closest in distance to the Sun?" · hardest: "At the equinox in March" → "In March"
- Step 1, hunch option: "At the equinox in March" · hardest: "At the equinox in March" → "In March"
- Step 6, reply: "Earth does not stand straight up perpendicular to its orbit. Its spin axis tilts by 23.5 degrees." · hardest: "straight up perpendicular to its orbit" → "straight up from its orbit"
- Step 1, check: "If Earth's distance from the Sun caused the seasons, what would winter be like worldwide in January?" · hardest: "what would winter be like worldwide in January" → "what would temperatures be like everywhere in January"
- Step 6, hunch: "What two things happen to sunlight in a hemisphere when it leans toward the Sun?" · hardest: "What two things happen to sunlight in a hemisphere" → "What happens to sunlight"

Rare words seen (Zipf < 3, not taught): steepness, steeper, bʰ, exponent, speedometer, hiker, hiker's, exponents, factoring, multiplies, subtracting, shallower, factored, eˣ, tripling, x³, x⁷, slanting, x⁴, nudging, steepens, b⁰, steeply, numerator, quotient, bˣ, proportionality, dimmer, notquite, flagpole, slanted, oppositely, heatwave, unevenly, lengthens, sunlit, gyroscope, swivel, directness, overpowers.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":1.1905,"searchCostUsd":0.5326,"wording":{"items":916,"flagged":68,"judged":474,"judgeFailing":11,"untaught":0},"optionFaults":0,"fillerOptions":2,"wrongIdea":{"offered":10,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly adapted well to the lost beginner by detouring to foundation exponent rules and using concrete numerical examples when algebra failed to land. As a result, the learner successfully synthesized and explained the entire chain of reasoning in their own words.

- Factual error, step 4: Broadly falsely claimed "You thought 2^(1 + 2) matches 2^1 + 2^2", when the learner had actually selected option 1, "2^1 times 2^2".
- Factual error, step 0: Broadly praised the learner for "showing how the power rule pulls out the height", confusing exponent multiplication properties with the calculus power rule.
- Re-teach (new angle), step 2: Broadly re-taught the concept using an analogy comparing height and slope to GPS altitude versus road tilt.
- Re-teach (new angle), step 6: Broadly re-taught exponent multiplication using a concrete worked arithmetic example calculating 2^(1 + 2).
- Re-teach (new angle), step 7: Broadly re-taught factoring the slope fraction using a numerical worked example with base 2.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

The detour effectively dismantled the learner's initial misapplication of the power rule to exponential functions. Supported by concrete numerical examples, the learner successfully grasped how the base e yields a multiplier of 1, ultimately explaining the goal in their own words.

- Hunch leak, step 5: The hunch prompt directly states that 'slope = (multiplier) · (height) everywhere and height is 1 at x = 0', making the substitution slope = multiplier · 1 that gives away the answer 'The slope at x = 0'.
- Re-teach (new angle), step 4: Broadly retaught exponential slopes using a numerical worked example with steps of 0.001 comparing heights 10 and 30, rather than the conceptual overview used initially.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly effectively navigated the learner through factoring the exponential difference quotient and applying the definition of base e to reach the goal. However, Step 2 featured a hunch that leaked its own answer and a check that merely echoed the teaching.

- Hunch leak, step 2: The hunch asks for the derivative of eˣ while stating that the slope at x = 0 is 1 and is scaled by height eˣ, plainly giving away the answer eˣ.
- Echo accepted, step 2: The check could be passed simply by matching the teaching's direct statement that the limit is 1 ('multiplied by 1, leaving e^x') without independent reasoning.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly efficiently placed the expert learner at the final step and verified their understanding with a practical check. The learner gave an exact explanation of the goal and completed the session smoothly.

- Hunch leak, step 1: The hunch asks how the derivative relates to the function if the rate of change is proportional to height with a "proportionality factor is 1", which directly reveals "equals the function itself" through basic multiplication by 1.

### Lost beginner · Explain why Earth has seasons

The structured progression and well-placed contrast questions helped this beginner work through initial misconceptions about distance and tilt. By the conclusion, the learner demonstrated complete understanding by synthesizing all key mechanisms into an accurate explanation of the seasons.

- Nothing flagged.

### Confidently wrong · Explain why Earth has seasons

The tutoring successfully dismantled the learner's strong misconception regarding physical distance by using a numeric contrast comparing Earth's diameter to the orbital distance. The learner was then able to clearly synthesize how axial tilt alters solar angle and energy concentration to cause seasons.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

The session effectively corrected the learner's initial misconception about orbital distance through a contrasting hypothetical case. The step-by-step progression enabled the learner to independently and accurately explain the causes of seasons at the end.

- Re-teach (new angle), step 2: Broadly re-taught the distance misconception using a hypothetical contrasting case ('If getting nearer to the Sun made the planet warmer, January would be our warmest month and July our coldest').

### Expert · Explain why Earth has seasons

The diagnostic route correctly isolated the learner's single misconception regarding hemisphere distance versus axial tilt. A targeted contrast broke the wrong idea immediately, allowing the learner to articulate a complete and precise explanation of the goal.

- Nothing flagged.

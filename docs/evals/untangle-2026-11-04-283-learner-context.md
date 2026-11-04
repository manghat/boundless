# After #283 (Learner Context, prompt 1.21.0)

Run 2026-11-04 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.21.0` · harness prompt version `2.3.0` · 10 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 23 | 40 | $0.120 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 18 | 28 | $0.088 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 7 | 12 | $0.033 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 15 | $0.052 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | closed | 13 | 19 | $0.052 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 25 | 48 | $0.145 | 0 | 0 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 15 | 17 | $0.050 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 11 | 11 | $0.030 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 12 | $0.042 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| List-only | Explain why Earth has seasons | closed | 16 | 21 | $0.059 | 0 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| **All (10)** | | | 150 | 223 | $0.670 | 0 | 3 | 0 | 0 | 0 | 8/8 | 10/10 | 0 |

Tutor cost per struggling Fact: $0.056 (12 of 35 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.731. Whole run: $1.401.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 10 | 1 | 9 | 0 | 8.2 s | 3.6 s | $0.005 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 6 | 0 | 6 | 0 | 7.3 s | 4.2 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 7.8 s | 4.2 s | $0.004 | $0.001 |
| Expert | Explain why the derivative of eˣ is eˣ | 3 | 0 | 2 | 1 | 8.2 s | 4.8 s | $0.005 | $0.002 |
| List-only | Explain why the derivative of eˣ is eˣ | 4 | 0 | 4 | 0 | 6.9 s | 2.9 s | $0.004 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 12 | 0 | 12 | 0 | 9.7 s | 4.7 s | $0.004 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 7.6 s | 4.9 s | $0.005 | $0.001 |
| Partial understander | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 7.7 s | 2.8 s | $0.004 | $0.001 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 8.2 s | 9.5 s | $0.004 | $0.004 |
| List-only | Explain why Earth has seasons | 5 | 0 | 5 | 0 | 7.8 s | 2.3 s | $0.004 | $0.001 |
| **All (10)** | | 50 | 1 | 48 | 1 | 8.1 s | 4.1 s | $0.005 | $0.001 |

Interactive rate: 2% of teachings. Null rate: 96% of teachings. Drop rate: 50% of the 2 interactives the tutor gave (teachingcheck: The readout 'slope at x = 0' gives the exact numerical slope for b = 2 (0.69) and b = 4 (1.39), directly leaking the check's answer that 4ˣ has a greater slope than 2ˣ. ×1).

## Gate

Against untangle-2026-11-03-287-teaching-prompts.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 1 (baseline 1; a rise fails) |
| Script-flagged items | pass | 89 of 1101 (8%) |
| Judge-failing items | pass | 4 of 514 (1%) |
| Wording no-regress | pass | flagged 8% (baseline 8%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.067 against $0.082 (-18%; over +20% fails) |
| Wrong idea caught | report | 3 of 11 checks offering the persona's wrong idea (27%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.120 | 1/2 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.088 | 2/3 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.033 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.052 | 0/0 | 0 |
| List-only | Explain why the derivative of eˣ is eˣ | $0.052 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.145 | 0/2 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.050 | 0/1 | 0 |
| Partial understander | Explain why Earth has seasons | $0.030 | 0/2 | 1 |
| Expert | Explain why Earth has seasons | $0.042 | 0/1 | 0 |
| List-only | Explain why Earth has seasons | $0.059 | 0/0 | 0 |

### Option faults

- Partial understander · Explain why Earth has seasons, step 2: the check's option (2) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 55 | 2 | 0 | 0 | 0 | 2 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 165 | 1 | 0 | 1 | 0 | 0 | 0 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 35 | 6 | 3 | 1 | 0 | 2 | 0 | 14 | 35 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| hunch option | 106 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 106 | 1 | 1 | 1 | 0 | 0 | 0 | 4.9 |
| teaching | 367 | 40 | 39 | 0 | 0 | 0 | 1 | 133 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 50 | 7 | 1 | 4 | 1 | 1 | 0 | 13 | 50 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| option | 140 | 15 | 0 | 15 | 0 | 0 | 0 | 5 | 140 | 0 | 0 | 0 | 0 | 0 | 1 | 4.9 |
| reply | 143 | 9 | 0 | 9 | 0 | 0 | 0 | 78 | 143 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| contrast | 8 | 2 | 0 | 2 | 0 | 0 | 0 | 2 | 8 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| contrast option | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 8 | 7 | 0 | 7 | 0 | 0 | 0 | 5 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 1101 | 89 | 43 | 39 | 1 | 5 | 1 | 282 | 514 | 4 | 1 | 4 | 0 | 0 | 1 | 4.9 |

### Untaught terms in checks and options

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 1, contrast: "power rule" in "Take the curve y = 2ˣ at x = 0. Its height is 1, and its slope is about 0.693. If the power rule applied to 2ˣ, what would it predict for the slope at x = 0?"

### Judge fails, first few

- Step 1, contrast: "Take the curve y = 2ˣ at x = 0. Its height is 1, and its slope is about 0.693. If the power rule applied to 2ˣ, what would it predict for the slope at x = 0?" · hardest: "If the power rule applied to 2ˣ" → "If you used the power rule on 2ˣ"
- Step 5, hunch: "Knowing that slope equals height times a base-dependent multiplier, what multiplier does the base e produce?" · hardest: "Knowing that slope equals height times a base-dependent multiplier" → "Since slope equals height times a multiplier set by the base"
- Step 5, hunch option: "ln(2)" · hardest: "ln(2)" → "the natural log of 2"
- Step 2, reply: "That looks like the rule for polynomials like x^2. For e^x, the slope simply matches the curve's height." · hardest: "the rule for polynomials like x^2" → "powers like x^2"

Rare words seen (Zipf < 3, not taught): steepness, exponent, skateboarder, squaring, steeper, tripling, multiplies, eˣ, flattens, steeply, factoring, x⁴, x³, shallower, bˣ, lockstep, overpower, gyroscope, swivel, unchanging, swiveled, mountaintop, sunlit, diluting, dimmer, hundredth, fingernail, midwinter, slanted, swamping, falkland, falklands, megajoules.

<!-- gate-totals: {"sessions":10,"tutorCostUsd":0.6701,"wording":{"items":1101,"flagged":89,"judged":514,"judgeFailing":4,"untaught":1},"optionFaults":0,"fillerOptions":1,"wrongIdea":{"offered":11,"caught":3}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly effectively scaffolded the conceptual journey for a lost beginner, using concrete numerical worked examples and contrast questions to dismantle persistent confusions between height, slope, and base values. This allowed the learner to independently and accurately explain why the derivative of eˣ is eˣ by the session's end.

- Re-teach (new angle), step 4: Broadly re-taught the exponential rate of change using a concrete numerical worked example comparing rises over tiny intervals.
- Re-teach (new angle), step 6: Broadly re-taught how base multipliers work using a step-by-step worked example with base 3 to distinguish the base from its slope multiplier.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

The session effectively broke down the learner's persistent power-rule misconception by contrasting powers with exponentials. By the end, the learner independently and clearly articulated why the derivative of eˣ is eˣ.

- Hunch leak, step 6: The hunch asks how slope compares to height right after stating "Since the slope multiplier for eˣ is 1", directly giving away that the slope equals the height.
- Re-teach (new angle), step 3: Broadly re-taught the exponential slope multiplier using a contrasting-case angle comparing power curves like x³ to exponential curves like 3ˣ.

### Partial understander · Explain why the derivative of eˣ is eˣ

The session effectively diagnosed the learner's initial confusion about the slope of eˣ at x = 0 and resolved it through clear, sequential steps. The learner successfully connected the proportional property of exponential curves to why the derivative of eˣ is eˣ.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly effectively resolved the learner's initial misconception about exponential curves sharing the same slope at x = 0. The learner mastered the material and articulated a clear, mathematically sound synthesis of why the derivative of eˣ is eˣ.

- Hunch leak, step 3: The hunch explicitly specifies the formula and values, asking what the slope is "If a curve's slope is always its current height times its slope at x = 0, and that initial slope is 1", directly implying the answer y * 1 = y.
- Interactives dropped: teachingcheck: The readout 'slope at x = 0' gives the exact numerical slope for b = 2 (0.69) and b = 4 (1.39), directly leaking the check's answer that 4ˣ has a greater slope than 2ˣ. ×1.

### List-only · Explain why the derivative of eˣ is eˣ

The progression logically connected slope-height proportionality to the definition of the base e. The learner followed each concept clearly and successfully synthesized all pieces at the end.

- Hunch leak, step 4: By asking what the factor is "Between base 2 (factor ~0.69) and base 3 (factor ~1.10)", the question plainly implies the answer because "Exactly 1" is the only option in that range.

### Lost beginner · Explain why Earth has seasons

Broadly effectively supported the beginner by addressing persistent distance misconceptions with concrete contrasts and re-teaching failed steps with relatable physical analogies and contrasting cases. As a result, the learner successfully synthesized and articulated the full mechanism behind seasonal change in their own words.

- Re-teach (new angle), step 4: Broadly re-taught axial tilt using an analogy of walking around a table holding a pencil pointed at a distant poster ("Imagine walking in a circle around a table while holding a pencil tilted toward a poster").
- Re-teach (new angle), step 6: Broadly re-taught how tilt affects hemispheres using contrasting cases of an upright planet versus a tilted planet ("Imagine a planet standing straight up with zero tilt as it orbits the Sun").
- Re-teach (new angle), step 12: Broadly re-taught the combined cause of seasons by contrasting Canada and Argentina in July ("In Canada, the noon Sun climbs high overhead... In Argentina, the midday Sun stays low on the horizon").

### Confidently wrong · Explain why Earth has seasons

The session smoothly dismantled the learner's distance misconception using the campfire scale analogy and effectively established the twin mechanisms of beam concentration and day length. The learner engaged thoughtfully with the checks and produced a complete, accurate final explanation.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

The edge-finding questions quickly isolated the learner's single misconception regarding simultaneous seasons across hemispheres. Broadly targeted this gap with clear, focused explanations, enabling the learner to synthesize the full mechanism accurately in the final explanation.

- Nothing flagged.

### Expert · Explain why Earth has seasons

The instruction effectively isolated and corrected the expert learner's single misconception regarding axial tilt distance. The learner quickly demonstrated thorough understanding and gave an articulate final explanation.

- Nothing flagged.

### List-only · Explain why Earth has seasons

The instruction effectively addressed the learner's list-only tendency by re-teaching unlinked facts with concrete worked examples after the first explanation. This enabled the learner to synthesize the separate concepts into a coherent, causal explanation of Earth's seasons.

- Re-teach (new angle), step 4: Broadly re-taught how steeper sunlight angles and longer daylight hours combine by using a worked numerical example multiplying watts by daylight hours.
- Re-teach (new angle), step 5: Broadly re-taught opposite seasons across hemispheres using a concrete numerical comparison of daylight hours, sun angles, and solar energy totals between London and the Falkland Islands on June 21.

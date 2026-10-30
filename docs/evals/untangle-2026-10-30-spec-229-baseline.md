# Untangle baseline after spec #229 (options, plain wording)

Run 2026-10-30 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.13.0` · harness prompt version `2.0.0` · 8 sessions.

The new baseline for the gate (spec #229, ticket #236): options on hunches, checks and contrasts; personas pick, think, set the Gut Check and each hold one wrong idea; the gate now measures option faults, plain wording and spend. Spend is compared against the last run before options, [the spec #204 final run](untangle-2026-10-28-spec-204-final.md). Its wording counts are what later runs must not exceed. As recorded, it fails the option-fault rule: the step reviewer read two wrong options as standing for no real wrong idea that matches their tags (listed below). The code check found nothing. An earlier attempt at this run crashed one session in the engine (a repeated wrong idea that no earlier step had recorded). That is fixed on this branch, and this run is the rerun.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 20 | 40 | $0.093 | 0 | 1 | 0 | 0 | 2/5 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 16 | 24 | $0.060 | 0 | 2 | 0 | 1 | 0/2 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 13 | 14 | $0.039 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 6 | 4 | $0.012 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 24 | 44 | $0.111 | 0 | 0 | 0 | 0 | 1/5 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 16 | 24 | $0.063 | 0 | 0 | 0 | 0 | 1/2 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 11 | 12 | $0.037 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 18 | 28 | $0.075 | 0 | 0 | 0 | 0 | 0/2 | yes | 0 |
| **All (8)** | | | 124 | 190 | $0.490 | 0 | 3 | 0 | 1 | 4/16 | 8/8 | 0 |

Tutor cost per struggling Fact: $0.035 (14 of 24 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.572. Whole run: $1.063.

## Gate

Against untangle-2026-10-28-spec-204-final.md. Fail: any option fault or untaught term, a rise in flagged or judge-failing items, or spend per session up more than 20%. The 10% wording floors are reported until calibration (#239).

| Check | Result | Detail |
|---|---|---|
| Option faults | fail | 2 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Script-flagged items | report | 250 of 827 (30%), over the 10% floor; reported until calibration (#239) |
| Judge-failing items | report | 7 of 393 (2%); reported until calibration (#239) |
| Wording no-regress | report | no wording counts in the baseline: this run records them |
| Spend per session | pass | $0.061 against $0.069 (-11%; over +20% fails) |
| Wrong idea caught | report | 4 of 8 checks offering the persona's wrong idea (50%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.093 | 1/1 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.060 | 2/2 | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.039 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.012 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.111 | 0/0 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.063 | 0/1 | 0 |
| Partial understander | Explain why Earth has seasons | $0.037 | 0/2 | 0 |
| Expert | Explain why Earth has seasons | $0.075 | 1/2 | 1 |

### Option faults

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 1: the check's option (3) stands for no real wrong idea
- Expert · Explain why Earth has seasons, step 5: the check's option (2) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 46 | 5 | 0 | 4 | 0 | 1 | 0 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 138 | 34 | 0 | 34 | 0 | 0 | 0 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 24 | 11 | 6 | 11 | 0 | 0 | 0 | 5 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| teaching | 250 | 59 | 59 | 0 | 0 | 0 | 0 | 71 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 40 | 35 | 6 | 34 | 2 | 2 | 0 | 11 | 40 | 7 | 0 | 0 | 7 | 0 | 0 | 4.7 |
| option | 96 | 57 | 7 | 57 | 0 | 0 | 0 | 8 | 96 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 104 | 27 | 0 | 27 | 0 | 0 | 0 | 63 | 104 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 12 | 11 | 3 | 11 | 0 | 0 | 0 | 4 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| contrast option | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 12 | 11 | 1 | 11 | 0 | 0 | 0 | 9 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 827 | 250 | 82 | 189 | 2 | 3 | 0 | 197 | 393 | 7 | 0 | 0 | 7 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 5, check: "The curve 3ˣ has a slope multiplier of about 1.10. Would the slope multiplier for 4ˣ be greater than 1.10, less than 1.10, or equal to 1.10, and why?" · hardest: "Would the slope multiplier for 4ˣ be greater than 1.10, less than 1.10, or equal to 1.10, and why?" → "Is the slope multiplier for 4ˣ greater, less, or equal, and why?"
- Step 3, check: "At a point on the curve y = e^x where the height is 7, what is the slope, and why?" · hardest: "what is the slope, and why?" → "what is the slope and reason?"
- Step 5, check: "A mold colony grows so its area at day t is e^t. How fast is the colony growing at day t = 5, and why?" · hardest: "How fast is the colony growing at day t = 5, and why?" → "What is its growth rate at day 5, and why?"
- Step 2, check: "Two identical patches of dry soil sit side by side under a heat lamp. Patch A is placed flat, directly beneath the bulb. Patch B is propped up on a steep wedge, so the light hits it at a sharp slant. Which patch of soil warms up faster, and why?" · hardest: "propped up on a steep wedge" → "tilted on a wedge"
- Step 10, check: "In June, the northern half of Earth leans toward the Sun while the southern half leans away. What season is starting in Argentina, and why?" · hardest: "What season is starting in Argentina, and why?" → "Which season starts in Argentina, and why?"
- Step 2, check: "Imagine Earth kept its tilt, but moved three times farther away from the Sun in January than in July. How would January weather compare between the northern and southern halves of Earth, and why?" · hardest: "moved three times farther away from the Sun in January than in July" → "was three times farther from the Sun in January"
- Step 4, check: "A planet has a tilted axis, but its atmosphere reflects all sunlight into a dim, low slant everywhere, even though days in the tilted half last 18 hours. Why does that half stay cold?" · hardest: "atmosphere reflects all sunlight into a dim, low slant everywhere" → "air bends all sunlight to hit the ground at a low angle"

Rare words seen (Zipf < 3, not taught): steeper, steepens, steepness, steeply, eˣ, multiplies, cubed, subtracting, exponent, gentler, b⁰, cˣ, sunbeams, slanted, dimmer, gyroscope, eraser, shallower, lengthens, meaningfully, toothpick, sunlit, propping, smearing, mountaintop, slanting, thousandths.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.4904,"wording":{"items":827,"flagged":250,"judged":393,"judgeFailing":7,"untaught":0},"optionFaults":2,"wrongIdea":{"offered":8,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly successfully supported a lost beginner by pivoting to concrete numerical worked examples whenever abstract explanations failed to stick. By the end, the learner clearly articulated in their own words how the base sets the slope multiplier and why e gives a derivative equal to itself.

- Hunch leak, step 6: The hunch gives multipliers for base 2 (0.69) and base 3 (1.10), making the question of which base yields 1 obviously "between 2 and 3".
- Re-teach (same angle), step 2: Broadly repeated the previous teaching after the learner missed the check in Step 1 ("fresh check, same teaching").
- Re-teach (new angle), step 3: Broadly retaught the fact using explicit slope-to-height ratio calculations at various points ("Check height 2 on curve 2ˣ").
- Re-teach (same angle), step 5: Broadly offered a fresh check with the previous teaching after the contrast question in Step 4 ("fresh check, same teaching").
- Re-teach (new angle), step 7: Broadly retaught the role of the multiplier using a worked example calculating slopes at height 10 ("Test base 2 at height 10").
- Re-teach (same angle), step 9: Broadly presented a fresh check without changing angle after the contrast in Step 8 ("fresh check, same teaching").

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly effectively dismantled the learner's stubborn power-rule misconception through concrete contrast cases at x = 1 and x = 0. By the end, the learner clearly explained why exponential growth scales with height and why base e's multiplier of 1 leaves its derivative unchanged.

- Hunch leak, step 2: Broadly frames the question by noting base 2 is below 1 and base 3 is above 1, leaving 'exactly 1' as the obvious intermediate value for base e.
- Hunch leak, step 4: Broadly asks how slope compares to height after explicitly stating 'Knowing that base e has a multiplier of 1', giving away that the slope equals the height.
- Factual error, step 1: Broadly falsely claims 'You thought that when the curve gets twice as tall, its steepness wouldn't just scale by that same factor of two', directly contradicting the learner's hunch answer.
- Re-teach (same angle), step 3: Broadly retaught the definition of e as having a multiplier of 1 using the same teaching before providing a fresh check.
- Re-teach (same angle), step 5: Broadly retaught why the derivative of e^x is e^x using the same teaching before providing a fresh check.

### Partial understander · Explain why the derivative of eˣ is eˣ

The session was well-structured and guided the learner smoothly from base-dependent slope scaling to the definition of e. The learner demonstrated solid conceptual understanding on every check and produced a complete, accurate final explanation.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The expert learner answered every edge-finding diagnostic question correctly with clear reasoning. As a result, Broadly appropriately verified complete mastery and closed without needing any teaching steps.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly effectively guided a lost beginner through the mechanics of seasons using concrete contrasts and clear physical analogies. The learner systematically dismantled common misconceptions about distance and tilt, ultimately explaining the complete phenomenon in their own words.

- Re-teach (same angle), step 2: Broadly offered another go at the Fact without introducing a new angle, moving straight to a fresh check.
- Re-teach (new angle), step 4: Broadly re-taught the Fact using a contrasting case comparing a hypothetical planet on an eccentric orbit to real Earth.
- Re-teach (same angle), step 6: Broadly offered another go at the Fact without introducing a new angle, proceeding directly to a fresh check.
- Re-teach (same angle), step 8: Broadly offered another go at the Fact without introducing a new angle, proceeding directly to a fresh check.
- Re-teach (same angle), step 10: Broadly offered another go at the Fact without introducing a new angle, proceeding directly to a fresh check.

### Confidently wrong · Explain why Earth has seasons

The tutor successfully diagnosed and broke the learner's persistent misconception that axial tilt warms a hemisphere by moving it physically closer to the Sun. Through targeted contrast questions and an effective visual analogy, the learner gained a complete understanding of how angle and day length drive the seasons.

- Re-teach (same angle), step 2: Broadly repeated the previous teaching before issuing a fresh check ("same teaching").
- Re-teach (new angle), step 3: Broadly re-taught the Fact using a mental picture of a marble and a lantern across a football field ("Picture standing a football field away from a bright lantern").

### Partial understander · Explain why Earth has seasons

Broadly effectively diagnosed the learner's misconception regarding simultaneous seasons across both hemispheres and resolved it with clear mechanical analogies. The learner was able to synthesize the concepts and explain the mechanism behind seasons accurately in their own words.

- Nothing flagged.

### Expert · Explain why Earth has seasons

Broadly successfully identified and addressed the expert learner's single misconception regarding proximity to the heat source using effective contrast prompts. By the end of the session, the learner gave a complete and accurate explanation of how axial tilt and daylight duration cause seasons.

- Re-teach (same angle), step 2: Broadly retaught the fact about light spreading across a wider patch without introducing a new angle, proceeding directly with 'fresh check, same teaching'.
- Re-teach (same angle), step 4: Broadly retaught the fact about heat concentration per square foot without presenting a new angle, proceeding directly with 'fresh check, same teaching'.

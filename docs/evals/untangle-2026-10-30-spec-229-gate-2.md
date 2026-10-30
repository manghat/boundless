# Untangle after spec #229 gate fixes (prompt 1.14.0)

Run 2026-10-30 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.14.0` · harness prompt version `2.0.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 18 | 34 | $0.091 | 0 | 1 | 0 | 0 | 3/3 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 22 | 34 | $0.095 | 0 | 1 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 15 | 17 | $0.045 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 6 | 4 | $0.012 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 16 | 29 | $0.085 | 0 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 18 | 27 | $0.080 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 15 | 17 | $0.044 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 12 | $0.039 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 121 | 174 | $0.491 | 0 | 2 | 0 | 0 | 6/6 | 8/8 | 1 |

Tutor cost per struggling Fact: $0.045 (11 of 27 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.522. Whole run: $1.013.

## Gate

Against untangle-2026-10-30-spec-229-baseline.md. Fail: any option fault or untaught term, a rise in flagged or judge-failing items, or spend per session up more than 20%. The 10% wording floors are reported until calibration (#239).

| Check | Result | Detail |
|---|---|---|
| Option faults | fail | 3 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Script-flagged items | report | 188 of 864 (22%), over the 10% floor; reported until calibration (#239) |
| Judge-failing items | report | 2 of 379 (1%); reported until calibration (#239) |
| Wording no-regress | pass | flagged 188 (baseline 250), judge-failing 2 (baseline 7) |
| Spend per session | pass | $0.061 against $0.061 (+0%; over +20% fails) |
| Wrong idea caught | report | 3 of 9 checks offering the persona's wrong idea (33%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.091 | 1/1 | 2 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.095 | 1/2 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.045 | 0/2 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.012 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.085 | 0/0 | 1 |
| Confidently wrong | Explain why Earth has seasons | $0.080 | 1/2 | 0 |
| Partial understander | Explain why Earth has seasons | $0.044 | 0/1 | 0 |
| Expert | Explain why Earth has seasons | $0.039 | 0/1 | 0 |

### Option faults

- Lost beginner · Explain why the derivative of eˣ is eˣ, step 7: the check's option (1) stands for no real wrong idea
- Lost beginner · Explain why the derivative of eˣ is eˣ, step 7: the check's option (2) stands for no real wrong idea
- Lost beginner · Explain why Earth has seasons, step 5: the check's option (3) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 48 | 8 | 3 | 7 | 0 | 1 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 144 | 27 | 0 | 27 | 0 | 0 | 0 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 27 | 11 | 4 | 9 | 0 | 3 | 0 | 8 | 27 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 81 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 81 | 1 | 0 | 1 | 0 | 0 | 0 | 5.0 |
| teaching | 293 | 58 | 58 | 0 | 0 | 0 | 0 | 85 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 38 | 24 | 5 | 24 | 0 | 1 | 0 | 12 | 38 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| option | 100 | 35 | 2 | 34 | 0 | 0 | 1 | 2 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 103 | 9 | 0 | 9 | 0 | 0 | 0 | 52 | 103 | 1 | 1 | 1 | 0 | 0 | 0 | 4.9 |
| contrast | 6 | 6 | 2 | 6 | 0 | 0 | 0 | 1 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast option | 18 | 5 | 0 | 5 | 0 | 0 | 0 | 1 | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 6 | 5 | 0 | 5 | 0 | 0 | 0 | 1 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 864 | 188 | 74 | 126 | 0 | 5 | 1 | 184 | 379 | 2 | 1 | 2 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 3, reply: "That only happens during the equinoxes between the extremes. Six months moves Earth to the exact opposite side, so the lean reverses completely." · hardest: "That only happens during the equinoxes between the extremes." → "That only happens halfway between, not six months later."
- Step 2, hunch option: "Earth's magnetic shield weakens over that half" · hardest: "Earth's magnetic shield weakens over that half" → "Earth's magnetic protection gets weaker there"

Rare words seen (Zipf < 3, not taught): steepness, bˣ, steeply, hiker, quadrupled, steeper, quadrupling, multiplies, flattening, x³, x⁵, x⁷, tenfold, overshoots, eˣ, exponent, swivels, slanted, gyroscope, wobbling, swivel, eraser, dimmer, streetlight, dimming, unnoticeable, sliver, thicken, shallower, sunlit, overpowers, orbited, unfiltered, hundredth, smearing.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.4909,"wording":{"items":864,"flagged":188,"judged":379,"judgeFailing":2,"untaught":0},"optionFaults":3,"wrongIdea":{"offered":9,"caught":3}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly effectively supported this beginner by switching to concrete numerical worked examples whenever abstract concepts failed to land. This enabled the learner to grasp each step and provide an accurate final explanation in their own words.

- Hunch leak, step 7: The question asks what the rate of change is right after stating "If a curve grows so that its rate of change matches its height at every point".
- Re-teach (new angle), step 4: Broadly re-taught the concept using a concrete numerical worked example comparing height 5 and height 20.
- Re-teach (new angle), step 6: Broadly re-taught how base affects slope using a worked example comparing bases 2 and 4 at height 1.
- Re-teach (new angle), step 8: Broadly re-taught the slope calculation for base e using a worked numerical example contrasting a multiplier of 2 against a multiplier of 1.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly effectively dismantled the learner's entrenched reliance on the power rule by using concrete numerical counterexamples during a necessary detour. This enabled the learner to grasp how base multipliers connect height to slope and clearly explain why the derivative of eˣ is eˣ.

- Hunch leak, step 7: Broadly stated that base 2 has a multiplier of 0.69 and base 3 has 1.10, plainly implying that a multiplier of 1 requires a base between 2 and 3.
- Re-teach (new angle), step 5: Broadly re-taught the fact using a worked-example angle comparing 2ˣ and 10ˣ from height 1 to x = 1.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly broke down the proportional relationship between slope and height across exponential curves clearly, leading the learner smoothly to the special definition of base e. The learner mastered each conceptual piece and gave a complete explanation of the goal in their own words.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The diagnostic Edge Finding confirmed the learner already possessed complete mastery of every concept along the route. Broadly recognized this and closed the session without unnecessary instruction.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly effectively supported the lost beginner by providing concrete analogies and contrasting cases when concepts failed to land initially. By the end, the learner developed a clear conceptual model and explained the causes of seasons thoroughly in their own words.

- Re-teach (new angle), step 4: Broadly retaught hemisphere lean using a picture of walking around a lamp with a pencil ("Picture the lamp: Put a bright lamp on a table").
- Re-teach (new angle), step 6: Broadly retaught seasonal daylight and heating using Australia's summer in January as a contrasting case ("Australia is experiencing its hottest summer weeks at that exact same time").

### Confidently wrong · Explain why Earth has seasons

Broadly effectively dismantled the learner's persistent distance misconception using well-targeted contrast questions and analogies. By the end, the learner discarded their wrong ideas and articulated a complete, accurate explanation of why seasons occur.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

The teaching clearly addressed the learner's initial misconceptions regarding Earth-Sun distance and simultaneous hemisphere seasons through well-targeted scenarios. As a result, the learner synthesized all the core mechanisms into a complete explanation in their own words.

- Nothing flagged.

### Expert · Explain why Earth has seasons

Broadly accurately identified the expert learner's single misconception from Edge Finding and efficiently targeted only the necessary facts. The learner quickly resolved the misunderstanding and gave an articulate final synthesis.

- Nothing flagged.

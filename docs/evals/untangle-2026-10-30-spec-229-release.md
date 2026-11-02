# Untangle spec #229 release baseline (prompt 1.14.0)

Run 2026-10-30 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.14.0` · harness prompt version `2.0.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 24 | 44 | $0.106 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 15 | 27 | $0.064 | 0 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 13 | 14 | $0.038 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 11 | $0.030 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 28 | 55 | $0.180 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 12 | 14 | $0.037 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 12 | 16 | $0.039 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 13 | 16 | $0.042 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 128 | 197 | $0.536 | 0 | 1 | 0 | 0 | 3/3 | 8/8 | 1 |

Tutor cost per struggling Fact: $0.041 (13 of 28 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.606. Whole run: $1.142.

## Gate

Against untangle-2026-10-30-spec-229-gate-2.md. Fail: any option fault or untaught term, a rise in flagged or judge-failing items, or spend per session up more than 20%. The 10% wording floors are reported until calibration (#239).

**Note on Wording no-regress.** This run uses the same prompt (1.14.0) as the run it's compared with ([gate 2](untangle-2026-10-30-spec-229-gate-2.md)), and nothing changed between them, so its 10.3-point rise in script-flagged share is run-to-run noise: the three runs of 2026-10-30 flagged 30%, 22% and 32%. The band (+10 points) was set from that spread and is not widened to pass this run. Hard rules all pass. This run is the release baseline. Calibration (#239) replaces the script caps and the band with real floors.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | report | 6 wrong options read as standing for no real wrong idea; no count in the baseline |
| Script-flagged items | report | 286 of 893 (32%), over the 10% floor; reported until calibration (#239) |
| Judge-failing items | report | 4 of 432 (1%); reported until calibration (#239) |
| Wording no-regress | fail | flagged 32% (baseline 22%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.067 against $0.061 (+9%; over +20% fails) |
| Wrong idea caught | report | 3 of 5 checks offering the persona's wrong idea (60%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.106 | 1/1 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.064 | 1/2 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.038 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.030 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.180 | 1/1 | 1 |
| Confidently wrong | Explain why Earth has seasons | $0.037 | 0/0 | 2 |
| Partial understander | Explain why Earth has seasons | $0.039 | 0/1 | 0 |
| Expert | Explain why Earth has seasons | $0.042 | 0/0 | 3 |

### Option faults

- Lost beginner · Explain why Earth has seasons, step 11: the check's option (3) stands for no real wrong idea
- Confidently wrong · Explain why Earth has seasons, step 3: the check's option (2) stands for no real wrong idea
- Confidently wrong · Explain why Earth has seasons, step 3: the check's option (3) stands for no real wrong idea
- Expert · Explain why Earth has seasons, step 1: the check's option (3) stands for no real wrong idea
- Expert · Explain why Earth has seasons, step 2: the check's option (2) stands for no real wrong idea
- Expert · Explain why Earth has seasons, step 2: the check's option (3) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 46 | 8 | 1 | 6 | 0 | 2 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 138 | 47 | 0 | 47 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 28 | 16 | 9 | 16 | 2 | 1 | 0 | 9 | 28 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 85 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 85 | 1 | 0 | 1 | 0 | 0 | 0 | 5.0 |
| teaching | 277 | 74 | 74 | 0 | 0 | 0 | 0 | 92 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 42 | 36 | 6 | 34 | 3 | 0 | 0 | 11 | 42 | 2 | 0 | 0 | 2 | 0 | 0 | 4.7 |
| option | 106 | 52 | 1 | 52 | 0 | 0 | 0 | 10 | 106 | 0 | 0 | 0 | 0 | 0 | 1 | 4.9 |
| reply | 112 | 29 | 1 | 28 | 0 | 0 | 1 | 77 | 112 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast | 12 | 10 | 1 | 10 | 1 | 0 | 0 | 2 | 12 | 1 | 1 | 0 | 1 | 0 | 1 | 4.7 |
| contrast option | 35 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 35 | 0 | 0 | 0 | 0 | 0 | 1 | 5.0 |
| fix | 12 | 12 | 0 | 12 | 0 | 0 | 0 | 3 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 893 | 286 | 93 | 207 | 6 | 3 | 1 | 227 | 432 | 4 | 1 | 1 | 3 | 0 | 3 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 6, check: "On an exponential curve, the height at point A is 2 and the slope is 6. At point B, the height reaches 6. What is the slope at point B, and why?" · hardest: "What is the slope at point B, and why?" → "What is the slope at point B? Explain why."
- Step 2, check: "A desk lamp shines a steady beam straight down onto a flat notebook. If you tilt the notebook up like a ramp while keeping the lamp in place, what happens to the lit spot on the page, and why?" · hardest: "what happens to the lit spot on the page, and why" → "what happens to the lit spot, and why"
- Step 7, contrast: "Hold a flashlight in the middle of a room, and hold a pencil tilted toward the door. Walk across the room so the flashlight is now between you and the door. Which way does the pencil lean relative to the flashlight?" · hardest: "Walk across the room so the flashlight is now between you and the door." → "Walk past the flashlight so it is behind you."
- Step 3, hunch option: "Stronger solar flares from the Sun" · hardest: "Stronger solar flares from the Sun" → "Stronger heat bursts from the Sun"

Rare words seen (Zipf < 3, not taught): steepness, exponent, eˣ, logarithm, nonzero, steeply, lockstep, steeper, multiplies, squaring, tripling, proportionally, e⁴², e⁷, steepnesses, flattens, x², subtracting, xⁿ, x⁴, calculable, gentler, overshoots, e², bˣ, b⁰, e¹, e³, lengthening, slanted, dimmer, mountaintop, gyroscope, swivels, leftward, sunlit, slanting, oblong, sunbeam, outweighing.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.5362,"wording":{"items":893,"flagged":286,"judged":432,"judgeFailing":4,"untaught":0},"optionFaults":0,"fillerOptions":6,"wrongIdea":{"offered":5,"caught":3}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly guided the beginner through concrete numerical examples and effective contrast questions whenever misunderstandings arose. By connecting slope, scaling, and the definition of e step by step, the learner developed a clear, self-directed grasp of why the derivative of eˣ is eˣ.

- Nothing flagged.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly handled the learner's confident misconception effectively by detouring to disprove the power rule with a concrete contrast. The numerical re-teaching on base e grounded the concept well, enabling a thorough final explanation.

- Re-teach (new angle), step 5: Broadly retaught the base e using a worked-example angle with numerical slope calculations: 'tracking the actual numbers'.

### Partial understander · Explain why the derivative of eˣ is eˣ

The teaching progressively built the connection between exponential slope-to-height scaling and the definition of the base e. The learner followed each step with applied numerical checks and clearly articulated the full reasoning at the end.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The session successfully resolved the learner's initial misunderstanding regarding base-dependent slope multipliers through clear, focused steps. The expert learner demonstrated full understanding with rigorous reasoning and gave an exact explanation of the goal.

- Hunch leak, step 2: The hunch asks how the slope formula compares to the function after directly stating that its 'rate of change at every point equals its current value,' stating the answer in the premise.

### Lost beginner · Explain why Earth has seasons

The teaching successfully dispelled the learner's initial misconceptions about distance causing seasons through well-chosen contrasts and physical analogies. The step-by-step progression enabled the beginner to provide a complete, intuitive explanation of the goal in their own words.

- Re-teach (new angle), step 8: Broadly re-taught the effect of Earth's fixed tilt relative to the Sun using a concrete room-and-lamp analogy ("Picture a lamp in the center of a room, and hold a ball tilted toward the clock on the far wall").

### Confidently wrong · Explain why Earth has seasons

Broadly effectively addressed the learner's distance misconception using clear beam-spread analogies and the January perihelion counterexample. The learner successfully internalized the concepts and explained the full mechanism of seasons in their own words.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly accurately identified and corrected the learner's initial misconception about axial rocking, then caught and resolved a slip about both hemispheres experiencing summer together. The re-teach provided a clear contrasting case with specific angles that enabled the learner to explain the goal fully in their own words.

- Re-teach (new angle), step 3: Broadly re-taught the effect of Earth's orbital position on hemisphere tilt using specific 23-degree angles and opposite solstices after the learner stated both hemispheres have summer simultaneously.

### Expert · Explain why Earth has seasons

The instruction effectively targeted the expert learner's single misconception regarding physical distance to the Sun. Through targeted counterexamples and application questions, the learner successfully discarded the misconception and fully explained the goal.

- Nothing flagged.

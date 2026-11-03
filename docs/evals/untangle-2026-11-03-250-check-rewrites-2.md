# Untangle after untaught-term and length-cue rewrites (#250), run 2

Run 2026-11-03 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.16.0` · harness prompt version `2.1.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 25 | 47 | $0.132 | 0 | 0 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 20 | 34 | $0.100 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 12 | 15 | $0.044 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 9 | 11 | $0.030 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 28 | 51 | $0.146 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 13 | 15 | $0.043 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 12 | 16 | $0.043 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 11 | 11 | $0.032 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 130 | 200 | $0.570 | 0 | 1 | 2 | 0 | 0 | 4/4 | 8/8 | 1 |

Tutor cost per struggling Fact: $0.038 (15 of 30 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.687. Whole run: $1.257.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 12 | 1 | 11 | 0 | 8.6 s | 3.0 s | $0.005 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 8 | 1 | 7 | 0 | 7.8 s | 2.9 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 0 | 3 | 0 | 8.3 s | 1.7 s | $0.005 | $0.001 |
| Expert | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 7.6 s | 4.8 s | $0.005 | $0.002 |
| Lost beginner | Explain why Earth has seasons | 12 | 0 | 12 | 0 | 8.0 s | 3.1 s | $0.005 | $0.001 |
| Confidently wrong | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 8.4 s | 4.4 s | $0.004 | $0.001 |
| Partial understander | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 8.4 s | 2.7 s | $0.004 | $0.001 |
| Expert | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 9.1 s | 4.3 s | $0.005 | $0.002 |
| **All (8)** | | 45 | 2 | 43 | 0 | 8.2 s | 3.1 s | $0.005 | $0.001 |

Interactive rate: 4% of teachings. Null rate: 96% of teachings. Drop rate: 0% of the 2 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

> **Note (#250):** run 2 of 2: every computed check passes. By hand, echoes accepted rose 1 → 2, both in the Partial understander sessions; re-run in `untangle-2026-11-03-250-echo-rerun.md` (4 sessions, 1 echo). Over the three runs this prompt has 3 echoes in 20 sessions against the baseline's 1 in 8, read as noise; the change doesn't touch how a check is kept from echoing the teaching.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 1 (baseline 1; a rise fails) |
| Script-flagged items | pass | 81 of 935 (9%) |
| Judge-failing items | pass | 1 of 451 (0%) |
| Wording no-regress | pass | flagged 9% (baseline 9%, +10 points fails), judge-failing 0% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.071 against $0.073 (-2%; over +20% fails) |
| Wrong idea caught | report | 5 of 10 checks offering the persona's wrong idea (50%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.132 | 1/1 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.100 | 2/4 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.044 | 0/1 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.030 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.146 | 1/1 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.043 | 1/2 | 1 |
| Partial understander | Explain why Earth has seasons | $0.043 | 0/1 | 0 |
| Expert | Explain why Earth has seasons | $0.032 | 0/0 | 0 |

### Option faults

- Confidently wrong · Explain why Earth has seasons, step 1: the check's option (3) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 44 | 0 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 132 | 1 | 0 | 1 | 0 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 30 | 4 | 3 | 0 | 0 | 1 | 0 | 8 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 88 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 88 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 308 | 30 | 29 | 0 | 0 | 0 | 1 | 102 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 45 | 8 | 3 | 3 | 2 | 1 | 0 | 16 | 45 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| option | 111 | 15 | 1 | 15 | 0 | 0 | 0 | 10 | 111 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| reply | 118 | 15 | 0 | 15 | 0 | 0 | 0 | 66 | 118 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| contrast | 12 | 1 | 1 | 1 | 0 | 0 | 0 | 3 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast option | 35 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 35 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| fix | 12 | 7 | 0 | 7 | 0 | 0 | 0 | 3 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| **All** | 935 | 81 | 37 | 42 | 2 | 2 | 1 | 222 | 451 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 1, reply: "January being slightly closer does not dictate which hemisphere gets summer or winter. Seasons do not swap because distance is not what drives them." · hardest: "does not dictate which hemisphere gets summer or winter" → "does not decide which half of Earth gets summer"

Rare words seen (Zipf < 3, not taught): steeper, eˣ, steeply, rocketing, steepness, launchpad, elapsed, flattens, multiplies, quadrupled, gentler, bʰ, exponent, bracketed, lockstep, x³, x⁵, x⁴, subtraction, fourfold, e², b⁰, bˣ, proportionally, overpower, gyroscope, swivels, eraser, dimming, slanted, mountaintop, midwinter, dimmer, thousandth, cloudless, swath, radiates.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.5701,"wording":{"items":935,"flagged":81,"judged":451,"judgeFailing":1,"untaught":0},"optionFaults":0,"fillerOptions":1,"wrongIdea":{"offered":10,"caught":5}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The tutor successfully guided a lost beginner through each foundational step using clear numerical worked examples and contrast questions whenever misconceptions arose. By the end, the learner was able to fully synthesize and explain why the derivative of eˣ is eˣ in their own words.

- Re-teach (new angle), step 4: Broadly re-taught that slope increases with height using a worked example calculating slopes of 4ˣ across consecutive steps.
- Re-teach (new angle), step 8: Broadly re-taught that the slope multiplier depends on the base using a worked example comparing 2ˣ and 8ˣ at height 8.
- Re-teach (new angle), step 10: Broadly re-taught that base e gives a multiplier of 1 using a numerical worked example comparing base 2, base 3, and base e at height 5.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly successfully dismantled the learner's strong power-rule misconception by stepping down into a detour and demonstrating that 2ˣ is not flat at x = 0. A numerical worked example then anchored the proportionality concept, allowing the learner to clearly explain the goal in their own words.

- Hunch leak, step 7: The hunch asks what makes e unique after stating that some multipliers are "smaller than 1 and some larger", plainly pointing to 1 as the answer.
- Re-teach (new angle), step 5: Broadly retaught exponential slope proportionality using a numerical worked example comparing the slope-to-height ratio of y = 2ˣ at x = 1 and x = 3.

### Partial understander · Explain why the derivative of eˣ is eˣ

The progression broke the concept down logically into proportionality, base tuning, and scaling. The learner was able to synthesize all the components into an accurate final explanation.

- Echo accepted, step 2: The check asked "What is the slope of eˣ at x = 0?", which directly repeated the teaching's exact statement that it is "exactly 1" without requiring any reasoning.

### Expert · Explain why the derivative of eˣ is eˣ

The session efficiently identified and resolved the expert learner's single misconception about base-dependent slope-to-height ratios. The learner concluded with a comprehensive explanation connecting all core ideas of the goal.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly effectively addressed the learner's initial misconceptions using well-targeted contrast questions throughout each step. This allowed the lost beginner to build genuine intuition and independently synthesize a complete explanation of the seasonal cycle.

- Nothing flagged.

### Confidently wrong · Explain why Earth has seasons

The tutoring successfully dismantled the learner's misconception that physical proximity drives seasons using a clear contrast case involving mountain peaks. The learner demonstrated strong comprehension of sunlight angle and axial tilt in both subsequent checks and the final explanation.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly effectively addressed the learner's initial misconceptions about distance and orbital motion. The learner progressed smoothly through the route and produced a clear, accurate explanation of seasons at the end.

- Echo accepted, step 1: The check posed the exact scenario described in the teaching bullet ('leans away from the Sun six months later on the opposite side'), allowing the learner to pass simply by matching the text.

### Expert · Explain why Earth has seasons

The diagnostic quickly surfaced the expert learner's single misconception regarding physical distance and tilt. The targeted route cleanly dismantled that misconception and allowed the learner to provide an exemplary synthesis of the goal.

- Nothing flagged.

# Spec #229 merged with spec #244 (interactives)

Run 2026-11-01 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.15.0` · harness prompt version `2.1.0` · 8 sessions.

**Release baseline (2026-11-01).** Spec #229 merged with spec #244 (interactives), after the teaching schema fix (6861226): the first run of this merge failed every teaching call ("invalid argument") with the options bounds beside the interactive. Every gate check passes. This replaces `untangle-2026-10-30-spec-229-release.md` as the baseline.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 20 | 33 | $0.094 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 14 | 21 | $0.059 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 13 | 16 | $0.050 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 11 | $0.031 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 28 | 48 | $0.141 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 14 | 19 | $0.056 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 14 | 21 | $0.065 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 13 | 15 | $0.042 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 127 | 184 | $0.538 | 0 | 2 | 0 | 0 | 0 | 3/3 | 8/8 | 0 |

Tutor cost per struggling Fact: $0.038 (14 of 27 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.628. Whole run: $1.165.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 8 | 0 | 8 | 0 | 7.4 s | 2.4 s | $0.005 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 5 | 1 | 4 | 0 | 7.4 s | 2.8 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 3 | 2 | 1 | 0 | 8.6 s | 2.7 s | $0.005 | $0.002 |
| Expert | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 6.3 s | 3.8 s | $0.005 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 12 | 1 | 11 | 0 | 7.5 s | 2.4 s | $0.005 | $0.001 |
| Confidently wrong | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 7.7 s | 5.1 s | $0.005 | $0.001 |
| Partial understander | Explain why Earth has seasons | 5 | 0 | 4 | 1 | 8.2 s | 3.2 s | $0.005 | $0.001 |
| Expert | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 7.8 s | 2.4 s | $0.005 | $0.001 |
| **All (8)** | | 42 | 4 | 37 | 1 | 7.7 s | 3.0 s | $0.005 | $0.001 |

Interactive rate: 10% of teachings. Null rate: 88% of teachings. Drop rate: 20% of the 5 interactives the tutor gave (teachingcheck: The widget is a static figure without interactive parameters or controls, so the learner cannot make the move the Fact is about. ×1).

## Gate

Against untangle-2026-10-30-spec-229-release.md. Fail: any option fault or untaught term, a rise in flagged or judge-failing items, or spend per session up more than 20%. The 10% wording floors are reported until calibration (#239).

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 4 (baseline 6; a rise fails) |
| Script-flagged items | report | 297 of 904 (33%), over the 10% floor; reported until calibration (#239) |
| Judge-failing items | report | 5 of 446 (1%); reported until calibration (#239) |
| Wording no-regress | pass | flagged 33% (baseline 32%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.067 against $0.067 (+0%; over +20% fails) |
| Wrong idea caught | report | 4 of 12 checks offering the persona's wrong idea (33%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.094 | 1/1 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.059 | 1/3 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.050 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.031 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.141 | 1/2 | 2 |
| Confidently wrong | Explain why Earth has seasons | $0.056 | 0/2 | 0 |
| Partial understander | Explain why Earth has seasons | $0.065 | 0/2 | 1 |
| Expert | Explain why Earth has seasons | $0.042 | 1/2 | 1 |

### Option faults

- Lost beginner · Explain why Earth has seasons, step 11: the check's option (1) stands for no real wrong idea
- Lost beginner · Explain why Earth has seasons, step 11: the check's option (3) stands for no real wrong idea
- Partial understander · Explain why Earth has seasons, step 5: the check's option (1) stands for no real wrong idea
- Expert · Explain why Earth has seasons, step 1: the check's option (3) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 46 | 9 | 3 | 9 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 138 | 28 | 0 | 28 | 0 | 0 | 0 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 27 | 16 | 8 | 13 | 1 | 3 | 0 | 7 | 27 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| hunch option | 83 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 83 | 2 | 0 | 2 | 0 | 0 | 0 | 4.9 |
| teaching | 274 | 91 | 91 | 0 | 0 | 0 | 1 | 88 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 42 | 35 | 11 | 34 | 2 | 1 | 0 | 10 | 42 | 1 | 0 | 0 | 1 | 0 | 0 | 4.6 |
| option | 117 | 61 | 2 | 61 | 0 | 0 | 0 | 4 | 117 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| reply | 120 | 32 | 1 | 32 | 0 | 0 | 0 | 61 | 120 | 1 | 0 | 1 | 0 | 0 | 0 | 4.8 |
| contrast | 12 | 11 | 3 | 11 | 0 | 0 | 0 | 6 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| contrast option | 33 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| fix | 12 | 12 | 1 | 12 | 0 | 0 | 0 | 2 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| **All** | 904 | 297 | 120 | 202 | 3 | 4 | 1 | 192 | 446 | 5 | 0 | 4 | 1 | 0 | 0 | 4.8 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 5, reply: "That applies the power rule, which only works when x is in the base. For y = e^x, the slope at any point matches its height, which is 5." · hardest: "only works when x is in the base" → "only works for functions like x^5"
- Step 7, hunch: "Earth's axis points toward the same star all year. If the North Pole leans toward the Sun in June, how is it oriented relative to the Sun six months later?" · hardest: "how is it oriented relative to the Sun" → "which way does it lean compared to the Sun"
- Step 7, hunch option: "It points perpendicular to the Sun" · hardest: "points perpendicular to the Sun" → "points side-on to the Sun"
- Step 2, hunch option: "It points perpendicular to the lamp." · hardest: "points perpendicular to the lamp" → "points sideways to the lamp"
- Step 3, check: "Imagine Earth shifted so that its tilt leaned the northern half 3,000 miles closer to the Sun, but the angle and daylight hours stayed the same all year. What would happen to the seasons?" · hardest: "leaned the northern half 3,000 miles closer to the Sun, but the angle and daylight hours stayed the same" → "moved 3,000 miles closer, but sunlight angle and daylight hours never changed"

Rare words seen (Zipf < 3, not taught): steepness, flattens, steeply, exponent, eˣ, steeper, bˣ, quadrupling, multiplies, quadrupled, lockstep, tripling, proportionally, flattening, e³, e², numerator, factored, bracketed, factoring, mʰ, mˣ, elongates, tightest, slanted, sunbeam, sloped, mountaintop, slanting, gyroscope, swivel, sunlit, shallower, outweighed, meaningfully, dwarfed, overpower, overpowering, halving, dimmer.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.5375,"wording":{"items":904,"flagged":297,"judged":446,"judgeFailing":5,"untaught":0},"optionFaults":0,"fillerOptions":4,"wrongIdea":{"offered":12,"caught":4}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The tutor successfully guided a lost beginner by clarifying the difference between slope and height and illustrating how exponential growth scales slopes proportionally. Concrete contrasts and a numerical worked example allowed the learner to formulate a complete and accurate final explanation.

- Re-teach (new angle), step 6: Broadly retaught the slope-height multiplier rule using a worked numerical example with y = 2ˣ after the learner confused the base with the multiplier in step 5.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly effectively dismantled the learner's persistent power-rule misconception using a targeted contrast case at x = 0. The progression from general exponential slope multipliers to base e enabled the learner to thoroughly explain the derivative in their own words.

- Hunch leak, step 4: The question notes that base 2 has a slope 'smaller than 1' and base 3 has a slope 'greater than 1', which plainly gives away that a base in between can have a slope tuned to equal 1.

### Partial understander · Explain why the derivative of eˣ is eˣ

The progression logically connected slope multipliers to base size, successfully guiding the learner from common misconceptions to understanding why e was defined to have a multiplier of 1. By the end, the learner clearly explained the goal using their own conceptual reasoning.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly properly identified the learner's advanced starting state and moved quickly through the remaining algebraic facts. The expert learner easily grasped and synthesized the underlying limit definition of e.

- Hunch leak, step 2: The question asks what value the multiplier must have for bˣ times the limit to equal bˣ, which trivially implies 1 by basic arithmetic.

### Lost beginner · Explain why Earth has seasons

Broadly guided the learner step-by-step through each concept, using contrast questions effectively whenever misconceptions surfaced about distance or spin speed. By the end, the learner was able to clearly explain in their own words how Earth's fixed tilt drives both sunlight concentration and day length.

- Nothing flagged.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively addressed the learner's persistent misconception that tilt causes seasons by moving a hemisphere physically closer to the Sun. By using numerical contrast and a worked-example comparison, Broadly dismantled the wrong idea and guided the learner to a complete explanation of the goal.

- Re-teach (new angle), step 3: Broadly re-taught the fact using a worked-example comparing the 3,000,000-mile orbital swing directly against the sub-3,000-mile tilt shift.

### Partial understander · Explain why Earth has seasons

The session effectively guided the learner through core seasonal mechanics, diagnosing a misconception at Step 2 and clarifying it with a clock-face analogy. By the end, the learner synthesized tilt, orbital motion, and opposite hemispheric seasons into a complete explanation.

- Re-teach (new angle), step 3: Broadly retaught how orbital position affects lean relative to the Sun using a clock-face analogy after the learner missed the check on a three-quarter orbit.
- Interactives dropped: teachingcheck: The widget is a static figure without interactive parameters or controls, so the learner cannot make the move the Fact is about. ×1.

### Expert · Explain why Earth has seasons

The session effectively targeted the expert learner's single misconception regarding physical distance versus sunlight angle. A well-placed contrast question dismantled the wrong idea, allowing the learner to clearly explain the full mechanism of the seasons.

- Nothing flagged.

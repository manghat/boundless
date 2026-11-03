# Untangle evaluation, wording caps calibrated and floors on (#239)

Run 2026-11-03 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.15.0` · harness prompt version `2.1.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 24 | 42 | $0.123 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 20 | 34 | $0.093 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 11 | 11 | $0.033 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 6 | 4 | $0.014 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 31 | 54 | $0.150 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 14 | 19 | $0.055 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 14 | 17 | $0.049 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 15 | 21 | $0.063 | 0 | 0 | 1 | 0 | 0 | 2/2 | yes | 0 |
| **All (8)** | | | 135 | 202 | $0.581 | 0 | 2 | 1 | 0 | 0 | 6/6 | 8/8 | 1 |

Tutor cost per struggling Fact: $0.036 (16 of 28 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.750. Whole run: $1.331.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 10 | 2 | 8 | 0 | 8.5 s | 2.4 s | $0.005 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 8 | 0 | 8 | 0 | 9.4 s | 2.5 s | $0.004 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 8.2 s | 4.3 s | $0.005 | $0.002 |
| Expert | Explain why the derivative of eˣ is eˣ | 0 | 0 | 0 | 0 | – | – | – | – |
| Lost beginner | Explain why Earth has seasons | 14 | 0 | 14 | 0 | 7.6 s | 3.6 s | $0.004 | $0.001 |
| Confidently wrong | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 8.2 s | 4.1 s | $0.005 | $0.002 |
| Partial understander | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 7.9 s | 3.9 s | $0.005 | $0.001 |
| Expert | Explain why Earth has seasons | 5 | 0 | 5 | 0 | 8.1 s | 5.6 s | $0.005 | $0.002 |
| **All (8)** | | 47 | 2 | 45 | 0 | 8.3 s | 3.5 s | $0.005 | $0.001 |

Interactive rate: 4% of teachings. Null rate: 96% of teachings. Drop rate: 0% of the 2 interactives the tutor gave.

## Gate

Against untangle-2026-11-01-spec-229-merged-244.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

> **Note (#239):** the one failure is a single untaught term ("f(x)" in a check), the known rare miss tracked in #250 (about 1 item in 470); the code under test is unchanged from the baseline, only the harness's caps and floors moved. Script-flagged items fall from 33% to 9% because the caps were calibrated, not because the wording changed. This run is the new baseline.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 1 (baseline 4; a rise fails) |
| Script-flagged items | pass | 88 of 965 (9%) |
| Judge-failing items | pass | 6 of 483 (1%) |
| Wording no-regress | pass | flagged 9% (baseline 33%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.073 against $0.067 (+8%; over +20% fails) |
| Wrong idea caught | report | 3 of 8 checks offering the persona's wrong idea (38%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.123 | 1/2 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.093 | 1/2 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.033 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.014 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.150 | 1/1 | 1 |
| Confidently wrong | Explain why Earth has seasons | $0.055 | 0/2 | 0 |
| Partial understander | Explain why Earth has seasons | $0.049 | 0/0 | 0 |
| Expert | Explain why Earth has seasons | $0.063 | 0/1 | 0 |

### Option faults

- Lost beginner · Explain why Earth has seasons, step 13: the check's option (2) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 45 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 135 | 1 | 0 | 1 | 0 | 0 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 28 | 3 | 1 | 0 | 0 | 2 | 0 | 7 | 28 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| hunch option | 83 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 83 | 1 | 0 | 1 | 0 | 0 | 0 | 5.0 |
| teaching | 302 | 31 | 31 | 0 | 0 | 0 | 0 | 86 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 47 | 11 | 3 | 3 | 4 | 2 | 0 | 19 | 47 | 2 | 1 | 1 | 2 | 0 | 0 | 4.7 |
| option | 127 | 14 | 0 | 14 | 0 | 0 | 0 | 3 | 127 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 131 | 17 | 2 | 16 | 0 | 0 | 0 | 78 | 131 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |
| contrast | 14 | 2 | 1 | 1 | 0 | 0 | 0 | 8 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 4.6 |
| contrast option | 39 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 39 | 1 | 0 | 0 | 0 | 1 | 1 | 4.9 |
| fix | 14 | 9 | 1 | 9 | 0 | 0 | 0 | 4 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| **All** | 965 | 88 | 39 | 44 | 4 | 4 | 0 | 227 | 483 | 6 | 1 | 4 | 2 | 1 | 1 | 4.9 |

### Untaught terms in checks and options

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 8, check: "f(x)" in "A function f(x) has a derivative formula that outputs 50 when x = 3. What does this tell you about the graph of e^x at that same point?"

### Judge fails, first few

- Step 5, contrast option: "It has a slope of 2." · hardest: "slope of 2" → "slope of two"
- Step 10, check: "At the point where the curve eˣ reaches a height of 12, what is its slope and why?" · hardest: "what is its slope and why?" → "what is its slope, and why?"
- Step 1, reply: "The power rule only works when the base is the variable and the power is a constant. For an exponential curve, slope directly tracks height." · hardest: "directly tracks height" → "is proportional to height"
- Step 4, hunch: "Can you use the power rule to differentiate 2^x?" · hardest: "Can you use the power rule to differentiate 2^x?" → "Can you use the power rule to find the slope of 2^x?"
- Step 8, check: "A function f(x) has a derivative formula that outputs 50 when x = 3. What does this tell you about the graph of e^x at that same point?" · hardest: "A function f(x) has a derivative formula that outputs 50 when x = 3." → "Suppose a formula gives a slope of 50 at x = 3."
- Step 4, hunch option: "It blocks the other half from catching any solar wind." · hardest: "blocks the other half from catching any solar wind" → "blocks solar wind from reaching the other half"

Rare words seen (Zipf < 3, not taught): steeper, steepness, steepens, multiplies, b⁰, gentler, shallower, steeply, factored, exponent, proportionally, tripling, x³, x², subtracting, x⁵, xˣ, unchanging, x⁴, x⁷, eˣ, bˣ, midpoint, sunlit, slanted, sunbeam, gyroscope, eraser, radiate, sunbeams, hundredth, meaningfully, lengthens, directness, overpowers, perihelion, ellipse, orbited, halving, slanting.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.5807,"wording":{"items":965,"flagged":88,"judged":483,"judgeFailing":6,"untaught":1},"optionFaults":0,"fillerOptions":1,"wrongIdea":{"offered":8,"caught":3}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Targeted contrast prompts consistently broke the learner's initial misconceptions about height and slope. By grounding the definition of e in concrete slope comparisons, Broadly enabled the learner to explain the final goal thoroughly in their own words.

- Hunch leak, step 9: The hunch sets up the exact equation by stating that slope equals "height times its starting slope" with a starting slope of 1, making height (eˣ) times 1 the plainly given answer.
- Re-teach (new angle), step 2: Broadly re-taught the proportional relationship between height and slope using a concrete numerical worked example.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly successfully broke the learner's persistent power-rule misconception via a well-placed detour and contrasting counterexamples. The subsequent worked example and step-by-step definition of the base e allowed the learner to synthesize the full argument in their own words.

- Hunch leak, step 7: The hunch states that the slope is a 'fixed multiple of its height everywhere' and that the multiplier is 1 at x = 0, plainly revealing that the multiplier at x = 5 is 1.
- Re-teach (new angle), step 5: Broadly retaught exponential slope proportionality using a concrete numerical worked example ('On the curve 2^x at x = 0, the height is 2^0 = 1').

### Partial understander · Explain why the derivative of eˣ is eˣ

The teaching targeted the single misconception identified in edge finding by contrasting how base values affect the slope multiplier. The learner quickly synthesized the concept and provided a clear, complete explanation of the goal.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The expert learner answered every edge-finding diagnostic question correctly with full mathematical reasoning. Broadly correctly recognized their complete mastery and moved straight to closing the session.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

The structured use of targeted contrast questions successfully broke the learner's misconceptions about distance and axial movement. By working through concrete physical comparisons, the learner built a solid conceptual model and explained the mechanism of seasons clearly in their own words.

- Re-teach (new angle), step 6: Broadly re-taught Earth's 24-hour rotation using a worked example breaking down 12 hours of day and 12 hours of night.

### Confidently wrong · Explain why Earth has seasons

Broadly effectively addressed the learner's persistent misconception that physical distance caused by axial tilt drives seasons by using an effective campfire contrast and mathematical worked example. This allowed the learner to fully grasp the role of sunlight angle and day length and explain the goal clearly in their own words.

- Re-teach (new angle), step 3: Broadly re-taught the Fact using a worked-example angle with concrete numbers comparing Earth's distance to the Sun against the shift from tilt.

### Partial understander · Explain why Earth has seasons

The teaching effectively resolved the learner's misconceptions about distance and simultaneous global seasons through clear conceptual contrasts and fresh scenario-based checks. The learner was able to fully explain the mechanism of seasons in their own words by the end of the session.

- Nothing flagged.

### Expert · Explain why Earth has seasons

Broadly accurately identified the expert learner's persistent blind spot during the first goal synthesis and reopened the relevant concepts. The numerical worked examples effectively dismantled the misconception, enabling the learner to provide a complete and accurate explanation.

- Echo accepted, step 4: The check asked whether Earth is closer to the Sun in January than in July, which directly repeated the taught fact that Earth is closest in January and could be answered without reasoning.
- Re-teach (new angle), step 4: Broadly re-taught that Earth is closest to the Sun in January using a worked example comparing the 5-million-kilometer orbital variation to the tiny distance shift from axial tilt.
- Re-teach (new angle), step 5: Broadly re-taught that distance changes sunlight strength negligibly compared to tilt using a worked example calculating that tilt shifts distance by less than 0.005 percent.

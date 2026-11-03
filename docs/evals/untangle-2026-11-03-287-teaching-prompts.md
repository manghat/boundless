# After #287 (teaching prompts, prompt 1.20.0)

Run 2026-11-03 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.20.0` · harness prompt version `2.2.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 21 | 42 | $0.129 | 0 | 1 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 17 | 30 | $0.084 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 9 | 11 | $0.031 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 11 | 11 | $0.032 | 0 | 1 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 37 | 69 | $0.209 | 0 | 0 | 0 | 0 | 0 | 3/3 | yes | 1 |
| Confidently wrong | Explain why Earth has seasons | closed | 18 | 28 | $0.092 | 0 | 0 | 0 | 0 | 0 | 1/1 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 11 | 11 | $0.031 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 13 | 15 | $0.048 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 137 | 217 | $0.657 | 0 | 3 | 0 | 0 | 0 | 8/8 | 8/8 | 2 |

Tutor cost per struggling Fact: $0.039 (17 of 31 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.777. Whole run: $1.433.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 10 | 0 | 10 | 0 | 11.7 s | 4.8 s | $0.004 | $0.002 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 7 | 0 | 7 | 0 | 10.5 s | 3.2 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 7.5 s | 7.9 s | $0.004 | $0.003 |
| Expert | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 16.3 s | 3.4 s | $0.005 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 17 | 0 | 17 | 0 | 9.5 s | 4.1 s | $0.005 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 6 | 0 | 6 | 0 | 8.6 s | 10.8 s | $0.005 | $0.003 |
| Partial understander | Explain why Earth has seasons | 2 | 0 | 2 | 0 | 7.6 s | 4.0 s | $0.004 | $0.002 |
| Expert | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 8.0 s | 2.4 s | $0.005 | $0.001 |
| **All (8)** | | 49 | 0 | 49 | 0 | 10.0 s | 5.0 s | $0.005 | $0.002 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | fail | 1 (any fails) |
| Untaught terms | fail | 1 checks or options (any fails) |
| Filler options | pass | 1 (baseline 1; a rise fails) |
| Script-flagged items | pass | 81 of 1020 (8%) |
| Judge-failing items | pass | 7 of 507 (1%) |
| Wording no-regress | pass | flagged 8% (baseline 9%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.082 against $0.073 (+13%; over +20% fails) |
| Wrong idea caught | report | 5 of 16 checks offering the persona's wrong idea (31%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.129 | 1/2 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.084 | 2/3 | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.031 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.032 | 0/1 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.209 | 0/2 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.092 | 2/4 | 0 |
| Partial understander | Explain why Earth has seasons | $0.031 | 0/2 | 0 |
| Expert | Explain why Earth has seasons | $0.048 | 0/2 | 1 |

### Option faults

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 6: the check fell back to free text (its options failed the code check twice)
- Expert · Explain why Earth has seasons, step 2: the check's option (2) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 44 | 1 | 0 | 0 | 0 | 1 | 0 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 132 | 3 | 0 | 3 | 0 | 0 | 0 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 31 | 5 | 1 | 2 | 0 | 3 | 0 | 7 | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| hunch option | 94 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 94 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 337 | 29 | 28 | 0 | 0 | 0 | 1 | 98 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 49 | 5 | 3 | 1 | 0 | 1 | 0 | 15 | 49 | 4 | 0 | 1 | 3 | 0 | 0 | 4.8 |
| option | 135 | 11 | 0 | 11 | 0 | 0 | 0 | 18 | 135 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 138 | 13 | 1 | 11 | 0 | 0 | 2 | 76 | 138 | 3 | 1 | 2 | 0 | 1 | 0 | 4.8 |
| contrast | 12 | 4 | 0 | 4 | 0 | 0 | 0 | 2 | 12 | 0 | 0 | 0 | 0 | 0 | 1 | 4.7 |
| contrast option | 36 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 36 | 0 | 0 | 0 | 0 | 0 | 1 | 4.9 |
| fix | 12 | 10 | 1 | 10 | 0 | 0 | 0 | 4 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4.4 |
| **All** | 1020 | 81 | 34 | 42 | 0 | 5 | 3 | 250 | 507 | 7 | 1 | 3 | 3 | 1 | 2 | 4.9 |

### Untaught terms in checks and options

- Confidently wrong · Explain why the derivative of eˣ is eˣ, step 3, check: "differentiate" in "Which of these expressions can you differentiate using the power rule?"

### Judge fails, first few

- Step 2, check: "A drone flies completely level at an altitude of 500 feet. What is the derivative of its flight path at that moment, and why?" · hardest: "What is the derivative of its flight path at that moment, and why?" → "What is its derivative at that moment, and why?"
- Step 3, check: "Which of these expressions can you differentiate using the power rule?" · hardest: "Which of these expressions can you differentiate using the power rule?" → "Which expression allows you to use the power rule?"
- Step 2, reply: "Multiplying by the exponent is what happens with power functions like x³, not exponential curves like eˣ. For eˣ, the slope simply matches the height e³." · hardest: "power functions like x³" → "curves like x³"
- Step 1, reply: "It. If getting closer caused summer, the whole planet would have summer in January." · hardest: "It." → "Exactly."
- Step 3, reply: "It. Because Earth's entire diameter is less than one ten-thousandth of the distance to the Sun, moving across Earth barely changes your distance to the Sun at all." · hardest: "Because Earth's entire diameter is less than one ten-thousandth of the distance to the Sun" → "Because Earth's width is tiny compared to the distance to the Sun"
- Step 13, check: "At midday, how does the incoming sunlight strike the ground when your half of Earth leans away from the Sun, and how does that affect the heating of the land?" · hardest: "how does the incoming sunlight strike the ground" → "how does sunlight hit the ground"
- Step 6, check: "Imagine a planet had a tilted axis, but its spin was so slow that its daytime lasted the same number of hours everywhere all year long. What would cause seasons on this planet?" · hardest: "its daytime lasted the same number of hours everywhere all year long" → "day length never changed anywhere"

Rare words seen (Zipf < 3, not taught): steepness, slanting, steeper, rightward, tripling, multiplies, bˣ, steeply, shallower, nxⁿ, x³, x⁵, steepens, ⁰⁰¹, e², exponent, b⁰, e³, eˣ, equidistant, unchanging, thousandth, hundredth, centimeter, sliver, gyroscope, pivoted, swivel, invert, stargazer, sunlit, thickens, smearing, sunbeam, slanted, unnoticeable, radiates, skewer, thicken.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.6565,"wording":{"items":1020,"flagged":81,"judged":507,"judgeFailing":7,"untaught":1},"optionFaults":1,"fillerOptions":1,"wrongIdea":{"offered":16,"caught":5}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly adapted well to the lost beginner by using concrete numerical worked examples whenever concepts failed to land on the first attempt. This enabled the learner to connect slope, multipliers, and base e, culminating in a clear, independent explanation of the goal.

- Hunch leak, step 7: The prompt notes multipliers of 0.69 for base 2 and 1.10 for base 3, making option 1 the only mathematically possible milestone between those two numbers since 0 is outside the range.
- Re-teach (new angle), step 4: Broadly used a worked numerical example calculating rise over run for height 4 and height 8 on 2ˣ.
- Re-teach (new angle), step 6: Broadly walked step-by-step through calculating slope from height and multiplier for base 4.
- Re-teach (new angle), step 10: Broadly introduced concrete numerical cases comparing multiplier 3 to multiplier 1 at height 4.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly effectively dismantled the learner's persistent power-rule misconception through a well-timed detour and contrast question. The worked example upon returning to base e provided concrete grounding that enabled the learner to articulate the full goal cleanly.

- Hunch leak, step 7: The hunch asks how the slope compares to height after explicitly stating that the multiplier is 1, giving away that "The slope equals eˣ".
- Re-teach (new angle), step 6: Broadly retaught the choice of base e using a worked numerical example comparing small step slopes of 2ˣ, 3ˣ, and 2.71828ˣ.

### Partial understander · Explain why the derivative of eˣ is eˣ

The progression from general exponential slope multipliers to base e was concise and logical. The learner demonstrated solid conceptual understanding on checks and articulated a complete final explanation.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The session efficiently targeted the expert learner's single blind spot regarding why the base e is unique. The learner corrected their misconception and explained the goal comprehensively.

- Hunch leak, step 1: The hunch gives the slope values 'about 0.693' for 2ˣ and 'about 1.099' for 3ˣ, directly implying that a slope of 1 must occur at 'A specific base between 2 and 3'.

### Lost beginner · Explain why Earth has seasons

Broadly effectively guided a lost beginner through foundational detours and concrete contrasts whenever misconceptions arose. The combination of worked examples and intuitive analogies enabled the learner to synthesize all key mechanisms into an accurate final explanation.

- Re-teach (new angle), step 2: Broadly re-taught Earth's orbit shape by contrasting Earth's near-circular path with Mars's eccentric orbit and explaining that sunlight arrives in minutes.
- Re-teach (new angle), step 7: Broadly re-taught Earth's orbit shape with a worked numerical example showing the 3 percent distance change between perihelion and aphelion.
- Re-teach (new angle), step 11: Broadly re-taught how the tilt switches orientation relative to the Sun using a worked example tracking degrees and months across a 12-month orbit.

### Confidently wrong · Explain why Earth has seasons

The teaching effectively dismantled the learner's strong distance misconception using targeted contrast questions and concrete numerical scale comparisons. By the end, the learner thoroughly understood and accurately explained both factors causing the seasons.

- Re-teach (new angle), step 5: Broadly retaught the distance misconception using a numerical worked example comparing Earth's diameter, tilt offset, and orbital distance.

### Partial understander · Explain why Earth has seasons

The targeted two-step route effectively dismantled the learner's misconception that both hemispheres experience summer simultaneously. By the end, the learner synthesized axial tilt, daylight duration, and direct sunlight into a clear explanation of why seasons occur.

- Nothing flagged.

### Expert · Explain why Earth has seasons

The session effectively targeted and dismantled the expert learner's misconception regarding physical distance to the Sun. Each check tested the underlying physics with new scenarios, leading to an articulate and complete explanation at the end.

- Nothing flagged.

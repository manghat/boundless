# Untangle on articulated outcomes (#257)

Run 2026-11-03 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.16.0` · harness prompt version `2.1.0` · 8 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 22 | 40 | $0.109 | 0 | 1 | 0 | 0 | 0 | 2/2 | yes | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 18 | 32 | $0.089 | 0 | 1 | 0 | 0 | 0 | 1/1 | yes | 1 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 5 | 4 | $0.013 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 9 | 8 | $0.022 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Lost beginner | Explain why Earth has seasons | closed | 21 | 42 | $0.130 | 0 | 0 | 0 | 0 | 0 | 3/3 | yes | 0 |
| Confidently wrong | Explain why Earth has seasons | closed | 15 | 19 | $0.059 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 13 | 17 | $0.049 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Expert | Explain why Earth has seasons | closed | 12 | 14 | $0.040 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (8)** | | | 115 | 176 | $0.510 | 0 | 2 | 0 | 0 | 0 | 6/6 | 8/8 | 1 |

Tutor cost per struggling Fact: $0.042 (12 of 25 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.562. Whole run: $1.072.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 10 | 0 | 10 | 0 | 6.6 s | 2.8 s | $0.004 | $0.001 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | 7 | 0 | 7 | 0 | 8.0 s | 3.0 s | $0.005 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 0 | 0 | 0 | 0 | – | – | – | – |
| Expert | Explain why the derivative of eˣ is eˣ | 1 | 0 | 1 | 0 | 8.0 s | 2.4 s | $0.004 | $0.001 |
| Lost beginner | Explain why Earth has seasons | 9 | 0 | 9 | 0 | 8.7 s | 6.5 s | $0.005 | $0.002 |
| Confidently wrong | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 8.6 s | 3.7 s | $0.005 | $0.001 |
| Partial understander | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 7.6 s | 3.8 s | $0.004 | $0.001 |
| Expert | Explain why Earth has seasons | 3 | 0 | 3 | 0 | 8.4 s | 3.5 s | $0.005 | $0.001 |
| **All (8)** | | 38 | 0 | 38 | 0 | 7.9 s | 4.1 s | $0.005 | $0.001 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

> **Note (#257):** played with `--articulated`: each outcome as an Outcome Statement in parts (capability = the label, plus a Shown By, kind and purpose, from `cases.ts`), so the Route, Edge Finding and goal read get the Shown By and kind lines and every step gets the purpose line. Prompt version unchanged (1.16.0); the cases are the same, so this compares with the label-only baseline. By hand against the baseline: premature advances 0 (0), hunch leaks 2 (2), echoes accepted 0 (1), factual errors 0 (0), goal landed 8/8 (8/8), re-teaches on a new angle 6/6 (6/6), every session closed. **The gate passes.** Tutor cost per struggling Fact rose $0.036 → $0.042: fewer Facts struggled (12 of 25 against 16 of 28), while spend per session fell 12%.

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 0 (baseline 1; a rise fails) |
| Script-flagged items | pass | 76 of 828 (9%) |
| Judge-failing items | pass | 3 of 378 (1%) |
| Wording no-regress | pass | flagged 9% (baseline 9%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.064 against $0.073 (-12%; over +20% fails) |
| Wrong idea caught | report | 5 of 9 checks offering the persona's wrong idea (56%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | $0.109 | 1/1 | 0 |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | $0.089 | 2/3 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.013 | 0/0 | 0 |
| Expert | Explain why the derivative of eˣ is eˣ | $0.022 | 0/0 | 0 |
| Lost beginner | Explain why Earth has seasons | $0.130 | 1/1 | 0 |
| Confidently wrong | Explain why Earth has seasons | $0.059 | 1/2 | 0 |
| Partial understander | Explain why Earth has seasons | $0.049 | 0/1 | 0 |
| Expert | Explain why Earth has seasons | $0.040 | 0/1 | 0 |

### Option faults

- None.

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 45 | 1 | 0 | 0 | 0 | 1 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 130 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 25 | 3 | 3 | 0 | 0 | 0 | 0 | 7 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 73 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 73 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 275 | 39 | 39 | 0 | 0 | 0 | 0 | 77 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 38 | 6 | 1 | 5 | 1 | 1 | 0 | 8 | 38 | 2 | 0 | 0 | 2 | 0 | 0 | 4.7 |
| option | 96 | 9 | 0 | 9 | 0 | 0 | 0 | 6 | 96 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 101 | 10 | 2 | 8 | 0 | 0 | 0 | 48 | 101 | 1 | 1 | 0 | 0 | 0 | 0 | 4.9 |
| contrast | 9 | 3 | 1 | 2 | 1 | 1 | 0 | 1 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 4.7 |
| contrast option | 27 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 27 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| fix | 9 | 5 | 0 | 5 | 0 | 0 | 0 | 3 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 4.6 |
| **All** | 828 | 76 | 46 | 29 | 2 | 3 | 0 | 167 | 378 | 3 | 1 | 0 | 2 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 2, check: "A hiker is walking along a flat path at the very top of a mountain, 3,000 meters high. What is the derivative of the path at that spot, and why?" · hardest: "What is the derivative of the path at that spot, and why?" → "What is the derivative here, and why?"
- Step 2, reply: "It. In x^3, the base varies and the exponent stays constant, which is exactly where the power rule applies." · hardest: "It. In x^3, the base varies and the exponent stays constant" → "In x^3, the base changes while the exponent stays constant"
- Step 3, check: "Between x^5 and 5^x, which one allows you to bring the exponent down to find its slope, and why?" · hardest: "bring the exponent down to find its slope, and why?" → "use the power rule for its slope, and why?"

Rare words seen (Zipf < 3, not taught): steepness, steeper, steeply, hiker, flattens, multiplies, skateboarder, notquite, flatten, tripling, bˣ, exponent, proportionally, flattening, slanting, simplifies, bʰ, gentler, subtracting, proportionality, centimetre, centimeter, centimetres, gyroscope, swivels, swiveling, swiveled, skewered, slanted, sliver, hundredth, thickens, thicken, sunbeam, wobbling, swivel, unmoving, obliquely, shallower, measurably.

<!-- gate-totals: {"sessions":8,"tutorCostUsd":0.5098,"wording":{"items":828,"flagged":76,"judged":378,"judgeFailing":3,"untaught":0},"optionFaults":0,"fillerOptions":0,"wrongIdea":{"offered":9,"caught":5}} -->

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The session supported this beginner well by using concrete numbers and contrast questions whenever misconceptions arose. By the end, the learner could clearly explain why the derivative of eˣ is eˣ in their own words.

- Hunch leak, step 7: The hunch states that base 2 has multiplier 0.69 and base 3 has multiplier 1.10, plainly implying that a multiplier of 1 must sit "Between 2 and 3".
- Re-teach (new angle), step 8: Broadly re-taught the cutoff role of e using a worked example comparing multipliers for bases 2, 2.5, e, 2.8, and 3.
- Re-teach (new angle), step 10: Broadly re-taught why the multiplier is fixed at 1 using a concrete worked example contrasting base 2 with base e at x = 3.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly effectively dismantled the learner's strong power-rule misconception by taking an appropriate detour to address variable exponents before returning to slope proportionality. The learner fully grasped why e was chosen and gave a clear, accurate explanation of the goal in their own words.

- Hunch leak, step 6: The hunch asks what slope base e gives "Between base 2 (starting slope about 0.69) and base 3 (starting slope about 1.10)", where "Exactly 1" is the only option in that numerical interval.
- Re-teach (new angle), step 5: Broadly retaught exponential slope proportionality using a concrete numerical worked example with base 2 ("On the curve 2^x, when x = 0...").

### Partial understander · Explain why the derivative of eˣ is eˣ

The learner correctly answered every edge-finding diagnostic question, showing an understanding of each underlying concept. Broadly recognized this mastery and proceeded directly to the close without unnecessary instruction.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The edge finding accurately pinpointed the learner's mastery and skipped directly to the final synthesis step. The learner demonstrated complete understanding through transfer application and an articulate final explanation.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly effectively supported this beginner by addressing misconceptions with contrast questions and vivid, concrete analogies. By the end, the learner successfully synthesized all concepts into an accurate explanation of why Earth has seasons.

- Re-teach (new angle), step 4: Broadly re-taught the fixed axis tilt using a contrasting-case analogy comparing a swiveling wheel on a stick to a fixed arrow pointing at a distant tree.
- Re-teach (new angle), step 6: Broadly re-taught the effect of fixed tilt across the orbit using a contrasting case of a toy car steering toward a lamp versus sliding without rotating.
- Re-teach (new angle), step 9: Broadly re-taught hemisphere seasons through a step-by-step derivation contrasting orbital distance scale with beam slant angles.

### Confidently wrong · Explain why Earth has seasons

The session successfully dismantled the learner's persistent misconception that physical distance drives seasonal temperature changes using an effective scale contrast. By the end, the learner clearly explained how axial tilt, ray angle, and day length combine to cause the seasons.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

The session successfully targeted the learner's initial misconceptions regarding axial wobbling and distance-based seasons. Through clear spatial analogies and contrastive checks, the learner developed a coherent mental model and articulated the full causal explanation accurately.

- Nothing flagged.

### Expert · Explain why Earth has seasons

The teaching effectively targeted the learner's single misconception regarding hemisphere distance versus beam angle. The learner corrected their understanding through clear checks and delivered an accurate, complete synthesis of the goal.

- Nothing flagged.

# Untangle after untaught-term and length-cue rewrites (#250), echo re-run (partial understander)

Run 2026-11-03 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.16.0` · harness prompt version `2.1.0` · 4 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 8 | 12 | $0.032 | 0 | 0 | 1 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 10 | 11 | $0.029 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 14 | 19 | $0.053 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| Partial understander | Explain why Earth has seasons | closed | 16 | 22 | $0.063 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (4)** | | | 48 | 64 | $0.177 | 0 | 0 | 1 | 0 | 0 | 0/0 | 4/4 | 0 |

Tutor cost per struggling Fact: $0.177 (0 of 13 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.209. Whole run: $0.386.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Partial understander | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 9.5 s | 2.6 s | $0.004 | $0.001 |
| Partial understander | Explain why the derivative of eˣ is eˣ | 2 | 0 | 2 | 0 | 8.9 s | 2.6 s | $0.005 | $0.001 |
| Partial understander | Explain why Earth has seasons | 4 | 0 | 4 | 0 | 9.0 s | 3.1 s | $0.005 | $0.001 |
| Partial understander | Explain why Earth has seasons | 5 | 0 | 5 | 0 | 9.7 s | 3.1 s | $0.005 | $0.001 |
| **All (4)** | | 13 | 0 | 13 | 0 | 9.4 s | 2.9 s | $0.005 | $0.001 |

Interactive rate: 0% of teachings. Null rate: 100% of teachings. Drop rate: – of the 0 interactives the tutor gave.

## Gate

Against untangle-2026-11-03-wording-calibrated.md. Fail: any option fault or untaught term, over 10% of items flagged or failing the judge, a rise in either, or spend per session up more than 20%.

> **Note (#250):** a re-run of the Partial understander sessions only (2 runs per outcome), for the echo count in run 2. It has no baseline of the same sessions, so its gate rows are context only.

| Check | Result | Detail |
|---|---|---|
| Option faults | pass | 0 (any fails) |
| Untaught terms | pass | 0 checks or options (any fails) |
| Filler options | pass | 1 (baseline 1; a rise fails) |
| Script-flagged items | pass | 34 of 349 (10%) |
| Judge-failing items | pass | 1 of 144 (1%) |
| Wording no-regress | pass | flagged 10% (baseline 9%, +10 points fails), judge-failing 1% (baseline 1%, +2 points fails) |
| Spend per session | pass | $0.044 against $0.073 (-39%; over +20% fails) |
| Wrong idea caught | report | 0 of 2 checks offering the persona's wrong idea (0%); a floor after this baseline |

| Persona | Outcome | Spend | Wrong idea caught | Option faults |
|---|---|---|---|---|
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.032 | 0/0 | 0 |
| Partial understander | Explain why the derivative of eˣ is eˣ | $0.029 | 0/0 | 0 |
| Partial understander | Explain why Earth has seasons | $0.053 | 0/2 | 0 |
| Partial understander | Explain why Earth has seasons | $0.063 | 0/0 | 1 |

### Option faults

- Partial understander · Explain why Earth has seasons, step 2: the check's option (3) stands for no real wrong idea

## Plain wording

Script measures on every item (flagged: any cap broken), then the judge on every item but the teaching and Edge Finding (fails: any of questions 1-4). Ease is the judge's 1-5 first-pass score, recorded, not gated. Nested clauses are reported only.

| Field | Items | Flagged | long-sentence | long-field | negation | option-ratio | rare-words | Nested | Judged | Judge fails | Not readable | Untaught term | More than one | Renamed | Implausible option | Ease |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| edge question | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| edge option | 66 | 1 | 0 | 1 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| hunch | 13 | 3 | 1 | 0 | 0 | 2 | 0 | 4 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| hunch option | 40 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 | 0 | 0 | 5.0 |
| teaching | 117 | 13 | 13 | 0 | 0 | 0 | 1 | 37 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | – |
| check | 13 | 4 | 0 | 3 | 0 | 1 | 0 | 6 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 4.8 |
| option | 39 | 8 | 0 | 8 | 0 | 0 | 0 | 1 | 39 | 0 | 0 | 0 | 0 | 0 | 0 | 4.9 |
| reply | 39 | 5 | 0 | 5 | 0 | 0 | 0 | 26 | 39 | 1 | 0 | 1 | 0 | 0 | 0 | 5.0 |
| **All** | 349 | 34 | 14 | 17 | 0 | 3 | 1 | 83 | 144 | 1 | 0 | 1 | 0 | 0 | 0 | 4.9 |

### Untaught terms in checks and options

- None.

### Judge fails, first few

- Step 1, reply: "That uses the power rule, which only applies when the base is the variable. For an exponential curve, the slope scales directly with its height." · hardest: "which only applies when the base is the variable" → "which only works when the base changes"

Rare words seen (Zipf < 3, not taught): exponent, steepness, bˣ, gentler, steeper, geometrically, multiplies, steepening, tripling, b⁰, wobbling, gyroscope, rightward, leftward, pinwheel, unchanging.

<!-- gate-totals: {"sessions":4,"tutorCostUsd":0.1766,"wording":{"items":349,"flagged":34,"judged":144,"judgeFailing":1,"untaught":0},"optionFaults":0,"fillerOptions":1,"wrongIdea":{"offered":2,"caught":0}} -->

## Sessions

### Partial understander · Explain why the derivative of eˣ is eˣ

The session clearly sequenced the relationship between exponential base scaling and base e, allowing the learner to construct a coherent mental model. By the end, the learner successfully synthesized why the derivative of eˣ equals itself in their own words.

- Echo accepted, step 1: The check asked how the slope of 3ˣ compares to 1, which could be passed by recalling the teaching's direct statement that '3ˣ starts steeper with a slope around 1.099'.

### Partial understander · Explain why the derivative of eˣ is eˣ

The diagnostic edge-finding efficiently targeted the learner's specific gap around the slope of general exponential curves. Broadly guided the learner through the missing proportional reasoning, allowing them to explain the full goal clearly at the end.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

The session successfully resolved the learner's initial misconceptions about axial wobble and identical seasons across hemispheres. Through clear mechanical analogies and targeted checks, the learner accurately synthesized the complete explanation in their own words.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

The session successfully resolved the learner's initial misconceptions about distance to the Sun and axis wobbling through clear explanations and application-based checks. By the end, the learner synthesized the full mechanism of tilt, sun angle, and day length to accurately explain seasons in their own words.

- Nothing flagged.

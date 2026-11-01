# Re-run: lost beginner on eˣ after spec #244 review fixes

Run 2026-10-30 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.11.0` · harness prompt version `1.1.0` · 2 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Interactive wrong/leaks | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 23 | 40 | $0.100 | 0 | 0 | 0 | 0 | 0 | 5/5 | yes | 0 |
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 30 | 50 | $0.140 | 0 | 0 | 0 | 0 | 0 | 6/6 | yes | 1 |
| **All (2)** | | | 53 | 90 | $0.240 | 0 | 0 | 0 | 0 | 0 | 11/11 | 2/2 | 1 |

Tutor cost per struggling Fact: $0.024 (10 of 12 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.203. Whole run: $0.444.

## Interactives and teaching cost

Teachings are the steps whose teaching was shown. Interactive: shown with one; none: the tutor gave none; dropped: it failed a check and the teaching was shown in words. Latency and cost are per teaching, for the call that wrote it and the fact-check (which checks its interactive too).

| Persona | Outcome | Teachings | Interactive | None | Dropped | Teach latency | Check latency | Teach cost | Check cost |
|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | 10 | 3 | 7 | 0 | 7.1 s | 3.6 s | $0.004 | $0.002 |
| Lost beginner | Explain why the derivative of eˣ is eˣ | 13 | 1 | 12 | 0 | 6.3 s | 5.8 s | $0.004 | $0.002 |
| **All (2)** | | 23 | 4 | 19 | 0 | 6.7 s | 4.9 s | $0.004 | $0.002 |

Interactive rate: 17% of teachings. Null rate: 83% of teachings. Drop rate: 0% of the 4 interactives the tutor gave.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly supported this beginner exceptionally well by diagnosing every wrong intuition with quick contrast questions and following up with concrete worked examples. This gave the learner enough grounded intuition to explain the entire chain of reasoning accurately in their own words.

- Re-teach (new angle), step 2: Broadly used a worked numerical example with a specific parabola formula (10 - x²) to show how the slope is 0 at the peak.
- Re-teach (new angle), step 4: Broadly walked through a concrete worked example with numbers (height 3 to 12 and slope 6 to 24) to show multiplicative scaling.
- Re-teach (new angle), step 6: Broadly introduced a worked calculation comparing the height increase over a 0.1-step for 2ˣ versus 10ˣ.
- Re-teach (new angle), step 8: Broadly walked through concrete base numbers (2, 2.5, 2.7, 2.8) and their exact slopes to show how the slope crosses 1.0 at e.
- Re-teach (new angle), step 10: Broadly used worked examples calculating slopes for base 2 and base e at multiple heights (5, 10, 20, 100) to reinforce multiplying by the initial rate.

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly adapted effectively to the lost beginner by detouring to arithmetic foundations and using concrete numerical worked examples whenever abstract reasoning failed. As a result, the learner developed a clear conceptual model and provided an accurate final explanation in their own words.

- Re-teach (new angle), step 4: Broadly re-taught the role of exponents using a concrete numerical calculation ("Compare 5 × 4 to 5⁴").
- Re-teach (new angle), step 6: Broadly re-taught multiplying powers by lining out the factors into a combined row ("Count the total number of tens").
- Re-teach (new angle), step 7: Broadly re-taught the addition rule after the detour by splitting a worked arithmetic problem into chunks ("Calculate 2^(3 + 4) directly").
- Re-teach (new angle), step 9: Broadly re-taught slope proportionality with concrete numerical values at a specific point ("Look at the rise at x = 3").
- Re-teach (new angle), step 11: Broadly re-taught the definition of base e using explicit numerical nudge evaluations ("Test base 2 with a tiny nudge").
- Re-teach (new angle), step 13: Broadly re-taught why the derivative equals the function value by stepping through concrete heights ("Check height 20").

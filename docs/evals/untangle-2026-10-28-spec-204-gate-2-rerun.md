# Untangle after spec #204 gate fixes (gate run 2, re-run of the errored session)

Run 2026-10-28 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.10.0` · harness prompt version `1.0.0` · 1 sessions.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed | Detours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 6 | 4 | $0.009 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |
| **All (1)** | | | 6 | 4 | $0.009 | 0 | 0 | 0 | 0 | 0/0 | 1/1 | 0 |

Tutor cost per struggling Fact: $0.009 (0 of 0 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.011. Whole run: $0.019.

## Sessions

### Partial understander · Explain why the derivative of eˣ is eˣ

Edge finding confirmed the learner already understood every step of the derivation and the definition of e, allowing Broadly to test them out and proceed straight to the summary close. No active instruction was needed since the learner mastered the diagnostic questions.

- Nothing flagged.

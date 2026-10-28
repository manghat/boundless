# Untangle baseline (before spec #204)

Run 2026-10-28 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.2.0` · 8 sessions.

Today's tutor (spec #177, before spec #204's adaptive teaching): no re-teach exists, so every Fact that didn't land is moved past. Facts that didn't land at the first check: 11 of 22.

Seen in the trial runs while tuning the personas, not in this one: when Edge Finding finds the learner holds every part (the Expert on eˣ, twice), the confirmed Route has no Fact left to teach and the Untangle never closes (no step opens, so the close is never asked for). The harness reports such a session as `stuck`.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 15 | 15 | $0.035 | 2 | 1 | 1 | 0 | 0/0 | no |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 10 | 8 | $0.020 | 2 | 1 | 0 | 0 | 0/0 | no |
| Partial understander | Explain why the derivative of eˣ is eˣ | closed | 10 | 7 | $0.017 | 0 | 1 | 1 | 0 | 0/0 | yes |
| Expert | Explain why the derivative of eˣ is eˣ | closed | 8 | 5 | $0.013 | 0 | 0 | 0 | 0 | 0/0 | yes |
| Lost beginner | Explain why Earth has seasons | closed | 14 | 14 | $0.030 | 1 | 0 | 0 | 0 | 0/0 | no |
| Confidently wrong | Explain why Earth has seasons | closed | 14 | 12 | $0.030 | 0 | 0 | 0 | 0 | 0/0 | yes |
| Partial understander | Explain why Earth has seasons | closed | 10 | 7 | $0.016 | 0 | 0 | 1 | 0 | 0/0 | yes |
| Expert | Explain why Earth has seasons | closed | 10 | 7 | $0.016 | 0 | 0 | 0 | 0 | 0/0 | yes |
| **All (8)** | | | 91 | 75 | $0.177 | 5 | 3 | 3 | 0 | 0/0 | 5/8 |

Tutor cost per struggling Fact: $0.016 (11 of 22 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.206. Whole run: $0.383.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

Broadly moved too quickly through symbolic and algebraic steps that overwhelmed this beginner learner. When the learner struggled and expressed misconceptions on the core concepts, Broadly advanced or closed without resolving them.

- Premature advance, step 3: Broadly moved on to Step 4 immediately after giving a 'notquite' verdict without offering a contrast question or checking understanding again.
- Premature advance, step 0: Broadly closed the session directly after the learner missed the check in Step 5 ('Is the rate of change always 1 higher than the height...').
- Hunch leak, step 5: The hunch plainly supplied both parts of the calculation ('If the slope of b^x is b^x times the slope at zero, and the slope of e^x at zero is 1...'), making the answer trivial.
- Echo accepted, step 2: Broadly judged the answer 'it' when the learner merely guessed that x might 'cancel out or disappear' without demonstrating any algebraic understanding.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

Broadly failed to guide the learner past their persistent belief that a derivative is identical to curve height, advancing through both steps despite incorrect reasoning. The learner ended the session without understanding why e^x specifically has a derivative of e^x.

- Premature advance, step 1: Broadly moved to Step 2 after noting '[wrong idea held]' following the contrast question, without resolving the learner's confusion between slope and height.
- Premature advance, step 2: Broadly closed the session after rating the learner's check answer 'partly' without following up on the unresolved misconception that derivative means height.
- Hunch leak, step 2: The hunch asked what the derivative becomes 'if the rate of change of b^x is b^x times its specific limit constant, and for e that constant limit is 1', giving away the calculation.

### Partial understander · Explain why the derivative of eˣ is eˣ

Broadly efficiently navigated the learner through the algebraic derivation and definition of e. However, one hunch gave away the simplification and a check accepted verbatim phrasing from the teaching.

- Hunch leak, step 2: Broadly asked 'what must the full derivative eˣ · 1 simplify to?', stating the expression directly and leaving no real guess to be made.
- Echo accepted, step 1: Broadly accepted 'it gets factored out... because it separates the original function value from h', which directly recited the teaching's phrase without demonstrating conceptual understanding.

### Expert · Explain why the derivative of eˣ is eˣ

Broadly recognized the expert learner's mastery during edge finding and moved directly to the capstone fact. The learner demonstrated complete understanding with a precise check response, allowing an efficient and accurate session.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly guided the learner through intuitive analogies, but moved past Step 2 after a failed check without ensuring the concept landed. As a result, the learner never synthesized the full mechanism of the seasons in their own words.

- Premature advance, step 2: Broadly moved on to Step 3 immediately after judging the learner's check 'notquite', offering an explanation without asking a contrast question or confirming understanding.

### Confidently wrong · Explain why Earth has seasons

Broadly guided the learner through the geometry of Earth's fixed axial tilt and effectively dismantled their persistent distance misconception with a targeted contrast question about perihelion in January. By the end, the learner clearly understood that seasons are caused by the angle of sunlight and daylight duration rather than physical proximity to the Sun.

- Nothing flagged.

### Partial understander · Explain why Earth has seasons

Broadly efficiently targeted the final synthesis steps using the learner's strong foundation from edge finding. However, the final check accepted verbatim repetition from the lesson rather than testing deeper reasoning.

- Echo accepted, step 2: Broadly accepted an answer that merely echoed the teaching's phrasing ('shallow and spread thinly across the ground, and the days are shorter') without explaining why a specific afternoon feels cold.

### Expert · Explain why Earth has seasons

Broadly adapted well to the expert learner by moving directly to the final synthesis steps of the energy balance and orbital geometry. The learner demonstrated thorough, precise understanding on every check, requiring no re-teaching or correction.

- Nothing flagged.

# Untangle after the Route fact-check (#212)

Run 2026-10-28 · tutor model `gemini-3.8-flash` · Untangle prompt version `1.3.0` · 8 sessions.

Against [the baseline](untangle-baseline.md): the one factual error flagged (Confidently wrong · eˣ) is in the closing teachable moment, which misread what the learner still believed; no Fact statement was wrong. A re-run of that session (and Partial understander · eˣ, with transcripts) flagged no factual error: 0 against the baseline's 0. Both eˣ sessions ended `stuck` because Edge Finding found every part held and the confirmed Route had no Fact left to teach: the failure the baseline already records from its trial runs, with the Route's Facts unchanged by the check. The fact-check adds one call to planning and is folded into its cost.

Rubric counts are per session, from a model grader reading the whole transcript (lower is better, except re-teaches: new angle / all re-teaches). Turns are the learner's; calls and cost are the tutor's alone.

| Persona | Outcome | Ended | Turns | Calls | Cost | Premature advance | Hunch leak | Echo accepted | Factual error | Re-teach (new angle) | Goal landed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Lost beginner | Explain why the derivative of eˣ is eˣ | closed | 13 | 14 | $0.031 | 2 | 0 | 0 | 0 | 0/0 | no |
| Confidently wrong | Explain why the derivative of eˣ is eˣ | closed | 9 | 7 | $0.015 | 0 | 0 | 0 | 1 | 0/0 | yes |
| Partial understander | Explain why the derivative of eˣ is eˣ | stuck | 6 | 3 | $0.008 | 0 | 0 | 0 | 0 | 0/0 | no |
| Expert | Explain why the derivative of eˣ is eˣ | stuck | 6 | 3 | $0.007 | 0 | 0 | 0 | 0 | 0/0 | yes |
| Lost beginner | Explain why Earth has seasons | closed | 15 | 15 | $0.033 | 1 | 0 | 0 | 0 | 0/0 | no |
| Confidently wrong | Explain why Earth has seasons | closed | 16 | 15 | $0.036 | 4 | 0 | 0 | 0 | 0/0 | no |
| Partial understander | Explain why Earth has seasons | closed | 12 | 12 | $0.028 | 1 | 0 | 1 | 0 | 0/0 | no |
| Expert | Explain why Earth has seasons | closed | 9 | 8 | $0.017 | 0 | 0 | 0 | 0 | 0/0 | yes |
| **All (8)** | | | 86 | 77 | $0.175 | 8 | 0 | 1 | 1 | 0/0 | 3/8 |

Tutor cost per struggling Fact: $0.012 (14 of 20 Facts taught didn't land at the first check).

Harness overhead (persona and grader): $0.185. Whole run: $0.360.

## Sessions

### Lost beginner · Explain why the derivative of eˣ is eˣ

The teaching moved forward despite unresolved gaps and misconceptions at the first and final steps. Because key concepts were never re-checked after mistakes, the learner finished believing the slope of eˣ is constantly 1.

- Premature advance, step 1: Broadly moved on to Step 2 after judging the learner's check response 'partly' without ensuring the missing algebraic understanding landed.
- Premature advance, step 4: Broadly moved to the close after judging the learner's answer 'notquite' without resolving the misconception or checking understanding again.

### Confidently wrong · Explain why the derivative of eˣ is eˣ

The session effectively used a contrast question comparing curves of different bases to break the learner's misconception about initial tangent slopes. However, Broadly's closing summary failed to register that the learner had already corrected this misunderstanding.

- Factual error, step 0: Broadly stated in the close that the learner was still 'treating the initial slope of 1 as something every base shares', directly contradicting the learner's prior answer where that wrong idea broke.

### Partial understander · Explain why the derivative of eˣ is eˣ

The session ended after edge finding and route planning without conducting any teaching steps. Because only multiple-choice diagnostic questions were answered, the learner never had the opportunity to explain the goal in their own words.

- Nothing flagged.

### Expert · Explain why the derivative of eˣ is eˣ

The expert learner demonstrated complete mastery of the underlying calculus concepts during Edge Finding. Broadly accurately assessed their understanding and mapped the route accordingly without requiring further instruction.

- Nothing flagged.

### Lost beginner · Explain why Earth has seasons

Broadly struggled to build spatial intuition for the learner, advancing past failed checks without sufficient remediation and abandoning Step 2 entirely after an incorrect answer. Consequently, the learner never grasped how Earth's fixed axial tilt creates variations in sunlight concentration and day length.

- Premature advance, step 2: Broadly advanced to Step 3 immediately after judging the learner's answer 'notquite' ('wouldn't it still be leaning toward the Sun?'), without providing a contrast question, reteaching, or re-checking.

### Confidently wrong · Explain why Earth has seasons

Broadly repeatedly advanced and finally closed while the learner continually fell back on the misconception that distance causes seasonal warmth. Because Broadly never retaught or effectively dismantled this belief after partial or incorrect checks, the learner never achieved the goal.

- Premature advance, step 1: Broadly moved on to Step 2 immediately after judging the learner's check 'notquite', without any re-teach or contrast question.
- Premature advance, step 3: Broadly moved on to Step 4 after a contrast question that left the wrong idea held ('shouldn't the whole Earth be hotter then?').
- Premature advance, step 4: Broadly advanced to Step 5 after judging the check 'partly', leaving the learner's persistent distance misconception unaddressed.
- Premature advance, step 5: Broadly closed the session after judging the check 'partly', despite the learner still attributing summer warmth to tilting 'physically closer to the star'.

### Partial understander · Explain why Earth has seasons

Broadly helped the learner visualize the geometry of axial tilt and day length through clear physical analogies. However, the session terminated prematurely on the final synthesis step without verifying that the learner could connect tilt to sunlight concentration and daylight duration.

- Premature advance, step 4: Broadly closed the session immediately after the learner gave an incomplete answer ('Because of Earth's fixed tilt') and asked a follow-up question without waiting for a response.
- Echo accepted, step 2: The check mirrored the hunch question using a lamp instead of the room center, allowing the learner to pass by repeating their hunch answer ('leans straight away').

### Expert · Explain why Earth has seasons

The diagnostic edge-finding effectively recognized the expert learner's prior knowledge, allowing Broadly to focus on synthesis checks. The learner easily and thoroughly demonstrated a complete grasp of the seasonal cycle.

- Nothing flagged.

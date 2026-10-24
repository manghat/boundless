# Helping a self-directed learner articulate a Bloom-aligned Learning Outcome

Research note, 2026-10-25. Branch `research/outcome-articulation-pedagogy` (never merged; no PR).

Question: how should Broadly help a self-directed adult learner put a Learning Outcome into words (an "Outcome Statement": Bloom-level verb + capability + context/condition) without making them write all of it, while keeping the result accurate, specific, and genuinely theirs?

Context in this repo: `docs/VISION.md` promise 2 ("The learner owns meaning ... suggestions are offers, never impositions") and `GLOSSARY.md` ("Learning Outcome: a learner-facing capability target selected or refined by the learner"; "Outcome Candidate"; "Proactive Outcome Refinement ... the learner can accept, reject, or edit").

## How to read the evidence levels

Each citation is tagged:

- **[full]**: I read the full text or a full section of the primary source in this session.
- **[abstract]**: I confirmed the abstract/bibliographic record only (via search snippets of the publisher, PubMed, or repository record). Effect sizes beyond the abstract are not claimed.
- **[secondary]**: The primary is a book or paywalled paper I could not open. The claim rests on a faithful-looking secondary description and should be checked against the original before it is quoted in product copy.
- **[inference]**: My synthesis. Not a finding from a source.

Where I could not reach the owning source, I say so rather than upgrade the claim.

---

## 1. What parts does a well-formed learner-authored outcome need?

### The established parts

| Part | Where it comes from | Evidence |
|---|---|---|
| **Verb (cognitive process) + content (knowledge)** | The revised taxonomy classifies an objective by a verb (cognitive process dimension) and a noun phrase (knowledge dimension). Knowledge types: factual, conceptual, procedural, metacognitive. | Anderson & Krathwohl (2001) via the knowledge-dimension table reproduced in the Boston University handout, **[full]** for the table and the statement that the dimensions "are not always clear-cut" ([BU handout](https://www.bu.edu/provost/files/2013/10/Anderson-Krathwohl-Revision-to-Blooms-Taxonomy-of-Educational-Objectives.pdf)). Krathwohl (2002), *Theory Into Practice* 41(4), 212-218, DOI 10.1207/s15430421tip4104_2, describes objectives as subject matter plus what is done with it, **[secondary]** (the article page returned 403; the framing is from a secondary summary of it). |
| **Observable performance (behavior)** | Mager's performance objective: the performance, the conditions, the criterion. | Mager, *Preparing Instructional Objectives*, **[secondary]**: I could not open the book; university summaries agree on the three parts. |
| **Condition** | Same (Mager). | **[secondary]** |
| **Criterion / degree** | Mager (criterion); Heinich, Molenda, Russell & Smaldino's ABCD (Audience, Behavior, Condition, Degree). | **[secondary]**. Edition and year vary across the university handouts I found, so cite the textbook directly if needed. |
| **Evidence of attainment first, then plan** | Wiggins & McTighe, *Understanding by Design*: Stage 1 desired results, Stage 2 acceptable evidence, Stage 3 learning plan. | **[secondary]** (summaries of the three stages are consistent across several university sources). |
| **Purpose / why** | Locke & Latham: goals work through commitment, which is driven by importance and self-efficacy; assigned goals work as well as participative ones when the rationale is given. | **[full]** (see section 2). |
| **When/where to act (if-then plan)** | Implementation intentions. | Gollwitzer & Sheeran (2006), *Advances in Experimental Social Psychology* 38, 69-119, DOI 10.1016/S0065-2601(06)38002-1. **[abstract/secondary]**: the average effect (d about 0.65 over 94 tests) comes from secondary descriptions, not the paper. |

### Which parts matter most for a self-directed learner? [inference, grounded in the above]

An instructor-written objective is a contract between teacher, assessor and learner, so it needs all of Mager's parts so that a third party can check it. A self-directed learner is the only reader. Reasoning from what each part does:

1. **Verb + content (the capability)**: essential. This is what directs attention and effort. Locke & Latham: goals "serve a directive function; they direct attention and effort toward goal-relevant activities and away from goal-irrelevant activities", citing Rothkopf & Billington (1979) that students with specific learning goals learned goal-relevant prose better than goal-irrelevant prose **[full]** ([Locke & Latham, 2002](https://goal-lab.psych.umn.edu/orgpsych/2020/readings/5.%20Motivation/Locke%20&%20Latham%20(2002).pdf), p. 706-707).
2. **Condition (the situation where it is shown)**: very high value for Broadly specifically. It is the part that distinguishes "understand React" from "build a small app with state and effects without copying a tutorial". It also supplies the material for Broadly's evidence step (a "challenge") and for Wiggins & McTighe's "what evidence would show it" **[secondary]**.
3. **Purpose/why**: high value for commitment and for choosing the right Bloom level (a learner who wants to "debug at work" needs a different level than one who is curious). Locke & Latham: "an assigned goal is as effective as one that is set participatively provided that the purpose or rationale for the goal is given. However, if the goal is assigned tersely ... without explanation, it leads to performance that is significantly lower" (citing Latham, Erez & Locke, 1988) **[full]**. A system-drafted goal with no stated reason is in the weak condition.
4. **Criterion / degree**: appropriate only in a soft form (next subsection).
5. **Audience**: not needed. It is always the learner.
6. **If-then plan (implementation intention)**: valuable but belongs to the plan/queue, not the outcome wording. Gollwitzer & Sheeran frame them as supplements to a goal intention ("if I am in situation X, then I will do Y") **[secondary]**. Keep it out of the Outcome Statement.

### Is the ABCD "degree" component appropriate for self-directed learners?

Short answer: yes as an optional, learner-defined "good enough looks like" cue, no as a required numeric threshold. [inference] Reasons grounded in sources:

- Locke & Latham's strongest result is about specific difficult goals vs "do your best" (d from .42 to .80, "when people are asked to do their best, they do not do so") **[full]**. So some reference point is better than none. But the same paper notes that "goal specificity in itself does not necessarily lead to high performance because specific goals vary in difficulty": what lifts effort is a specific *and challenging* standard that the person accepts.
- On *complex, new* tasks, the effect shrinks (d = .48 for the most complex tasks vs .67 for the least complex) and performance-outcome goals can interfere with learning: in an air-traffic-control simulation, a performance-outcome goal "interfered with acquiring the knowledge necessary", while a specific difficult *learning* goal helped (Kanfer & Ackerman 1989; Winters & Latham 1996) **[full]**. Numeric thresholds ("score 90%") are performance-outcome goals. A criterion phrased as a recognisable sign ("without looking it up", "so a friend could follow it") is closer to a learning/strategy goal.
- Seijts & Latham (2001), *J. Organizational Behavior* 22(3), 291-307: on a moderately complex task, a specific difficult *learning* goal beat "do your best", while a specific difficult *outcome* goal did not; commitment was higher under the learning goal **[abstract]**.
- Mager-style degrees (speed, accuracy counts) were designed so an assessor could grade. Broadly's VISION explicitly refuses "grades, scores, ... pass/fail" (`docs/VISION.md`), so a numeric degree conflicts with product principles too.

Recommendation: capture "how would you know?" in the learner's own words as a **proof-of-capability line** (demonstration, not a score).

---

## 2. Learner-authored vs assigned goals; does a system-drafted, learner-edited goal keep the benefits?

### What the evidence says

- **Self-set vs assigned, motivational effect**: with difficulty held constant, participatively set vs assigned goals "do not differ significantly" in several Latham studies, while Erez's lab found the opposite; the reconciliation (Latham, Erez & Locke, 1988) is that assigned goals are as effective when the rationale is given, and terse assignment without a reason is worse. Meta-analysis of participation in decision making on objectively measured performance gave only d = .11 (Wagner & Gooding 1987). The main benefit of participation is **cognitive** (information exchange, better strategies), not motivational (Locke, Alavi & Wagner, 1997) **[full]**, Locke & Latham 2002, p. 707-708.
- But also in the same review: employees allowed to participate in setting goals "set higher goals and had higher performance" than those assigned goals by a supervisor (Latham & Yukl 1976; Latham, Mitchell & Dossett 1978) **[full]**. The literature is mixed on a direct ownership effect. Do not over-claim it.
- **Choice and autonomy**: Patall, Cooper & Robinson (2008), *Psychological Bulletin* 134(2), 270-300, meta-analysis of 41 studies: providing choice enhanced intrinsic motivation, effort, task performance and perceived competence. Effects were stronger with 2 to 4 successive choices and weaker for adults than children, and varied by choice type **[full abstract]** ([PDF](https://selfdeterminationtheory.org/wp-content/uploads/2019/10/2008_PatallCooperRobinson_PsychBulletin.pdf)). Note "instructionally relevant options" showed *smaller* effects than instructionally irrelevant ones, i.e. choosing the goal itself is not the lever with the largest effect; having *some* real choice is.
- **Self-determination theory**: social contexts that support autonomy, competence and relatedness foster self-motivation; controlling contexts undermine it (Ryan & Deci 2000, *American Psychologist* 55(1), 68-78) **[abstract/secondary]**: the search returned the citation and the three needs but not the text on rationales.
- **Self-set goals in self-regulated learning**: Schunk (1990), *Educational Psychologist* 25(1), 71-86, reviews goal specificity, proximity, difficulty and self-set goals as processes in self-regulated learning **[abstract]**.
- **Goal elaboration helps**: Morisano et al. (2010), *J. Applied Psychology* 95(2), 255-264: 85 struggling students randomised to an intensive online written goal-setting program improved academic performance at four months vs a control task **[abstract]**. That program required writing, reflection and elaboration at length, which is the opposite of Broadly's minimal-input design. It suggests value in *engaging* with the goal; it does not show a short flow is as good.

### Does a system-drafted goal that the learner edits keep the benefits? [inference]

No study I found tests this exact design (AI draft + learner edit for learning goals). From the pieces:

- Motivation: the Locke/Latham reconciliation implies a drafted goal should work **if the reason is visible and the learner commits**. The commitment path runs through the learner finding the goal important and believing they can attain it **[full]**.
- Cognition: the benefit of participation is the information exchange that improves strategies **[full]**. A flow that gets the learner to *supply* intent, context and proof (via taps) preserves this; a flow that just proposes a goal does not.
- Ownership risk (acquiescence, anchoring, over-reliance): section 3.
- A directly relevant AI-in-learning result: in a field experiment with nearly a thousand high-school maths students, unguarded GPT-4 access improved practice performance but lowered later exam scores by 17% vs students who never had access; a version with learning-protecting prompts largely mitigated the harm (Bastani et al. 2025, *PNAS* 122(26), DOI 10.1073/pnas.2422633122) **[abstract]**. This is not about goals, but it is evidence that a system doing the cognitive work *for* the learner can hurt the learner. The analogue here: if the system does all the articulation, the learner may not do the thinking that the articulation exists to prompt.

Design reading: the draft is a scaffold. Ownership must be earned by a real learner contribution (their words for the *why* and the *proof*) and a real act of confirmation.

---

## 3. Elicitation techniques

### 3.1 Clarifying questions: which and how many

- Backward design asks what evidence would show attainment before choosing activities **[secondary]**: this motivates a "how would you know?" question over an "what topic?" question.
- Bloom/Anderson & Krathwohl give two axes to elicit: what is to be *done* (cognitive process) and with *what kind of knowledge* (factual, conceptual, procedural, metacognitive) **[full table]**. A question can infer both without naming Bloom.
- Number: Patall et al. found the choice benefit peaks with 2 to 4 successive choices **[full abstract]**. [Inference] Two or three taps is in the evidence-supported range; more risks fatigue. Sitzmann & Ely (2011), meta-analysis of 430 studies and 90,380 adult learners, found *goal level* among the four self-regulation constructs most strongly related to learning (with persistence, effort and self-efficacy), while planning, monitoring and help seeking showed no significant relationship **[abstract]** ([PubMed 21401218](https://pubmed.ncbi.nlm.nih.gov/21401218/)). Take-away: the investment is worth making on the goal itself, not on elaborate planning questions.
- Suggested set [inference]:
  1. **Purpose/use**: "What do you want to do with this?" (tappable: for work / a project of mine / curious / teach someone). Drives level and the *why*.
  2. **Proof**: "How would you know you have it?" (tappable: I can do it without help / explain it to a friend / build a small thing / decide between options). Drives the condition and verb.
  3. **Starting point**: "Where are you now?" (already in Broadly's calibration: familiarity). Calibrates difficulty. Optional.
  The third already exists as "three quick, tappable questions (familiarity, intent, path)" in `docs/VISION.md`.

### 3.2 Reflective restatement and confirmation

Motivational interviewing's core skills are open questions, affirmations, reflections and summaries (OARS), practised in a spirit of collaboration, evocation and autonomy, where the person is the decision-maker (Miller & Rollnick, *Motivational Interviewing*, 3rd ed. 2013) **[secondary]**: I could not open the book. The summaries consistently describe reflections as *tentative statements of what the person might mean* that draw out more and let the person correct them.

Implications [inference]:

- Phrase the restatement as a guess and invite correction ("Sounds like you want to ... Did I get that right, or is it more like ...?"), not as an announcement.
- Reflect the learner's own words where possible (their taps become the phrase), then add structure (Bloom verb, condition) as a second step so the structure feels like help with phrasing and not a verdict on their goal.
- Close with a summary only once, after the confirm.

### 3.3 Offering contrasts and examples at different Bloom levels

- Anderson & Krathwohl's dimensions are "not always clear-cut" and an analyse/evaluate objective "may require thinking skills that are no less complex than one that involves creating" **[full]**, so levels should be presented as *different kinds of capability*, not a ladder to climb.
- [Inference] Contrasts help because recognition is easier than free generation, and they let the learner reveal the level they want ("explain it" vs "use it on a real project" vs "choose between approaches"). Offer 2 to 3 contrasts, not six levels.

### 3.4 Pitfalls: acquiescence, satisficing, anchoring, defaults

- **Satisficing**: Krosnick (1991), *Applied Cognitive Psychology* 5(3), 213-236: respondents faced with effortful questions may give merely satisfactory answers, including agreeing with whatever is offered; more likely with lower ability, lower motivation, or higher task difficulty **[abstract/secondary]** (full text not reached). A "Yes, that's it" button on a drafted statement invites exactly this.
- **Defaults are sticky**: Johnson & Goldstein (2003), *Science*, on organ-donation defaults; effective consent rates are far higher under opt-out than opt-in **[secondary]**. A later literature contests how much of the effect is the default per se. The general lesson (what is pre-filled gets chosen) is the relevant part.
- **Automation bias**: Parasuraman & Manzey (2010), *Human Factors* 52(3), 381-410: with imperfect decision aids, people make omission and commission errors by over-relying on the aid, and this "cannot be prevented by training or instructions" per the abstract **[abstract]**. So warnings like "please check carefully" are not enough. The design must make checking easier than accepting.
- **Counters** [inference]:
  1. Make the learner contribute at least one piece in their own words (the *why* or the *proof*) before the draft is shown, so what is reflected is already partly theirs.
  2. Show two or three drafts that differ in *meaning* (different levels or different conditions), not a single draft with variants of wording. A choice between meaningfully different options tests the learner's preference.
  3. Ask a verification question of the "which of these is closer?" or "what is missing?" kind rather than "is this right?".
  4. Include an occasionally wrong or stretching draft intentionally (for example one level too high) and watch whether it is rejected. If it is accepted unchanged repeatedly, treat acceptance as weak signal. Use for instrumentation, not a visible trap. [inference; adopt only with care for honesty toward the learner].
  5. Keep "edit in your own words" as the default affordance, with the draft as placeholder text that must be touched. A single edit is evidence of engagement.

---

## 4. Pitfalls of Bloom verbs in practice

- **"Understand" and other internal-state verbs**: Mager's argument (and the ABCD guidance in university handouts) is that "know", "understand", "comprehend", "appreciate" are hard to observe or measure **[secondary]**. Note, however, that the revised taxonomy keeps "Understand" as a cognitive-process category with observable sub-processes (interpret, exemplify, classify, summarize, infer, compare, explain), per the standard description of Anderson & Krathwohl **[secondary: the text I could open covered the knowledge dimension, not the process list]**. So the advice is "replace the umbrella verb with one of the observable processes", not "forbid the level".
- **Verb lists are unreliable proxies**: Stanny (2016), *Education Sciences* 6(4), 37, analysed 30 posted verb compilations for alignment with Bloom categories **[abstract: title and scope only]**. Newton, Da Silva & Peters (2020), *Frontiers in Education* 5:107, collected 47 verb lists and found "very little agreement" between them **[abstract/secondary]**. Yee et al. (2020), *CBE-Life Sciences Education*, "Probing Internal Assumptions of the Revised Bloom's Taxonomy": across 940 assessment items, knowledge type and cognitive process are related, not independent, and action verbs alone do not adequately classify the cognitive process **[abstract]**. Consequence: the same verb ("explain", "apply") can sit at different levels depending on the content and context, so classify from the **verb + content + condition together**, never from a verb lookup table.
- **Levels are not a ladder of value**: the BU handout's own caution that "all procedural knowledge is not necessarily more abstract than all conceptual knowledge" and that analyse/evaluate can be as hard as create **[full]**. Do not nudge everyone upward ("level inflation"). A learner who wants to "recognise when to use Redux" has a legitimate Evaluate/Understand-level outcome.
- **Wrong level is a fit problem, not a vocabulary problem** [inference]: pick the level by the *use* the learner states (section 3.1 purpose question) and the *proof* they would accept, then translate into a verb. Signals: "use at work / build" implies Apply or Create with procedural knowledge; "choose between / critique" implies Evaluate; "explain to someone" implies Understand with conceptual knowledge or Apply to teaching.

---

## 5. How specific at the start; how should it evolve?

- **Specific beats vague** at a given moment: specific difficult goals beat "do your best" (d .42 to .80) **[full]**.
- **But specificity of the *outcome* wording is not the same as specificity of *performance targets*.** On complex or novel tasks, learning goals (discover strategies, master the knowledge) can beat performance goals (Kanfer & Ackerman 1989; Winters & Latham 1996; Seijts & Latham 2001) **[full / abstract]**.
- **Proximal goals**: Bandura & Schunk (1981), *J. Personality and Social Psychology* 41(3), 586-598: children with deficits who pursued proximal subgoals developed mastery, self-efficacy and interest, distal goals alone showed no measurable effect **[abstract, from search description]**. Latham & Seijts (1999): on a business game, adding proximal outcome goals to a distal goal raised self-efficacy and profits vs "do your best" or a distal goal alone **[full, via Locke & Latham 2002]**. But Seijts & Latham (2001) found adding proximal goals to a distal goal did not improve performance over the distal goal alone on a moderately complex task **[abstract]**. Honest summary: proximal goals help most for novel, complex tasks and for self-efficacy; the effect is not uniform. Locke & Latham also cite Dorner (1991): errors on dynamic tasks often come from "deficient decomposition of a distal goal into proximal goals" **[full]**.
- **Goals and efficacy feed each other**: Schunk (1990) abstract: goal progress affects self-efficacy, which leads learners to set new challenging goals **[abstract]**. And feedback matters: "the combination of goals plus feedback is more effective than goals alone" **[full]** (Locke & Latham 2002, p. 708).
- **Zimmerman's cyclical model**: forethought (task analysis incl. goal setting; self-motivation beliefs incl. self-efficacy), performance, self-reflection **[secondary]**. After reflection, goals are re-set.

Reading for Broadly [inference]: start with a *good-enough, capability-shaped* distal statement (verb + capability + condition), phrased as a learning goal, then derive proximal steps in the queue and plan (which Broadly already does). Revise the statement at moments where evidence changes the learner's sense of what they want (Outcome Refinement), consistent with the existing glossary entries. Do not require a numeric degree up front.

---

## Design implications for Broadly's outcome-articulation flow

Each item is tagged with the main source or marked [inference].

1. **Make the Outcome Statement a four-slot object, with only two required**: required = *capability* (verb + content) and *condition/proof* (where or how it would be shown); optional = *why* (purpose) and *good-enough cue*. Reason: directive function of goals [Locke & Latham 2002]; condition supplies the evidence hook [Mager; Wiggins & McTighe, secondary]; rationale rescues commitment for externally drafted goals [Latham, Erez & Locke 1988 via Locke & Latham 2002].
2. **Store the learner's own phrasing alongside the structured fields**, and render the learner's wording as the headline. The Bloom level and knowledge type are *metadata Broadly infers*, shown only on demand ("Why this level?"). Matches VISION promise 2 and avoids exposing taxonomy jargon. [inference]
3. **Ask at most three tappable questions, ordered purpose, proof, starting point** (the third reuses the existing calibration). Two to four choices is the range with the strongest motivation effect [Patall et al. 2008]. Drop any question whose answer would not change the draft. [inference]
4. **Capture the "why" from the learner, not from the model.** Use a tap list with an "in my words" option. Reflect it back verbatim. Without a stated reason a drafted goal is in the weak "terse" condition [Latham, Erez & Locke 1988].
5. **Prefer a learning-goal framing and a proof-of-capability line over a numeric degree.** "Shown by: building X without copying a tutorial" is allowed; "score 90%" is not requested. Conflicts with VISION's no-scores stance and with the complex-task evidence on performance-outcome goals [Locke & Latham 2002; Seijts & Latham 2001, abstract].
6. **Reflect before you finalise, and phrase it as a guess**: "So you want to be able to ___, shown by ___. Close, or is it more ___?" The reflection reuses their taps and words first [MI; secondary]. Offer *"Not quite"* as a first-class button that opens one follow-up, not a blank box.
7. **Show two or three drafts that differ in meaning** (for example explain vs apply vs decide) when the signals are ambiguous, rather than one draft. This counters acquiescence and makes the learner choose [Krosnick 1991 satisficing; Johnson & Goldstein defaults; Parasuraman & Manzey automation bias]. When signals are clear, show one draft but with one editable slot highlighted.
8. **Require a touch before confirm for the high-stakes slot.** Either the *proof* or the *why* must be selected or edited by the learner before "This is it" activates. Warnings alone do not fix automation bias [Parasuraman & Manzey]. [inference on the mechanism]
9. **Treat quick, unedited acceptance as weak evidence of fit.** Log accept vs edit vs reject (the `learning_events` log fits). Use it to tune how many drafts to show and as a trigger for a later gentle check-in at the first challenge ("Is this still what you're after?"), not to block. [inference]
10. **Never classify the level from the verb alone.** Infer Bloom level and knowledge type from verb + content + condition + stated use. Maintain a short vocabulary of observable verbs per level for suggestions, but do not treat lists as truth: published lists disagree and the same verb varies by context [Newton et al. 2020; Yee et al. 2020; Stanny 2016].
11. **Replace "understand" with an observable process, but only by asking.** When the learner's wording is vague ("learn React", "understand transformers"), prompt with the proof question and 2 or 3 observable options (explain to a friend, build a small thing, choose between approaches). Do not rewrite silently. [Mager, secondary; Anderson & Krathwohl sub-processes, secondary]
12. **Avoid level inflation.** Do not default to Create/Evaluate. Present levels as different kinds of capability, not a ladder, and never score or rank outcomes by level [BU handout caution; VISION no-grades principle].
13. **Start with a good-enough distal capability statement and let the plan carry the proximal steps.** The Learning Queue already provides proximal goals; keep the statement itself stable and revise via Outcome Refinement as evidence changes [Bandura & Schunk 1981; Latham & Seijts 1999; Dorner via Locke & Latham 2002; mixed evidence from Seijts & Latham 2001].
14. **Tie the statement to feedback.** Goals plus feedback beat goals alone [Locke & Latham 2002]. The evidence conversation and the map update are that feedback loop. Show the learner how their statement's "shown by" line is what they are being helped to demonstrate.
15. **Keep implementation intentions out of the statement but offer them at plan time** ("When will you watch the first section?") [Gollwitzer & Sheeran 2006; secondary effect size]. Optional, one tap.
16. **Do not let the model write a long justification.** Under the AI-guardrails evidence [Bastani et al. 2025], the system should prompt the learner's thinking (a question, a contrast) instead of supplying finished reasoning that the learner then just agrees to.

## Open questions / limits

- No study I found tests *AI-drafted, learner-edited learning goals* directly. Items 7 to 9 are design hypotheses and should be instrumented (accept/edit/reject rates; later fit judgements).
- The evidence for ownership benefits from self-authorship per se is mixed (Locke & Latham 2002: participation effect on motivation small once rationale is given; larger cognitive benefit). Preserve the *cognitive* contribution of the learner (supplying purpose and proof), not just the *feeling* of authorship.
- Primary books (Mager; Heinich et al.; Wiggins & McTighe; Miller & Rollnick; Anderson & Krathwohl full text) and several papers (Krathwohl 2002; Zimmerman 2002; Ryan & Deci 2000; Gollwitzer & Sheeran 2006; Krosnick 1991; Johnson & Goldstein 2003; Stanny 2016; Yee et al. 2020; Newton et al. 2020) were not opened in full. Quote them in product copy or docs only after checking the original.

## Source list

Read in full or in substantial part:
- Locke, E. A., & Latham, G. P. (2002). Building a practically useful theory of goal setting and task motivation: A 35-year odyssey. *American Psychologist*, 57(9), 705-717. https://goal-lab.psych.umn.edu/orgpsych/2020/readings/5.%20Motivation/Locke%20&%20Latham%20(2002).pdf
- Anderson, L. W., & Krathwohl, D. R. (Eds.) (2001). *A taxonomy for learning, teaching, and assessing*. Longman. Knowledge-dimension table as reproduced in https://www.bu.edu/provost/files/2013/10/Anderson-Krathwohl-Revision-to-Blooms-Taxonomy-of-Educational-Objectives.pdf
- Patall, E. A., Cooper, H., & Robinson, J. C. (2008). *Psychological Bulletin*, 134(2), 270-300. https://selfdeterminationtheory.org/wp-content/uploads/2019/10/2008_PatallCooperRobinson_PsychBulletin.pdf

Abstract/record only:
- Sitzmann, T., & Ely, K. (2011). *Psychological Bulletin*, 137(3), 421-442. https://pubmed.ncbi.nlm.nih.gov/21401218/
- Seijts, G. H., & Latham, G. P. (2001). *Journal of Organizational Behavior*, 22(3), 291-307. DOI 10.1002/job.70
- Bandura, A., & Schunk, D. H. (1981). *Journal of Personality and Social Psychology*, 41(3), 586-598.
- Schunk, D. H. (1990). *Educational Psychologist*, 25(1), 71-86. DOI 10.1207/s15326985ep2501_6
- Morisano, D., Hirsh, J. B., Peterson, J. B., Pihl, R. O., & Shore, B. M. (2010). *Journal of Applied Psychology*, 95(2), 255-264. DOI 10.1037/a0018478
- Bastani, H., et al. (2025). *PNAS*, 122(26). DOI 10.1073/pnas.2422633122
- Parasuraman, R., & Manzey, D. H. (2010). *Human Factors*, 52(3), 381-410. DOI 10.1177/0018720810376055
- Yee et al. (2020). Probing internal assumptions of the revised Bloom's taxonomy. *CBE-Life Sciences Education*. DOI 10.1187/cbe.20-08-0170
- Newton, P. M., Da Silva, A., & Peters, L. G. (2020). *Frontiers in Education*, 5:107. DOI 10.3389/feduc.2020.00107
- Stanny, C. J. (2016). *Education Sciences*, 6(4), 37. DOI 10.3390/educsci6040037
- Gollwitzer, P. M., & Sheeran, P. (2006). *Advances in Experimental Social Psychology*, 38, 69-119. DOI 10.1016/S0065-2601(06)38002-1
- Krosnick, J. A. (1991). *Applied Cognitive Psychology*, 5(3), 213-236.
- Ryan, R. M., & Deci, E. L. (2000). *American Psychologist*, 55(1), 68-78. DOI 10.1037/0003-066X.55.1.68
- Johnson, E. J., & Goldstein, D. (2003). Do defaults save lives? *Science*, 302, 1338-1339.

Citation known, text not opened (secondary descriptions only):
- Krathwohl, D. R. (2002). *Theory Into Practice*, 41(4), 212-218. DOI 10.1207/s15430421tip4104_2
- Zimmerman, B. J. (2002). Becoming a self-regulated learner. *Theory Into Practice*, 41(2), 64-70.
- Mager, R. F. *Preparing Instructional Objectives*.
- Heinich, R., Molenda, M., Russell, J. D., & Smaldino, S. E. *Instructional Media and Technologies for Learning* (ABCD model; edition/year varies by source).
- Wiggins, G., & McTighe, J. (2005). *Understanding by Design* (2nd ed.). ASCD.
- Miller, W. R., & Rollnick, S. (2013). *Motivational Interviewing* (3rd ed.). Guilford.

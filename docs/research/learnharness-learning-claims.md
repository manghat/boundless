# Which LearnHarness learning claims hold up?

Research note for [#147](https://github.com/manghat/boundless/issues/147), part of the map [#146](https://github.com/manghat/boundless/issues/146) ("Teach and practise without a video"). Written 2026-10-27. This branch is never merged.

## Question

LearnHarness (Eero Alvar, [amosblomqvist/learnharness](https://github.com/amosblomqvist/learnharness), AGPL-3.0) builds its teaching and practice engines on a set of learning claims. Which of them are backed by primary research, which are contested, and which are the author's own theory? Under what conditions does each hold, and what follows for Broadly?

## Where the author states the claims

The LearnHarness docs cite **no studies at all**. The claims appear as doctrine:

- `src/agent/prompts/practice/10-doctrine.md`: the inactivity constraint ("Retrieval practice requires the target to be inactive when the situation arrives"); interleaving as default ("the switch clears the active set ... Blocks of same-target problems ... are repetition, not retrieval practice"); the success band ("near 85% success **per retrieval event**, not per problem ... target the edge of the band, not its safe middle"); the hint ladder R0–R5 ("revealed information cannot be unrevealed ... help is held to the minimum — regardless of how much the learner is struggling"); reading the thinking trace for "moves, not a grade"; calibration as a "protected byproduct" ("honest verdicts update the learner's model of what they know").
- `docs/teaching-methodology.md`: foundations should be "unconditionally true" and "motivated"; "move one reasoning step at a time"; the terminal condition is that the goal "feels obviously true"; "the brain commits fully to a fact only when it is safe to lock in"; "memorized facts rot"; "struggle with the material is how it locks in".
- `src/agent/prompts/teacher/05-method.md`, `20-teaching.md`, `28-predictions.md`: "How could I have discovered this?" with 3Blue1Brown named as "the master reference"; predictions posed "BEFORE you teach the step"; "the attempt is the point".
- **Confidence ratings and hypercorrection** do not appear in these files. In #146 they come from the talks ("the thinking field and confidence are the main data"). They are assessed below anyway because Broadly is considering them.

## Verdicts at a glance

| Claim | Verdict |
| --- | --- |
| Retrieval needs the target to be inactive | **Supported with conditions.** The underlying effect is robust; "inactive" as a binary rule is the author's framing. |
| Interleaving beats blocking | **Supported with conditions.** Moderate average effect, strongest for confusable items; can lose for dissimilar ones. |
| ~85% success band per retrieval event | **Contested / extrapolated.** A real theorem for machine learners; untested as a rule for human study. The "per retrieval event" part is the author's own. |
| Prediction / pretesting before instruction | **Well supported**, provided the answer is taught right after. |
| Graduated hint ladders; cost of revealing too much | **Supported with conditions.** Contingent, minimal help is well founded; "never reveal, however much they struggle" overreaches. |
| Confidence ratings and hypercorrection | **Well supported** for factual errors with immediate feedback; weaker for deep misconceptions and over time. |
| Think-aloud / self-explanation as diagnostic data | **Supported with conditions.** Self-explanation helps learning; traces show *what* the learner did, not reliably *why*. |
| "Unconditional truths first" | **Author's theory, no direct evidence.** Prerequisite-first sequencing is supported; the "unconditional" and "safe to lock in" parts are not. |
| "Motivated discovery" | **Author's theory**, adjacent to supported findings (guided discovery, problem-before-instruction, curiosity). Unguided discovery is harmful. |

---

## 1. Retrieval needs the target to be inactive

**LearnHarness says.** A check asked right after teaching measures "comprehension of the active". Real practice demands production "from the inactive state"; re-asking straight after feedback is "weak practice: the item is still semi-active".

**Evidence.**
- The testing (retrieval practice) effect is among the most replicated findings in learning science: [Roediger & Karpicke 2006](https://doi.org/10.1111/j.1467-9280.2006.01693.x); meta-analyses by [Rowland 2014](https://doi.org/10.1037/a0037559) (g ≈ 0.50) and [Adesope, Trevisan & Sundararajan 2017](https://doi.org/10.3102/0034654316689306) (g ≈ 0.61).
- The benefit grows with retrieval difficulty. In [Pyc & Rawson 2009](https://doi.org/10.1016/j.jml.2009.01.004) ("retrieval effort hypothesis"), longer lags between practice retrievals produced better final recall. [Karpicke & Roediger 2007](https://doi.org/10.1037/0278-7393.33.4.704) found that delaying the *first* test improved retention at two days, whatever the later schedule. They concluded the key factor is "delaying initial retrieval to make it more difficult". Bjork's "desirable difficulties" ([Bjork & Bjork 2011](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf)) is the umbrella account.
- Immediate retrieval is not worthless. It gives short-term gains and catches comprehension failures. The literature describes a continuum (more lag and effort give more durable benefit), not an on/off condition. The best schedule also depends on how fast the item is forgotten ([Storm, Bjork & Storm 2010](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Storm_Bjork_Storm_2010.pdf); [Karpicke & Roediger 2010](https://doi.org/10.3758/MC.38.1.116) found no expanding-vs-equal difference with text).

**Verdict: supported with conditions.** The idea that a retrieval counts for more when the answer is not still in mind is well grounded. "Inactive" as a hard gate, and the claim that moves along an active chain are "maintenance, not retrieval", are the author's sharpening. They are plausible but not tested as stated.

**Conditions.** The retrieval must succeed, or be followed by feedback. Too long a lag gives failed retrievals with no feedback, which strengthen nothing ([Pyc & Rawson 2009](https://doi.org/10.1016/j.jml.2009.01.004); [Butler, Karpicke & Roediger 2008](https://doi.org/10.1037/0278-7393.34.4.918) on feedback).

**For Broadly.** Keep the split: teaching *checks* (immediate, test comprehension) versus *practice* (delayed, interleaved, from a fresh cue). Treat practice as a separate session or as Follow-up Challenges, with some time or other material in between. A check passed during teaching should not move a node to *demonstrated* on its own; a later unprompted retrieval should. That fits **Held Up**.

## 2. Interleaving beats blocked practice

**LearnHarness says.** Interleaving is "the default, not a feature"; same-target blocks are "repetition, not retrieval practice"; "Never issue blocks of same-target problems."

**Evidence.**
- [Brunmair & Richter 2019](https://doi.org/10.1037/bul0000209) (Psychological Bulletin; 59 studies, 238 effect sizes) found a moderate overall advantage for interleaving (g = 0.42) with large heterogeneity. It was strongest for visually similar, hard-to-tell-apart categories such as paintings (g = 0.67), small but significant for maths, and absent or reversed for some verbal materials. Title: "Similarity matters".
- Maths classroom work: [Rohrer & Taylor 2007](https://doi.org/10.1007/s11251-007-9015-8); a large classroom RCT by [Rohrer, Dedrick, Hartwig & Cheung 2020](https://doi.org/10.1037/edu0000367) found a sizeable benefit on a delayed test. The proposed mechanism there is that interleaving forces learners to *choose* the strategy, which blocked practice gives away.
- Mechanisms: discriminative contrast ([Kang & Pashler 2012](https://doi.org/10.1002/acp.1801); [Kornell & Bjork 2008](https://doi.org/10.1111/j.1467-9280.2008.02127.x)) plus the spacing built into interleaving. The author's "switch clears the active set" is close to the spacing account; it ignores the discrimination account, which is arguably the main driver for confusable items.
- Boundary: [Carvalho & Goldstone 2014](https://doi.org/10.3758/s13421-013-0371-0) found blocking better when items *within* a category are dissimilar and categories are easy to tell apart.

**Verdict: supported with conditions.**

**Conditions.** It works best when targets are confusable, so that picking the right one is part of the skill, and after initial acquisition. Learners consistently *feel* that blocked practice works better ([Kornell & Bjork 2008](https://doi.org/10.1111/j.1467-9280.2008.02127.x)), so interleaving needs explaining.

**For Broadly.** Interleave in practice sessions, and prefer mixing *neighbouring* concepts on the Learning Map that a learner could mistake for each other; that is where the gain is. "Never block" is too absolute for a first encounter: a few blocked items while a concept is new are fine. Expect learners to find interleaving harder and to rate it worse. Copy should name that feeling instead of hiding it.

## 3. The ~85% success band

**LearnHarness says.** "The productive band sits near 85% success per retrieval event, not per problem." "Target the edge of the band, not its safe middle", because hints can rescue.

**Evidence.**
- The source is [Wilson, Shenhav, Straccia & Cohen 2019](https://doi.org/10.1038/s41467-019-12552-4), "The Eighty Five Percent Rule for optimal learning" (Nature Communications). They prove that for **gradient-descent learners on binary classification** with Gaussian noise, learning rate is maximised at an error of ≈15.87%. They demonstrate it in simulations (artificial neural networks, a model of animal perceptual learning) and point to consistency with older animal data. They frame the human application mainly as *perceptual* learning (e.g. reading scans). The paper does not test human learners on conceptual or problem-solving material, and searching found no human replication of the rule as such.
- Related human evidence points the same way only loosely: a success rate around 80% in the most effective classrooms ([Rosenshine 2012](https://www.aft.org/sites/default/files/periodicals/Rosenshine.pdf), drawing on correlational classroom studies); the "region of proximal learning" ([Metcalfe & Kornell 2005](https://doi.org/10.1016/j.jml.2004.12.001)); desirable difficulties (above). All of these support "succeed most of the time, with effort". None supports a precise number.
- "Per retrieval event, not per problem" is the author's own reasoning (0.85⁸ ≈ 0.27). The arithmetic is right, but it assumes independent steps and that each move is a retrieval event, which is a modelling choice.

**Verdict: contested / extrapolated.** "Mostly succeed, but not effortlessly" is well supported. "85%" is a number borrowed from a machine-learning theorem.

**For Broadly.** Use a band as a *soft internal target* (say, mostly right with some effort; step down after misses, up after clean successes, as LearnHarness's difficulty rule does). Do not hard-code 85% as if it were measured, and never show it. It would also clash with VISION's "no percentages-as-judgement". "Target the edge because hints rescue" is reasonable but untested. Combined with a strict hint policy (§5) it risks long stuck stretches, so the band needs a frustration valve.

## 4. Prediction or pretesting before instruction

**LearnHarness says.** Pose a prediction "BEFORE you teach the step"; "A prediction he can't fully attempt is fine — the attempt is the point"; then resolve it against what was predicted.

**Evidence.**
- Pretesting / prequestion effect: [Richland, Kornell & Kao 2009](https://doi.org/10.1037/a0016496); [Kornell, Hays & Bjork 2009](https://doi.org/10.1037/a0015729) (unsuccessful retrieval attempts enhance later learning); [Carpenter & Toftness 2017](https://doi.org/10.1016/j.jarmac.2016.07.014) (prequestions before *video* lectures); review by [Pan & Carpenter 2023](https://doi.org/10.1007/s10648-023-09814-5) (Educational Psychology Review 35, 97). The effect is reliable for the prequestioned content when the answer is studied afterwards. Spill-over to *non*-prequestioned content is inconsistent ([St. Hilaire, Chan & Ahn 2023](https://doi.org/10.3758/s13423-023-02353-8), meta-analysis). Critics note many studies compare against no activity rather than a matched control. With *authentic* full-length lecture videos the benefit shrinks to the prequestioned items only ([Carpenter & Toftness 2018](https://doi.org/10.1016/j.jarmac.2018.06.003), "The limited effects of prequestions on learning from authentic lecture videos").
- Prediction specifically: [Brod, Hasselhorn & Bunge 2018](https://doi.org/10.1016/j.learninstruc.2018.01.013). Generating a prediction beat post-hoc evaluation; the benefit was largest for expectation-violating outcomes and tracked a pupil surprise response. Brod's later work suggests children with weaker executive function benefit less.
- Problem-solving before instruction ("productive failure"): [Sinha & Kapur 2021](https://doi.org/10.3102/00346543211019105) (Review of Educational Research; 53 studies), a moderate advantage for conceptual knowledge, larger when the design follows productive-failure principles. It needs enough prior knowledge to attempt the problem, and the instruction afterwards must build on the attempts.
- Errors made during learning are not harmful when corrected promptly ([Metcalfe 2017](https://doi.org/10.1146/annurev-psych-010416-044022)).

**Verdict: well supported**, with feedback.

**Conditions.** Teach the answer straight after, and connect the teaching to the prediction. Keep it low-stakes. The benefit is mostly for the predicted content, and for *conceptual* understanding rather than procedure.

**For Broadly.** Predict → teach → check is sound. Make the teaching explicitly resolve the learner's prediction ("you guessed X; here's why it's Y"), since the surprise appears to be the active ingredient. Wrong predictions must never count against progress. For video outcomes, a prequestion before a segment helps with that segment's point, not with the video as a whole, so aim it at the one idea that matters most. This fits the no-grades stance and is a true thing to tell learners.

## 5. Graduated hint ladders, and the cost of revealing too much

**LearnHarness says.** Six rungs R0–R5, from "re-read the second given" to the worked step. "One rung per request." "Help is held to the minimum — regardless of how much the learner is struggling." "A failed attempt is never a reason to reveal the correction."

**Evidence.**
- Contingent help (help when stuck, withdraw on success) is the founding idea of scaffolding: [Wood, Bruner & Ross 1976](https://doi.org/10.1111/j.1469-7610.1976.tb00381.x); [Wood & Middleton 1975](https://doi.org/10.1111/j.2044-8295.1975.tb01454.x).
- Intelligent tutoring systems use graduated hints ending in a "bottom-out" hint. Step-based tutors come close to human tutors ([VanLehn 2011](https://doi.org/10.1080/00461520.2011.611369)). [Koedinger & Aleven 2007](https://doi.org/10.1007/s10648-007-9049-0) name the trade-off the **assistance dilemma**: too much help gives shallow learning, too little gives floundering and wasted time. Learners also abuse hints by clicking straight to the bottom ([Aleven et al. 2016](https://doi.org/10.1007/s40593-015-0089-1), "Help helps, but only so much").
- Direct LLM evidence: [Bastani et al. 2025](https://doi.org/10.1073/pnas.2422633122) (PNAS; ~1,000 high-school maths students). An unguarded GPT-4 raised practice scores by 48% but cut later unaided exam scores by 17%. A tutor prompted to give hints instead of answers raised practice scores by 127% with no exam harm. This is the strongest support for "don't reveal". Note that the guarded tutor *removed the harm*; it did not produce a learning gain.
- Against an absolute rule: the worked-example effect ([Sweller & Cooper 1985](https://doi.org/10.1207/s1532690xci0201_3)) shows novices often learn *more* from studying a worked solution than from struggling unaided; this reverses with expertise ([Kalyuga et al. 2003](https://doi.org/10.1207/S15326985EP3801_4)). Unassisted discovery underperforms explicit instruction ([Alfieri et al. 2011](https://doi.org/10.1037/a0021017), d = −0.38).

**Verdict: supported with conditions.** Graduated, minimal, diagnosis-led hints are well founded, and the LLM evidence makes "don't hand over the answer" important. "Regardless of how much the learner is struggling" is not supported. For novices and for persistent impasses, a worked step (followed by a fresh retest) is the evidence-backed move.

**For Broadly.** Adopt a ladder. Bound it: after a few rungs that don't land, offer the worked step plainly, then retest the same idea on a fresh surface later (LearnHarness already retests every hint-heavy item). Use the highest rung reached as a difficulty signal, not as a judgement. Let the learner ask for the answer; the Bastani tutor shows guardrails can work without locking the learner in.

## 6. Confidence ratings and hypercorrection

**Claim in play (#146).** Confidence alongside the answer is core data about the learner. LearnHarness's doctrine also wants calibration from "honest verdicts".

**Evidence.**
- Hypercorrection: errors made with **high** confidence are *more* likely to be corrected after feedback than low-confidence errors ([Butterfield & Metcalfe 2001](https://doi.org/10.1037/0278-7393.27.6.1491); [Metcalfe & Finn 2011](https://doi.org/10.1037/a0021962); review in [Metcalfe 2017](https://doi.org/10.1146/annurev-psych-010416-044022)). The usual account is surprise and attention at the feedback.
- Limits: the correction holds after a week, but some high-confidence errors come back ([Butler, Fazio & Marsh 2011](https://doi.org/10.3758/s13423-011-0173-y)). Most studies use general-knowledge facts; robust conceptual misconceptions are stickier and need refutation and explanation, not just the right answer (Kendeou & O'Brien 2014, the KReC framework, in *Processing Inaccurate Information*, MIT Press).
- Feedback also matters for *low-confidence correct* answers, which are otherwise likely to be lost ([Butler, Karpicke & Roediger 2008](https://doi.org/10.1037/0278-7393.34.4.918)).
- Asking for confidence is not neutral. Confidence ratings can change performance itself (reactivity), in either direction depending on the learner ([Double & Birney 2019](https://doi.org/10.3389/fpsyg.2019.02755)).

**Verdict: well supported** for factual errors with immediate corrective feedback. Supported with conditions for conceptual misconceptions.

**For Broadly.** A one-tap confidence on a practice answer gives two useful signals: confident-and-wrong (spend the explanation there; it is the moment learners are most open to correction) and unsure-and-right (still give feedback, and retest soon). For conceptual errors, explain *why* the old idea fails, not only what is right, and retest later because confident errors can return. Use words, not numbers (VISION already does this for system confidence). Note the term clash: GLOSSARY's **Confidence Signal** is the *system's* certainty, so the learner's rating needs its own term.

## 7. Think-aloud and self-explanation as diagnostic data

**LearnHarness says.** The thinking trace is read for "moves, not a grade: which propositions the learner used, in what order, and where it broke". Misses are classified (cue miss, discrimination error, execution slip, careless, structural).

**Evidence.**
- Self-explanation improves learning: [Chi et al. 1989](https://doi.org/10.1207/s15516709cog1302_1); [Chi et al. 1994](https://doi.org/10.1207/s15516709cog1803_3); meta-analysis [Bisra et al. 2018](https://doi.org/10.1007/s10648-018-9434-x) (g = 0.55).
- Verbal reports as data: [Ericsson & Simon 1993](https://mitpress.mit.edu/9780262550239/protocol-analysis/) (protocol analysis). In the meta-analysis by [Fox, Ericsson & Best 2011](https://doi.org/10.1037/a0021663) (94 studies), plain think-aloud did not change performance (r ≈ −.03), but being asked to *explain or describe* reasoning did change it (usually improving it), and all verbalising slowed people down. So a trace that asks "explain your thinking" is an intervention, not a passive measurement.
- Limits on introspection: people are poor at reporting *why* they did something, as opposed to *what* they did ([Nisbett & Wilson 1977](https://doi.org/10.1037/0033-295X.84.3.231)). Concurrent reports of what is in mind are more trustworthy than later explanations.
- Misconception diagnosis from step-level work is the basis of model-tracing tutors ([VanLehn 2011](https://doi.org/10.1080/00461520.2011.611369)).

**Verdict: supported with conditions.** Self-explanation is a well-supported learning activity. Traces are good evidence of *what the learner did* (which idea, which step, where it broke) and weak evidence of their reasons or of what they "really" know. An absent step is not proof of an absent idea.

**For Broadly.** "Moves, not a grade" is the right reading and fits the Evidence Conversation, which already quotes the learner. Keep the thinking field optional and low-friction: it costs time, and it is also part of the learning. Make diagnoses tentative ("it looks like…") and let the learner correct them. That matches *the learner owns meaning*.

## 8. Teaching orders: "unconditional truths first" and "motivated discovery"

**LearnHarness says.** Start from foundations that are "unconditionally true", accepted "at face value, with no caveats". Each step should feel like "How could I have discovered this?" (3Blue1Brown as reference). The session ends when the goal "feels obviously true". Retention works because "the brain commits fully to a fact only when it is safe to lock in".

**Evidence.**
- **Prerequisites first** is well supported: learning hierarchies ([Gagné 1968](https://doi.org/10.1080/00461526809528968)); mastery learning, where learners secure each unit before moving on ([Kulik, Kulik & Bangert-Drowns 1990](https://doi.org/10.3102/00346543060002265)); simple-to-complex sequencing (Reigeluth's elaboration theory). LearnHarness's probe → plan from what the learner holds fits this.
- **"Unconditional" foundations specifically:** no direct study found. There is indirect support: wrong or over-simplified ideas, once learned, interfere with later revision (Kendeou & O'Brien 2014, the KReC framework, in *Processing Inaccurate Information*, MIT Press). That makes avoiding later-contradicted simplifications plausible. The neural claim ("safe to lock in") has no source and should be read as metaphor.
- **"Feels obviously true" as the stopping rule is contradicted by evidence.** Feelings of fluency and understanding are poor guides to learning: the illusion of explanatory depth ([Rozenblit & Keil 2002](https://doi.org/10.1207/s15516709cog2605_1)); fluency misleads judgements of learning ([Kornell & Bjork 2008](https://doi.org/10.1111/j.1467-9280.2008.02127.x), [Bjork, Dunlosky & Kornell 2013](https://doi.org/10.1146/annurev-psych-113011-143823)). LearnHarness itself guards against this with a check per step and separate practice, but the stated terminal condition should not be adopted.
- **Motivated discovery:** pure discovery loses to explicit instruction; *guided* discovery wins ([Alfieri et al. 2011](https://doi.org/10.1037/a0021017): unassisted d = −0.38, enhanced d = +0.30; [Kirschner, Sweller & Clark 2006](https://doi.org/10.1207/s15326985ep4102_1); [Mayer 2004](https://doi.org/10.1037/0003-066X.59.1.14)). Posing the motivating problem first is supported by productive failure (§4). Curiosity improves memory for the answer and nearby material ([Gruber, Gelman & Ranganath 2014](https://doi.org/10.1016/j.neuron.2014.08.060)). The "narrated discovery" variant (3Blue1Brown style) is a craft tradition, not a tested method.

**Verdict: author's theory, no direct evidence**, built on supported neighbours: prerequisite-first sequencing, guided rather than pure discovery, problem-first instruction, curiosity. The stopping rule "feels obviously true" runs against the evidence on illusions of understanding.

**For Broadly.** Prerequisite-first teaching from a probe is safe to adopt. "Unconditional truths" is a good *authoring heuristic* for the teaching model (prefer statements that won't need taking back; flag the caveat when one is needed) but not a learning-science claim. Motivated discovery is fine as guided discovery: pose the question, let the learner try, then show. Never leave them to rediscover alone. The stopping rule must be evidence: the check at the end of teaching and later practice, not the learner's sense that it is obvious. Broadly's existing evidence model already does this, so keep it.

---

## What Broadly's learner-facing copy may say

**May state plainly (well established; still no numbers or citations in the UI):**
- Trying to recall something strengthens it more than re-reading or re-watching it.
- Guessing before you're shown is useful, even when the guess is wrong.
- Being confidently wrong is a good moment to learn — those corrections tend to stick.
- Explaining your thinking in your own words helps you learn it.
- Practice that mixes ideas feels harder and works better for telling similar ideas apart. Say this when they notice the difficulty.
- Following something isn't the same as being able to do it. This is the illusion-of-understanding evidence, and it justifies practice after a video.

**Should not state (or only as Broadly's own approach, never as science):**
- Any success percentage ("you learn best at 85%"). It is extrapolated, and it is a percentage-as-judgement.
- "The idea has to be fully out of your head for practice to count." This is an overstatement; say "we'll come back to this after a gap" instead.
- "Your brain locks in facts once they're safe", "memorised facts rot", "struggle is how it locks in". These have no source or overreach.
- "If it feels obvious, you've learned it." This is contradicted by the evidence.
- "We'll never just give you the answer." It is not true of a good design, and it is not supported for novices.
- "Unconditional truths first" or "motivated discovery" as proven teaching orders. Describe them as how Broadly teaches, if at all.
- Any reading of a learner's thinking as a fixed diagnosis. Keep it tentative and correctable.

## Top implications for the #146 spec

1. **Keep teaching checks and practice separate.** Practice is delayed and interleaved across confusable neighbours. Only practice (or a Follow-up Challenge) moves a node to *demonstrated*.
2. **Predict → teach → check is well founded.** The teaching must explicitly resolve the learner's prediction, and wrong predictions cost nothing.
3. **Use a hint ladder with a bound.** Use minimal, diagnosis-led rungs, then a worked step if stuck, then a fresh-surface retest. Don't adopt "never reveal, however much they struggle".
4. **Collect a one-tap learner confidence on practice answers** (needs a new GLOSSARY term, distinct from Confidence Signal). Spend explanation on confident errors and retest them, since they can return.
5. **Treat the success band as a soft internal dial**, never a number and never shown to the learner.
6. **Read thinking traces for moves, tentatively.** Keep the thinking field optional.
7. **Adopt prerequisite-first, guided-discovery teaching. Reject "feels obviously true" as the finish line.** Evidence is the finish line.

## Sources not fully read

The verdicts above rest on abstracts, publisher pages and well-known findings. I did not read the full text of every paper. Specific numbers (effect sizes, the 48% / 127% / −17% Bastani figures, g values) were checked against abstracts or publisher summaries. Moderator-level results (e.g. the exact maths g in Brunmair & Richter) were not verified and are described only qualitatively.

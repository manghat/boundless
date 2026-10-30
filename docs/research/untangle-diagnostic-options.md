# Writing multiple-choice options that catch wrong ideas

> Research for [#217](https://github.com/manghat/boundless/issues/217), part of map [#215](https://github.com/manghat/boundless/issues/215). Gathered 2026-10-30. Throwaway branch; nothing here is decided.

**Question.** What does the evidence say about writing diagnostic multiple-choice options whose wrong answers each match a known misconception? Covers option count, distractor plausibility, "I don't know", reasons or thinking beside a pick, recognition versus recall, and pitfalls when an LLM writes the distractors. Ends with candidate rules for Untangle checks, contrast questions and hunches (and, by extension, Edge Finding's `edgeQuestion` in `apps/web/lib/learning/schemas.ts`).

**How sources were checked.** Each source is marked one of three ways:

- **[primary]**: I read the paper's own text: full text, or the abstract for the claim cited.
- **[abstract]**: I read only the publisher or author abstract or record.
- **[secondary]**: I saw it only through citing papers, summaries or teaching pages, or I know it from the literature but could not open it this session. Treat these claims as needing a check before anything leans hard on them.

---

## 1. Item-writing guidelines (Haladyna, Downing and Rodriguez)

Haladyna, Downing and Rodriguez (2002), *A review of multiple-choice item-writing guidelines for classroom assessment*, Applied Measurement in Education 15(3), 309-333. They cut an earlier 43-rule taxonomy to 31 guidelines, checked against 27 textbooks and 27 studies published since 1990. **[abstract]** ([UMN record](https://experts.umn.edu/en/publications/a-review-of-multiple-choice-item-writing-guidelines-for-classroom/))

The option-writing guidelines, as summarised by a university teaching page (I could not open the paper's own table) **[secondary]** ([UNM summary](https://cpl.health.unm.edu/AssetListing/Writing-Questions-for-Learning-and-Assessment-2573/Rules-for-Multiple-Choice-Items-Haladyna-et-al-2002-5943)):

- Develop as many *effective* options as you can, but three is usually enough.
- Exactly one right answer. Vary where it sits.
- Keep options independent; none should overlap or contain another.
- Keep options alike in content and grammar, and about the same length.
- Word options positively; avoid "none of the above"; avoid "all of the above".
- Make distractors plausible, and base them on **typical student errors**.
- No cues: no absolute words ("always", "never") in distractors only, no grammar mismatch with the stem, no clang words echoing the stem in the key only, no key that is longer or more qualified than the rest.

Caveat from the same literature: many of these rules rest on expert consensus more than on experiments **[secondary]** ([Casu and García-García 2018 review](https://journals.copmadrid.org/psed/art/psed2018a20)). The rules with the most direct evidence behind them are the cueing rules (length, grammar) and the option-count rule (below). Downing (2005, *Advances in Health Sciences Education*) found that flawed items in medical exams made the test harder for well-prepared students and less valid **[secondary]**.

## 2. How many options

Rodriguez (2005), *Three options are optimal for multiple-choice items: a meta-analysis of 80 years of research*, Educational Measurement: Issues and Practice 24(2), 3-13. **[secondary]** (publisher page blocked; claims cross-checked across several citing sources, for example [Rogausch et al. 2010, BMC Med Educ](https://pmc.ncbi.nlm.nih.gov/articles/PMC3004925)).

- Across studies, going from 4-5 options down to 3 barely changes difficulty, discrimination or reliability. Three is "optimal ... in most settings".
- The reason: real items rarely have more than two **functional** distractors (ones a meaningful share of people pick). Extra options are mostly filler that nobody picks, and they cost writing time and reading time.
- **How** a distractor is dropped matters: dropping the least-chosen one is harmless, dropping one at random hurts reliability.
- More 3-option items fit into the same time, which raises reliability per minute.

For Broadly, the useful reading is: the count should be set by **how many real wrong ideas exist**, not by a template. One right answer plus two wrong ideas that each catch something is better than four options padded with noise.

## 3. Wrong options that each stand for a misconception

### Concept inventories (Force Concept Inventory)

Hestenes, Wells and Swackhamer (1992), *Force Concept Inventory*, The Physics Teacher 30(3), 141-158. **[primary]** (full text from [the author's site](https://davidhestenes.net/modeling/R&E/FCI.PDF))

- The FCI "requires a forced choice between Newtonian concepts and commonsense alternatives". Table II maps **28 named commonsense misconceptions** to the specific options that "suggest their presence when selected".
- "As a rule, 'errors' on the Inventory are more informative than 'correct' choices." A wrong pick is the diagnostic signal.
- The misconceptions "should be regarded as reasonable hypotheses grounded in everyday experience". The test "is not a test of intelligence; it is a probe of belief systems". This matches Broadly's rule that a hunch is never judged and verdicts talk about the answer, never the learner.
- "There are occasional false positives in the responses of non-Newtonians and false negatives from Newtonians." A single item is weak evidence; only "a consistent pattern" across items is a good detector.
- Some misconceptions can't be confirmed by the pick alone: for centrifugal force, "verification would require an interview or explanation from the students".
- "The greatest insight is attained from interviews based on the Inventory, where students are asked to give reasons for their choices."
- They report a threshold near 60% below which a student's Newtonian grasp is not yet stable. That is about the whole inventory, not single items.

The distractors trace back to the earlier Mechanics Diagnostic (Halloun and Hestenes 1985), whose wrong options were taken from students' **open-ended answers** to the same questions **[secondary]**. That is the standard way to make inventory distractors: ask open, collect the common wrong answers, turn those into options.

### Distractor-driven assessment (Sadler)

Sadler (1998), *Psychometric models of student conceptions in science: reconciling qualitative studies and distractor-driven assessment instruments*, Journal of Research in Science Teaching 35(3), 265-296. **[secondary]** ([copy on NBER](https://users.nber.org/~sewp/events/2004.05.28/Sadler_PsychometricModels.pdf), not read in full; [Harvard GSE summary](https://www.gse.harvard.edu/ideas/news/99/04/research-finds-revolutionary-discoveries-cognitive-sciences-are-not-reflected-high))

- Items whose options include the most common student ideas have both the depth of interview research and the measurement strength of tests. Without those ideas among the options, items "have little value as diagnostic aids".
- Support for some wrong ideas **rises** during instruction before it falls. A learner picking a sophisticated wrong option can be progress over picking a naive one. Wrong options are not all equally wrong.

### Two-tier and three-tier diagnostic items (Treagust and successors)

- **Two-tier** (Treagust 1988, *Development and use of diagnostic tests to evaluate students' misconceptions in science*, International Journal of Science Education 10(2), 159-169): tier 1 is a content pick; tier 2 asks *why*, with reason options that are also drawn from known misconceptions (gathered from interviews and open answers first). Tamir (1989) had earlier shown that asking students to justify a multiple-choice pick shows much more about what they know. **[secondary]** ([Treagust 2006 UniServe review](https://openjournals.library.sydney.edu.au/IISME/article/view/6375); [Springer citing paper](https://link.springer.com/article/10.1007/s13394-011-0004-5))
- A pick is read together with its reason. A right pick with a wrong reason is **not** counted as understanding. This is the same rule the map already chose ("a right pick with wrong reasoning is *Partly*").
- **Confidence** (Hasan, Bagayoko and Kelley 1999, *Misconceptions and the certainty of response index (CRI)*, Physics Education 34(5), 294): asking how sure the learner is, then reading wrong-and-sure as a misconception and wrong-and-unsure as a gap in knowledge. **[abstract]** ([IOP record](https://iopscience.iop.org/article/10.1088/0031-9120/34/5/304)). A later re-analysis found the raw CRI rules could mislead and needed adjusting **[secondary]** (International Journal of Science Education 32(11), 2010, via the [Pretoria repository](https://repository.up.ac.za/handle/2263/16658)).
- **Three-tier** (Peşman and Eryılmaz 2010, *Development of a three-tier test to assess misconceptions about simple electric circuits*, Journal of Educational Research 103(3), 208-222): pick, reason, then confidence. One-tier and two-tier tests **overestimate** misconceptions because they can't tell a held wrong idea from a guess. **[secondary]** ([METU open archive](https://open.metu.edu.tr/handle/11511/15572))

The idea that matters for Broadly: **a wrong pick shows a wrong idea only when the learner holds it.** A guess picks a wrong option without holding its idea. Broadly's thinking out loud plays the role of tier 2 (reason) and tier 3 (sureness), richer than either because it is free speech, not a second set of options.

## 4. "I don't know"

The evidence is mixed, and most of it is about scored tests (formula scoring, negative marking), not low-stakes learning.

- In progress testing, a "don't know" option cuts guessing, but how it affects validity is still argued **[abstract]** ([Ravesloot et al., Utrecht](https://research-portal.uu.nl/en/publications/the-dont-know-option-in-progress-testing/)).
- "Don't know" answers hide some partial knowledge: when students had to swap their "don't know" for a real answer, they did a little better than chance (about 5% above) **[secondary]** (Maastricht true/false study, via the same search).
- Who presses "don't know" varies by personality and risk-aversion, not only knowledge, so on a scored test it adds noise **[secondary]** ([UEMS/Cambridge, "Abandoning negative marking"](https://core-cms.cambridgecore.org/core/services/aop-cambridge-core/content/view/404C5AC3C71A35B9F4CD53C5B6A7474B/S0265021508003876a.pdf/abandoning-negative-marking.pdf); [NEFE presentation](https://www.nefe.org/summit-2022-secure/presentation-materials/Efficacy-in-Measuring-Financial-Knowledge_Dont-Know-Survey-Responses.pdf)).
- In a vocabulary-test experiment (TESOL Quarterly), "I don't know" reduced guessing and also discouraged answers based on partial knowledge **[secondary]** ([MetaTOC record](https://metatoc.com/papers/21412-the-i-don-t-know-option-in-the-vocabulary-size-test)).

For Broadly, the scoring concerns don't apply: nothing is graded and a wrong pick costs nothing. What does apply: (a) "I don't know" keeps guesses out of the misconception record, which is exactly the overestimation three-tier tests fix; (b) it can hide partial knowledge, so it should not end the conversation. A follow-up such as "what's your best guess, and why?" recovers it, and Broadly already has thinking out loud to do so. "I don't know" means the learner hasn't got it (a gap), not that they hold the wrong idea. Saying it repeatedly on a fact is the same signal as *I'm lost*.

## 5. Reasons, thinking aloud and confidence beside the pick

- FCI: reasons for choices give "the greatest insight", and some misconceptions can't be confirmed without them **[primary]**.
- Two-tier and three-tier: a right pick with a wrong reason is a false positive; a wrong pick made with low confidence is a gap, not a misconception **[secondary]**, see section 3.
- Concept-inventory makers check their items with **think-aloud interviews**: students answer while talking, and the item is changed when the reasoning doesn't match the pick (right answer for a wrong reason, wrong answer for a reason the option didn't foresee, or a misread stem). Adams and Wieman (2011), *Development and validation of instruments to measure learning of expert-like thinking*, International Journal of Science Education 33(9), 1289-1312, makes interviews in both development and validation the core of the method **[abstract]** ([CU record](https://vivo.colorado.edu/display/pubid_118880)).

What thinking can show that the pick can't:

1. **Right pick, wrong reason** (false positive). Lower to *Partly*.
2. **Wrong pick, right reasoning, slip at the end** (misread, wrong button, arithmetic slip). The pick still sets the call per the map, but the thinking can credit the move, and the misconception tag should **not** be recorded, because the learner doesn't hold that idea.
3. **Wrong pick for a different wrong reason** than the option's tag. Record the idea the thinking shows, not the tag. The tag is a hypothesis about why someone would pick it.
4. **A guess** ("no idea, going with B"). Treat it like "I don't know" for the record: no misconception logged, gap noted.
5. **Sureness.** "Definitely B" on a wrong pick is a firmly held idea and worth the contrast question. "Maybe B?" is a gap and more likely needs re-teaching than contrast.

## 6. Recognition versus recall: what options can and can't show

- **Multiple choice can also teach.** Little, Bjork, Bjork and Angello (2012), *Multiple-choice tests exonerated, at least of some charges: fostering test-induced learning and avoiding test-induced forgetting*, Psychological Science 23(11), 1337-1344. With **competitive** (plausible) wrong options, learners have to retrieve why each one is wrong. That improved later recall of the tested fact *and* of related facts tied to the wrong options, matching or beating cued recall. Weak, implausible wrong options lose this benefit. **[secondary]** (abstract not reachable this session; finding confirmed by several citing sources, for example [UBC wiki](https://wiki.ubc.ca/Talk:Multiple_Choice_Questions_(Teaching_%26_Learning))).
- **Multiple choice can also mislead.** Roediger and Marsh (2005), *The positive and negative consequences of multiple-choice testing*, JEP: Learning, Memory, and Cognition 31(5), 1155-1159. A multiple-choice test boosted later recall, but learners later gave the wrong options as answers, and **the more wrong options they had read, the bigger this effect**. "Multiple-choice testing may inadvertently lead to the creation of false knowledge." **[abstract]** ([WUSTL record](https://profiles.wustl.edu/en/publications/the-positive-and-negative-consequences-of-multiple-choice-testing/)). Follow-up work (Butler and Roediger 2008; Marsh et al. 2007) found that **feedback right after the pick** removes most of this harm **[secondary]** ([Duke record](https://scholars.duke.edu/publication/690228)).
- **What options can't show.** A pick shows the learner can **recognise** the right idea when it's put in front of them. It doesn't show they would **come up with it** on their own (recall), explain it, or use it somewhere new without a prompt. Unless it is backed by reasoning, a right pick is also open to elimination tricks and luck: 1 in 3 with three options. This is why the map keeps Practice open-answer, keeps *Explaining the goal* open, and leaves the Demonstrated bar resting on recall.
- **What options can show well:** whether a specific, known wrong idea is held; that is what the FCI is built for. They are also faster and easier on first read than an open box, which is the user-test problem the map is fixing.

## 7. When an LLM writes the distractors

- **Valid but not what students actually think.** Feng et al. (2024), *Exploring automated distractor generation for math multiple-choice questions via large language models*, NAACL Findings. "GPT-4 can often generate mathematically valid distractors but is unaware of what errors or misconceptions are common among real students." Distractors made by having a model answer wrongly were "either only marginally different than the key or completely unrelated to the question stem". Generating an **explanation of the error first, then the distractor**, worked better than the distractor alone. Errors behind distractors were mostly **topic-specific** and did not carry over from other topics. **[primary]** ([arXiv 2404.02124](https://arxiv.org/abs/2404.02124))
- **Plausibility needs its own check.** Lee, Kim and Jo (2025), *Generating plausible distractors for multiple-choice questions via student choice prediction*, ACL. Earlier work aimed for distractors that *look like* human-written ones rather than ones students would *pick*. They train a ranker that reasons about likely misconceptions to judge which distractor is more plausible, and their output gives items that discriminate better. Their case study found GPT-3.5 distractors that were far from the key or used syntax that doesn't exist. **[abstract]** for the method ([arXiv 2501.13125](https://arxiv.org/abs/2501.13125)); the case-study detail is **[secondary]** (search summary).
- **Item-writing flaws, especially "the longest answer is right".** In an ophthalmology study, item-writing flaws were found in 56% of ChatGPT-written items against 27% of human-written ones. A renal physiology study found flaws in 49% of items and factual or conceptual errors in 22%. "Longest answer is correct" recurs across LLM systems, and the right option tends to be over-explained compared with the wrong ones. **[secondary]** ([BJO](https://bjo.bmj.com/content/110/7/836); [QuestionWell preprint](https://questionwell.org/hubfs/Papers/mcq-paper-llncs-main.pdf?hsLang=en); [NUS letter](https://medicine.nus.edu.sg/taps/wp-content/uploads/sites/10/2026/03/LE3898_Hidden-pitfalls-in-AI-generated-MCQs_A-call-for-caution.pdf)). Small single-site samples; read them as pointing in a direction, not as rates.
- **Other known failure modes** (from the pieces above, plus general practice) **[secondary]**: a distractor that is also true (two right answers); a distractor that is true under another reading of the stem; a wrong option that's a near-copy of the key; options that leak the answer through wording echoed from the teaching; and the key sitting in the same position again and again (models favour certain positions).
- **Can a model check the items?** GPT-4 can spot some flaws, but it struggles with ones tied to long or complex options and vague frequency words **[secondary]** ([PJMS](https://pjms.org.pk/index.php/pjms/article/view/11224); [Moore et al., arXiv 2307.08161](https://arxiv.org/pdf/2307.08161) compares GPT-4 against rule-based checks). **Deterministic checks** (length, position, word overlap) should do the cueing checks, with the model left to judge meaning.

---

## Candidate rules for Broadly

These are proposals for #218 and the spec to accept or reject. "Option" means a multiple-choice choice on a check, contrast question or hunch; "I don't know" is never counted as one.

1. **Option count: 3 by default, 2-4 allowed.** One right option plus one wrong option per **real** wrong idea, usually two. Never pad to reach a count; a filler option nobody would pick costs reading time and teaches nothing (Rodriguez 2005; Haladyna et al. 2002). Use 4 only when there really are three distinct likely wrong ideas. True/false-style pairs (2) only for real either/or facts.
2. **Each wrong option catches exactly one wrong idea, named.** Store it beside the option (for example `{ text, misconception }`, with the misconception in a few plain words that match `judgement.misconception`'s style). No two wrong options catch the same idea. A wrong option that catches no nameable idea is cut. If the idea is one *already listed as shown* for this learner, reuse its exact words (FCI Table II; Sadler 1998).
3. **Plausible by design.** Write the wrong idea first (a one-line reason a thoughtful novice would believe it), then the option that follows from it. A wrong option should be one a reasonable person who missed the teaching could believe, never a joke or a strawman (FCI's "reasonable hypotheses"; Feng et al. 2024's explanation-first finding; Little et al. 2012 on competitive options). Prefer ideas that the hunch, earlier answers or this learner's shown misconceptions point to over generic ones.
4. **Exactly one defensible right answer**, checked by the fact-check pass the map already put options through: each wrong option has to be wrong under every fair reading of the question, not only under the intended one.
5. **Wording parity, with no cues.** Options about the same length (deterministic check: the longest option no more than about 1.5x the shortest, and the right one not the longest more often than chance across a session). Same grammatical form, and every option fits the stem. No absolute words only in the wrong options; no hedges only in the right one. No option reuses distinctive teaching wording that the others don't. No "all/none of the above". Vary the right option's position (shuffle on display, after generation, so the model's position habits don't matter).
6. **"I don't know" is always there, separate, and counts as a gap, never a misconception.** It records no misconception and never shows as wrong. Its reply treats it as useful ("fair, here's the piece that's missing") and goes to re-teaching from a new angle, not to the contrast question, which is for held wrong ideas. If the learner says anything in the thinking box, read it for partial knowledge. Repeated "I don't know" on a fact counts like *I'm lost*.
7. **The pick sets the call; the thinking corrects what the pick means.** Keep the map's rule (the thinking can only lower the call; a wrong pick never becomes *That's it*). Add this: the thinking decides **which misconception is recorded**.
   - Right pick + wrong or missing-the-point reason: *Partly*, and record the idea the reason shows.
   - Wrong pick + thinking that shows a slip or guess: *Not quite*, credit the move, record **no** misconception.
   - Wrong pick + thinking that shows a different wrong idea than the tag: record the idea from the thinking.
   - Wrong pick + sure-sounding thinking that matches the tag: record the tag, and the contrast question is the right next step.
   - Wrong pick + no thinking: record the tag as a weak hypothesis (one pick is weak evidence, per the FCI's "false positives"), and look for it again on the next check before treating it as firm.
8. **Show feedback right after a pick.** The reply on a wrong pick says why the picked option fails, in terms of its idea. This stops the lure being remembered as true (Roediger and Marsh 2005; Butler and Roediger 2008).
9. **Know what multiple choice can't show.** A right pick shows recognition, not recall or transfer. It can land a fact in Untangle only together with the rest of the evidence, and it never stands for Demonstrated. Practice and *Explaining the goal* stay open-answer. Open answers from Practice and the goal explanation are also the best source of **new** wrong ideas to turn into future options (the Mechanics Diagnostic method).
10. **Hunches with options stay unjudged.** A hunch's options are guesses about what comes next, not right and wrong answers; the teaching resolves whichever was picked. Still tag the options with the idea behind each, because a hunch pick is a cheap early signal of which idea to address. It is never recorded as a shown misconception (GLOSSARY: a hunch is never learning evidence).
11. **Checks for LLM-written options, before they're shown:**
    - The generation prompt asks for misconception → reason → option, in that order, per wrong option.
    - The fact-check pass checks every wrong option is false and the right one is true, and rejects duplicates and near-copies of the key.
    - Code checks length parity, banned words (always/never/all/none of the above), repeated stem or teaching wording, and shuffles the position.
    - The eval gate (#215's plain-wording gate) adds two measures: **does each wrong option catch a wrong idea** (a persona holding misconception X picks the option tagged X) and **can it be answered without the teaching** (a no-knowledge persona should do no better than chance; if it does, the options are leaking cues).
12. **Edge Finding should follow the same rules.** `edgeQuestion` already allows 2-4 options with "the wrong ones are the likeliest wrong ideas" but stores no tag. Adding the same `misconception` tag would let a wrong Edge Finding pick start the learner's misconception record. That decision belongs to the spec.

## Not verified this session

- Rodriguez 2005's exact numbers (only consistent secondary summaries).
- Little et al. 2012 and Butler and Roediger 2008 (findings confirmed only by citing sources).
- Treagust 1988, Tamir 1989, Peşman and Eryılmaz 2010, Sadler 1998 (full texts not read).
- Halloun and Hestenes 1985 taking distractors from open answers (widely reported; not read).
- Downing 2005 on the cost of flawed items.
- The LLM item-flaw rates (small studies, partly preprints and letters).

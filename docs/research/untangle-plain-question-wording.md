# What makes a learning question plain and easy to read?

Research for [#216](https://github.com/manghat/boundless/issues/216), under map [#215](https://github.com/manghat/boundless/issues/215). Researched 2026-10-30.

**Question.** What does the evidence say makes a short learning question (a hunch, a check, its options, a one-line reply) easy to read and understand on the first pass? How could a script or an LLM judge check that in the eval gate?

**Short answer.** No single study answers this for text as short as a hunch. The evidence comes from three places that agree with each other: plain-language guidance, test-item research, and readability research. Together they say: one idea per sentence, short sentences, common words, active verbs, no negatives in the question, technical terms named and explained once, no extra detail, and options that are short, similar in length and all believable. Classic readability formulas don't work on text this short. A script can measure the surface features directly (words per sentence, rare words, negatives). An LLM judge can rate first-pass ease and point to the hardest phrase. LLM ratings track human readability judgments well on 140 to 200 word passages, but nobody has validated them on one-sentence questions yet.

---

## 1. Plain-language guidance

### ISO 24495-1:2023 (Plain language, Part 1)

- Published June 2023 ([ISO committee page](https://committee.iso.org/standard/78907.html)). It "establishes governing principles and guidelines for developing plain language documents" and is meant mainly for documents read by the general public.
- Its table of contents lists Principle 1 as "Readers get what they need (relevant)" ([SCC listing](https://scc-ccn.ca/standardsdb/standards/8184602)). **Secondary only:** the other three principles are usually given as *findable*, *understandable* and *usable*. I couldn't see the paywalled text to confirm their wording. The standard is about whole documents and doesn't set numeric limits.

### US federal plain-language guidelines (now on digital.gov)

plainlanguage.gov now redirects to [digital.gov/guides/plain-language](https://digital.gov/guides/plain-language). Rules from it that fit a short question:

- **One idea per sentence.** "Express only one idea in each sentence." Split a complex idea so each part has its own sentence ([Clear and short](https://digital.gov/guides/plain-language/writing/clear-short)).
- **Shorter words, active voice, present tense** ([Writing for understanding](https://digital.gov/guides/plain-language/writing)). "Active voice makes it clear who should do what." "The simplest and strongest form of a verb is present tense."
- **No hidden verbs.** Turn nouns ending in -tion, -ment, -ance back into verbs ("we analyze data", not "we conduct an analysis of the data") (same page).
- **Familiar words.** "Pick the familiar or commonly used word over the unusual or obscure" ([Familiar terms](https://digital.gov/guides/writing-understanding/familiar-terms)).
- **No numeric sentence limit.** The site says "short sentences" but gives no number. Its only numbers are for paragraphs (150 words at most, 3 to 8 sentences).

### GOV.UK style guide

From the [A to Z style guide](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/):

- **Sentence length:** "Check sentences with more than 25 words to see if you can split them to make them clearer." This is a trigger to look again, not a hard limit.
- **Technical terms:** "Use technical terms where you need to. They're not jargon." Explain each one the first time it appears.
- **Abbreviations:** spell out on first use unless the reader surely knows them.
- **Metaphors:** "Avoid using metaphors - they do not say what you actually mean and lead to slower comprehension." This matters for Broadly's quirky voice. A playful name for a moment is fine, but a figure of speech inside the question itself costs reading effort.

### The "sentence length vs comprehension" numbers

The often-quoted American Press Institute figures (about 100% understood at 8 words or fewer, 90% at 14, under 10% at 43) **can't be traced to a primary source**. They only appear secondhand ([Wylie](https://wyliecomm.com/2022/07/how-long-should-a-sentence-be), [PRSA](https://prsay.prsa.org/2009/01/14/how-to-make-your-copy-more-readable-make-sentences-shorter/)), and one source says API never published them. Use the direction (shorter is easier), not the exact percentages.

## 2. Item-writing research (how to word questions and options)

### Haladyna, Downing and Rodriguez (2002)

"A Review of Multiple-Choice Item-Writing Guidelines for Classroom Assessment", *Applied Measurement in Education* 15(3), 309–333. The paper boils 43 earlier rules down to 31 guidelines, grouped as content, formatting, style, and writing the stem and the options ([UNM summary](https://cpl.health.unm.edu/AssetListing/Writing-Questions-for-Learning-and-Assessment-2573/Rules-for-Multiple-Choice-Items-Haladyna-et-al-2002-5943), [bookdown summary](https://bookdown.org/stefanmosjos/manualesitems/_book/haladyna-2002.html)). **Secondary only:** I couldn't read the full paper, so the wording below is from summaries. The guidelines that matter for Broadly:

- Each item tests one specific idea and one mental task.
- **Keep the amount of reading to a minimum.**
- Put the main idea in the stem, not in the options.
- Word stems positively. Avoid NOT and EXCEPT, or make them stand out if you can't.
- Keep options about the same length, and put repeated words in the stem.
- Make every distractor believable, ideally by basing it on a real mistake learners make.
- Avoid "all of the above", avoid "none of the above", and avoid clues to the answer (grammar, length, words copied from the stem).

The authors say themselves that many guidelines rest on consensus, not experiments. Later reviews say the same.

### Rush, Rankin and White (2016)

*BMC Medical Education* 16:250 ([PMC5041405](https://pmc.ncbi.nlm.nih.gov/articles/PMC5041405)). They coded 1,925 veterinary exam items for flaws. Read directly:

- **Implausible distractors** had the clearest effect. Items with one were much easier (95% vs 80.1% correct) and told strong and weak students apart much less well (discrimination 0.09 vs 0.20).
- Awkward stem structure was the most common flaw (29.4% of items). Extra or misleading information in the stem and negative stems were also counted as flaws. These didn't move difficulty or discrimination much, but the authors still recommend avoiding them for clarity.
- Items with four distractors were no better than items with three.
- They argue a negative stem turns one item into several true/false judgments, which adds load without measuring more.

### Number of options

Rodriguez (2005), "Three Options Are Optimal for Multiple-Choice Items: A Meta-Analysis of 80 Years of Research", *Educational Measurement: Issues and Practice* 24, 3–13. **Secondary only** ([summary](https://tipsforteachers.substack.com/p/research-bite-20-three-options-are)). The finding: three options (one right, two believable wrong) usually work as well as four or five. Fewer options also means less to read. Rush et al. (above) found the same for three vs four distractors. For Broadly this suggests a right answer plus two wrong ones, each catching a likely wrong idea, plus the fixed "I don't know".

### Changing only the wording helps, without changing what's tested

- Sato, Rabinowitz, Gallagher and Huang (2010), REL West / NCEE 2009-4079 ([IES](https://ies.ed.gov/ncee/pubs/20094079/index.asp), [WWC review](https://ies.ed.gov/ncee/WWC/Docs/SingleStudyReviews/wwc_linguisticmod_061212.pdf)). This was a randomized study of grade 7–8 maths items whose language was simplified, while the maths stayed the same. The rewording **did not change the maths knowledge being tested**, and it helped English learners most. WWC calls the gain small but significant (improvement index +6). **Secondary only for the details:** I read the abstract and the WWC review, not the 204-page report.
- Abedi and colleagues at CRESST ran earlier studies of the same kind. They changed only the non-technical wording and kept maths terms ([CRESST](https://cresst.org/?p=25616)). The pattern was the same: plainer wording, higher scores, and the biggest gains for readers with less fluent English. **Secondary only:** I couldn't open the full reports.

Why this matters: plain wording removes reading effort that has nothing to do with the idea being tested. It doesn't make the question easier in the sense that counts. That answers the worry that simplifying a check will "give it away", as long as the technical term itself stays in.

## 3. Cognitive load in the question itself

- Sweller, van Merriënboer and Paas (2019), "Cognitive Architecture and Instructional Design: 20 Years Later", *Educational Psychology Review* 31, 261–292 ([DOI 10.1007/s10648-019-09465-5](https://doi.org/10.1007/s10648-019-09465-5)). Working memory can only juggle a few new elements at once. Load that the task doesn't need (*extraneous* load) uses up room the idea itself needs. When the idea is already hard (high *element interactivity*), cutting extraneous load matters most. When the idea is simple, it matters little. **Secondary only:** I couldn't read the full text. The summary is from abstracts and well-known reviews.
- What this means for a question: the learner holds the stem in mind while reading each option. Every extra clause, every name for the same thing, and every negative is one more thing to hold. Untangle questions are usually about the hardest Fact on the Route, so extraneous load counts most exactly where Untangle is used.
- **Introducing terms (pre-training).** Mayer's pre-training principle: people learn more deeply when they already know the names and main features of the key ideas before the main explanation. The median effect is about d = 0.85 in the 2009 *Multimedia Learning* chapter and about d = 0.46 in a later review ([Cambridge Handbook chapter](https://www.cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/principles-for-managing-essential-processing-in-multimedia-learning-segmenting-pretraining-and-modality-principles/DD24C2F48B9B1277CE59F78276110258)). **Secondary only for the effect sizes.** For Untangle: a term should be named and explained in the teaching *before* a check or option relies on it. A new term should never appear for the first time inside a question or an option.
- **Same word for the same thing.** Plain-language and item-writing guidance both say to keep terms consistent. Cognitive load theory explains why: a synonym makes the reader work out whether it's a new element. This matters for Broadly because teachings rotate angles, and a new angle can quietly rename the idea.

## 4. Measuring readability of very short text

- **Classic formulas don't work at this length.** Flesch-type formulas were built and tuned on samples of about 100 words. McLaughlin's SMOG paper (1969) already warned that 100 words may be too small a sample ([SMOG PDF](https://ogg.osu.edu/media/documents/health_lit/WRRSMOG_Readability_Formula_G._Harry_McLaughlin__1969_.pdf)). Their inputs are average sentence length and syllables per word. On one sentence, one long word swings the score wildly, and scores can even fall outside 0–100. An IHS readability guide says formulas are "not always accurate" on short sentences or phrases ([IHS](https://www.ihs.gov/sites/healthcommunications/themes/responsive2017/display_objects/documents/Readability_Tools.pdf)). **No one has validated a hard minimum length.** Treat "under about 100 words is unreliable" as standard practice, not an established fact.
- **What does work on short text: measure the features directly**, without combining them into a grade-level score:
  - Words per sentence, and a cap on each field.
  - **Word frequency.** How common a word is strongly predicts how fast people recognize it. Brysbaert's SUBTLEX norms and the **Zipf scale** (log10 of frequency per billion words, about 1 to 7) are the standard measure. A Zipf value below about 3 marks a rare word ([van Heuven et al. 2014, SUBTLEX-UK](https://eprints.nottingham.ac.uk/2947/); [Brysbaert et al. 2011](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2011.00027/pdf)). Unlike syllable counts, this works on a single sentence, because each word is scored on its own. The cutoff of about 3 is a convention from those papers' description of the scale, not a validated readability threshold.
  - Counts of negatives, of clauses inside clauses (which/that/whereas), and of parentheses.
  - Dale–Chall's word-list approach (about 3,000 familiar words) was suggested in a W3C accessibility thread as better than syllable formulas for short labels ([W3C list](https://lists.w3.org/Archives/Public/public-cognitive-a11y-tf/2017Feb/0082.html)). That's a suggestion, not evidence.
- **LLM-as-judge for readability.** Trott and Rivière (2024), "Measuring and Modifying the Readability of English Texts with GPT-4", TSAR workshop at EMNLP ([arXiv 2410.14028](https://arxiv.org/abs/2410.14028)). Read directly:
  - Zero-shot GPT-4 Turbo ratings correlated r = 0.76 with human readability judgments (GPT-4o mini r = 0.74). That's higher than the r = 0.63 between two random halves of the human raters. It was also the best predictor of the human scores, beating the formulas and the psycholinguistic measures.
  - **Limits:** the passages were 140 to 200 words (CLEAR corpus), not single sentences. The authors note that readability depends on the audience and the goal, and call the work a proof of concept.
  - Their prompt asked for one number from 1 to 100 that took sentence structure, vocabulary and overall clarity into account.
- **Known judge biases.** Zheng et al. (2023), "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena" ([arXiv 2306.05685](https://arxiv.org/abs/2306.05685)). Strong judges agree with humans "over 80%", the same level at which humans agree with each other. They show position bias, verbosity bias (favouring longer answers) and self-enhancement bias (favouring their own outputs). For a plain-wording judge, that means: score one item at a time rather than in pairs, don't let the judge score text from its own model family if you can avoid it, and give anchored rules rather than "is this good?".

## 5. What this means for Broadly

Today's Untangle prompt (`apps/web/lib/ai/prompts.ts`) says how a hunch and a check must *behave* (no leaks, no echoes). It says almost nothing about how they should *read*. The only general wording rule is "Plain language. Short sentences. Second person." in the shared voice. The user test on 2026-10-30 fits that gap.

### Candidate wording rules for the Untangle prompts

Rules for every field:

1. **One idea per sentence. Front-load it.** Start with the thing being asked about.
2. **Sentence length.** Aim for 15 words or fewer. Rewrite anything over 20 words, whatever the field. (The research gives no exact number. 15 and 20 sit under GOV.UK's 25-word trigger, because these are questions read with no context around them.)
3. **Everyday words.** Use the word a learner would say aloud. Allow a technical term only if it's the idea itself or was named and explained earlier in this Untangle.
4. **One name per idea.** Call an idea by the same term in the teaching, the check, the options and the reply. Don't swap in a synonym when the angle changes.
5. **Active voice, present tense, real verbs** ("the network adjusts the weights", not "an adjustment of the weights is performed").
6. **No negatives in a question.** No NOT, EXCEPT or double negatives. Ask what *is* true.
7. **No figures of speech in a question or option.** Keep the quirky voice for names and framing, not for the sentence the learner has to parse. Verdicts stay plain.
8. **No setting-up detail the question doesn't need** (window dressing). If removing a clause doesn't change the answer, remove it.
9. **Maths as plain text** (the existing `PLAIN_MATHS` rule) and no brackets inside sentences.

Rules for each field:

| Field | Rule |
|---|---|
| **Hunch** | One question of 20 words or fewer. A setup of one sentence at most, and only if the question can't stand alone. It asks for a guess about one thing. |
| **Teaching** | One idea per sentence, 20 words or fewer each. Any term the check or options will use is named and explained here first, in a sentence of its own. |
| **Check (stem)** | One question, 20 words or fewer. Its main idea is in the stem, so a learner could answer it without seeing the options. It uses only terms the teaching introduced. Positive wording. |
| **Options** | A right answer plus two wrong ones (Rodriguez 2005), plus the fixed "I don't know". 12 words or fewer each, about the same length (the longest at most about 1.5 times the shortest). Grammatically parallel. Words repeated in every option move into the stem. Each wrong option is a believable wrong idea a learner might really hold, never a joke or an obviously silly answer (Rush et al. 2016). No "all/none of the above". The right answer doesn't copy the teaching's wording word for word. |
| **One-line reply** | At most two sentences, 25 words or fewer in total. The verdict comes first, in plain words ("That's it." / "Not quite."), then the one reason. It names the learner's idea in their own words where it can. |

### Proposed eval-gate check

Two layers, both run on every hunch, teaching, check, option and reply in the harness transcripts. Both report per field type, like the other counts in `docs/evals/README.md`.

**A. Script measures (deterministic, free, run first).**

Per item:

- `wordsPerSentence` (max), and total words against the field cap above.
- `rareWords`: content words with Zipf < 3.0 (use a frequency list such as the `wordfreq` data or SUBTLEX-US, loaded as a static table). Ignore words that appear in the Fact, the Route stop's concept name, or an earlier teaching in the same session, because those are the idea or were already explained.
- `negations` in hunch, check and option text (`not`, `n't`, `never`, `except`, `none`, `no` as a determiner).
- `optionLengthRatio`: longest option ÷ shortest option, in words.
- `nestedClauses`: count of `which|that|whereas|whereby` plus brackets per sentence. Report it only. It's a weak signal.

An item is **flagged** if any of these hold: a sentence is over 20 words (over 25 in a reply), a field is over its cap, a check or hunch has a negation, an option length ratio is over 2.0, or there are more than 2 unexplained rare words.

**B. LLM-judge rubric (catches what counting misses: ambiguity, a term used before it's taught, synonym drift).**

Score one item at a time, with the teaching that came before it as context. Use a different model family from the tutor if that's practical (the harness grader is Gemini today, and so is the tutor, which is the self-enhancement risk from Zheng et al.). Ask yes/no questions, not a holistic score:

1. Could a newcomer to this topic understand the question on the first read, without re-reading? (yes/no)
2. Does it use a term that wasn't explained in the teaching shown? (yes/no, and name it)
3. Does it ask more than one thing, or would the learner have to hold more than one condition in mind? (yes/no)
4. Does it call the same idea by a different name from the teaching? (yes/no)
5. For options: is any wrong option one no reasonable learner would pick? (yes/no)
6. Quote the hardest phrase to read, and give a plainer rewrite in 15 words or fewer.

Also ask for a 1–5 "first-pass ease" score. Record it for trends, but don't gate on it, because single-sentence ratings haven't been validated (Trott and Rivière tested 140 to 200 word passages). The rewrite in Q6 makes failures something a person can act on in the PR.

**Suggested fail threshold.**

- **Absolute floor:** the run fails if more than **10% of items** are flagged by the script, or more than **10% of items** fail judge Q1–Q4, or **any** check or option fails Q2 (a term not yet taught). A term the learner hasn't been taught makes the question unanswerable for reasons that have nothing to do with the idea, which is the exact failure the linguistic-modification studies measure.
- **No-regress rule (matches the existing gate):** against the baseline, the counts of flagged items and judge fails must not rise. Because the judge is noisy, re-run before deciding when a count moves by 1 or 2, as the README already asks.
- **Calibrate once by hand.** Before turning the threshold on, hand-label about 40 items from the 2026-10-30 user-test sessions as plain or effortful, and check that the script plus judge agree with the hand labels on most of them. If they don't, adjust the caps, not the labels. This step matters because no source tests these exact measures on one-sentence questions.

## Claims I could only check in secondary sources

- The names of ISO 24495-1 principles 2–4 (findable, understandable, usable). Only principle 1 was visible.
- The wording of individual Haladyna, Downing and Rodriguez (2002) guidelines. I read summaries, not the paper.
- Rodriguez (2005) "three options are optimal". Summaries and citing papers only.
- The details of Sato et al. (2010): abstract and WWC review only. Abedi and Lord (2001) and Abedi et al. (1998/2001): CRESST abstracts and later citations only.
- The content of Sweller et al. (2019), and the effect sizes for Mayer's pre-training principle.
- The American Press Institute sentence-length figures: no primary source exists that I could find, so don't use them.
- The idea that readability formulas need about 100 words: it's a design convention and something practitioners agree on, not a validated threshold.

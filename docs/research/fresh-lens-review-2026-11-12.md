# Broadly through a fresh lens

Review written 2026-11-12 from the repo at `1e649bd` (five commits behind origin at the time; corrected where that mattered), the open issues, the eval reports, and thefourthr.now. Citations marked † were re-checked on the web today; the rest are from memory of well-known papers and should be checked before they are quoted publicly.

## The short version

1. **The scarce thing is learners, and Broadly has none.** Everything else in this review is secondary to that.
2. **The front door contradicts the mission.** A curiosity-led product opens by asking for a Google account and a capability statement. It should open with a question.
3. **The teaching design is better than the manifesto's slogan.** Untangle (guess, be taught, be checked, come back later) is close to what the evidence supports. "Answers a question with a better question" is not.
4. **Nothing measures learning yet.** The evals measure how the tutor behaves. The one real learning measure you could have is already latent in the practice engine.
5. **Broadly and the Fourth R describe two different learners.** That needs a decision, not a compromise.
6. **It should be a public-good non-profit**, with Common Ground as the open asset.

## 1. What I found

| | |
|---|---|
| Time since v2 started | about 3.5 weeks |
| Code in `apps/web` | about 63,000 lines |
| Database tables | 35 |
| Glossary terms | 122 |
| GitHub issues | 331 |
| Learners outside the owner | none (#317: "the database holds only the owner's test data") |
| Product analytics | not built (#32, open since the start) |
| Reminders to come back | none |
| Learner data export | none |
| Repo | private, no licence |

v2's own vision says v1 failed by being "architecture-first: 34 ADRs, 8 packages" while the learner loop never came together. v2 has swapped architecture for specification. The output is impressive and well tested, but it is the same pattern: with agents, building is nearly free, so the work expands into whatever can be specified, and nothing pushes back because nobody is using it.

Concrete signs:

- **Shared Fix** needs "about five or more learners at about 80%" agreeing on a video. There are zero.
- **Interactives** (spec #244) appear in 2% of teachings in the latest eval run, and half of those were dropped by the checker. They brought Chromium and Playwright into a serverless app.
- There are two parallel four-state models (Progress State per concept, Grasp per fact), plus Held Up, Watched Mark, and three kinds of coverage. A learner sees one map; they cannot tell these apart.

**Recommendation:** a concept freeze. No new glossary term, table or spec until 20 real people have each done three sessions. Park interactives, Shared Fix, Stacks, Pillars/Petals/Threads and Outcome Branching behind flags. They are not wrong; they are early.

## 2. The front door

Today: sign in with Google, then "I want to be able to ___", then a capability, a Shown By, a kind from Bloom, a purpose and a starting point.

Three problems:

- **Curiosity arrives as a question, not a capability.** "Why does the moon follow the car?" has no Shown By. Curiosity is a felt gap in what you know (Loewenstein 1994), and it grows as you learn a little; material met while curious is remembered better (Gruber et al. 2014; Kang et al. 2009). The moment to teach is the moment of the question.
- **Stating an outcome is the hardest step, and it comes first.** Beginners cannot specify what they don't know. On complex new tasks, specific performance goals tend to hurt and exploratory learning goals help (Seijts & Latham 2005). Choosing a Bloom kind is a curriculum designer's job; Bloom's taxonomy is a classification aid, and its ordering has weak empirical support. Infer the kind silently.
- **The sign-in wall breaks promise 4** ("visible value within seconds") and shuts out anyone on a shared phone or without a Google account. A session costs about $0.07, so an anonymous first session, rate-limited, is affordable.

**Recommendation:** make the first screen one box: *"What are you wondering about?"* Teach the first step immediately. Offer the outcome statement after the first session, when the learner knows enough to write one ("Sounds like you're heading towards ___. Close?"). Ask for sign-in only to keep the map. Capture side-questions during a session as first-class map nodes, so the map grows from the learner's questions rather than from the model's concept extraction. This also makes Broadly literally "First Question".

## 3. Pedagogy: what holds and what to change

**Holds up well. Keep.**

- Hunch before teaching: pretesting helps when the answer follows straight away (Richland, Kornell & Kao 2009).
- Explicit teaching for beginners, not discovery (Kirschner, Sweller & Clark 2006; Alfieri et al. 2011).
- Checks with wrong ideas as options, plus thinking out loud (self-explanation, Chi et al. 1994).
- Gut Check: confident errors corrected at once stick best (Butterfield & Metcalfe 2001).
- A separate practice sitting after a gap (Roediger & Karpicke 2006; Rowland 2014). The fixed 3/10/30/90-day spacing is fine; do not replace it with a clever scheduler.
- No streaks or points: controlling rewards undermine intrinsic motivation (Deci, Koestner & Ryan 1999).
- Your own research note already rejects "feels obviously true" as a stopping rule. Correct.

**Change.**

- **The slogan.** In Bastani et al. (PNAS 2025†) the guarded tutor gave hints instead of answers *on practice problems*. Students with plain GPT-4 did 48% better in practice and about 17% worse on the later unaided exam; the guarded tutor's students did 127% better in practice and *the same as control* on the exam. So guardrails removed the harm and produced no gain. The lesson is "don't do the learner's work", not "never explain". Untangle already gets this right. Say so on the site.
- **No return mechanism.** Self-paced learning mostly fails by people not coming back: MOOC completion sits in the low single digits (Reich & Ruipérez-Valiente 2019). Practice is due at 3 days and nothing tells the learner. Banning streaks is right; having no reminder at all means the best-evidenced part of the product never runs. Add one opt-in message: "Three things you learned on Monday are due. Five minutes."
- **Learner-accepted progress.** Self-assessment tracks satisfaction and motivation more than actual learning (Sitzmann et al. 2010†). Keeping the learner in charge of meaning is good; making their acceptance the gate on progress doubles the state model for little gain. Collapse to one thing shown per idea, driven by evidence, with the learner able to dispute it.
- **Scope honesty.** Facts landed by multiple choice are evidence for "explain it". They are not evidence for "use it" or "build with it"; Show It (#271) is unbuilt. Until it exists, say Broadly builds understanding, not skill.
- **Alone.** Nothing in the product involves another person. Explaining to someone else is a strong learning activity (Fiorella & Mayer 2013). A shareable "here's what I can now explain, ask me" page is cheap and is also your growth loop.

## 4. Measurement

The eval harness is real engineering: saved runs, gates, personas. But read what it measures: a model grading a model playing a learner, on two topics (eˣ and the seasons). "Goal landed 10/10" is a statement about tutor conduct. The one figure about diagnosis, "wrong idea caught", is 3 of 11.

Kestin et al. (Scientific Reports 2025†), the most-quoted positive AI-tutor trial, reported 0.63 SD on a same-week test with no delayed test, and its "double the gains" headline has been disputed in re-analysis. The field's weak point is exactly delayed, unaided performance. The Fourth R lists "independently testing tutors for harm" as an open problem. Broadly can be the instrument.

**One number: Held at three days.** Of the facts that landed in a session, what share come back unprompted at the first due practice? `fact_due_dates` and `fact_evidence` already hold this. Add:

- a second number, **came back**: the share of learners who return for that practice at all;
- a small standing experiment: for a random tenth of sessions, show the same content as a plain explanation with no hunch or checks. If Untangle does not beat reading on Held at three days, that is the most important thing you could learn this year.

Close #32 and #269 in favour of these three. Do not add PostHog funnels first.

## 5. Two learners

| | Broadly today | Fourth R manifesto |
|---|---|---|
| Who | English-speaking adult upskiller | every learner; cites Class 5 children who cannot read a Class 2 text |
| Material | YouTube, 5–45 minutes; seed corpus includes AI PM and forward-deployed engineer tracks | foundations first |
| Device | streaming video, laptop-shaped | cheap phones, offline |
| Language | English | every language |
| Entry | Google account | a record the learner keeps |
| Code | private, unlicensed | "open source, owned by no one" |

These do not blend. Foundational literacy also already has a proven, non-AI answer in Teaching at the Right Level, which the site names. And building for children in India triggers the DPDP Act's rules on under-18s (verifiable parental consent, no behavioural tracking; from memory, check the current Rules), which a learner model built on tracking every answer runs straight into.

**Recommendation:** choose curious learners aged 16 and over, on a phone, in English and Hindi, as the first group, and say so on the site. Position Broadly as the research vehicle for four of the fourteen problems (a tutor that teaches, understanding without exams, the shared map, testing for harm), not as the answer to all of them. Drop the AI-career track from the seed; it pulls toward a job-skills product, which is a different mission with different funders.

Consequences for the build:

- **Video becomes one resource type, not the spine.** Untangle without a video is the lighter, cheaper, translatable core. Gemini watching YouTube is distinctive but is also a single-vendor capability on a streaming medium.
- **Keep grounding the tutor in sources.** #304 (merged on origin while this review was being written from a stale local master) already makes Untangle teach from searched sources and cite them. The next step is preferring open texts (NCERT, OpenStax) where they exist.

## 6. Architecture

Sound for one person: one app, pure tested modules, a typed contract, a cost ledger. I would not rewrite it. Four changes:

1. **`.env.local` points `DATABASE_URL` at production.** A plain `bun run dev` writes to prod. Flip the default today.
2. **Split the contract.** `schemas.ts` (1,353 lines) is at once the model's output format, the stored JSON and the UI props. Those change at different speeds; a prompt tweak should not be a storage change. Three files, with explicit mapping at the two seams.
3. **A model seam for the tutor.** Everything is Gemini, including a `v1alpha` live endpoint, and `budget.ts` already plans for prices doubling in 2027. Keep Gemini for watching video. Make the text tutor swappable, and use the saved eval runs to qualify an open-weights model. A public good cannot depend on one vendor's price list, and offline use needs a small model.
4. **A learner-owned record.** Add export of the map and evidence as plain JSON now. It is a manifesto principle and a day's work.

## 7. Startup or non-profit

Non-profit, public good. Reasons:

- The manifesto says "not for sale" and "owned by no one". Venture money cannot be squared with that.
- A venture needs engagement to grow, and Broadly bans the mechanics that produce it. The first hard quarter would test that ban.
- The costs suit grants. At about $0.07 a session, a learner doing three sessions a week costs roughly $1 a month. Ten thousand active learners is roughly $10,000 a month: my estimate from your eval costs, before the 2027 price change.
- Self-directed learners pay poorly; institutions and funders pay for evidence. Held at three days, published openly with the experiment above, is the fundable thing.

Practical path: find a fiscal sponsor rather than incorporating; open the repo under a copyleft licence (check first that nothing was copied from LearnHarness, which is AGPL); publish Common Ground as open data keyed to Wikidata ids rather than private embedding clusters. That turns Common Ground from an internal cache into the manifesto's "shared, explorable map", and it is the piece others can build on.

## What I would do, in order

1. Flip the database default. (minutes)
2. Question-first entry with no sign-in wall; outcome statement moves to after session one.
3. Held at three days, came back, and the plain-explanation arm.
4. One opt-in "it's due" reminder.
5. Put 20 people through it and watch five of them in person.
6. Concept freeze until then. Decide the learner (section 5) and the structure (section 7).

Items 1 to 4 are about two weeks of the pace this repo already runs at. Item 5 is the one that cannot be delegated to an agent.

## Sources checked today

- Bastani et al., "Generative AI without guardrails can harm learning", PNAS 122(26), 2025: https://papers.ssrn.com/abstract=4895486 and https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/ (the −17% figure is from the preprint abstract)
- Kestin et al., "AI tutoring outperforms in-class active learning", Scientific Reports, 2025: https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/ ; re-analysis: https://www.clayford.net/posts/ai_tutoring_nature/
- Sitzmann et al., "Self-assessment of knowledge: a cognitive learning or affective measure?", 2010: https://iro.uiowa.edu/esploro/outputs/journalArticle/Self-Assessment-of-Knowledge-A-Cognitive-Learning/9984371090802771
- The Fourth R: https://www.thefourthr.now/ and https://www.thefourthr.now/first-question

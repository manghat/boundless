# Broadly Learning

Broadly Learning helps learners turn learning resources into evolving outcome-centered learning maps.

## Language

**Learner**:
A person using learning resources to pursue learning outcomes over time.
_Avoid_: User, student

**Learning Resource**:
A source a learner may use to pursue learning outcomes.
_Avoid_: Content, material

**Resource Attachment**:
An association that makes a learning resource part of an outcome workspace.
_Avoid_: Added content, saved link

**Resource Detachment**:
The removal of a resource attachment from an outcome workspace without deleting the underlying learning resource.
_Avoid_: Delete resource, remove content

**Resource Readiness**:
The current import and analysis availability of a learning resource within a learner workspace.
_Avoid_: Progress state, resource progress

**Resource Metadata**:
Descriptive information about a learning resource that frames likely outcome candidates.
_Avoid_: Context, details

**Resource Evidence**:
Substantive information from a learning resource used to judge resource fit and learning gaps.
_Avoid_: Source truth, proof

**Resource Segment**:
A bounded part of a learning resource that can be recommended independently.
_Avoid_: Clip, timestamp

**Recommended Segment**:
An outcome-relative recommendation to use a resource segment or time range for a learner's current context.
_Avoid_: Personalized timestamp, custom clip

**Demonstration Segment**:
A resource segment whose learning value depends on watching a visual demonstration, implementation walkthrough, or worked example.
_Avoid_: Demo clip, visual timestamp

**Segment Guidance**:
A concise learner-facing cue explaining what to notice or use in a resource segment for a selected learning outcome.
_Avoid_: Transcript note, watch note

**Resource Importer**:
A source-specific way to bring a learning resource into the learning system.
_Avoid_: Connector, ingestion

**Learning Outcome**:
A learner-facing capability target selected or refined by the learner.
_Avoid_: Learning intention, objective

**Primary Learning Outcome**:
The selected learning outcome currently driving recommendations, gaps, evidence, and progress assessment.
_Avoid_: Active goal, main objective

**Secondary Learning Outcome**:
A selected learning outcome saved for later or tracked without driving the current learning loop.
_Avoid_: Later goal, side objective

**Outcome Relationship Signal**:
A learner signal from selected or refined outcomes that helps infer how learning outcomes relate to each other.
_Avoid_: Manual outcome classification, goal type

**Outcome Workspace**:
A working context opened from a learning outcome where maps, queues, gaps, evidence, and learning resources are interpreted together.
_Avoid_: Outcome page, resource workspace

**Learner Home**:
The learner-facing return point that orients a learner across active outcome workspaces, next actions, and recent learning resources.
_Avoid_: Dashboard, homepage

**Outcome Refinement**:
A learner-confirmed change to what an outcome statement asks for (its capability, how it is shown, or its Bloom level) that narrows, broadens, or redirects a learning outcome while preserving its history. Rewording that leaves those parts unchanged is not a refinement.
_Avoid_: Goal edit, rewrite

**Outcome Branching**:
A learner-confirmed split into a separate outcome workspace when an evolved learning direction should no longer share the same active target.
_Avoid_: Fork, new goal

**Proactive Outcome Refinement**:
A system-suggested outcome refinement that the learner can accept, reject, or edit.
_Avoid_: Auto-update, smart goal

**Proactive Outcome Branching**:
A system-suggested outcome branching that the learner can accept, reject, or edit.
_Avoid_: Auto-fork, automatic new goal

**Outcome Candidate**:
A suggested capability target inferred from a learning resource, offered with a few ways the learner could show it, before the learner selects or refines it.
_Avoid_: Suggested outcome, generated objective

**Outcome Selection**:
The learner interaction where outcome candidates are selected or refined into learning outcomes.
_Avoid_: Goal setup, objective picking

**Outcome Statement**:
The authoritative wording of a learning outcome, in two parts: the capability (an action verb and what it acts on) and how the learner would show it. It carries a Bloom level, chosen by the learner or inferred from the whole statement, used as a lens on what kind of capability it is. The learner's own words name it.
_Avoid_: Objective, learning statement, goal text

**Shown By**:
The part of an outcome statement saying how the learner would show they have the capability, as a demonstration rather than a score.
_Avoid_: Criterion, success metric, degree

**Show It**:
An optional moment, offered once most of an outcome's region is demonstrated, where the learner does what the outcome's **Shown By** describes. It adds evidence to the concepts it touches; it never marks the outcome complete.
_Avoid_: Final exam, capstone, completion

**Outcome Purpose**:
The learner's own reason for pursuing a learning outcome, kept beside the outcome statement and never drafted for them.
_Avoid_: Motivation, why-statement

**Outcome Reflection**:
The tentative restatement of a drafted outcome statement, built from the learner's own answers, that the learner confirms, or corrects by changing any of its parts in place, before it is planned against. It is where an outcome statement is edited, not a step after a form.
_Avoid_: Summary, confirmation dialog, outcome form

**Outcome Check-in**:
A single question, asked after the learner's first assessed evidence on an outcome, whether the outcome statement is still what they want; answering "refine it" leads into an outcome refinement.
_Avoid_: Survey, satisfaction prompt, confirmation

**Supported Outcome Candidate**:
An outcome candidate that a learning resource can substantially help the learner achieve.
_Avoid_: Covered outcome

**Extension Outcome Candidate**:
An outcome candidate that is worth pursuing but not substantially achievable from the learning resource alone.
_Avoid_: Stretch outcome

**Learning Map**:
The one evolving representation of everything a learner is learning, across all their outcomes, resources, gaps and evidence. Each learning outcome is a region of it, and an idea held in one region shows as held wherever it appears.
_Avoid_: Course, playlist, curriculum, outcome map

**Pillars**:
The default lens on the whole learning map: each outcome is a pillar, an idea sits as high as the reasoning beneath it, and an idea in more than one outcome stands between their pillars. Petals and Threads are the other two lenses.
_Avoid_: Tree view, graph view, layout

**Concept**:
A named idea in a learner's learning map, such as "Attention", defined in words that hold across every outcome it appears in. How it matters to a particular outcome belongs to that outcome, not to the concept.
_Avoid_: Topic, skill, map node (in learner-facing copy)

**Fact**:
A single true claim that sits under a concept and rests on other facts by reasoning, such as "attention weights each value by how well its key matches the query". Facts are what a teaching step teaches and what practice brings back to mind. "Nugget" and "Claim" are the alternative names, still to be decided.
_Avoid_: Proposition, statement, atom

**Grounding**:
The page a Fact rests on, found by a search before its Route is planned: a title and link, or none when nothing found supports it (the Fact is then **ungrounded**). It sits one quiet tap from the Fact, never as a footnote. An ungrounded Fact that turns on exact detail (notation, steps, commands, numbers, names, dates) is never taught. It is about a claim, not a resource: why a resource is suggested is its **Resource Provenance**. Gemini's "Google Search grounding" is only how the pages are found.
_Avoid_: Citation, reference, footnote, backing, source (unqualified)

**Same Idea**:
A judgement that two concepts or two facts in a learner's learning map are one idea at the same grain, said in different words. A narrower or broader idea is never the same idea; it is part of it. Broadly or the learner can make the judgement, the learner's always wins, and it can be undone by saying "not the same".
_Avoid_: Duplicate, match, dedupe, merge (in learner-facing copy)

**Stack**:
Two ideas in a learning map that might be the same idea, drawn on top of each other until the learner says "same idea" or "not the same". The learner never has to act on a stack. "Twins" is the alternative name, still to be decided in the UI.
_Avoid_: Conflict, duplicate warning

**Shared Fix**:
What enough learners who watched the same video agree about a pair of its ideas (about five or more, at about 80%): the same idea, or different. Only learners' own verdicts count, and the count holds no learner ids. A later learner is offered a shared fix as a stack to confirm ("Other learners found these are the same idea"), never as a change made for them. The owner is alerted each time one is applied.
_Avoid_: Crowd verdict, global merge, correction

**Common Ground**:
The shared layer beside every learner's learning map that records which ideas, taught in different videos, are one idea. It only ever offers things to a learner's map and never changes it.
_Avoid_: Backbone, global graph, shared ontology, atlas

**Common Idea**:
One idea that several videos teach, recognised in common ground, such as "gradient descent" across ten videos. A learner's concept can point to a common idea, but the concept's words, verdicts and progress stay the learner's.
_Avoid_: Canonical concept, master concept, shared concept

**Checkpoint**:
Background housekeeping on one learner's learning map, run after a session closes or on their next visit, never on their path: it checks new ideas for a same idea and recounts shared fixes. It never writes progress or any judgement about the learner.
_Avoid_: Sync, cron job, batch

**Cutover**:
The one-time move of a learner's old per-outcome records (outcome maps, the concept ledger, follow-up rounds, watched coverage) onto their one learning map. Rerunning it adds nothing.
_Avoid_: Migration (for learner data), import

**Edge Finding**:
A short, skippable run of questions that locates where a learner's understanding of each part of a goal ends, so that teaching starts at that edge. Its result is a route, never a score. "Edge hunt" is the alternative name, still to be decided in the UI.
_Avoid_: Probe, diagnostic, test, placement quiz

**First Move**:
The opening step Broadly suggests once a goal-first outcome statement is confirmed: start from the ground, find your edge, go straight to practice, or find something to watch. It is chosen from the statement's parts and the learner's starting point, with the other moves one tap away.
_Avoid_: Onboarding, default path

**Hunch**:
The learner's guess at what comes next, made before a teaching step. The teaching resolves it in its own words; a hunch is never judged right or wrong and never counts as learning evidence.
_Avoid_: Prediction quiz, pre-test

**Gut Check**:
The learner's own read of how sure they are of an answer, given in one optional tap before they see whether it was right: guessing, think so, or sure, never a number. It belongs to the learner; how sure Broadly is stays a **Confidence Signal**.
_Avoid_: Confidence (unqualified), confidence score, self-assessment, Sureness

**Check**:
A question after a teaching step, or a practice question, whose answer Broadly calls plainly: that's it, partly, not quite, or that's the edge (for "I don't know"). In an Untangle a check offers options, each wrong one a likely wrong idea, and the learner thinks out loud beside them; after a miss it may now and then ask for the answer in the learner's own words instead. A practice question is answered in the learner's own words. The call is about the answer, never the learner, and is never counted up into a score.
_Avoid_: Quiz, test question, grade

**Practice Session**:
A separate sitting, offered on any outcome, where facts the learner has already met have to come to mind in situations unlike the ones they were learned in: first plain recall, then spotting the mistake in someone's worked answer, then telling similar ideas apart, then putting several together, and, once every fact under a concept has landed, a **nutshell** of it. Broadly picks what's due across all the learner's outcomes, or only one outcome's, or the concepts the learner chooses. A session only adds evidence to facts; it never adds ideas to the map.
_Avoid_: Quiz, drill, review, spaced repetition

**Spot the mistake**:
A practice question that shows a short worked answer, from someone unnamed, with one real wrong idea in it; the learner says what's wrong and puts it right, in their own words. It comes once a Fact's recall has come to mind unprompted, at most once a session, and plants a wrong idea the learner has moved past on that Fact, else a common one, never one still open. It is judged like any practice answer and adds evidence to the Fact, but is never one of the pieces that earn the Demonstrated offer. The worked answer is always written fresh, never from the learner's own past words.
_Avoid_: Error analysis, find the bug, critique, "a student says"

**Nutshell**:
The learner's own one-sentence definition of a concept. A practice session asks for one ("Put attention in a nutshell") once every fact the learner has met under the concept has landed, and calls it like any practice answer: it lands when it is true to every one of those facts and carries the core idea, without having to list them. One that lands can be kept. A kept nutshell belongs to the learner: it is shown before Broadly's definition wherever the concept appears, they can edit it freely or remove it and bring it back, and regenerating the map never touches it. While a fact under the concept is shaky, it is marked worth another look, never cleared, and the mark lifts when the fact lands again.
_Avoid_: Summary, flashcard, definition (unqualified), learner definition

**Untangle**:
Broadly teaching a goal-first outcome directly, with no video: it shows a route, then teaches one reasoning step at a time (a hunch, the teaching, a check), moving on only once a fact has **landed**: a check that doesn't land it is met with another go from a new **teaching angle**, until it lands or the learner chooses *Move on anyway* (the fact stays **shaky**). The learner can also ask to have it explained differently, to be shown an example, for something to play with, or say they're lost. The learner thinks out loud as they go, by voice or typing. Checks add evidence to facts; they never move a concept's progress state by themselves. On a video outcome the same Untangle fills its Prerequisite and Coverage Gaps ("Untangle it"): one per outcome, its route pre-filled from the gaps. A gap it has taught stays on the outcome, drawn **untangled**, with the way back to the moment in the video it unlocks.
_Avoid_: Lesson, tutorial, course, Scribble

**Grasp**:
How well one fact has landed for a learner, read from every check on it across all their outcomes and sessions (an Untangle starts from it, so an angle tried before isn't tried again and a fact landed elsewhere counts): **unseen** (never met), **met** (taught, or put in front of them by Edge Finding, not yet checked), **shaky** (the latest check didn't land it, or they chose *Move on anyway*, or every teaching angle ran out without a check), or **landed** (the latest check was "that's it"). It is Broadly's working read for what to teach and practise next, never shown as a score and never a **Progress State**.
_Avoid_: Mastery, score, strength, level

**Field Notes**:
An outcome's landed Facts, gathered by concept into a short page the learner can scan or print and come back to after the teaching ends. A Fact appears once it has **landed** and leaves if a later check leaves it **shaky**, so the page shows what the learner holds without being a score. Broadly writes it from the learner model; the learner's own definition of a concept, when they have one, heads that concept.
_Avoid_: Summary, cheat sheet, crib, notes (unqualified), report card

**Learner Context**:
What the learner has told Broadly about themselves and how they like to learn, in their own words: their work and world, what they already know, how they like things explained. It is one free-text document the learner writes, pastes or edits at any time, on its own page ("What I keep in mind about you"). Broadly adds to it only by appending a line the learner keeps, or, if they allowed it, adds without asking and says so with an undo; it never rewrites what they wrote. It shapes every teaching (its examples, pitch, language and length) but never a verdict, never rules out a **teaching angle**, and what it says they know is never **Learning Evidence**.
_Avoid_: Profile, notes, preferences, learning style, persona

**Teaching angle**:
One of a closed set of ways to teach a fact: a worked example with numbers, an **interactive** to operate, a picture in words, an analogy, a step-by-step derivation, or a contrasting case. A fact's first teaching takes none in particular; each another go reaches for an angle not yet tried, picked from what the learner's thinking out loud shows when it shows something, so a re-teach never repeats one. The interactive comes second, for a lost learner too. A picture may carry a precise **visual** drawn exactly. When no interactive fits a fact, the teaching takes the next angle instead; an interactive that was built but not shown doesn't count as that angle tried, though later re-teaches of that fact pass the interactive over (*Let me play with it* can still ask for it).
_Avoid_: Style, mode, approach (unqualified)

**Interactive**:
Something Broadly builds for one fact, during a teaching, for the learner to operate rather than read: a slider to sweep, a process to step through, items to put in order, a scene to adjust. The learner makes the move the fact is about; they never just watch, and the teaching tells them exactly which control to use and what to look for. It is checked before it is shown, and one that is wrong, doesn't really show the fact or gives the answer away is not shown: the teaching stays in words, with a quiet line saying so. Often none fits, and that is normal. It teaches; using it is never learning evidence, and a hunch never points at it. Its static sibling is a precise **visual**, a figure that is drawn exactly rather than described in words. The learner can ask for one under a check (*Let me play with it*), apart from *Show me an example*, which stays a worked example; when none fits, they're told plainly and taught another way. "Fiddle" is the alternative name, still to be decided in the UI.
_Avoid_: Demo (collides with Demonstration Segment), widget, simulation (unqualified)

**Lost**:
The learner can't get a foothold on a fact: they said so (*I'm lost*, at a hunch, a check or a contrast question), or the judge read an answer that way because nothing in it engages the fact. A lost learner is taught from the most concrete angle left, and the first time also steps down a **detour**. It stays on the fact until it lands.
_Avoid_: Confused, stuck, struggling (as a state)

**Explaining the goal**:
Before an Untangle closes, the learner explains the goal in their own words, start to finish. Broadly reads it against the route's facts: a fact it misses or gets wrong is taught again, then they're asked again, a few times at most; they can always choose to stop instead. It is how the session checks the pieces came together, never a test or a score.
_Avoid_: Summary, final exam, recap

**Thinking out loud**:
The learner speaking their reasoning instead of typing it, while they work through a check or a practice question. Broadly transcribes it word for word into the thinking box and keeps no audio. Speaking has its own daily minutes, apart from the teaching allowance.
_Avoid_: Voice mode, dictation, recording

**Teachable moment**:
The one thing a session's answers revealed, used to shape the next piece ("You leaned on picking the biggest score. Queries & keys starts right there."). It closes an Untangle by moving forward; there is no recap, list or count.
_Avoid_: Recap, summary, results, takeaways

**Route**:
The ordered stops one Untangle takes toward a goal, each stop a concept, which the learner sees and confirms before teaching starts. A route can change along the way; a stop it drops stays on the learning map. "Route" is a working name.
_Avoid_: Plan, lesson plan, curriculum, path

**Detour**:
A foundation stop Broadly puts on the Route, before the current stop, when a Fact isn't landing because something beneath it is missing (the judge names it, the learner is **lost**, or it keeps not landing). It happens without asking (the learner is told in a line), is skipped when the learner has already landed that foundation anywhere on their map, routes back to it when it is already on the Route but hasn't landed, and ends by taking the original Fact up again. Detours nest only so deep. The stop and its Facts join the map tagged as a detour.
_Avoid_: Prerequisite lesson, remedial step, side quest

**Shared Learning Snapshot**:
A learner-approved shareable view of part of a learning map.
_Avoid_: Public profile, transcript

**Learner Progress**:
The learner's current state relative to selected learning outcomes, learning gaps, and evidence.
_Avoid_: Completion, consumption

**Progress State**:
A learner-facing label that describes movement through learning without implying pass or fail. A learner holds one progress state per concept, shared by every outcome the concept appears in, and it moves only when the learner accepts it.
_Avoid_: Grade, mastery level, completion status

**Watched Mark**:
What watching a segment most of the way through leaves on each of its concepts. It makes the segment's facts met, so practice can draw on them, and it never moves a progress state: Broadly may offer engaged on a watched concept, and only the learner accepting it moves the state. A "not yet" quiets the offer until the concept is watched again.
_Avoid_: Watched means engaged, auto-progress

**Demonstrated Progress**:
Learner progress on a concept supported by evidence that it comes to mind after a gap and can be built on, not only recalled: every fact the learner has met under the concept came back unprompted after time away, and the concept was used to rebuild a step, told apart from a neighbour, or recalled again in a later sitting. Broadly offers it when the evidence is there; the learner accepts it. Teaching alone never reaches it.
_Avoid_: Mastered, completed

**Evidence Coverage**:
How well learning evidence covers the scope of a concept or learning outcome. For a concept, it is covered when every fact the learner has met under it has evidence.
_Avoid_: Score, completion percentage

**Resource Coverage**:
The extent to which a learner has engaged with resource segments relevant to a learning outcome.
_Avoid_: Progress, completion

**Playback Activity**:
Raw learner interaction with a playable time-based learning resource.
_Avoid_: Video progress, watch proof

**Outcome Coverage**:
How well the learning resources attached to an outcome workspace collectively address the scope of a learning outcome.
_Avoid_: Workspace coverage, aggregate fit

**Analysis Snapshot**:
A preserved generated interpretation of fit, coverage, or queue guidance based on the learning outcome and learner context at the time it was produced.
_Avoid_: Live analysis, recomputed context

**Snapshot Refresh**:
A learner-requested update to a stale analysis snapshot using the current learning outcome and learner context.
_Avoid_: Auto-recompute, automatic refresh

**Learner Calibration**:
A quick, learner-reported estimate of how familiar they already are with what an outcome needs, asked as one tap during outcome articulation.
_Avoid_: Diagnostic test, placement test

**Learning Evidence**:
Something the learner produces or demonstrates that supports progress toward a learning outcome.
_Avoid_: Watched, completed

**Reflection Note**:
A learner-created written reflection used as learning evidence.
_Avoid_: Note, journal

**Creation Artifact**:
A learner-created work product or description of work product used as learning evidence.
_Avoid_: Project, deliverable

**Creation Challenge**:
A creation-oriented evidence prompt framed as an achievable and worthwhile learner challenge.
_Avoid_: Assignment, homework

**Follow-up Challenge**:
A later evidence prompt that helps the learner revisit or transfer prior learning. Retiring: once practice ships, a **Practice Session** brings facts back when they're due, and its transfer problems do this job.
_Avoid_: Reminder, spaced repetition

**Held Up**:
What a demonstrated concept is when a later **Practice Session** shows it again, unprompted and solidly, after more time away. It is a mark, not a progress state, so it needs no acceptance. When a confident miss or a repeated miss shows it no longer holds, Broadly offers another pass (back to engaged); the learner decides.
_Avoid_: Passed, retained, mastered

**Learning Coach**:
An AI-guided interaction that helps the learner reflect, clarify, practice, or choose next actions.
_Avoid_: Chatbot, tutor

**Learning Nudge**:
A brief learner-facing prompt that explains why input is useful or encourages a next action.
_Avoid_: Instruction, helper text

**Learning Rationale**:
A concise reason explaining an important generated claim or recommendation.
_Avoid_: Chain of thought, hidden reasoning

**Confidence Signal**:
A learner-friendly expression of how certain the system is about a generated claim or recommendation. For the parts of a route it is said in map words: foggy, sketched or charted, per part and overall (charted overall only when every part is).
_Avoid_: Probability, confidence score

**Challenge Tone**:
A warm, lightly playful, payoff-driven tone used to make learning effort feel achievable and worthwhile.
_Avoid_: Gamification, schoolwork

**Visible Value**:
An immediate improvement to the learner's map, recommendations, gaps, or next action after learner input.
_Avoid_: Feedback, response

**Learning Queue**:
An ordered set of recommended next actions across resource segments, gaps, evidence prompts, repair activities, and later explorations.
_Avoid_: Places of interest, timestamp list

**Exploration Pocket**:
A deferred area for later learning when the current resource and evidence actions cannot close a learning gap.
_Avoid_: Recommendation, resource suggestion

**Gap-Closure Target**:
A structured description of what would close an unresolved learning gap.
_Avoid_: To-do, topic

**Resource Criteria**:
A description of what kind of learning resource would help close an exploration pocket.
_Avoid_: Search query, recommendation

**Resource Candidate**:
A suggested learning resource that may help close an exploration pocket, teach the idea a repair activity revises when nothing attached does, or take a Route stop further (its *go deeper*, once the learner adds it). Attached, it is marked as found by Broadly, apart from resources the learner brought.
_Avoid_: Recommendation, result

**Known Video**:
A video Broadly has already understood, tried first by the gap-closing finder because it teaches the idea of the gap through a common idea. It is checked like any other video, and once it passes it is a resource candidate like any other, with no extra weight.
_Avoid_: Recommended video, library pick, trusted video

**Attachment Focus**:
Why a resource attachment exists when it came from a resource candidate: the learning gap it is meant to close and the window of the resource worth watching for it.
_Avoid_: Clip, bookmark

**Resource Provenance**:
The basis for why a resource candidate is being suggested.
_Avoid_: Source, citation

**Resource Freshness**:
How current a resource candidate is expected or verified to be for the learner's gap.
_Avoid_: Recency, latestness

**Queue Update**:
An event-driven change to the learning queue after meaningful learner activity.
_Avoid_: Live reorder, refresh

**Evidence Conversation**:
A structured learning coach interaction that produces learning evidence for a selected learning outcome.
_Avoid_: Chat, quiz

**Evidence Assessment**:
A reasoned judgment about how learning evidence supports learner progress toward a selected learning outcome.
_Avoid_: Grade, score

**Evidence Rubric**:
A clear set of expectations used to assess learning evidence against a selected learning outcome.
_Avoid_: Checklist, grading criteria

**Rubric Preview**:
A lightweight learner-facing view of what strong learning evidence should demonstrate.
_Avoid_: Grading sheet, scoring table

**Misconception**:
A mistaken understanding that can block or distort learner progress.
_Avoid_: Wrong answer, error

**Suspected Misconception**:
A possible misconception that needs clarification before it shapes the learning map.
_Avoid_: Potential error, warning

**Misconception Pattern**:
A recurring misconception observed across learners pursuing related learning outcomes.
_Avoid_: Common error, mistake pattern

**Reusable Learning Intelligence**:
Anonymized or abstracted insight from learner activity that can improve future guidance.
_Avoid_: Training data, user data

**Learner Signal**:
A learner action or response that helps judge whether guidance was useful.
_Avoid_: Engagement metric, click

**Progress Signal**:
A learner signal that indicates movement toward learning outcomes through relevance, evidence, repair, or demonstrated progress.
_Avoid_: Engagement signal, usage signal

**Guidance Improvement Loop**:
The process of using learner signals to improve future outcomes, gaps, queues, evidence prompts, and repair activities.
_Avoid_: Optimization loop, feedback loop

**Learning Moment**:
A learner-facing step where the system provides value or asks for input in the learning journey.
_Avoid_: AI pass, workflow step

**First Learning Loop**:
The smallest complete journey from one learning resource to selected outcome, resource fit, learning gaps, learning evidence, and progress assessment.
_Avoid_: MVP, prototype

**Repair Activity**:
A positive learning activity that helps the learner revise a misconception or close a learning gap.
_Avoid_: Remediation, correction

**Learning Ontology**:
A structured concept graph that relates concepts, prerequisites, compositions, adjacent concepts, and Bloom-level capability expectations.
_Avoid_: Topic list, taxonomy

**Ontology Slice**:
The part of a learning ontology generated or shown for a selected learning outcome and current learning context.
_Avoid_: Mind map, graph

**Ontology Relationship**:
A typed relationship between nodes in an ontology slice.
_Avoid_: Link, connection

**Map Refinement**:
A learner-facing change request that updates the learning map or ontology slice without requiring direct graph editing.
_Avoid_: Graph edit, ontology edit

**Bloom Lens**:
A capability framing used to describe learning outcomes, learning gaps, and next-level progress without forcing a linear path. To the learner it names a kind of capability in plain words (recall it, explain it, use it, take it apart, weigh it up, build with it), never a rank.
_Avoid_: Bloom ladder, level sequence, level up

**Resource Fit**:
How useful a learning resource or resource segment is for a learner's selected learning outcome and current learning gaps.
_Avoid_: Quality score, relevance score

**Low-Fit Resource**:
A learning resource that is not broadly useful for a learner's selected learning outcome.
_Avoid_: Bad resource, irrelevant content

**High-Fit Segment**:
A resource segment that is useful for a learner's selected learning outcome even when the full learning resource is low-fit.
_Avoid_: Useful clip

**Partial-Fit Segment**:
A resource segment that is useful for a selected learning outcome only with caveats about depth, context, or scope.
_Avoid_: Watch with caveats

**Skipped Segment**:
A resource segment that is not worth the learner's attention for the selected learning outcome.
_Avoid_: Bad segment

**Learning Gap**:
Something the learner still needs in order to achieve a selected learning outcome.
_Avoid_: Missing content, weakness

**Prerequisite Gap**:
A learning gap involving knowledge the learner needs before a learning resource or outcome is approachable.
_Avoid_: Background gap

**Coverage Gap**:
A learning gap involving knowledge or demonstration that a learning resource does not provide.
_Avoid_: Content gap

**Transfer Gap**:
A learning gap involving practice applying knowledge in a different context.
_Avoid_: Application gap

**Evidence Gap**:
A learning gap involving proof that the learner can express, apply, critique, or create with what they learned.
_Avoid_: Assessment gap

**Next-Level Gap**:
A learning gap involving what remains for the learner to progress to a higher Bloom level.
_Avoid_: Advancement gap

## Relationships

- A **Learner** has at most one **Learner Context**; it shapes teaching across all their **Learning Outcomes** and never the judging of an answer
- A **Learning Resource** can suggest many **Outcome Candidates**
- A **Resource Attachment** links exactly one **Learning Resource** to exactly one **Outcome Workspace**
- A **Learning Resource** should have at most one **Resource Attachment** per **Outcome Workspace**
- A **Learning Resource** can have many **Resource Attachments** across **Outcome Workspaces**
- A **Resource Attachment** can exist before the attached **Learning Resource** is fully ready for learning work
- **Resource Detachment** removes a **Resource Attachment** without deleting the underlying **Learning Resource**
- **Resource Metadata** frames likely **Outcome Candidates**
- **Resource Evidence** determines **Resource Fit** and **Learning Gaps**
- **Resource Evidence** supports analysis but does not need to be shown directly to the **Learner**
- A **Learning Resource** can contain many **Resource Segments**
- A **Recommended Segment** adapts a **Resource Segment** to a selected **Learning Outcome** and learner context
- A **Resource Attachment** can have many **Recommended Segments**
- **Recommended Segments** should be ordered by learning priority unless chronology is necessary for comprehension
- **Segment Guidance** belongs to a **Recommended Segment** because it depends on the selected **Learning Outcome** and learner context
- **Segment Guidance** can mention when another segment should be watched first
- **Playback Activity** can count toward **Resource Coverage** for a **Recommended Segment** when the overlap is substantial
- A **Recommended Segment** can guide playback without constraining the **Learner** to that exact range
- A **Resource Segment** can be a **Demonstration Segment**
- **Demonstration Segment** is source-level; whether it is worth using is decided through a **Recommended Segment**
- **Segment Guidance** can explain how a **Resource Segment** supports a selected **Learning Outcome**
- Recommended **Resource Segments** should include **Segment Guidance**
- **Demonstration Segments** should include concrete **Segment Guidance** about what to watch for
- **Demonstration Segment** is a learner-useful distinction, not the start of a broad required segment taxonomy
- A **Resource Importer** provides **Resource Metadata** and **Resource Evidence** for a **Learning Resource**
- A **Resource Segment** can have **Resource Fit** for a selected **Learning Outcome**
- A **Learning Resource** can have **Resource Fit** at the whole-resource level or segment level
- A **Low-Fit Resource** can still contain **High-Fit Segments**
- A **Partial-Fit Segment** should include **Segment Guidance** that explains what to take away and what to ignore
- A **Skipped Segment** should include a concise rationale but remain secondary to recommended **Resource Segments**
- An **Outcome Candidate** can be a **Supported Outcome Candidate** or an **Extension Outcome Candidate**
- An **Outcome Candidate** becomes a **Learning Outcome** only when selected or refined by a **Learner**
- **Outcome Selection** turns **Outcome Candidates** into **Learning Outcomes**
- **Outcome Selection** can create an **Outcome Workspace**
- A **Learner** can select one **Primary Learning Outcome** and many **Secondary Learning Outcomes**
- A **Primary Learning Outcome** drives the current **First Learning Loop**
- A **Secondary Learning Outcome** does not create an **Outcome Workspace** until the **Learner** promotes it
- **Secondary Learning Outcomes** can provide **Outcome Relationship Signals** for relationships such as prerequisite, part-of, adjacent-to, or next-level
- **Outcome Relationship Signals** should be inferred before they are corrected
- **Secondary Learning Outcomes** can appear in a **Learning Map** as inferred context before they appear in a **Learning Queue**
- A **Secondary Learning Outcome** should enter a **Learning Queue** only when it creates a concrete next action
- An **Outcome Workspace** is centered on exactly one **Learning Outcome**
- An **Outcome Workspace** should keep stable identity across **Outcome Refinement**
- A **Learner** experiences an **Outcome Workspace** as working on a **Learning Outcome**, not as managing a separate object
- An **Outcome Workspace** can include many **Learning Resources**
- The first **Learning Resource** used to create an **Outcome Workspace** becomes a **Resource Attachment**
- When **Outcome Selection** follows a home import, the imported **Learning Resource** becomes a **Resource Attachment** automatically
- A **Learning Resource** can appear in many **Outcome Workspaces** with different **Resource Fit**
- **Learner Home** centers active **Outcome Workspaces** while keeping recent **Learning Resources** secondary
- Importing a **Learning Resource** can create a **Resource Attachment** immediately or defer attachment until **Outcome Selection**
- **Outcome Refinement** can update a **Learning Outcome** while preserving prior **Learning Evidence** and **Evidence Assessments**
- **Outcome Refinement** preserves continuity inside an **Outcome Workspace**
- **Outcome Branching** creates a separate **Outcome Workspace** when the evolved direction would make prior **Resource Fit**, **Outcome Coverage**, **Learning Queue**, or **Learning Evidence** misleading
- **Outcome Refinement** can make an **Analysis Snapshot** stale without deleting it
- A **Snapshot Refresh** can update one stale **Analysis Snapshot** or explicitly refresh broader **Outcome Workspace** guidance
- A **Proactive Outcome Refinement** must be confirmed by the **Learner**
- A **Proactive Outcome Branching** must be confirmed by the **Learner**
- A **Learning Outcome** can have many **Learning Gaps**
- A **Learning Ontology** informs which **Learning Gaps** remain for a selected **Learning Outcome**
- An **Ontology Slice** is generated for a selected **Learning Outcome** and current learning context
- An **Ontology Relationship** can describe prerequisite, part-of, adjacent-to, supports, leaves-gap, proves, or next-level relationships
- A **Learner** can use **Map Refinement** to challenge, remove, add, or reprioritize parts of an **Ontology Slice**
- A **Bloom Lens** frames **Outcome Candidates**, **Learning Gaps**, and **Next-Level Gaps**
- A **Learning Map** visualizes **Learner Progress** through part of a **Learning Ontology**
- A **Progress State** can describe a concept, learning outcome, learning gap, or misconception
- **Learning Resources** support **Learner Progress** but do not define the **Learning Map**
- **Resource Coverage** can support learning but does not prove **Learner Progress**
- **Resource Coverage** can be informed by learner engagement with relevant **Resource Segments**
- **Playback Activity** can inform **Resource Coverage**
- **Resource Coverage** is evaluated at the **Resource Segment** level before it is summarized for a whole **Learning Resource**
- **Resource Coverage** is interpreted through a **Resource Attachment**, not globally across every use of a **Learning Resource**
- Meaningful **Resource Coverage** changes can trigger **Queue Updates**
- **Resource Fit** describes usefulness for one **Learning Resource** or **Resource Segment**; **Outcome Coverage** describes collective coverage across **Resource Attachments**
- **Resource Fit**, **Outcome Coverage**, and **Learning Queue** guidance can be preserved as **Analysis Snapshots**
- Local **Snapshot Refresh** is the default for stale resource-specific guidance; broader workspace refresh should be explicit
- A new **Resource Attachment** can trigger **Resource Fit** before **Outcome Coverage** and the **Learning Queue** are updated
- **Outcome Coverage** can reveal **Learning Gaps** that remain after considering all attached **Learning Resources**
- **Outcome Coverage** does not prove **Learner Progress**
- Before aggregate **Outcome Coverage** exists, a resource-focused view can show outcome context using the current **Resource Attachment**'s fit, coverage, and gaps
- **Learner Calibration** informs initial **Resource Fit**, **Learning Gaps**, and **Learner Progress**
- **Learner Calibration** can personalize guidance but does not prove **Learner Progress**
- **Learning Evidence** can include **Reflection Notes**, **Evidence Conversations**, and **Creation Artifacts**
- A **Creation Challenge** can produce a **Creation Artifact**
- A **Follow-up Challenge** can create later **Learning Evidence**
- A **Practice Session** adds evidence to **Facts** the learner has already met, and never creates concepts or facts
- **Learning Evidence** updates **Learner Progress**
- **Learning Evidence** from practice, gathered after a gap, can lead to an offer of **Demonstrated Progress**
- **Evidence Coverage** determines whether **Demonstrated Progress** applies to a narrow concept or broader learning outcome
- An **Evidence Assessment** proposes updates to **Learner Progress**
- An **Evidence Assessment** uses an **Evidence Rubric**
- A **Rubric Preview** helps the **Learner** create stronger **Learning Evidence**
- A **Suspected Misconception** can prompt clarification before becoming a **Misconception**
- A **Misconception** can create or explain a **Learning Gap**
- A **Misconception** can lead to one or more **Repair Activities**
- A **Misconception Pattern** can inform future **Evidence Conversations** and **Repair Activities**
- **Learner Progress** can reveal new **Misconception Patterns** for related **Learning Outcomes**
- **Reusable Learning Intelligence** can include **Misconception Patterns**, gap patterns, repair activity effectiveness, and outcome phrasing improvements
- Raw learner work is not **Reusable Learning Intelligence** by default
- **Learner Signals** can contribute to **Reusable Learning Intelligence**
- **Progress Signals** are stronger than raw engagement when evaluating guidance quality
- A **Guidance Improvement Loop** uses **Learner Signals** to improve future guidance
- The **First Learning Loop** starts with one learning resource and one selected learning outcome
- A **Learning Moment** may be powered by one or more internal AI passes
- A **Learning Coach** can guide a **Learner** toward **Learning Evidence**
- A **Learning Nudge** can explain why **Outcome Selection**, **Learner Calibration**, or **Learning Evidence** is useful
- A **Learning Rationale** can explain **Outcome Candidates**, **Resource Fit**, **Learning Gaps**, **Ontology Relationships**, **Evidence Assessments**, **Repair Activities**, and **Resource Candidates**
- A **Confidence Signal** can qualify important generated claims and recommendations
- **Learning Nudges** and **Creation Challenges** should use **Challenge Tone**
- **Learning Nudges** should lead to **Visible Value**
- A **Learning Queue** can include **Resource Segments**, **Learning Gaps**, **Learning Evidence** prompts, **Repair Activities**, and later explorations
- A **Learning Queue** is ordered around the **Primary Learning Outcome**
- A **Learning Queue** can draw from many **Learning Resources** attached to an **Outcome Workspace**
- A **Learning Queue** can direct the **Learner** to a specific **Resource Segment**
- **Resource Attachments** show which learning resources belong to an **Outcome Workspace**; the **Learning Queue** shows the recommended working path through them
- In an **Outcome Workspace**, the **Learning Queue** is the primary working surface, the **Learning Map** provides orientation, and **Resource Attachments** support both
- **Resource Readiness** describes whether a **Learning Resource** is available for learning work; **Progress State** describes learner movement toward a **Learning Outcome**
- **Resource Readiness** can show that an attached **Learning Resource** is importing, analysis-pending, ready, or failed
- An **Exploration Pocket** can be added to the **Learning Queue** for unresolved **Learning Gaps**
- An **Exploration Pocket** includes a **Gap-Closure Target**
- An **Exploration Pocket** can include **Resource Criteria** and **Resource Candidates**
- **Resource Candidates** should be judged against **Resource Criteria**
- A **Resource Candidate** should expose **Resource Provenance** and relevant **Resource Freshness**
- A **Known Video** is tried before a web search and becomes a **Resource Candidate** only by passing the same check
- Attaching a **Resource Candidate** creates a **Resource Attachment** with an **Attachment Focus** on the gap and window it was found for
- A **Fact** on a **Route** has a **Grounding** or is ungrounded; a **Detour** reuses its Route's pages before searching again
- A Route stop's *go deeper* video becomes a **Resource Candidate** only when the learner adds it, after the same check a finder candidate has
- A **Queue Update** should respond to meaningful learner activity without making the **Learning Queue** feel unstable
- An **Evidence Conversation** is a form of **Learning Evidence**
- A **Learner** selects or refines **Learning Outcomes**
- A **Learning Map** belongs to one **Learner**
- A **Learning Map** can span many **Learning Resources**
- A **Concept** groups **Facts**; facts rest on other facts, and two concepts connect only through the facts or concepts they share
- A **Same Idea** judgement belongs to one learner's **Learning Map**; it never changes another learner's map
- A **Route** belongs to one Untangle; its stops join an outcome's region of the **Learning Map** once the learner confirms it, and the map is never rewritten to match it
- An outcome's region is the set of **Concepts** linked to that outcome, so regions overlap wherever outcomes share a concept
- Two concepts with different **Progress States** become one only when the learner says they are the **Same Idea**; until then they show as a **Stack**
- A **Learner** has exactly one **Learning Map**; each **Learning Outcome** is a region of it, and regions can share ideas
- A **Learning Map** is private by default
- A **Shared Learning Snapshot** can expose learner-approved parts of a **Learning Map**

## Example dialogue

> **Dev:** "Does the **Learner** create a **Learning Outcome** before adding a YouTube video?"
> **Domain expert:** "Not necessarily - a learner can start from a **Learning Resource** and select or refine an **Outcome Candidate**, or start from intent alone and articulate an **Outcome Statement** before any resource is attached."
> **Dev:** "Is importing a **Learning Resource** the same as attaching it to an **Outcome Workspace**?"
> **Domain expert:** "No - import makes the resource available; a **Resource Attachment** places it in one outcome-centered workspace."
> **Dev:** "If a learner adds a resource to an opened outcome, do we wait for analysis before attaching it?"
> **Domain expert:** "No - create the **Resource Attachment** immediately and let **Resource Readiness** show whether analysis is pending, ready, or failed."
> **Dev:** "Can the same resource be attached twice to the same opened outcome?"
> **Domain expert:** "No - re-adding the same **Learning Resource** should resume or refresh the existing **Resource Attachment**."
> **Dev:** "If a learner removes a video from one outcome, do we delete the imported resource?"
> **Domain expert:** "No - use **Resource Detachment** so other outcome workspaces and resource history can still reference the **Learning Resource**."
> **Dev:** "Do all generated suggestions count as **Learning Outcomes**?"
> **Domain expert:** "No - they are **Outcome Candidates** until the **Learner** selects or refines them."
> **Dev:** "When does a selected outcome become a workspace the learner can return to?"
> **Domain expert:** "When **Outcome Selection** creates an **Outcome Workspace**, with the starting **Learning Resource** attached to it."
> **Dev:** "If the learner starts from a resource and then selects an outcome, do we ask whether to attach that resource?"
> **Domain expert:** "No - the selected outcome creates the **Outcome Workspace**, and the starting **Learning Resource** becomes a **Resource Attachment** automatically."
> **Dev:** "Should learners think about outcomes and workspaces as two separate things?"
> **Domain expert:** "No - the learner opens a **Learning Outcome**; **Outcome Workspace** names the working context around it."
> **Dev:** "Should refining the outcome change the workspace URL?"
> **Domain expert:** "No - an **Outcome Workspace** keeps stable identity while **Outcome Refinement** preserves the history of learner-owned meaning."
> **Dev:** "If a video does not cover everything needed for a selected **Learning Outcome**, is that a problem?"
> **Domain expert:** "No - the remaining **Learning Gaps** are what the **Learning Map** should make visible and actionable."
> **Dev:** "If only part of a long video helps, do we still recommend the whole **Learning Resource**?"
> **Domain expert:** "No - recommend the useful **Resource Segments** and explain their **Resource Fit**."
> **Dev:** "Should YouTube metadata decide which segments are useful?"
> **Domain expert:** "No - **Resource Metadata** frames possible outcomes, but **Resource Evidence** determines segment usefulness."
> **Dev:** "Should the learner-facing resource view default to the full transcript?"
> **Domain expert:** "No - the transcript can be **Resource Evidence**; the learner usually needs relevant **Demonstration Segments** and **Segment Guidance**."
> **Dev:** "If the queue sends a learner to an implementation walkthrough, what context should they get?"
> **Domain expert:** "Use **Segment Guidance** to explain what to watch for and how the segment supports the selected **Learning Outcome**."
> **Dev:** "Is segment guidance the same for everyone watching the same time range?"
> **Domain expert:** "No - **Segment Guidance** belongs to the **Recommended Segment** because the useful cue depends on the selected **Learning Outcome**."
> **Dev:** "Does every recommended segment need a long explanation?"
> **Domain expert:** "No - every recommended **Resource Segment** should have **Segment Guidance**, but **Demonstration Segments** need more concrete watch cues."
> **Dev:** "Should we classify every segment type up front?"
> **Domain expert:** "No - start with **Demonstration Segment** only where visual watching changes the learner experience."
> **Dev:** "Is a demonstration useful for every learning outcome?"
> **Domain expert:** "No - **Demonstration Segment** describes the source, while a **Recommended Segment** decides whether that demonstration helps the selected **Learning Outcome**."
> **Dev:** "Why do we need a **Learning Ontology** beyond the transcript?"
> **Domain expert:** "Because the transcript only shows what is present; the **Learning Ontology** helps expose what is required but missing."
> **Dev:** "Should each video create its own **Learning Map**?"
> **Domain expert:** "No - the **Learning Map** follows **Learner Progress** across many **Learning Resources**."
> **Dev:** "Does the **Learner** have to climb Bloom levels in order?"
> **Domain expert:** "No - the **Bloom Lens** describes capabilities and gaps, but the learner can enter at any level."
> **Dev:** "Does watching all recommended **Resource Segments** prove a **Learning Outcome**?"
> **Domain expert:** "No - watching improves exposure, but **Learning Evidence** is required to update **Learner Progress**."
> **Dev:** "Can playback activity update coverage?"
> **Domain expert:** "Yes - engagement with relevant **Resource Segments** can inform **Resource Coverage**, but it still is not **Learning Evidence**."
> **Dev:** "If a recommended segment boundary shifts by a few seconds, should the learner have to rewatch it?"
> **Domain expert:** "No - **Playback Activity** should carry forward when it substantially overlaps the new **Recommended Segment**."
> **Dev:** "Should the video player trap the learner inside a recommended segment?"
> **Domain expert:** "No - a **Recommended Segment** guides playback, while the **Learner** can inspect surrounding context."
> **Dev:** "Is raw video playback the same as coverage?"
> **Domain expert:** "No - **Playback Activity** is raw interaction, while **Resource Coverage** interprets that activity for an outcome-relative **Resource Attachment**."
> **Dev:** "If the learner watched part of a video for one outcome, is it covered for every outcome?"
> **Domain expert:** "No - **Resource Coverage** is interpreted through the **Resource Attachment** because segment relevance depends on the selected **Learning Outcome**."
> **Dev:** "Does covering half a video mean covering the useful parts?"
> **Domain expert:** "No - **Resource Coverage** should be evaluated against relevant **Resource Segments**, not raw whole-resource percentage."
> **Dev:** "Should the queue reorder every second while a video plays?"
> **Domain expert:** "No - meaningful **Resource Coverage** can trigger **Queue Updates**, but the playhead should not constantly reshape the **Learning Queue**."
> **Dev:** "If several resources fit parts of an outcome, does that mean the learner has progressed?"
> **Domain expert:** "No - that is **Outcome Coverage**; **Learner Progress** still requires **Learning Evidence**."
> **Dev:** "Should a resource view pretend it knows coverage across all attached resources before aggregation exists?"
> **Domain expert:** "No - show outcome context from the current **Resource Attachment** until aggregate **Outcome Coverage** is available."
> **Dev:** "Can an AI conversation count as **Learning Evidence**?"
> **Domain expert:** "Only when it is an **Evidence Conversation** tied to a selected **Learning Outcome**."
> **Dev:** "Can the system mark progress automatically from **Learning Evidence**?"
> **Domain expert:** "No - an **Evidence Assessment** can propose progress updates, but the **Learner** owns confirmation or revision."
> **Dev:** "Should detected **Misconceptions** appear as failure points?"
> **Domain expert:** "No - they should surface as positive **Repair Activities** that help the **Learner** move forward."
> **Dev:** "Do common traps live only inside one learner's map?"
> **Domain expert:** "No - recurring traps become **Misconception Patterns** that can help later learners pursuing related **Learning Outcomes**."
> **Dev:** "Can one learner's work improve guidance for another learner?"
> **Domain expert:** "Yes, but only as **Reusable Learning Intelligence**; raw learner work stays private by default."
> **Dev:** "Does the first version need multi-resource journeys?"
> **Domain expert:** "No - the **First Learning Loop** proves the journey with one **Learning Resource** and one selected **Learning Outcome**."
> **Dev:** "Does YouTube define the core learning model?"
> **Domain expert:** "No - YouTube is just one **Resource Importer**; the core concepts stay resource-agnostic."
> **Dev:** "Can the AI draw any kind of concept map it wants?"
> **Domain expert:** "No - it proposes an **Ontology Slice** using explicit **Ontology Relationships** so the map stays inspectable."
> **Dev:** "Does the **Learner** need to edit graph internals to fix the map?"
> **Domain expert:** "No - the learner uses **Map Refinement**, and the system preserves the structured **Ontology Slice** underneath."
> **Dev:** "Should the learner complete a long diagnostic before seeing value?"
> **Domain expert:** "No - **Learner Calibration** should be quick and effortless, then improve through evidence over time."
> **Dev:** "Can self-reported familiarity mark an outcome complete?"
> **Domain expert:** "No - **Learner Calibration** personalizes guidance, but **Learning Evidence** updates progress."
> **Dev:** "Why does the learner need to choose an outcome before seeing recommendations?"
> **Domain expert:** "Use a **Learning Nudge** to explain that **Outcome Selection** lets the app judge which parts are actually useful."
> **Dev:** "Can we ask for learner input that only helps later?"
> **Domain expert:** "Avoid it - learner input should create **Visible Value** immediately."
> **Dev:** "Can the learner choose multiple outcomes from one resource?"
> **Domain expert:** "Yes, but one **Primary Learning Outcome** should drive the current recommendations and evidence loop."
> **Dev:** "Do selected secondary outcomes create workspaces right away?"
> **Domain expert:** "No - a **Secondary Learning Outcome** stays deferred or related until the **Learner** promotes it into an **Outcome Workspace**."
> **Dev:** "Should the learner classify every secondary outcome as a prerequisite or next step?"
> **Domain expert:** "No - treat the selection as an **Outcome Relationship Signal**, infer the relationship, and let the learner correct it later if needed."
> **Dev:** "Do related secondary outcomes always belong in the queue?"
> **Domain expert:** "No - show them in the **Learning Map** first, and add them to the **Learning Queue** only when there is a concrete next action."
> **Dev:** "If the learner opens the same video under a different outcome, is it the same workspace?"
> **Domain expert:** "No - the **Learning Resource** is reusable, but each **Outcome Workspace** interprets it against one **Learning Outcome**."
> **Dev:** "Should the learner's return point be a library of resources?"
> **Domain expert:** "No - **Learner Home** should center active **Outcome Workspaces**, with resources appearing as recent or attached items."
> **Dev:** "If a learner's goal changes, is it a new **Learning Outcome**?"
> **Domain expert:** "Not always - use **Outcome Refinement** when the direction evolves and prior evidence still matters."
> **Dev:** "When an outcome is refined, do we automatically recompute every previous fit and queue recommendation?"
> **Domain expert:** "No - preserve the prior **Analysis Snapshot**, show that it was based on earlier context, and let the **Learner** choose whether to refresh it."
> **Dev:** "Should the app refresh every stale resource fit when the learner asks about one resource?"
> **Domain expert:** "No - use a local **Snapshot Refresh** by default, and make broader workspace refresh an explicit choice."
> **Dev:** "If a learner starts with React Server Components and ends up wanting to build a Stripe billing dashboard, is that still refinement?"
> **Domain expert:** "Probably not - use **Outcome Branching** when the new target deserves its own **Outcome Workspace**."
> **Dev:** "Can the app silently change a **Learning Outcome** when it sees a better one?"
> **Domain expert:** "No - it can offer a **Proactive Outcome Refinement**, but the **Learner** confirms it."
> **Dev:** "Can the app silently split a new direction into its own workspace?"
> **Domain expert:** "No - it can offer **Proactive Outcome Branching**, but the **Learner** confirms it."
> **Dev:** "Are places of interest just timestamps?"
> **Domain expert:** "No - use a **Learning Queue** so segments, gaps, prompts, repair activities, and later explorations can sit in one actionable flow."
> **Dev:** "Can a queue item open a specific part of a video?"
> **Domain expert:** "Yes - a **Learning Queue** can direct the **Learner** to a specific **Resource Segment**, and resulting engagement can update **Resource Coverage**."
> **Dev:** "Does a resource view need to focus on only one recommended segment?"
> **Domain expert:** "No - a **Resource Attachment** can present a list of **Recommended Segments**, each with fit, guidance, and coverage context."
> **Dev:** "Should recommended segments follow the video's original order?"
> **Domain expert:** "Not always - order **Recommended Segments** by learning priority unless chronology is necessary for comprehension."
> **Dev:** "Do we need a dependency graph between recommended segments?"
> **Domain expert:** "Not yet - let **Segment Guidance** mention prerequisite viewing before adding explicit segment relationships."
> **Dev:** "If an **Outcome Workspace** has several resources, should the learner work through them one by one?"
> **Domain expert:** "Not by default - **Resource Attachments** show the available resources, while the **Learning Queue** orders the useful next actions across them."
> **Dev:** "What should an opened outcome show first?"
> **Domain expert:** "Lead with the **Learning Queue** as the working surface, use the **Learning Map** for orientation, and keep **Resource Attachments** secondary."
> **Dev:** "Does analyzed resource state mean the learner has progressed?"
> **Domain expert:** "No - **Resource Readiness** says the resource is ready to use, while **Progress State** comes from learner evidence and assessed progress."
> **Dev:** "Should the **Learning Queue** constantly reorder while a video plays?"
> **Domain expert:** "No - use **Queue Updates** after meaningful learner activity, while keeping the queue stable."
> **Dev:** "Should a **Low-Fit Resource** be dismissed entirely?"
> **Domain expert:** "No - salvage **High-Fit Segments** where useful, while clearly showing the remaining **Learning Gaps**."
> **Dev:** "What about a segment that is useful but not quite right?"
> **Domain expert:** "Treat it as a **Partial-Fit Segment** with **Segment Guidance** about what to take away and what to ignore."
> **Dev:** "Should skipped parts of a resource disappear?"
> **Domain expert:** "No - show **Skipped Segments** secondarily with concise reasons, so the learner can trust what is being skipped."
> **Dev:** "Should every **Learning Gap** trigger more resource recommendations?"
> **Domain expert:** "No - try segments, evidence, and repair activities first; use **Exploration Pockets** for unresolved gaps."
> **Dev:** "When a new resource is attached, do we rebuild the whole workspace first?"
> **Domain expert:** "No - compute **Resource Fit** for the new attachment first, then update **Outcome Coverage** and the **Learning Queue**."
> **Dev:** "Is an **Exploration Pocket** just a topic to look up later?"
> **Domain expert:** "No - it should include a **Gap-Closure Target** so the learner knows what would make the pocket done."
> **Dev:** "If the system knows a useful external resource, should it avoid naming it?"
> **Domain expert:** "No - include it as a **Resource Candidate**, but make clear how it fits the **Resource Criteria**."
> **Dev:** "Can a known resource be suggested without live verification?"
> **Domain expert:** "Yes, if its **Resource Provenance** and **Resource Freshness** are visible rather than implied."
> **Dev:** "How does the app avoid vague feedback on learner work?"
> **Domain expert:** "Use an **Evidence Rubric** so **Evidence Assessment** is tied to the selected **Learning Outcome**."
> **Dev:** "Should the learner see the rubric before creating evidence?"
> **Domain expert:** "Yes - show a **Rubric Preview** as 'what good looks like,' not a heavy grading sheet."
> **Dev:** "What kinds of **Learning Evidence** should the first version support?"
> **Domain expert:** "Start with **Reflection Notes**, **Evidence Conversations**, and lightweight **Creation Artifacts**."
> **Dev:** "Should creation feel like homework?"
> **Domain expert:** "No - frame it as a **Creation Challenge** with a clear reason and worthwhile payoff."
> **Dev:** "Should **Creation Challenges** use jokes and gamification?"
> **Domain expert:** "Use **Challenge Tone**: warm, lightly playful, and payoff-driven without forced gamification."
> **Dev:** "Can a learner skip **Creation Challenges** and still move forward?"
> **Domain expert:** "Yes, but the map should distinguish **Resource Coverage** from evidenced **Learner Progress**."
> **Dev:** "Should the map tell learners they have mastered something after one evidence item?"
> **Domain expert:** "No - use **Demonstrated Progress** for assessed evidence and avoid premature mastery language."
> **Dev:** "Does one evidence item demonstrate every outcome equally?"
> **Domain expert:** "No - **Evidence Coverage** must match the scope of the concept or **Learning Outcome**."
> **Dev:** "Does the first version need full spaced repetition?"
> **Domain expert:** "No - model **Follow-up Challenges** now and automate scheduling later."
> **Dev:** "Is a **Learning Map** public by default?"
> **Domain expert:** "No - it is private by default; sharing requires a learner-approved **Shared Learning Snapshot**."
> **Dev:** "Should generated claims explain themselves?"
> **Domain expert:** "Yes - store a **Learning Rationale** for important generated claims and recommendations."
> **Dev:** "Should generated claims sound certain when evidence is thin?"
> **Domain expert:** "No - use **Confidence Signals** in learner-friendly language."
> **Dev:** "Can the app label a misunderstanding from one vague sentence?"
> **Domain expert:** "No - treat it as a **Suspected Misconception** and clarify before it shapes the **Learning Map**."
> **Dev:** "Can learner behavior improve future generated guidance?"
> **Domain expert:** "Yes - use **Learner Signals** in a **Guidance Improvement Loop**, while keeping raw learner work private by default."
> **Dev:** "Should the improvement loop optimize for watch time?"
> **Domain expert:** "No - prioritize **Progress Signals** over raw engagement."
> **Dev:** "Should learners see the AI pipeline steps?"
> **Domain expert:** "No - expose **Learning Moments** while keeping AI passes developer-visible."

## Flagged ambiguities

- "content" and "learning content" are treated as **Learning Resource**.
- "learning intention" is treated as **Learning Outcome** when referring to a durable capability target.
- "gap" is learner-relative, not resource-relative: it is measured against a selected **Learning Outcome**.
- "worth watching" is treated as **Resource Fit**, not generic quality.
- Visualizing a **Learning Map** is progress-first, not resource-first.
- Bloom's taxonomy is treated as a **Bloom Lens**, not a forced level sequence.
- Watching a **Learning Resource** is not **Learning Evidence** by itself.
- **Resource Coverage** should be segment-level before it is summarized at the whole-resource level.
- **Resource Coverage** is outcome-relative even when raw playback activity comes from the same underlying **Learning Resource**.
- **Playback Activity** is an input signal, not proof of learner progress.
- **Recommended Segment** boundaries should be treated as tolerant guidance, not exact gates.
- **Recommended Segments** guide playback but should not constrain learner agency.
- **Recommended Segments** are not merely timestamp order; learning priority can override chronology.
- A **Demonstration Segment** can be source-level even when it is not recommended for a particular **Learning Outcome**.
- **Resource Coverage** may advance or complete queue items, but should not constantly reshuffle the **Learning Queue** during playback.
- **Misconceptions** are not ordinary mistakes; they are understandings that can block or distort future progress.
- **Misconceptions** should be framed as opportunities for **Repair Activities**, not as learner failures.
- Repeated **Misconceptions** across learners are treated as **Misconception Patterns**.
- Raw learner evidence and identity are private; reusable guidance should come from abstracted **Reusable Learning Intelligence**.
- The **First Learning Loop** is intentionally narrow but should not redefine durable domain concepts around YouTube only.
- **Resource Importers** are source-specific, but the core learning model is resource-agnostic.
- A transcript is **Resource Evidence**, not the default learner-facing resource view.
- Learner-facing segment views should prioritize **Demonstration Segments** and **Segment Guidance** over raw transcripts.
- **Segment Guidance** should not become a transcript summary; it should explain what to notice for the selected **Learning Outcome**.
- **Segment Guidance** should not be treated as stable source metadata.
- Use **Segment Guidance** for lightweight segment-order caveats before creating explicit segment dependencies.
- Avoid a broad segment-type taxonomy until the **Learning Queue** or learner experience needs it.
- "Importing" a resource means making the **Learning Resource** available; "attaching" means creating a **Resource Attachment** inside an **Outcome Workspace**.
- Adding a resource inside an opened outcome should preserve **Resource Attachment** intent even when **Resource Readiness** is still pending or failed.
- Re-adding a **Learning Resource** to the same **Outcome Workspace** should not create duplicate **Resource Attachments**.
- Removing a resource from an opened outcome should be **Resource Detachment**, not deletion of the **Learning Resource**.
- **Ontology Slices** may be generated by AI, but their relationships must be typed and inspectable.
- **Map Refinement** should be learner-facing and guided, not direct ontology editing by default.
- **Learner Calibration** should feel lightweight, not like a formal test.
- Self-reported familiarity personalizes guidance but does not count as **Learning Evidence**.
- **Learning Nudges** should encourage useful input without turning the flow into instructions.
- Every learner input step should produce **Visible Value**.
- Multiple **Learning Outcomes** can be selected, but the current loop should have one **Primary Learning Outcome**.
- **Secondary Learning Outcomes** should not create empty or accidental **Outcome Workspaces**.
- **Outcome Relationship Signals** should not turn outcome selection into a manual classification task.
- **Secondary Learning Outcomes** are map context before they are queue work.
- "outcomes page" is treated as **Outcome Workspace** when referring to a single outcome-centered work area.
- **Outcome Workspace** is structural language; learner-facing UI should present the **Learning Outcome** as the object being opened and worked on.
- Learner-facing routes and labels should use **Learning Outcome** language rather than workspace language.
- "home page" is treated as **Learner Home** when referring to the authenticated return point.
- The current import-first page can remain a bridge while **Learner Home** and route-addressable **Outcome Workspaces** are introduced.
- A **Learning Resource** is not the workspace; it is interpreted inside an **Outcome Workspace**.
- A selected primary outcome should not remain only local UI state once the learner is creating an **Outcome Workspace** around it.
- **Outcome Workspace** identity should not be derived from mutable outcome wording.
- Existing resource-keyed learner intent is a bridge toward **Outcome Workspace** and **Resource Attachment** state, not the durable center of the model.
- Current resource-fit segment outputs can be treated as **Recommended Segments** until stable source-level **Resource Segments** and outcome-relative recommendations are separated.
- **Outcome Refinement** should feel simple to the learner while preserving history for evidence and assessment.
- Evolving self-directed learning defaults to **Outcome Refinement**; use **Outcome Branching** when continuity would distort the workspace.
- "Recompute" should be treated as a learner-requested refresh of an **Analysis Snapshot**, not an automatic consequence of **Outcome Refinement**.
- A **Snapshot Refresh** should be local unless the learner explicitly requests broader **Outcome Workspace** guidance to refresh.
- **Proactive Outcome Refinements** should explain their rationale and require learner confirmation.
- **Proactive Outcome Branching** should explain why a separate **Outcome Workspace** may fit better and require learner confirmation.
- "Places of interest" is treated as **Learning Queue**, not a passive timestamp list.
- An attached-resource list is not the same thing as a **Learning Queue**.
- **Learning Queue** is the primary working surface for an opened **Learning Outcome**.
- "state" should be clarified as either **Resource Readiness** or **Progress State**.
- **Queue Updates** should be event-driven and stable, not constant playhead-driven reshuffling.
- A **Low-Fit Resource** can still be useful through **High-Fit Segments**.
- **Partial-Fit Segments** are useful with caveats; **Skipped Segments** are not recommended for the selected **Learning Outcome**.
- **Exploration Pockets** are for unresolved gaps, not the default response to every gap.
- **Exploration Pockets** should be structured around gap closure rather than open-ended resource discovery.
- **Resource Criteria** come first, but useful known resources can appear as **Resource Candidates**.
- **Resource Candidates** should not imply verified freshness unless freshness has actually been checked.
- **Outcome Coverage** is resource-scope coverage across attachments, not learner progress or demonstrated ability.
- Do not present current-resource fit and gaps as full **Outcome Coverage** before cross-resource aggregation exists.
- **Evidence Assessments** should be based on an explicit **Evidence Rubric**.
- A **Rubric Preview** should be lightweight and learner-facing.
- The first evidence types are **Reflection Notes**, **Evidence Conversations**, and lightweight **Creation Artifacts**.
- Every **Learning Outcome** should offer a scaled **Creation Challenge** as a strong evidence option.
- **Challenge Tone** should make effort feel worthwhile without making the product unserious.
- **Creation Challenges** are optional, but skipping evidence keeps progress distinct from **Resource Coverage**.
- Learner-facing **Progress States** should use motivating, non-schoolish language.
- Use **Demonstrated Progress** instead of "mastery" unless a stronger multi-evidence mastery standard is defined later.
- **Demonstrated Progress** is scope-sensitive and depends on **Evidence Coverage**.
- The first version should not use a stronger progress state than **Demonstrated Progress**.
- **Follow-up Challenges** support retention and transfer without requiring a full scheduling system in the first version.
- **Learning Maps** are private by default; sharing should be explicit and learner-approved.
- **Shared Learning Snapshots** are modeled now but can be built after the first learning loop works.
- **Learning Rationales** should be concise, inspectable explanations rather than hidden chain-of-thought.
- **Confidence Signals** should communicate uncertainty as invitations rather than warnings.
- A **Suspected Misconception** should trigger clarification before becoming a map-shaping **Misconception**.
- **Guidance Improvement Loops** should use learner activity as signals, not expose raw learner work by default.
- **Guidance Improvement Loops** should optimize for **Progress Signals**, not raw engagement.
- Internal AI passes should appear to learners as meaningful **Learning Moments**, not technical pipeline stages.

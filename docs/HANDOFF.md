# Handoff: Teach and practise without a video

Paused 2026-10-27. Pick up from [Map: Teach and practise without a video](https://github.com/manghat/boundless/issues/146).

It charts LearnHarness's ideas (probe → plan → predict/teach/check, a separate practice engine, a graph of reasoning) as an alternative path through Broadly. It also merges everything into one learner-wide Learning Map of Concepts over Facts. The destination is a spec written with `/to-spec`, then split into tickets with `/to-tickets`.

- **Decisions so far** on the map hold the gist of every closed ticket: 17 of them as of 2026-10-27, covering research, the First Move, Edge Finding, nodes, identity, Route, regions, merge, ingestion, verdicts, budget, practice material and the whole-map prototype.
- **Frontier:** [What counts as Demonstrated once practice exists?](https://github.com/manghat/boundless/issues/157) (recommended next: its inputs from practice and checks are posted as comments on it) and [Prototype: What does a practice session look like?](https://github.com/manghat/boundless/issues/156). [Prototype: What does a teaching turn look like?](https://github.com/manghat/boundless/issues/155) is claimed by another session.
- **Checks:** [How do checks show a verdict and confidence without pass/fail?](https://github.com/manghat/boundless/issues/152) has three Resolution comments. Only the **reconciled** one (the last) stands: That's it · Partly · Not quite · That's the edge, Gut Check, and no recap lists; a session closes with one teachable moment.
- **Practice** ([What does a Practice Session draw its material from?](https://github.com/manghat/boundless/issues/153)): it targets Facts the learner has met, and Follow-up Challenges fold into it. Practice on video outcomes depends on per-segment fact extraction shipping.
- **Fog ready to graduate:** "Teaching that fills a video's gaps" was waiting on plan vs map, which the Route decision has now settled.
- **Open docs PR** [#164](https://github.com/manghat/boundless/pull/164) carries the glossary terms from this map. Add new terms to that branch (`docs/learner-wide-map-vocabulary`) or open a fresh one if it has merged.
- **Working names to decide in the UI:** Untangle / Scribble, Edge Finding / Edge hunt, Fact / Nugget / Claim, foggy → sketched → charted.
- **Research notes** live on throwaway branches: `git show origin/research/<name>:docs/research/<name>.md`. The names are learnharness-learning-claims, gemini-tutoring-sessions, learnharness-knowledge-graph, learner-graph-node-identity and spoken-thinking-capture.
- **Watching videos:** YouTube transcripts get 429s, so have Gemini watch the video using `GEMINI_API_KEY` from `apps/web/.env.local`.

---

# Handoff: Articulate the Outcome Statement

Paused 2026-10-25. Pick up from the map: [Map: Articulate the Outcome Statement](https://github.com/manghat/boundless/issues/136).

## Where we are

We're charting with Wayfinder how a Learning Outcome's **Outcome Statement** gets drafted, nudged toward Bloom's taxonomy, confirmed and edited. That covers three paths: picking a candidate from a video, starting from a goal with no video, and refining the outcome in the workspace. The **destination** is a spec written with `/to-spec`, then split into tickets with `/to-tickets`.

All eight decision tickets are closed. The map has **no open tickets**. Before the spec can be written, the map's three **Not yet specified** items still need charting:

1. ~~**The empty goal-first workspace**~~ moved on 2026-10-27 to [Map: Teach and practise without a video](https://github.com/manghat/boundless/issues/146), as the ticket "What happens right after a goal-first Outcome Statement is confirmed?". It's now out of scope for #136.
2. **Existing outcomes:** today's outcomes are plain text, and some have no Bloom level. How do they become Outcome Statements? Where does the old calibration "path" live now? (It's leaving articulation and may become an optional preference at plan time.)
3. **Learner context across outcomes:** should Broadly remember what it learns about a learner (e.g. "studying for an exam") so the next outcome needs fewer taps? This raises its own privacy and ownership questions.

## Decisions so far (gist; detail lives in each ticket)

- [Research: Pedagogy of learner-authored outcomes](https://github.com/manghat/boundless/issues/137): two required parts. The why comes from the learner. At most 3 taps. A tentative reflection. Several drafts to counter acquiescence.
- [What are the parts of an Outcome Statement?](https://github.com/manghat/boundless/issues/138):
  - Capability + **Shown By** are required.
  - The parts drive planning, and the learner's sentence is the headline.
  - **Outcome Purpose** is separate and only ever written by the learner.
- [How does Broadly pick and show the Bloom level?](https://github.com/manghat/boundless/issues/139):
  - Bloom is a lens on *kinds* of outcome, not a ladder.
  - The learner picks a kind first or Broadly infers it, and the learner's choice wins.
  - It's shown as a plain-words chip.
- [Which clarifying taps does articulation ask?](https://github.com/manghat/boundless/issues/140):
  - Calibration merges into articulation.
  - The taps run purpose → Shown By → starting point, with at most 2 before the draft.
  - Then an **Outcome Reflection** with one "Not quite" follow-up.
- [How does editing a statement ripple downstream?](https://github.com/manghat/boundless/issues/143):
  - An edit is a rewording, a refinement, or a redirect (which offers branching).
  - Only changes to the capability, Shown By or Bloom level make plans stale.
  - The map never drops nodes.
- [How do we know a drafted statement is accurate?](https://github.com/manghat/boundless/issues/142):
  - Main metric: outcomes refined before any evidence exists. The confirm rate is not a success measure.
  - An **Outcome Check-in** comes after the first evidence.
- [What does an Outcome Candidate carry once statements have parts?](https://github.com/manghat/boundless/issues/144):
  - A capability plus a few Shown By options within one kind. `payoff` is dropped.
  - One drafting call after the purpose tap.
- [What does the Outcome Statement editor look like?](https://github.com/manghat/boundless/issues/141):
  - "The reflection is the editor": one tentative sentence whose parts the learner taps to edit. Used in the picker, Learner Home and the workspace.
  - Learner Home gets "No video yet? Finish the sentence: I want to be able to ___".

The settled vocabulary (Outcome Statement, Shown By, Outcome Purpose, Outcome Reflection, Outcome Check-in) is in `GLOSSARY.md`, merged in #145.

## References

- **Research note:** `git show origin/research/outcome-articulation-pedagogy:docs/research/outcome-articulation-pedagogy.md`. It's on a throwaway branch and is never merged. The cited books came from secondary sources, so check the originals before quoting them in copy.
- **Editor prototype:** branch `prototype/outcome-statement-editor`, under `apps/web/app/dev/outcome-statement-editor/`. It's throwaway. Its sample candidates span several kinds, which #144 has since ruled out.
- **Wayfinder** isn't in the invocable skill list. Read it directly from `~/.claude/plugins/cache/claude-plugins-official/mattpocock-skills/1.3.1/skills/engineering/wayfinder/SKILL.md`.

## How to resume

Paste this into a fresh Claude session in this repo:

```
Read docs/HANDOFF.md. Then use Wayfinder ("Work through the map" mode, read SKILL.md from the
path in the handoff) on https://github.com/manghat/boundless/issues/136.

The map has no open tickets. Grill me on the three "Not yet specified" items and graduate whatever
is now specifiable into tickets (create, then wire blocking), or rule it out of scope. Once the
fog is clear, run /to-spec for the map's destination, then /to-tickets.
```

To run tickets in parallel, start Herdr sessions with `claude --model 'opus[1m]' --effort high --permission-mode auto`. That matches the profile used for this session. Before ending a session, check its pane, then remove any worktrees it created.

Delete this file once the map is picked up again.

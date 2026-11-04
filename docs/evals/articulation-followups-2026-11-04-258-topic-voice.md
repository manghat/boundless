# Articulation follow-ups for #258, prompt 1.1.1 (topic and voice)

- Date: 2026-11-04T05:42:20.818Z
- Model (reason): gemini-3.8-flash
- Articulation prompt version: 1.1.1
- Commit: 47e1e6f9da9bae85e1528733bd407262d685bd95
- Cases: 16 from `lib/learning/fixtures/articulation-followups.ts`, 2 run(s)
- Raw material: `runs/articulation-followups-2026-11-04-258-topic-voice/` (eval.json, transcripts/, items.json)

## Totals

- Items passing every check: **32 / 32**
- Cost: $0.0146 (median latency 2.8 s)

| Check | Pass |
|---|---|
| 2-3 alternatives | 20 / 20 |
| none repeats the replaced wording | 20 / 20 |
| an -ing phrase | 12 / 12 |
| a demonstration, never a score | 12 / 12 |
| about 10 words (16 at most) | 12 / 12 |
| keeps the learner's topic | 12 / 12 |
| in the learner's voice (no you/your) | 12 / 12 |
| an observable verb | 8 / 8 |
| under 14 words | 8 / 8 |
| keeps the learner's content | 8 / 8 |
| kind accepted | 12 / 12 |

## Items

| Case | Run | Call | What it tests | Reply | Failed checks |
|---|---|---|---|---|---|
| sb-react-work | 1 | alternatives | Shown By reopened, broad purpose, explain kind | “walking through a React code review to point out unnecessary re-renders”<br>“mapping out on a whiteboard what triggers each component's re-render”<br>“documenting in a pull request why a specific component re-rendered” | none |
| sb-sourdough-none | 1 | alternatives | Shown By reopened, no purpose given (none may be invented) | “slicing open my own sourdough loaf to show an airy, open crumb”<br>“baking a loaf from scratch using only my homemade sourdough starter”<br>“pulling a well-risen sourdough loaf with a crisp, blistered crust from my oven” | none |
| sb-stats-teach | 1 | alternatives | Shown By reopened, To teach someone | “walking a junior colleague through what p-values mean in our reports”<br>“answering a curious peer's questions about common p-value misconceptions”<br>“sketching out a simple guide to explain p-values to a friend” | none |
| sb-guitar-own-purpose | 1 | alternatives | Shown By reopened, own-words purpose | “jamming through our band's rhythm parts cleanly on barre chords”<br>“switching into barre chords right on beat during rehearsal sections”<br>“recording my barre chord rhythm track without any muted strings” | none |
| sb-tension-keep-create | 1 | alternatives | Keep the kind: Shown By redrafted within Build with it after own words read as Explain it | “writing a saved SQL query that pulls our monthly team numbers”<br>“building a small dashboard view using SQL for our weekly reviews”<br>“creating clean SQL tables that track our team's daily deals” | none |
| sb-chess-evaluate | 1 | alternatives | Shown By reopened, weigh-it-up kind | “weighing up which opening gives me more interesting tactical lines”<br>“comparing two openings against a stronger player's favourite setups to decide”<br>“exploring the pros and cons of two openings before picking one” | none |
| cap-react | 1 | alternatives | Capability reopened: rewordings that fit the kept Shown By | “Trace the state and prop changes that trigger component updates in React”<br>“Identify which data shifts cause a React component to refresh”<br>“Describe the lifecycle events that prompt React to redraw UI components” | none |
| cap-vague-learn | 1 | alternatives | Capability reopened from vague learner words ("understand") | “Walk someone step by step through how photosynthesis works”<br>“Describe what happens inside a plant during photosynthesis in simple words”<br>“Map out the main stages of photosynthesis out loud” | none |
| cap-budget | 1 | alternatives | Capability reopened, apply kind, no purpose | “Build a budget based on recent spending patterns”<br>“Calculate budget limits directly from previous expenses”<br>“Draft a realistic budget using past account activity” | none |
| cap-debug-python | 1 | alternatives | Capability reopened, take-it-apart kind | “Debug broken Python code line by line to isolate where it fails”<br>“Inspect another person's Python script to pinpoint the root cause of an error”<br>“Trace variable values through unfamiliar Python code to spot the flaw” | none |
| lv-explain-friend | 1 | level | The spec's tension example: own words read as Explain it | understand | none |
| lv-fix-bug | 1 | level | Doing a known task: Use it | analyze | none |
| lv-ship-app | 1 | level | Making something new: Build with it | create | none |
| lv-compare | 1 | level | Judging options: Weigh it up | evaluate | none |
| lv-recall-terms | 1 | level | Recalling: Recall it | remember | none |
| lv-why-fails | 1 | level | Breaking it down: Take it apart | analyze | none |
| sb-react-work | 2 | alternatives | Shown By reopened, broad purpose, explain kind | “tracing state and prop updates in our React code during a review”<br>“writing down why a React component updates in our project documentation”<br>“walking through a React rendering issue in an engineering design meeting” | none |
| sb-sourdough-none | 2 | alternatives | Shown By reopened, no purpose given (none may be invented) | “slicing open a cooled sourdough loaf to reveal an airy, open crumb”<br>“baking a loaf that holds its shape and gets a deep oven spring”<br>“mixing, shaping, and baking a sourdough loaf entirely from my starter” | none |
| sb-stats-teach | 2 | alternatives | Shown By reopened, To teach someone | “walking a curious friend through what p-values mean using everyday examples”<br>“answering a classmate's questions about what p-values actually measure and common mistakes”<br>“recording a short video breaking down p-values simply for a beginner” | none |
| sb-guitar-own-purpose | 2 | alternatives | Shown By reopened, own-words purpose | “jamming through a rehearsal set while every barre chord rings clear”<br>“strumming cleanly through our rhythm parts alongside the bassist at rehearsal”<br>“switching into barre chords right on beat during our group jams” | none |
| sb-tension-keep-create | 2 | alternatives | Keep the kind: Shown By redrafted within Build with it after own words read as Explain it | “writing a saved SQL query that pulls our monthly revenue totals”<br>“building a recurring SQL script that lists my team's top clients”<br>“putting together a set of SQL queries for our weekly pipeline updates” | none |
| sb-chess-evaluate | 2 | alternatives | Shown By reopened, weigh-it-up kind | “weighing the trade-offs of two chess openings for facing a tougher opponent”<br>“comparing how two chess openings handle the typical pressures from stronger players”<br>“reviewing two chess openings side by side to judge which suits a hard matchup” | none |
| cap-react | 2 | alternatives | Capability reopened: rewordings that fit the kept Shown By | “Trace state and prop updates that trigger renders in a React list”<br>“Point out the exact code patterns causing extra re-renders in React”<br>“Walk through how React determines if a list needs to render again” | none |
| cap-vague-learn | 2 | alternatives | Capability reopened from vague learner words ("understand") | “Explain the step-by-step stages of photosynthesis in clear, simple language”<br>“Describe what plants take in and produce during photosynthesis”<br>“Walk someone through the core science of photosynthesis using everyday comparisons” | none |
| cap-budget | 2 | alternatives | Capability reopened, apply kind, no purpose | “Build a budget based on recent spending patterns”<br>“Calculate budget amounts using my actual spending records”<br>“Draft a personal budget directly from past expense data” | none |
| cap-debug-python | 2 | alternatives | Capability reopened, take-it-apart kind | “Debug broken Python scripts by stepping through lines where values go wrong”<br>“Inspect unfamiliar Python code to isolate where unexpected behavior begins”<br>“Trace variable values through someone else's Python script to spot logic errors” | none |
| lv-explain-friend | 2 | level | The spec's tension example: own words read as Explain it | understand | none |
| lv-fix-bug | 2 | level | Doing a known task: Use it | analyze | none |
| lv-ship-app | 2 | level | Making something new: Build with it | create | none |
| lv-compare | 2 | level | Judging options: Weigh it up | evaluate | none |
| lv-recall-terms | 2 | level | Recalling: Recall it | remember | none |
| lv-why-fails | 2 | level | Breaking it down: Take it apart | analyze | none |

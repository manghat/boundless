# Articulation follow-ups for #258 (one-slot alternatives, level re-inference)

- Date: 2026-11-04T05:39:48.475Z
- Model (reason): gemini-3.8-flash
- Articulation prompt version: 1.1.0
- Commit: d45174aca894d26150e5f2af5d7789bb1be9b9e9
- Cases: 16 from `lib/learning/fixtures/articulation-followups.ts`, 2 run(s)
- Raw material: `runs/articulation-followups-2026-11-04-258/` (eval.json, transcripts/, items.json)

## Totals

- Items passing every check: **32 / 32**
- Cost: $0.0131 (median latency 2.6 s)

| Check | Pass |
|---|---|
| 2-3 alternatives | 20 / 20 |
| none repeats the replaced wording | 20 / 20 |
| an -ing phrase | 12 / 12 |
| a demonstration, never a score | 12 / 12 |
| about 10 words (16 at most) | 12 / 12 |
| an observable verb | 8 / 8 |
| under 14 words | 8 / 8 |
| keeps the learner's content | 8 / 8 |
| kind accepted | 12 / 12 |

## Items

| Case | Run | Call | What it tests | Reply | Failed checks |
|---|---|---|---|---|---|
| sb-react-work | 1 | alternatives | Shown By reopened, broad purpose, explain kind | “sketching a quick diagram of props and state triggering a UI update”<br>“walking through a pull request to point out why a view refreshes”<br>“writing a short note that breaks down what causes a component update” | none |
| sb-sourdough-none | 1 | alternatives | Shown By reopened, no purpose given (none may be invented) | “slicing open a fresh loaf to see airy, even pockets throughout”<br>“pulling a blistered, crackling boule out of a screaming-hot Dutch oven”<br>“baking a consistent, well-risen boule using only wild yeast you fed yourself” | none |
| sb-stats-teach | 1 | alternatives | Shown By reopened, To teach someone | “walking a curious friend through a research article's findings”<br>“making a short beginner-friendly video that clears up common misconceptions”<br>“answering a classmate's questions using a simple coin-toss analogy” | none |
| sb-guitar-own-purpose | 1 | alternatives | Shown By reopened, own-words purpose | “jamming through a cover set cleanly during a group rehearsal”<br>“switching into barre shapes cleanly while locking in with the drummer”<br>“recording a crisp rhythm guitar track to share with the group” | none |
| sb-tension-keep-create | 1 | alternatives | Keep the kind: Shown By redrafted within Build with it after own words read as Explain it | “writing queries that pull weekly revenue numbers for Monday meetings”<br>“assembling a reusable SQL script that tracks monthly customer orders”<br>“creating clean data tables that show top-selling items to colleagues” | none |
| sb-chess-evaluate | 1 | alternatives | Shown By reopened, weigh-it-up kind | “comparing how two setups handle an opponent's favorite tactical threats”<br>“reviewing master games to weigh which line gives safer counterplay”<br>“talking through the trade-offs of both options with a practice partner” | none |
| cap-react | 1 | alternatives | Capability reopened: rewordings that fit the kept Shown By | “Trace state and prop updates that trigger renders in React”<br>“Identify unnecessary re-renders in a teammate's React list component”<br>“Describe how React decides which components to update on the screen” | none |
| cap-vague-learn | 1 | alternatives | Capability reopened from vague learner words ("understand") | “Explain the step-by-step stages of photosynthesis in clear, simple language”<br>“Describe what plants take in and create during photosynthesis”<br>“Walk someone through the core science of photosynthesis using everyday comparisons” | none |
| cap-budget | 1 | alternatives | Capability reopened, apply kind, no purpose | “Build a budget based on recent spending patterns”<br>“Calculate budget amounts using my past monthly expenses”<br>“Draft a spending plan based on recent bank transactions” | none |
| cap-debug-python | 1 | alternatives | Capability reopened, take-it-apart kind | “Debug broken Python code by tracing where values stop matching expectations”<br>“Inspect unfamiliar Python code line by line to isolate the root cause”<br>“Dissect someone else's Python script to pinpoint where it behaves incorrectly” | none |
| lv-explain-friend | 1 | level | The spec's tension example: own words read as Explain it | understand | none |
| lv-fix-bug | 1 | level | Doing a known task: Use it | analyze | none |
| lv-ship-app | 1 | level | Making something new: Build with it | create | none |
| lv-compare | 1 | level | Judging options: Weigh it up | evaluate | none |
| lv-recall-terms | 1 | level | Recalling: Recall it | remember | none |
| lv-why-fails | 1 | level | Breaking it down: Take it apart | analyze | none |
| sb-react-work | 2 | alternatives | Shown By reopened, broad purpose, explain kind | “sketching a quick flowchart of state changes during team design review”<br>“writing clear notes on render triggers inside your pull request description”<br>“profiling a slow component live to show which props forced updates” | none |
| sb-sourdough-none | 2 | alternatives | Shown By reopened, no purpose given (none may be invented) | “slicing into a cooled loaf to reveal an airy, open interior”<br>“pulling a blistered, well-risen boule from the Dutch oven on baking day”<br>“bringing a freshly baked artisan loaf to share at a neighborhood dinner” | none |
| sb-stats-teach | 2 | alternatives | Shown By reopened, To teach someone | “walking a friend through the real meaning of a research result”<br>“making a clear short video clearing up common misunderstandings about findings”<br>“answering a classmate's questions about what their project numbers actually prove” | none |
| sb-guitar-own-purpose | 2 | alternatives | Shown By reopened, own-words purpose | “jamming through a cover song cleanly alongside the other musicians”<br>“switching into barre chord shapes cleanly during rehearsal transitions”<br>“strumming your part on rhythm without any dead strings ringing” | none |
| sb-tension-keep-create | 2 | alternatives | Keep the kind: Shown By redrafted within Build with it after own words read as Explain it | “writing a dashboard query that pulls monthly revenue and leads”<br>“assembling a saved report that tracks weekly team deal conversions”<br>“producing a clean summary table of regional customer order totals” | none |
| sb-chess-evaluate | 2 | alternatives | Shown By reopened, weigh-it-up kind | “comparing two opening options on a board to test which handles pressure best”<br>“talking through the trade-offs between two setups to see what leads to fun play”<br>“reviewing master games in two setups to decide which lines spark the most interest” | none |
| cap-react | 2 | alternatives | Capability reopened: rewordings that fit the kept Shown By | “Trace the exact state changes that trigger list re-renders in React”<br>“Identify common causes of unnecessary re-renders in React lists”<br>“Describe how React decides to update and re-render components” | none |
| cap-vague-learn | 2 | alternatives | Capability reopened from vague learner words ("understand") | “Explain the step-by-step stages of photosynthesis in clear, simple language”<br>“Describe what plants take in and produce during photosynthesis”<br>“Walk someone through the core cycle of photosynthesis from start to finish” | none |
| cap-budget | 2 | alternatives | Capability reopened, apply kind, no purpose | “Build a budget based on past spending patterns”<br>“Calculate budget categories directly from recent expenses”<br>“Draft a realistic budget using past month's transaction records” | none |
| cap-debug-python | 2 | alternatives | Capability reopened, take-it-apart kind | “Debug broken Python code by stepping through how values change”<br>“Isolate the failing lines in someone else's Python script”<br>“Inspect an unfamiliar Python script to pinpoint where logic breaks” | none |
| lv-explain-friend | 2 | level | The spec's tension example: own words read as Explain it | understand | none |
| lv-fix-bug | 2 | level | Doing a known task: Use it | analyze | none |
| lv-ship-app | 2 | level | Making something new: Build with it | create | none |
| lv-compare | 2 | level | Judging options: Weigh it up | evaluate | none |
| lv-recall-terms | 2 | level | Recalling: Recall it | remember | none |
| lv-why-fails | 2 | level | Breaking it down: Take it apart | analyze | none |

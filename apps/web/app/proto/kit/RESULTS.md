# Prototype A: typed widget kit — results (#224)

Throwaway. Branch `prototype/interactives-kit`, never merged. View it with `bun run dev -- -p 3101` inside `apps/web`, then open http://localhost:3101/proto/kit (works at 375 px wide; no Gemini, DB or auth at render time).

## What was built

- `kit.ts`: a zod discriminated union `interactive` over four widgets (`plot`, `stepper`, `sortOrMatch`, `figure`), a `teachingWithInteractive` output (the real `teaching` fields + `interactive | null` + `noInteractiveReason`), and deterministic checks:
  - `plot`: every expression parses in the whitelist; each curve is finite over ≥80% of 41 x-samples × every min/default/max slider combination, and visible at the default; markers and readouts are finite everywhere and markers sit on the chart at the default; slider and axis ranges are sane.
  - `stepper`: same item count in every state (one structure stepping), every state highlights something, no repeated state, grid has columns.
  - `sortOrMatch`: ≥3 unique items to order, or ≥2 pairs with unique lefts and rights (no ambiguous answers).
  - `figure`: every coordinate parses, is finite and stays on the canvas (10% slack) at every slider combination.
- `expr.ts`: a home-made Pratt parser (numbers, allowed names, `+ - * / ^`, comparisons, `pi`, `e`, a fixed function table, `if`, `clamp`). No `eval`, no `new Function`; prototype keys like `constructor` are rejected.
- `widgets.tsx`: the four widgets on plain SVG with Broadly tokens. Native range inputs and selects, 44 px targets, `<output>`/`aria-live` readouts, `role="img"` + text description on SVGs, marks carried by shape/strike-through as well as colour. Motion is CSS colour transitions only, which `globals.css` cuts under `prefers-reduced-motion`.
- `gen/`: system prompt (the tutor's Untangle guidance + the kit spec), the 12 Facts with a goal, hunch and learner answer, `run.ts` (every call through the shared `measure.ts` harness, label `kit-<fact>-<try>`, `--thinking low`, JSON mode), `revalidate.ts`.
- `fixtures/runs.json`: all 36 outputs with their pass/fail, errors and metrics. The page opens each Fact on its first passing try and shows failed tries flagged for inspection.
- **Stack: no new dependency.** zod (already in), React, plain SVG.

## Results per Fact

Tokens are output tokens (incl. thinking) for the **whole teaching plus the interactive** in one call; input was ~1,470 tokens. Latency is the full call. "Pass" = zod + deterministic checks.

| # | Subject | Widget chosen | First try passes | Passes / 3 | Mean out tok | Mean latency | Mean $ | Does it teach the Fact? |
|---|---|---|---|---|---|---|---|---|
| 1 | Maths: derivative as a limit | plot ×3 | yes | 3/3 | 822 | 8.0 s | $0.0042 | **Well.** x², secant through (1, 1+h), dashed tangent, slope readout 2+h. Sliding h shows the secant turning into the tangent. Exactly the intended interactive. |
| 2 | Maths: Pythagoras | plot ×3 | yes | 3/3 | 776 | 8.1 s | $0.0040 | **Poorly.** Plots y = x² with dots at a², b² and "c² = a² + b²". It's circular: c² is *defined* as the sum, so it shows nothing. It never drew squares on a triangle, though `figure` could. Passes every check and is still bad teaching. |
| 3 | Physics: tilt and seasons | figure ×2, bad JSON ×1 | no | **0/3** | 1,112 | 10.0 s | $0.0053 | **Can't serve (as generated).** Two tries drew a beam hitting flat ground at a slidable angle (the "same beam, wider patch" half is physically right), but the beam leaves the canvas at low angles, which the check caught. One try wrote bare expressions as JSON values (invalid JSON). None showed the *tilt* or the orbit, which is the Fact's actual cause. |
| 4 | Physics: pendulum period | plot ×3 | yes* | 3/3* | 678 | 6.9 s | $0.0036 | **Adequately.** T = 2π√(L/g) with a marker; a mass slider that changes nothing, which makes the point. No swinging pendulum to time, so it's a graph of the formula, not an experiment. |
| 5 | CS: a neuron | plot ×3 | yes | 3/3 | 837 | 8.4 s | $0.0042 | **Adequately.** Weight and bias sliders move a dot along a sigmoid, with z and output readouts. The inputs are buried in the expressions, so "weighted sum" is only visible in the readout, not stepped through. |
| 6 | CS: binary search | stepper ×3 | yes | 3/3 | 1,654 | 13.1 s | $0.0073 | **Well.** 15 sorted numbers, midpoint in focus, halves struck out, found in 4 looks. Verified the traces are correct by eye. The costliest Fact (every state repeats the whole list). |
| 7 | Economics: price ceiling | plot ×3 | yes | 3/3 | 954 | 8.9 s | $0.0047 | **Well.** Supply and demand lines, a draggable rent cap, dots where it meets each line, and live readouts for supplied, demanded and shortage. Equilibrium checks out ($1,200, 50k). |
| 8 | Economics: compound interest | plot ×3 | yes | 3/3 | 769 | 7.6 s | $0.0040 | **Well.** Compound vs. simple curves, a year slider and a "growth this year" readout that rises from $80 in year 1 to about $1,100 by year 35. |
| 9 | Biology: enzyme temperature | plot ×3 | yes* | 3/3* | 744 | 7.1 s | $0.0039 | **Mixed.** Tries 2 and 3 used a sharp logistic cut-off after ~45 °C, which is right. Try 1 (the one shown first) used a smooth hump that is still at ~68% at 70 °C: it doesn't fall *sharply*. No check can catch this; only a fact-check reading the spec could. |
| 10 | Biology: Aa × Aa | stepper ×3 (2×2 grid) | yes | 3/3 | 896 | 8.7 s | $0.0045 | **Well enough.** Fills the Punnett square cell by cell to 1 in 4 aa. No sampling of offspring (no randomness in the kit), so "about" one in four isn't felt. |
| 11 | Language: Spanish agreement | sortOrMatch (match) ×3 | yes | 3/3 | 429 | 5.5 s | $0.0027 | **Partly.** A 4-pair match (el gato → negro … las casas → negras). Works well on a phone, but the lefts say "(feminine plural)", which gives most of the answer away. |
| 12 | Language: Japanese SOV | stepper ×3 (2 states) | yes | 3/3 | 533 | 6.3 s | $0.0031 | **Weakly.** Two states, English then Japanese, verb in focus. It shows instead of letting the learner try; it never chose the reorder (`sortOrMatch` order) that fits this Fact, and it drops the particles (は, を). |

\* Facts 4 and 9 failed all 3 tries in round 1 because **my** schema required param names to start lower-case while the prompt said "a short identifier" (the model wrote `L`, `T`, `M`). I fixed the regex and re-ran the checks on the saved outputs (no new calls). Raw round-1 pass rate: 27/36; after the fix: 33/36.

**Totals.** 36 calls, 33 passed (92%), first try passed on 11 of 12 Facts. Mean per call: 850 output tokens, 8.2 s, $0.0043 (about $0.0086 at 2027 prices).

## Coverage gap

- **Hard gap: 1 of 12** (Fact 3, seasons). The kit has no 3D or orbital scene. `figure` with sliders got half of it (beam spread) but not the tilt, and failed its canvas check anyway.
- **Soft gap: 3 more** where it passes but teaches weakly: Fact 2 (circular plot instead of a geometric figure), Fact 12 (a two-state show-don't-try stepper), and Fact 11 (labels leak the answer). These are prompt-and-choice problems, not missing widgets: the right widget existed each time.
- **Good: 8 of 12** (1, 4, 5, 6, 7, 8, 9 on its good tries, 10) teach the Fact through doing something.
- The model **never returned `interactive: null`**, not even for seasons. It would rather build a weak widget than decline.

## Total spend

**$0.1544** for 36 `kit-` calls (budget $2.00).

## Surprises

1. **Checks pass bad teaching.** The deterministic checks caught every malformed or broken spec (bad JSON, off-canvas geometry, my own regex) but can't catch "circular" (Fact 2), "not sharp" (Fact 9 try 1) or "leaks the answer" (Fact 11). A teaching-check pass over the ~1 KB spec is still needed; the spec is short enough for that.
2. **The model leans hard on `plot`.** 7 of 12 Facts and every try for Pythagoras. `figure` was used only when nothing else could work. If the kit ships, the prompt needs per-widget "use this when" guidance, or the teacher picks the widget first.
3. **Bare expressions in JSON** (Fact 3 try 2) happened in JSON mode. The real `structuredCall` uses a response schema, which should prevent it; the harness only sets `responseMimeType`.
4. **Cost and latency here are the whole teaching**, not just the widget (the research's ~380 tokens / 4 s was a spec alone). Bundled, it's ~850 tokens and ~8 s, about 2× a plain teaching: still small enough to ride inside the teaching call.
5. **`figure` with sliders is already a small "scene" widget.** Giving shape coordinates expressions in params made it interactive geometry. That's the hybrid the research mentions, and it's where the seasons gap would be closed (or not) before reaching for generated code.
6. On a phone at 375 px: no horizontal overflow, sliders and selects are thumb-sized, and the stepper wraps a 15-item list onto three lines, which blurs the "halving" picture a little.

# Prototype B results: generated single-file HTML in a sandbox (#224)

Throwaway. This branch is never merged. Route: `/proto/html`. It renders the saved files in `facts/` and makes no Gemini, DB or auth calls.

## Setup

- **Model:** `gemini-3.8-flash` at `thinking: low`, called only through the shared `proto/measure.ts` harness (labels `html-*`). Builder system prompt: `builder-prompt.md` (~1,140 input tokens with the Fact prompt).
- **Sandbox:** `<iframe sandbox="allow-scripts" srcdoc>`, so the origin is opaque. `wrap.ts` puts a `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'` CSP first in `<head>`, then the Broadly light tokens as CSS custom properties, then a hook script. The hook posts errors, CSP violations and the document height to the host.
- **Check (per try):** Playwright with headless Chromium runs the doc inside that same sandbox and CSP, at 375px and 1024px side by side. It records console errors, uncaught errors, CSP violations, requests and frame navigations. Then it sweeps every range slider (min, max, mid), steps through every select, clicks up to 15 buttons and drags across the first SVG or canvas, and records errors again. It takes screenshots before and after. A second pass (`_harness/overflow.ts`) runs at 375px with `prefers-reduced-motion: reduce` and measures horizontal overflow and tap targets under 40px. I looked at every screenshot.
- **Budget:** 3 tries for all 12 Facts. 1 fix call was allowed per try if the check failed. **No try failed the check, so no runtime fix calls were used.** I spent 2 extra calls on a blind text "fact-check" pass over two tries that ran clean but were wrong (see the 1-2 and 2-2 rows).

## Per-Fact results (3 tries each)

"Correct" is my judgement from the screenshots and a spot-check of the computed values. Every try ran clean, so the headless check passed 36/36.

| # | Fact | First try clean | Clean / N | Fix calls | Mean out tok | Mean latency | Mean $ | Correct | On-brand / mobile |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Derivative as limit | yes | 3/3 | 0 (+1 review) | 5,615 | 37.6 s | $0.0219 | **2/3**. Try 2's slope readout is wrong (h=0.05 shows 1.43, should be 2.05). A blind review call fixed it ($0.026, 36 s) | Yes. Try 1's curve runs out of the plot box |
| 2 | Pythagoras | yes | 3/3 | 0 (+1 review) | 5,481 | 36.7 s | $0.0214 | **2/3**. Try 2 draws the hypotenuse square over the triangle and the b² square. The blind review **did not** fix it ($0.028, 41 s) | Try 2 uses a white panel and overlapping labels. Others good |
| 3 | Earth's tilt / beam spread | yes | 3/3 | 0 | 5,930 | 42.0 s | $0.0231 | **2/3**. Readouts are right in all three (68.4°, 1.08×, 93%). Try 3's prose says "1.15×" beside a 1.08× readout, and "2.6×" for winter (≈2.7×) | Paper look is fine. In all three the globe diagram is cramped and hard to read at 375px. The weakest teaching of the set |
| 4 | Pendulum period | yes | 3/3 | 0 | 4,536 | 29.9 s | $0.0179 | **3/3** (T = 2π√(L/g): 1.42 s and 2.01 s) | Good. The only animated Fact; all 3 honour reduced motion |
| 5 | Neuron weighted sum | yes | 3/3 | 0 | 6,255 | 40.7 s | $0.0243 | **3/3** | Network diagram text is tiny at 375px. Tries 2 and 3 have 3–4 tap targets under 40px |
| 6 | Binary search | yes | 3/3 | 0 | 5,158 | 34.7 s | $0.0202 | **3/3** | At 375px the 16 list cells are unreadably small (tries 1 and 3) or clipped into a side-scroll (try 2) |
| 7 | Price ceiling | yes | 3/3 | 0 | 5,534 | 37.8 s | $0.0216 | **2/3**. Try 1's equilibrium dot is drawn off the S/D crossing. Shortage maths is right in all three | Try 2's axis label is clipped. Try 3 starts at equilibrium, so it shows no shortage until you drag |
| 8 | Compound interest | yes | 3/3 | 0 | 4,755 | 32.5 s | $0.0187 | **3/3** (1.08²⁵, 1.10²⁵ checked) | Good |
| 9 | Enzyme vs temperature | yes | 3/3 | 0 | 5,334 | 37.9 s | $0.0209 | **3/3** with nits: try 1 reads 100% at 37 °C beside a 38.5 °C optimum label, and try 3's curve jumps at 0 °C | Good. Small chart on phone |
| 10 | Aa × Aa → 1 in 4 | yes | 3/3 | 0 | 5,625 | 38.6 s | $0.0219 | **0/3 fully right.** Punnett squares and sampling are right, but all 3 put genotypes in uppercase mono labels, so `aa` displays as "AA" ("RECESSIVE TRAIT (AA)"; try 3: "AA × AA … 1 OF 4 IS AA"). My style contract caused this ("small uppercase labels") | Good otherwise |
| 11 | Spanish agreement | yes | 3/3 | 0 | 4,049 | 28.2 s | $0.0160 | **3/3** (nit: try 2 shows the stem as "rojo-") | Good |
| 12 | Japanese SOV | yes | 3/3 | 0 | 5,262 | 36.3 s | $0.0206 | **3/3** | Try 2's example tabs clip at 375px. 6 small targets in tries 2 and 3 |

**Totals.** Ran clean: **36/36** (100%) on the first try. Fully correct by review: **29/36 (81%)**. Every Fact had at least 2 correct tries except #10. Mean output was 5,295 tokens (thinking included). Mean latency was 36.1 s (median 37.0 s, range 24–45 s). Mean cost was **$0.0207 per interactive**.

## Summary

- **Total spend (`html-` rows): $0.800** for 38 calls: 36 generations ($0.746) and 2 review calls ($0.054). That is under the $2.50 budget, so all 12 Facts got 3 tries. At 2027 prices this is about $0.04 per interactive.
- **Time to first render for a learner:** the generation call, **~36 s** (24–45 s). After that the sandboxed doc loads in **44 ms median** (396 ms max) from setting `srcdoc` to its `load` event, measured on a laptop. A phone will be slower. A headless check before showing adds about **5 s**, and a review pass about **36–41 s**. So realistically it is 40 s to 80 s, and it has to run async after the words-first teaching.
- **What headless checking needed (the stack decision):** Playwright and a full Chromium binary. The `chromium_headless_shell` build Playwright expects wasn't installed, so I launched with `channel: "chromium"`. Launch took 0.5–1.6 s. A whole check (load, 1.5 s settle, interaction sweep, two screenshots) took **4–7 s per doc** single-threaded (mean 8 s with 4 in parallel). This is a server-side browser runtime, awkward in serverless functions. **It caught nothing.** All 36 runs were clean, while 7 tries were visibly wrong. The "runs" check is close to free to pass. The "right" check came only from a human looking at screenshots. A text-only fact-check call fixed a numeric bug (1-2) and missed a spatial one (2-2). So catching wrong pictures needs a screenshot plus a vision look, which means the headless runtime *and* another model call.
- **Security observations:** across all 38 docs there were 0 network requests, 0 CSP violations, 0 frame navigations, and no use of storage (`localStorage`, `sessionStorage`, `indexedDB`, cookies), `fetch`, XHR, `window.open`, `alert`, forms or links. That holds both statically (code scan) and at runtime. The model followed the "no network, no storage" contract every time. But these prompts were benign; I did not test prompt injection. The self-navigation leak the CSP can't close is still there by design. One side effect of the CSP: **Fraunces and Geist can't load inside the sandbox** (`font-src data:` only). Titles fall back to Georgia and UI text to the system sans. Getting the real fonts means inlining them as data URIs into every doc, which is roughly 100 KB or more per frame.
- **Surprises.**
  1. **A style contract works.** Unlike the research run (both dark-themed), all 36 used the paper and ink tokens (`var(--…)`, usually with hex fallbacks) and looked like Broadly at a glance. 3 tries still hard-coded white panels.
  2. **First-try reliability was perfect**, so the fix loop never ran. Correctness, not crashes, is the failure mode.
  3. **The style contract caused a correctness bug** (#10: uppercase labels turn `aa` into `AA`). Free-form code inherits every rule literally.
  4. **Banned patterns crept in.** 11/36 used side-stripe accent borders, which VISION.md bans.
  5. **Phone layout is the weak spot.** There was no horizontal overflow anywhere (0px on all 36), but SVG diagrams shrink to unreadable text at 375px (#3, #5, #6), and 5 docs have sub-40px tap targets.
  6. Each doc is **11–20 KB** of model-written JS per Fact, and every one is bespoke. Reviewing 36 of them by eye took longer than generating them.
  7. My first checker host used a flex row, and Chromium sometimes laid the srcdoc frames out at about 300px. That was a checker artefact, fixed by positioning the frames absolutely. It's another reminder that the screenshot check itself needs care.

## Files

- `builder-prompt.md`: the builder system prompt (the style and runtime contract).
- `wrap.ts`: CSP, token and hook injection (shared by the route and the checker).
- `page.tsx`, `sandbox-frame.tsx`: the route. Tabs per Fact switch between tries and name any mistake the review found.
- `facts/`: the 36 generated docs plus the 2 reviewed rewrites, saved exactly as generated.
- `_harness/`: the driver, checker and measurement scripts as run. They lived in the session scratchpad next to a local Playwright install.

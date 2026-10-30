# Interactives: how to generate visuals and interactives on the fly

> Research for #223 (map #222). Status: **findings, not a decision** (2026-10-30). Feeds the prototype ticket #224. Nothing here changes the stack. Every new dependency, runtime or domain named below is a stack decision under `docs/architecture/stack-freeze.md`.

## The question

What are the workable ways to build **static visuals** and **Interactives** for a learner, on the fly, inside an Untangle teaching? For each one: subject coverage, security, cost and latency on Gemini, how it's checked before a learner sees it, mobile and accessibility, and what it does to the stack. Then: which two or three should the prototype compare?

## Short answer

1. **A typed widget kit is the cheapest and safest way in, and it fits the code we already have.** A teaching is already one zod-typed `structuredCall` (`apps/web/lib/ai/structured-call.ts`). An optional `interactive` field on `teaching`, a discriminated union of a few widget specs, is "generative UI" without a chat or tool-call loop. Measured on `gemini-3.8-flash` at the tutor's `low` thinking level: **~380 output tokens, ~4 s, ~$0.0015** (about $0.003 from 2027). It is checked by zod plus deterministic maths, renders in our own React with our tokens, and needs no new runtime.
2. **Generated code in a sandboxed iframe is the only approach that reaches *any* subject**, but it costs about **14× the tokens and 8× the time** of a kit spec (~5,200 output tokens, ~35 s, ~$0.02 per artifact before any fix loop, $0.04 from 2027). That is about the cost of teaching a whole struggling Fact today ($0.009–0.030 in `docs/evals`). Its security can be contained well (opaque-origin `srcdoc`, `sandbox="allow-scripts"`, an injected `default-src 'none'` CSP, nothing sensitive inside). One leak remains that CSP can't close: the frame can navigate itself. Checking whether it *runs* is cheap. Checking whether it is *right* needs a headless browser or a vision look, and that is a new runtime.
3. **Declarative libraries (Vega-Lite, JSXGraph, Mafs, Desmos, Mermaid) are best used *inside* the kit as renderers**, not as formats the model writes freely. Each covers one slice well: charts, geometry, function plots, flows. None is universal. Desmos also brings an API key and terms of service.
4. **The new agent-UI standards confirm the split rather than adding a third path.** Google's A2UI (v0.9.1) and Vercel's json-render are *catalog* specs ("declarative data, not executable code"). MCP Apps (SEP-1865, Final) is the *sandboxed HTML* spec, with a mandatory sandbox proxy on a separate origin. Broadly is one host that owns its schema, so it needs neither protocol. A2UI and json-render show the kit is the industry's safe default. MCP Apps shows what "doing iframes properly" costs.

**Prototype (#224) should compare:** (A) a small widget kit riding inside the teaching call, against (B) generated single-file HTML in an opaque-origin sandbox, on the same set of Facts across all six subjects. Measure the **coverage gap**: how many Facts the kit can't serve well. Optionally, (C) tests model-written static SVG with a deterministic coordinate check as the "picture" angle. Details are at the end.

## What Broadly has today (the seam)

- The teaching is produced by `untangleTutor().teachStep`: one `structuredCall("teaching", teaching, …)`, then a `teachingCheck` fact-check call (`apps/web/lib/ai/untangle-tutor.ts`).
- `structuredCall` is `generateText` with `Output.object({ schema })` on the `reason` role, `thinkingLevel: "low"` by default (`apps/web/lib/ai/structured-call.ts`). The model is `gemini-3.8-flash` (`apps/web/lib/ai/models.ts`).
- `teaching` is `{ resolution, fact, because, steps[≤4], check }` (`apps/web/lib/learning/schemas.ts`). `teachingAngle` is a closed enum, and the map has already decided an `interactive` angle will join it.
- Tutor cost per struggling Fact in recent eval runs: **$0.009–$0.030** (`docs/evals/untangle-*.md`). That is the yardstick for "expensive" below.
- AI SDK 7 (`ai@7.0.143`) streams typed tool parts with `input-streaming`, `input-available` and `output-available` states (checked in the installed `index.d.ts`; documented at [AI SDK generative UI](https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces)). We don't need that chat-tool path, because the teaching is already a structured object. It stays available if Interactives ever move into a chat.

## Measurements (one real call per cell)

One Fact (projectile range peaks at 45°, complementary angles tie), three formats, `gemini-3.8-flash`, REST `generateContent`, 2026-10-30. Prompts were minimal (~130–190 input tokens). A real call would carry 2–4k tokens of teaching context, which adds about $0.002–0.003 at today's input price. Prices: $0.75 in / $3.75 out per 1M through 2026-12-31, then $1.50 / $7.50; thinking tokens are billed as output ([Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing)).

| Format | Thinking | Output tokens (incl. thinking) | Latency | Cost now | Cost from 2027 |
|---|---|---|---|---|---|
| Kit spec (JSON, `plot` widget) | low (tutor default) | 383 | 4.4 s | $0.0015 | $0.003 |
| Kit spec | default | 3,483 (3,012 thinking) | 25.6 s | $0.013 | $0.026 |
| Static SVG, exact figure | low | 2,094 | 13.5 s | $0.008 | $0.016 |
| Static SVG | default | 6,844 (4,437 thinking) | 51.1 s | $0.026 | $0.051 |
| Single-file HTML interactive | low | 5,228 | 34.8 s | $0.020 | $0.039 |
| Single-file HTML interactive | default | 12,029 (3,023 thinking) | 85.0 s | $0.045 | $0.090 |

These are one-shot numbers. A learnharness-style build-test-fix loop (its builder allows up to 24 turns) re-sends and regenerates the document on each fix, adding roughly **+$0.02 and +35 s per iteration** for HTML at low thinking.

What came back:

- **Kit spec.** Both runs had correct physics: `v²/g` consistent, landing marker at `R·sin 2θ`. The default-thinking spec was better teaching: it drew θ and 90°−θ at once with a 45° reference. The low-thinking spec drew one curve, and it put an expression string where the made-up schema implied a number (`domain: [0, "100 * sin(…)"]`). A zod schema rejects that at once and a retry costs ~4 s. This is the checking advantage in miniature.
- **SVG.** I checked the coordinates by hand. They are exact: R_max = 300 units, R₃₀ = R₆₀ = 259.8, and the quadratic-Bézier control heights 2H are right for all three arcs. One label sits close to the 60° apex, which is the kind of flaw only a render-and-look would catch.
- **HTML.** Both versions loaded in headless Chrome with no console errors (a crude `--dump-dom` smoke run, not a probe). Both had the correct `R = v²·sin2θ/g`, made no network requests, and carried 5–9 `aria-` attributes. Both chose their **own dark colour scheme**, off-brand against Broadly's paper-and-ink look. Neither handles `prefers-reduced-motion`. Each is 15–26 KB of code the learner's phone has to run.

Scripts and raw outputs were kept out of the repo, in the session scratchpad.

## Approach 1: Generated code in a sandbox

**How it works.** A builder writes single-file HTML/JS. The host shows it in an iframe the page can't be harmed by. learnharness's `demo` sub-agent writes into `sandbox="allow-scripts"` (opaque origin), loads it headlessly, reports console errors, uncaught errors and failed requests plus an optional JS probe, and iterates until it passes. The teacher is never blocked: the artifact arrives later as a message (`src/agent/subagents/demo-builder.ts`, `src/agent/prompts/teacher/50-demos.md`; AGPL, ideas only).

**How the big products contain it** (primary sources where they exist):

- **MCP Apps (SEP-1865, Final; spec in `modelcontextprotocol/ext-apps`)** has the most explicit public rules. A web host "MUST wrap the View … through an intermediate Sandbox proxy". "The Host and the Sandbox MUST have different origins". The sandbox loads the view's raw HTML under a CSP that defaults to `default-src 'none'`, scripts and styles `'self' 'unsafe-inline'`, images `'self' data:`, `connect-src 'none'`, `frame-src 'none'`. The host "MAY further restrict but MUST NOT allow undeclared domains". UI templates are *predeclared* so they can be reviewed before rendering. ([SEP-1865](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp), [ext-apps spec](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/draft/apps.mdx))
- **ChatGPT Apps SDK:** widgets "run inside an isolated iframe with a strict Content Security Policy". Nested frames are blocked by default, and `alert`, `prompt`, `confirm` and `navigator.clipboard` are unavailable ([OpenAI Apps SDK security](https://developers.openai.com/apps-sdk/guides/security-privacy)). The docs don't name the serving origin.
- **Claude artifacts:** Anthropic's team describes "iFrame sandboxes with full-site process isolation" and "strict Content Security Policies (CSPs) to enforce limited and controlled network access" ([via Simon Willison, 2024](https://simonwillison.net/2024/Aug/28/how-anthropic-built-artifacts)). A third-party analysis reports a per-artifact `<uuid>.frame.claudeusercontent.com` origin and `connect-src 'self'` ([Pluto Security](https://pluto.security/blog/inside-claude-artifacts-how-your-agent-publishes-to-the-web/)). I found no first-party doc for the domain.
- **Gemini Canvas:** Google's help page covers data and sharing, not isolation. It warns users to be "extremely wary of any app that asks you for sensitive info like passwords" ([Canvas safety](https://support.google.com/gemini/answer/16419134?hl=en-GB)). No first-party description of its sandbox origin was found. Google's general guidance for untrusted content is a **sandbox domain on the public suffix list** so each item is its own site, because "not all web browsers implement process isolation for sandbox documents" ([web.dev](https://web.dev/articles/securely-hosting-user-data)).

**The real exposure for Broadly.** The model isn't the attacker. Text that reaches the prompt is: the learner's goal, their typed thinking, and on video outcomes, transcript-derived content. Without containment, injected code could:

| Risk | Contained by | Residual |
|---|---|---|
| Read our cookies or session, call our API, read the page | Opaque origin: `sandbox="allow-scripts"` **without** `allow-same-origin`. MDN warns that the two together on a same-origin document let it remove its own sandbox ([MDN iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)) | None, if `allow-same-origin` is never added |
| Exfiltrate via `fetch`, images, fonts, beacons, form posts | Inject our own `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; form-action 'none'">` first in `<head>`. A second CSP from the model can only tighten, never loosen. | **Self-navigation** (`location = "https://x/?d=…"`) is not governed by CSP. So the frame must hold nothing sensitive, and nothing the learner types in it is private |
| Phishing ("sign in with Google to continue") | No `allow-forms`, `allow-popups` or `allow-top-navigation`. A visual frame around it marks it as generated. Prompt rules. | A fake form can still be *drawn*. Moderate risk; the Canvas help page warns about exactly this |
| Hog the CPU, freeze the tab, drain the battery | A separate origin gets its own process where the browser isolates sites. Unmount when off-screen. | With `srcdoc` on mobile, the frame may share the page's process, so a busy loop can jank Broadly ([web.dev](https://web.dev/articles/securely-hosting-user-data) on process isolation) |
| Spectre or renderer exploits | Separate *site* (PSL sandbox domain) | Only a separate site closes this. That means a new domain or deployment, a stack decision |

**Verdict on containment.** `srcdoc` + `sandbox="allow-scripts"` + an injected CSP is cheap (no new dependency) and closes the serious holes for a teaching widget that holds no secrets. A separate origin, as MCP Apps and Claude do, is the full answer, but it means a second host. CSP can't stop self-navigation exfiltration or a drawn phishing form. Those are why the user's instinct isn't paranoid.

**Cost and latency.** ~$0.02 and ~35 s one-shot at low thinking; $0.045 and 85 s at default (measured above). Fix loops multiply it. It can't ride inside the teaching call (35 s is too long to block a teaching), so it must be **async**, like learnharness: teach in words now, swap in the Interactive when it arrives.

**Checking before a learner sees it.**
- *Does it run?* There are two options. (a) Server-side headless Chromium (Playwright or Puppeteer). That is **a new runtime and dependency**, awkward in serverless functions. (b) A client-side dry run: mount it hidden, wrap it with an error listener that `postMessage`s back, and reveal it only after a "ready" message. That needs no new runtime, but it runs untested code on the learner's device first.
- *Is it right?* A model-written probe (learnharness), or a screenshot plus a vision-model look. Both need (a). Our `teachingCheck` fact-check can read the *code*, but 15–26 KB of JS is a poor thing to fact-check in text.

**Mobile and accessibility.** The output is whatever the model wrote. Ours added aria labels but no reduced-motion handling and an off-brand dark theme. Every artifact has to be policed by prompt and probe, never by construction. Each iframe also costs a document, a layout and scripts on low-end Android phones.

**Subject coverage.** All six subjects, in principle: anything a browser can draw.

**Stack impact.** No npm dependency for the `srcdoc` path. Headless verification is a new runtime. A separate sandbox origin is a new domain or deployment. Storing the HTML is a new column or table.

## Approach 2: Declarative specs the model fills in

The model writes a *spec*, never code. A library we ship renders it.

| Library | Good for | Interactivity | Security | Mobile / a11y | Stack |
|---|---|---|---|---|---|
| **Vega-Lite** | Data and economics charts: supply and demand, distributions, time series | `params` with `bind` gives sliders and selects that drive the spec through expressions ([docs](https://vega.github.io/vega-lite/docs/parameter.html)) | Specs are data, but expressions compile with `Function` by default. Under a strict CSP use `vega-interpreter` ("compliant with Content Security Policy", at a speed cost) ([docs](https://vega.github.io/vega/usage/interpreter/)) | Responsive width works; SVG output is screen-reader-poor unless we add descriptions | `vega`, `vega-lite`, `vega-embed` (+ interpreter); large, lazy-load |
| **JSXGraph** | Geometry, constructions, dynamic maths | Draggable points, sliders, multi-touch ([site](https://jsxgraph.org/home/)) | Has JessieCode, a DSL that "prevents access to the DOM" ([repo](https://github.com/jsxgraph/JessieCode)), so model-written scripts are safer than raw JS | Multi-touch; ARIA attributes supported | One dependency, LGPL/MIT dual licence |
| **Mafs** | Function plots, vectors, movable points, in React | Movable points, plots; v0.21.0 | React components: we compose them from a typed spec | Our own styling | One small React dependency, MIT ([repo](https://github.com/stevenpetryk/mafs)) |
| **Desmos API** | Function graphing, sliders | `setExpression({ latex, sliderBounds })`; `setState` JSON ([docs](https://www.desmos.com/api/v1.11/docs/index.html)) | External script; state "should be treated as opaque" | **Best accessibility here**: audio trace, screen-reader position reports, Braille | **API key required**, separate API terms of service, external script load: effectively a new provider |
| **Mermaid** | Flows, sequences, state machines, CS diagrams, taxonomies | Static (click handlers off in `strict`) | `securityLevel: "strict"` (default) encodes HTML and disables clicks ([docs](https://mermaid.js.org/config/usage.html)) | Auto-layout often unreadable at phone width for big graphs | Large; lazy-load |
| **Plain SVG** (model-written) | Exact static figures | None | Must be sanitised (no `<script>`, `on*`, `<foreignObject>`, external `href`), or shown via `<img src="data:…">`, which never runs scripts | Scales well; needs a `<title>` and `<desc>` | None |

**Checking.** Schema validation per library. A plot's maths can be checked by evaluating its expressions at sample points (for example, does the landing marker sit on y = 0?). Static SVG can be checked deterministically against numbers the model *also* states, or by render-and-look.

**Coverage.** Each covers one slice. Together, Vega-Lite + JSXGraph/Mafs + Mermaid reach most of maths, physics graphs, economics and CS diagrams. Biology processes and language interactions remain mostly out.

**Cost.** Kit-like (hundreds of tokens), except free-form SVG (~2k tokens, 13 s at low thinking).

## Approach 3: A typed widget kit (generative UI, our way)

**How it works.** A zod discriminated union of widget specs joins the `teaching` schema (or a sibling call). Each kind renders as a React component we own, styled with `globals.css` tokens, with `motion` for animation (already in the stack). It fills our structured call, not a chat, so "generative UI" here is just more of the contract. AI SDK tool parts, [A2UI](https://a2ui.org/) and [json-render](https://github.com/vercel-labs/json-render) are the same idea in protocol form: "Agents can only use pre-approved components from your catalog" (A2UI). json-render's catalog is literally zod schemas mapped to components, so we would gain nothing by adopting either.

**A starter kit, and its reach.** These are estimates for the prototype to test, not measured.

| Widget | What it does | Maths | Physics | CS | Economics | Biology | Language |
|---|---|---|---|---|---|---|---|
| `plot` (curves in x and params, sliders, markers) | Sweep a parameter, watch a curve | ●●● | ●●● | ● | ●●● | ●● (growth, enzyme rates) | – |
| `numberLine` / `axisDrag` | Place, compare, estimate | ●●● | ● | – | ● | – | – |
| `stepper` (state-by-state walkthrough with highlights) | Algorithm trace, derivation, process stages | ●● | ●● | ●●● | ●● | ●●● (mitosis stages, as text and shapes) | ●● (parse a sentence) |
| `sortOrMatch` (drag to order or match pairs) | Sequence, classify, pair | ● | ● | ●● | ●● | ●●● | ●●● |
| `table` with a live parameter | Compute and compare cases | ●● | ●● | ●● | ●●● | ● | – |
| `figure` (vetted static SVG or Mermaid) | The "picture" angle | ●● | ●● | ●●● | ●● | ●● | ● |

A kit of about 5 widgets plausibly serves most interactive moments in maths, physics, economics and CS. It serves *some* in biology and language through stepping, sorting and matching. It cannot do bespoke simulations: a particle gas, an evolving cellular automaton, a custom game. That is the honest gap, and it's what the prototype must measure.

**Security.** The model never ships code. The one risky piece is the **expression language** in `plot`. Evaluate it with a whitelisted parser (our own small Pratt parser, or a library such as `mathjs`, whose security guidance wasn't reviewed here). Never use `eval` or `new Function`.

**Cost and latency.** Measured ~380 output tokens, ~4 s, $0.0015 at low thinking. Small enough to ride **inside the teaching call** (no extra round trip), and covered by the existing `teachingCheck` because the spec is short text.

**Checking.** zod validation (catches malformed specs, as the measured `domain` slip shows), then deterministic checks per widget: expressions parse, evaluate finitely over the domain, markers lie on curves, axes contain the data. The fact-check model reads ~1 KB of spec instead of 20 KB of JS.

**Mobile and accessibility.** By construction. Built once, with touch targets, keyboard sliders, `prefers-reduced-motion`, a text description generated from the spec, and Broadly's look.

**Stack impact.** Zero new dependencies if `plot` is hand-built on SVG with our own parser. Otherwise one dependency (Mafs, or `mathjs`) is a small stack decision. Storage is typed JSON, the same as every other AI snapshot, and reusable per Fact.

## Approach 4: Hybrids

- **Kit first, generated code as a fallback.** The teacher picks a widget when one fits, or else asks for a bespoke build that runs async. This is universal *and* cheap on average, but it carries both implementations' costs: the sandbox containment, a verification runtime, and two rendering paths. Worth it only if the prototype shows the coverage gap is large *and* the bespoke builds teach clearly better than words.
- **Kit plus a "scene" widget (a declarative scene graph).** One general widget: shapes, labels, parameters, and constraints written as expressions. It reaches further than fixed widgets (simple simulations, labelled diagrams) without running model code. This is A2UI or JSXGraph-JessieCode territory. It is more expressive but harder for the model to get right, and harder to check. A credible middle path if the gap is mid-sized.
- **Kit plus static figures** (Mermaid/SVG through `figure`). Low risk; covers the "picture" angle that words handle badly today.

## Comparison

| Approach | Subject coverage | Security | Cost / latency (measured, low thinking) | Verification | Mobile / a11y | Stack impact |
|---|---|---|---|---|---|---|
| **Generated HTML in sandbox** | All six, in principle | Containable (opaque origin + injected CSP); self-navigation and drawn phishing remain; full isolation needs a separate site | ~5.2k tokens, ~35 s, ~$0.02 (2027: $0.04) one-shot; +$0.02 / +35 s per fix; must be async | "Runs" check: client dry run or headless browser. "Right" check: probe or vision, which needs headless Chromium | Whatever the model wrote; off-brand; per-artifact policing | Headless runtime and/or sandbox domain if done properly |
| **Declarative library specs** | Each one slice: charts (Vega-Lite), geometry (JSXGraph), plots (Mafs, Desmos), flows (Mermaid) | Data, not code; Vega needs its interpreter under CSP; Desmos is an external script | Hundreds of tokens, ~4–5 s | Schema + per-library checks | Good to excellent (Desmos the best) | One dependency each; Desmos adds a key and terms |
| **Typed widget kit** | Strong in maths, physics, economics, CS; partial in biology and language; no bespoke sims | Strongest: no model code; only a whitelisted expression parser | ~380 tokens, ~4 s, ~$0.0015; fits inside the teaching call | zod + deterministic maths + existing fact-check | By construction, on-brand | None, or one small dependency |
| **Static SVG (model-written)** | Exact figures across subjects | Safe as `<img>` or sanitised | ~2.1k tokens, ~13.5 s, ~$0.008 | Deterministic coordinate check, or render-and-look | Scales; needs a description | None |
| **Kit + code fallback** | All six | Both models at once | Kit price usually; HTML price for the gap | Both | Kit good; fallback variable | All of the above |

## Recommendation for the prototype (#224)

Compare these on the **same ~12 Facts, two per subject** (maths, physics, CS, economics, biology, language), each wanting an interactive angle:

1. **(A) Widget kit inside the teaching call.** Build 3–4 widgets: `plot`, `stepper`, `sortOrMatch` and `figure`. Use a home-made expression parser, zod plus deterministic checks, and Broadly styling. Record which Facts it can't serve (the coverage gap) and how well it teaches the ones it can.
2. **(B) Generated single-file HTML, async**, in `srcdoc` with `sandbox="allow-scripts"` and an injected `default-src 'none'` CSP. Check with a client-side dry run only, which avoids the headless-browser stack decision for now. Record latency, cost with any retry, failures, and on-phone feel.
3. *(Optional) (C) Model-written static SVG* with a deterministic coordinate check, as the "picture" angle, against Mermaid/`figure` in the kit.

**Decision rule to carry into the spec:** if (A) serves most Facts and (B) isn't clearly better on those it serves, ship the kit and leave generated code out. If (A)'s gap is concentrated in a subject that matters, consider a *scene* widget before reaching for generated code. Adopt (B) as a fallback only if the gap stays large. If so, budget a sandbox origin and a verification runtime as explicit stack decisions.

## Sources

- Repo: `apps/web/lib/ai/models.ts`, `apps/web/lib/ai/structured-call.ts`, `apps/web/lib/ai/untangle-tutor.ts`, `apps/web/lib/learning/schemas.ts`, `apps/web/lib/learning/cost.ts`, `docs/evals/untangle-*.md`, `docs/architecture/stack-freeze.md`.
- learnharness (AGPL-3.0, read for ideas only): `src/agent/subagents/demo-builder.ts`, `src/agent/prompts/teacher/50-demos.md`.
- [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [MDN: `<iframe>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)
- [web.dev: Securely hosting user data in modern web applications](https://web.dev/articles/securely-hosting-user-data)
- [SEP-1865 MCP Apps](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp) and [ext-apps specification](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/draft/apps.mdx)
- [OpenAI Apps SDK: security and privacy](https://developers.openai.com/apps-sdk/guides/security-privacy)
- [How Anthropic built Artifacts (Simon Willison, quoting the team)](https://simonwillison.net/2024/Aug/28/how-anthropic-built-artifacts); [Pluto Security analysis](https://pluto.security/blog/inside-claude-artifacts-how-your-agent-publishes-to-the-web/) (secondary)
- [Gemini Apps: Canvas safety](https://support.google.com/gemini/answer/16419134?hl=en-GB)
- [A2UI](https://a2ui.org/), [google/A2UI](https://github.com/google/A2UI); [vercel-labs/json-render](https://github.com/vercel-labs/json-render)
- [AI SDK: Generative user interfaces](https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces)
- [Vega-Lite parameters](https://vega.github.io/vega-lite/docs/parameter.html), [Vega interpreter](https://vega.github.io/vega/usage/interpreter/)
- [JSXGraph](https://jsxgraph.org/home/), [JessieCode](https://github.com/jsxgraph/JessieCode), [Mafs](https://github.com/stevenpetryk/mafs), [Desmos API v1.11](https://www.desmos.com/api/v1.11/docs/index.html), [Mermaid usage](https://mermaid.js.org/config/usage.html)

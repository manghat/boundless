import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { mockTutor, useTestTutor } from "@/lib/ai/testing";
import type { AiCallRecord } from "@/lib/learning/cost";
import { buildHtmlInteractive } from "./build";
import type { HeadlessBrowser, HeadlessReport } from "./headless";

const on = { NODE_ENV: "development", BROADLY_INTERACTIVES_HTML: "fallback" };
const fact = "The derivative is the limit of the secant slope as h shrinks to 0.";
const brief = "Let the learner shrink h and watch the secant become the tangent.";

const DOC = `<!doctype html><html><head><title>Secant</title></head><body>
<h1 style="font-family:var(--font-display)">Shrink h</h1>
<label for="h">h</label><input id="h" type="range" min="0.01" max="2" step="0.01" value="1"><output aria-live="polite">h = 1</output>
<svg viewBox="0 0 300 200" role="img" aria-label="The curve y = x squared with a secant line"></svg>
<script>document.getElementById("h").addEventListener("input",function(e){document.querySelector("output").textContent="h = "+e.target.value})</script>
</body></html>`;

const usage = {
  inputTokens: { total: 1000, noCache: 1000, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 5000, text: 5000, reasoning: undefined },
};
const stop = { unified: "stop" as const, raw: "stop" };
const PASS = { correct: true, readableOnPhone: true, onBrand: true, problems: [] };

/** A tutor that writes `doc` for the build and answers the vision check with `verdict` (or throws). */
function tutor(opts: { doc?: string | Error; verdict?: unknown } = {}) {
  const prompts: { kind: "build" | "vision"; prompt: unknown }[] = [];
  const mock = mockTutor({
    doGenerate: async (options) => {
      const vision = options.responseFormat?.type === "json";
      prompts.push({ kind: vision ? "vision" : "build", prompt: options.prompt });
      const answer = vision ? (opts.verdict ?? PASS) : (opts.doc ?? DOC);
      if (answer instanceof Error) throw answer;
      const text = typeof answer === "string" ? answer : JSON.stringify(answer);
      return { content: [{ type: "text" as const, text }], finishReason: stop, usage, warnings: [] };
    },
  });
  return { ...mock, prompts };
}

const clean: HeadlessReport = {
  errors: [],
  csp: [],
  requests: [],
  navigations: [],
  overflowPx: 0,
  smallTargets: 0,
  controls: 1,
  screenshots: [
    { label: "375 px wide, as loaded", png: new Uint8Array([137, 80, 78, 71]) },
    { label: "375 px wide, after every control was used", png: new Uint8Array([137, 80, 78, 71]) },
  ],
};

function headless(report: Partial<HeadlessReport> | Error = {}) {
  const docs: string[] = [];
  const browser: HeadlessBrowser = {
    check: async (doc) => {
      docs.push(doc);
      if (report instanceof Error) throw report;
      return { ...clean, ...report };
    },
  };
  return { browser, docs };
}

function build(over: { headless?: HeadlessBrowser; env?: Record<string, string> } = {}) {
  const calls: AiCallRecord[] = [];
  const result = buildHtmlInteractive({
    fact,
    brief,
    record: (c) => void calls.push(c),
    headless: over.headless ?? headless().browser,
    env: over.env ?? on,
  });
  return { result, calls };
}

afterEach(() => {
  useTestTutor(null);
});

describe("buildHtmlInteractive", () => {
  it("never builds while the flag is off", async () => {
    const t = tutor();
    const h = headless();
    const { result, calls } = build({ headless: h.browser, env: { NODE_ENV: "development" } });
    expect(await result).toEqual({ dropped: "off", detail: expect.any(String) });
    expect(t.prompts).toEqual([]);
    expect(h.docs).toEqual([]);
    expect(calls).toEqual([]);
  });

  it("never builds when production refuses the fallback", async () => {
    const t = tutor();
    const { result } = build({ env: { NODE_ENV: "production", VERCEL_ENV: "production", BROADLY_INTERACTIVES_HTML: "fallback" } });
    expect(await result).toEqual({ dropped: "off", detail: expect.stringContaining("BROADLY_SANDBOX_ORIGIN") });
    expect(t.prompts).toEqual([]);
  });

  it("returns the document when it runs clean and the vision check passes it", async () => {
    const t = tutor({ doc: "```html\n" + DOC + "\n```" });
    const h = headless();
    const { result, calls } = build({ headless: h.browser });
    expect(await result).toEqual({ html: DOC });
    // The headless run uses the same wrapped document the learner's frame will.
    expect(h.docs[0]).toContain("Content-Security-Policy");
    expect(h.docs[0]).toContain("Shrink h");
    expect(t.prompts.map((p) => p.kind)).toEqual(["build", "vision"]);
    expect(JSON.stringify(t.prompts[0]!.prompt)).toContain(fact);
    expect(JSON.stringify(t.prompts[1]!.prompt)).toContain("image/png");
    // Both calls are reported for metering.
    expect(calls).toHaveLength(2);
    expect(calls[0]).toMatchObject({ inputTokens: 1000, outputTokens: 5000 });
  });

  it("drops a document that throws when it runs, without asking the vision check", async () => {
    const t = tutor();
    const { result } = build({ headless: headless({ errors: ["[pageerror] x is not defined"] }).browser });
    expect(await result).toEqual({ dropped: "run", detail: expect.stringContaining("x is not defined") });
    expect(t.prompts.map((p) => p.kind)).toEqual(["build"]);
  });

  it("drops a document that trips the CSP, asks for the network or navigates", async () => {
    tutor();
    expect(await build({ headless: headless({ csp: ["img-src https://x.example/a.png"] }).browser }).result).toMatchObject({ dropped: "run" });
    expect(await build({ headless: headless({ requests: ["https://x.example/"] }).browser }).result).toMatchObject({ dropped: "run" });
    expect(await build({ headless: headless({ navigations: ["https://x.example/"] }).browser }).result).toMatchObject({ dropped: "run" });
  });

  it("drops a document that scrolls sideways at 375 px", async () => {
    tutor();
    expect(await build({ headless: headless({ overflowPx: 120 }).browser }).result).toEqual({
      dropped: "run",
      detail: expect.stringContaining("375"),
    });
  });

  it("drops the build when the headless browser itself fails", async () => {
    tutor();
    expect(await build({ headless: headless(new Error("chromium did not launch")).browser }).result).toEqual({
      dropped: "run",
      detail: expect.stringContaining("chromium did not launch"),
    });
  });

  it("drops a document the vision check finds wrong, with its reason", async () => {
    tutor({ verdict: { ...PASS, correct: false, problems: ["The slope readout says 1.43 at h = 0.05; it should be 2.05"] } });
    expect(await build().result).toEqual({ dropped: "vision", detail: expect.stringContaining("2.05") });
  });

  it("drops a document the vision check can't read on a phone", async () => {
    tutor({ verdict: { ...PASS, readableOnPhone: false, problems: ["List cells are too small to read"] } });
    expect(await build().result).toMatchObject({ dropped: "vision" });
  });

  it("drops the build when the vision check throws", async () => {
    tutor({ verdict: new Error("vision model unavailable") });
    expect(await build().result).toMatchObject({ dropped: "vision" });
  });

  it("drops the build when generation throws or returns no document", async () => {
    tutor({ doc: new Error("quota") });
    expect(await build().result).toMatchObject({ dropped: "generation" });
    tutor({ doc: "Sorry, I can't build that." });
    expect(await build().result).toMatchObject({ dropped: "generation" });
  });

  it("drops a document that reaches for the network, storage or navigation, before running it", async () => {
    for (const bad of ['fetch("https://x.example")', "localStorage.setItem('a','b')", "window.open('x')"]) {
      tutor({ doc: DOC.replace("</script>", `;${bad}</script>`) });
      const h = headless();
      expect(await build({ headless: h.browser }).result).toMatchObject({ dropped: "unsafe" });
      expect(h.docs).toEqual([]);
    }
  });

  it.each([
    "window.top.document.body.remove()",
    "top.location = 'https://x.example'",
    "parent.location.href = 'x'",
    "location.href = 'x'",
    "window.location = 'x'",
    "document.location='x'",
    "location.assign('x')",
    "location.replace('x')",
    "window.parent.document.title='x'",
  ])("drops a document that reaches for the top frame or navigates: %s", async (bad) => {
    tutor({ doc: DOC.replace("</script>", `;${bad}</script>`) });
    const h = headless();
    expect(await build({ headless: h.browser }).result).toEqual({ dropped: "unsafe", detail: expect.stringContaining("navigation") });
  });

  it.each([
    ["prose that says top", DOC.replace("Shrink h</h1>", "Shrink h</h1><p>Read the curve from the top. Then compare it on top.</p>")],
    ["a bounding box's top", DOC.replace("</script>", ";var r=document.body.getBoundingClientRect();console.log(r.top.toFixed(1), rect && rect.top)</script>")],
    ["a style's top", DOC.replace("</script>", ";document.body.style.top='0px';var o={top:1};o.top.valueOf()</script>")],
    ["reading where it is", DOC.replace("</script>", ";var here=location.hash;var same=location.href==='about:srcdoc'</script>")],
  ])("doesn't take %s for navigation", async (_, doc) => {
    tutor({ doc });
    expect(await build().result).toEqual({ html: doc });
  });

  it("drops a document with a side-stripe accent border", async () => {
    tutor({ doc: DOC.replace("<h1 ", '<div style="border-left: 4px solid var(--living)">note</div><h1 ') });
    expect(await build().result).toMatchObject({ dropped: "style" });
  });
});

import "server-only";
import { generateText, Output } from "ai";
import { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { latencySince, usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import { htmlInteractivesMode } from "./flag";
import type { HeadlessBrowser } from "./headless";
import { BUILDER_SYSTEM, builderPrompt, visionPrompt } from "./prompt";
import { stripFences, wrap } from "./wrap";

/**
 * The generated-HTML fallback's build (#243), start to finish: generate one
 * document, scan it, run it headless, and have Gemini judge its screenshots.
 * Any failure drops it; there is no repair and no retry. Never throws.
 *
 * The flag is read here, so with `BROADLY_INTERACTIVES_HTML=off` (the
 * default) nothing is built and no model is called. Every model call is
 * reported to `record` so the caller can meter it as `interactive`.
 */

/** Why a build was dropped, recorded with its detail. */
export type HtmlDropReason = "off" | "generation" | "unsafe" | "style" | "run" | "vision";

/** The document (unwrapped: wrap it with `wrap()` to show it), or why there is none. */
export type HtmlBuild = { html: string } | { dropped: HtmlDropReason; detail: string };

/** Over this, a document is not the small single interactive asked for (the prompt asks for ~15 KB). */
const MAX_DOC_CHARS = 40_000;

/** Caps a runaway generation; a typical build is ~5,300 output tokens, thinking included. */
const MAX_OUTPUT_TOKENS = 16_000;

/**
 * The model calls give up after these, so a build (with the headless check's
 * own 30 s) ends well inside the route's 300 s `maxDuration` and is stored,
 * not cut off. A typical generation takes ~36 s.
 */
const GENERATION_TIMEOUT_MS = 120_000;
const VISION_TIMEOUT_MS = 60_000;

/** Sideways scroll at 375 px past this is a broken phone layout; a few px of slider margin is not. */
const MAX_OVERFLOW_PX = 8;

const visionVerdict = z.object({
  correct: z.boolean(),
  readableOnPhone: z.boolean(),
  onBrand: z.boolean(),
  problems: z.array(z.string()),
});

/**
 * What the document must not reach for. The CSP blocks most of it; a document
 * that tries is dropped anyway. Navigation means the top or parent frame
 * (`window.top`, `top.location`, `parent.document`), setting a location, or
 * calling its navigating methods: never a word like "top" in prose, or a
 * box's `r.top`.
 */
const UNSAFE: [string, RegExp[]][] = [
  ["network", [/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|<script[^>]+\bsrc\s*=|<link[^>]+\bhref\s*=|@import|<(iframe|object|embed)\b|https?:\/\/(?!www\.w3\.org)/i]],
  ["storage", [/localStorage|sessionStorage|indexedDB|document\.cookie/]],
  [
    "navigation",
    [
      /\b(?:window|self|globalThis)\.(?:top|parent)\b|\b(?:top|parent)\.(?:location|document)\b/,
      /\blocation\s*(?:\.href\s*)?=(?!=)|\blocation\.(?:assign|replace|reload)\s*\(|\bwindow\.open\s*\(|\bhistory\.(?:push|replace)State\b/,
      /<a\s[^>]*\bhref\b|<form\b/i,
    ],
  ],
  ["dialogs", [/\b(alert|confirm|prompt)\s*\(/]],
];

/** A side-stripe accent border: a thick left or right border (VISION.md bans them). */
const SIDE_STRIPE = /border-(left|right|inline-start|inline-end)(-width)?\s*:\s*(\d+(?:\.\d+)?)px/gi;

function hasSideStripe(html: string): boolean {
  return [...html.matchAll(SIDE_STRIPE)].some((m) => Number(m[3]) >= 2);
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 300);

export async function buildHtmlInteractive(input: {
  /** The Learner Context block, when there is one. The vision check never reads it. */
  learnerBlock?: string;
  fact: string;
  /** What the interactive should let the learner do, e.g. from the teaching it fills in for. */
  brief: string;
  record: (call: AiCallRecord) => Promise<void> | void;
  /** The headless browser; Chromium by default. */
  headless?: HeadlessBrowser;
  /** The env the flag is read from; `process.env` by default. */
  env?: Record<string, string | undefined>;
}): Promise<HtmlBuild> {
  const mode = htmlInteractivesMode(input.env ?? process.env);
  if (mode.mode === "off") return { dropped: "off", detail: mode.refused ?? "BROADLY_INTERACTIVES_HTML is off" };

  let html: string;
  try {
    const startedAt = Date.now();
    const { text, usage, providerMetadata } = await generateText({
      model: tutor().model("reason"),
      system: BUILDER_SYSTEM,
      prompt: builderPrompt(input),
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
      abortSignal: AbortSignal.timeout(GENERATION_TIMEOUT_MS),
    });
    await input.record({ model: tutor().modelId("reason"), latencyMs: latencySince(startedAt), ...usageFromCall({ usage, providerMetadata }) });
    html = stripFences(text);
  } catch (err) {
    return { dropped: "generation", detail: message(err) };
  }
  if (!/<\/html>\s*$/i.test(html)) return { dropped: "generation", detail: "no whole HTML document came back" };
  if (html.length > MAX_DOC_CHARS) return { dropped: "generation", detail: `document is ${html.length} characters, over ${MAX_DOC_CHARS}` };

  const unsafe = UNSAFE.filter(([, res]) => res.some((re) => re.test(html))).map(([name]) => name);
  if (unsafe.length > 0) return { dropped: "unsafe", detail: `reaches for ${unsafe.join(", ")}` };
  if (hasSideStripe(html)) return { dropped: "style", detail: "side-stripe accent border" };

  let report;
  try {
    const headless = input.headless ?? (await import("./chromium")).chromiumHeadless();
    report = await headless.check(wrap(html));
  } catch (err) {
    return { dropped: "run", detail: `headless check failed: ${message(err)}` };
  }
  const problems = [
    ...report.errors,
    ...report.csp.map((c) => `CSP: ${c}`),
    ...report.requests.map((r) => `request: ${r}`),
    ...report.navigations.map((n) => `navigation: ${n}`),
    ...(report.overflowPx > MAX_OVERFLOW_PX ? [`scrolls sideways by ${report.overflowPx}px at 375 px`] : []),
  ];
  if (problems.length > 0) return { dropped: "run", detail: problems.slice(0, 5).join("; ") };
  if (report.screenshots.length === 0) return { dropped: "run", detail: "no screenshots to judge" };

  try {
    const startedAt = Date.now();
    const { output, usage, providerMetadata } = await generateText({
      model: tutor().model("reason"),
      output: Output.object({ schema: visionVerdict, name: "interactivevision" }),
      providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
      abortSignal: AbortSignal.timeout(VISION_TIMEOUT_MS),
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: visionPrompt({ ...input, labels: report.screenshots.map((s) => s.label), smallTargets: report.smallTargets }) },
            ...report.screenshots.map((s) => ({ type: "file" as const, data: s.png, mediaType: "image/png" })),
          ],
        },
      ],
    });
    await input.record({ model: tutor().modelId("reason"), latencyMs: latencySince(startedAt), ...usageFromCall({ usage, providerMetadata }) });
    if (!output.correct || !output.readableOnPhone || !output.onBrand) {
      const failed = (["correct", "readableOnPhone", "onBrand"] as const).filter((k) => !output[k]);
      return { dropped: "vision", detail: `not ${failed.join(", ")}: ${output.problems.join("; ") || "no reason given"}` };
    }
  } catch (err) {
    return { dropped: "vision", detail: `vision check failed: ${message(err)}` };
  }
  return { html };
}

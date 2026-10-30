import "server-only";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import type { Browser, Frame, Page } from "playwright-core";
import type { HeadlessBrowser, HeadlessReport, Screenshot } from "./headless";

/**
 * The real headless check (stack decision on #243): playwright-core driving
 * @sparticuz/chromium in a Vercel function, or a local Chrome or Chromium
 * anywhere else. It runs the wrapped document in the same sandbox the learner's
 * frame uses, at 375 px and 1024 px side by side, uses every control, and takes
 * the screenshots the vision check judges. Ported from prototype B's
 * `_harness/check.ts`.
 */

/** Local browsers tried, in order, when not on Vercel and `BROADLY_CHROMIUM_PATH` isn't set. */
const LOCAL_BROWSERS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
];

/** The whole check, launch included, gives up after this. A document that loops forever is dropped, not waited on. */
const CHECK_TIMEOUT_MS = 30_000;
const SETTLE_MS = 1500;
const AFTER_USE_MS = 1000;
const MAX_FRAME_HEIGHT = 1600;

/** Where the browser is and how to launch it. */
export async function chromiumLaunch(env = process.env): Promise<{ executablePath: string; args: string[] }> {
  if (env.BROADLY_CHROMIUM_PATH) return { executablePath: env.BROADLY_CHROMIUM_PATH, args: [] };
  if (env.VERCEL || env.AWS_LAMBDA_FUNCTION_NAME) {
    const { default: Chromium } = await import("@sparticuz/chromium");
    // SVG and Canvas 2D only: skip unpacking SwiftShader (WebGL), which shortens a cold start.
    Chromium.setGraphicsMode = false;
    return { executablePath: await Chromium.executablePath(), args: Chromium.args };
  }
  const local = LOCAL_BROWSERS.find((p) => existsSync(p));
  if (!local) throw new Error("No local Chrome or Chromium found; set BROADLY_CHROMIUM_PATH");
  return { executablePath: local, args: [] };
}

/**
 * The page the check runs both frames in. It logs what the frames report as
 * `HOST <nonce> <json>`; the nonce is fresh per check and lives only in this
 * page, which the sandboxed frames can't read, so a document can't forge a line.
 */
const host = (nonce: string) => `<!doctype html><html><body style="margin:0;background:#ccc;min-height:1700px">
<iframe id="w375" sandbox="allow-scripts" style="position:absolute;left:0;top:0;width:375px;height:800px;border:0"></iframe>
<iframe id="w1024" sandbox="allow-scripts" style="position:absolute;left:395px;top:0;width:1024px;height:800px;border:0"></iframe>
<script>addEventListener("message",function(e){var w=[].slice.call(document.querySelectorAll("iframe")).find(function(f){return f.contentWindow===e.source});
if(!w||!e.data||typeof e.data!=="object")return;
if(e.data.t==="height"){w.style.height=Math.min(Math.max(e.data.h,200),${MAX_FRAME_HEIGHT})+"px";return}
console.log(${JSON.stringify(`HOST ${nonce} `)}+JSON.stringify({w:w.id,t:e.data.t,m:String(e.data.m)}))});</script></body></html>`;

export type HostLog = { w: string; t: string; m: string };

/** A console line from the check's host page, read; null for any other line (a document's own, however it looks). Never throws. */
export function hostLog(text: string, nonce: string): HostLog | null {
  const prefix = `HOST ${nonce} `;
  if (!text.startsWith(prefix)) return null;
  try {
    const msg: unknown = JSON.parse(text.slice(prefix.length));
    if (!msg || typeof msg !== "object") return null;
    const { w, t, m } = msg as Record<string, unknown>;
    return typeof w === "string" && typeof t === "string" && typeof m === "string" ? { w, t, m } : null;
  } catch {
    return null;
  }
}

async function frameOf(page: Page, id: string): Promise<Frame> {
  const frame = await (await page.$(`#${id}`))?.contentFrame();
  if (!frame) throw new Error(`frame ${id} did not load`);
  return frame;
}

/** Sweep every range (min, max, middle), every select option, up to 15 buttons, and a drag across the first figure. */
async function useEveryControl(page: Page, frame: Frame): Promise<number> {
  let controls = await frame.evaluate(() => {
    let n = 0;
    for (const r of Array.from(document.querySelectorAll<HTMLInputElement>('input[type="range"]'))) {
      const min = Number(r.min || 0);
      const max = Number(r.max || 100);
      for (const v of [min, max, (min + max) / 2]) {
        r.value = String(v);
        r.dispatchEvent(new Event("input", { bubbles: true }));
        r.dispatchEvent(new Event("change", { bubbles: true }));
      }
      n++;
    }
    for (const s of Array.from(document.querySelectorAll<HTMLSelectElement>("select"))) {
      for (let i = 0; i < s.options.length; i++) {
        s.selectedIndex = i;
        s.dispatchEvent(new Event("change", { bubbles: true }));
      }
      n++;
    }
    return n;
  });
  for (const b of (await frame.$$("button")).slice(0, 15)) {
    await b.click({ timeout: 500 }).catch(() => {});
    controls++;
  }
  const box = await (await frame.$("svg, canvas"))?.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3, { steps: 8 });
    await page.mouse.up();
  }
  return controls;
}

async function run(browser: Browser, doc: string): Promise<HeadlessReport> {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors: string[] = [];
  const csp: string[] = [];
  const requests: string[] = [];
  const navigations: string[] = [];
  const nonce = randomUUID();
  page.on("console", (m) => {
    const text = m.text();
    const msg = hostLog(text, nonce);
    if (msg) {
      if (msg.t === "error") errors.push(`[${msg.w}] ${msg.m}`);
      if (msg.t === "csp") csp.push(`[${msg.w}] ${msg.m}`);
      return;
    }
    if (m.type() === "error") errors.push(`[console] ${text}`);
  });
  page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
  page.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith("data:") && !u.startsWith("about:")) requests.push(u);
  });
  page.on("framenavigated", (f) => {
    if (f !== page.mainFrame() && f.url() !== "about:srcdoc" && f.url() !== "about:blank") navigations.push(f.url());
  });
  // Nothing leaves the browser, whatever the document tries.
  await context.route(/^https?:/, (route) => route.abort());

  await page.setContent(host(nonce));
  await page.evaluate((d) => {
    for (const id of ["w375", "w1024"]) (document.getElementById(id) as HTMLIFrameElement).srcdoc = d;
  }, doc);
  await page.waitForTimeout(SETTLE_MS);

  const narrow = await frameOf(page, "w375");
  const wide = await frameOf(page, "w1024");
  const layout = await narrow.evaluate(() => {
    const el = document.documentElement;
    const small = Array.from(document.querySelectorAll("button, input, select")).filter((c) => {
      const r = c.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && (r.height < 40 || r.width < 40);
    }).length;
    return { overflowPx: Math.max(0, el.scrollWidth - el.clientWidth), small };
  });
  const screenshots: Screenshot[] = [
    { label: "375 px wide, as loaded", png: await page.locator("#w375").screenshot() },
    { label: "1024 px wide, as loaded", png: await page.locator("#w1024").screenshot() },
  ];

  const controls = (await useEveryControl(page, narrow)) + (await useEveryControl(page, wide));
  await page.waitForTimeout(AFTER_USE_MS);
  screenshots.push({ label: "375 px wide, after every control was used", png: await page.locator("#w375").screenshot() });
  await context.close();

  return {
    errors: [...new Set(errors)],
    csp: [...new Set(csp)],
    requests,
    navigations,
    overflowPx: layout.overflowPx,
    smallTargets: layout.small,
    controls,
    screenshots,
  };
}

/** The headless browser the build uses by default. One browser per check: launched, used, closed. */
export function chromiumHeadless(env = process.env): HeadlessBrowser {
  return {
    async check(doc) {
      const { chromium } = await import("playwright-core");
      const browser = await chromium.launch({ ...(await chromiumLaunch(env)), headless: true });
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        return await Promise.race([
          run(browser, doc),
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error(`headless check timed out after ${CHECK_TIMEOUT_MS / 1000} s`)), CHECK_TIMEOUT_MS);
          }),
        ]);
      } finally {
        clearTimeout(timer);
        await browser.close().catch(() => {});
      }
    },
  };
}

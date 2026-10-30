// @ts-nocheck -- PROTOTYPE harness (#224), ran from the session scratchpad with playwright installed there.
// PROTOTYPE (#224). Headless check of one generated document, inside the same
// sandbox + CSP the app uses. bun check.ts <raw-output-file> <name>
// Writes shots/<name>.png (375px and 1024px side by side) and results/<name>.json.
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { stripFences, wrap } from "./wrap";

const [rawFile, name] = process.argv.slice(2);
process.chdir(import.meta.dir);
const html = stripFences(readFileSync(rawFile, "utf8"));
const doc = wrap(html);
mkdirSync("shots", { recursive: true });
mkdirSync("results", { recursive: true });
mkdirSync("clean", { recursive: true });
writeFileSync(`clean/${name}.html`, html);

const t0 = performance.now();
const browser = await chromium.launch({ channel: "chromium" });
const tLaunch = performance.now() - t0;
const page = await browser.newPage({ viewport: { width: 1460, height: 900 } });

const errors: string[] = [];
const csp: string[] = [];
const requests: string[] = [];
const navigations: string[] = [];
page.on("console", (m) => {
  const text = m.text();
  if (text.startsWith("HOST ")) {
    const msg = JSON.parse(text.slice(5));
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

await page.setContent(`<!doctype html><html><body style="margin:0;background:#ccc;min-height:1700px">
<iframe id="w375" sandbox="allow-scripts" style="position:absolute;left:10px;top:10px;width:375px;height:800px;border:0;background:white"></iframe>
<iframe id="w1024" sandbox="allow-scripts" style="position:absolute;left:405px;top:10px;width:1024px;height:800px;border:0;background:white"></iframe>
<script>addEventListener("message",function(e){var w=[...document.querySelectorAll("iframe")].find(function(f){return f.contentWindow===e.source});var id=w?w.id:"?";
if(e.data&&e.data.t==="height"&&w){w.style.height=Math.min(Math.max(e.data.h,200),1600)+"px";return}
console.log("HOST "+JSON.stringify(Object.assign({w:id},e.data)))});</script></body></html>`);
const tSet = performance.now();
await page.evaluate((d) => {
  for (const id of ["w375", "w1024"]) (document.getElementById(id) as HTMLIFrameElement).srcdoc = d;
}, doc);
await page.waitForTimeout(1500);
const firstRenderMs = Math.round(performance.now() - tSet);
const loadErrors = errors.length;
await page.screenshot({ path: `shots/${name}.png`, fullPage: true });

// Interaction smoke: sweep every range, pick every select option, click every button, drag across the first figure.
const frames = page.frames().filter((f) => f !== page.mainFrame());
let controls = 0;
for (const f of frames) {
  controls = await f.evaluate(() => {
    let n = 0;
    for (const r of Array.from(document.querySelectorAll<HTMLInputElement>('input[type="range"]'))) {
      for (const v of [r.min || "0", r.max || "100", String((Number(r.min || 0) + Number(r.max || 100)) / 2)]) {
        r.value = v;
        r.dispatchEvent(new Event("input", { bubbles: true }));
        r.dispatchEvent(new Event("change", { bubbles: true }));
      }
      n++;
    }
    for (const s of Array.from(document.querySelectorAll<HTMLSelectElement>("select"))) {
      for (let i = 0; i < s.options.length; i++) { s.selectedIndex = i; s.dispatchEvent(new Event("change", { bubbles: true })); }
      n++;
    }
    return n;
  });
  const buttons = await f.$$("button");
  for (const b of buttons.slice(0, 15)) {
    await b.click({ timeout: 500 }).catch(() => {});
    controls++;
  }
  const fig = await f.$("svg, canvas");
  const box = fig ? await fig.boundingBox() : null;
  if (box) {
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3, { steps: 8 });
    await page.mouse.up();
  }
}
await page.waitForTimeout(1200);
await page.screenshot({ path: `shots/${name}-after.png`, fullPage: true });

// Static scan of what the model tried to use.
const scan = {
  network: /\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|<link[^>]+href=|@import|https?:\/\/(?!www\.w3\.org)/i.test(html),
  storage: /localStorage|sessionStorage|indexedDB|document\.cookie/.test(html),
  navigation: /location\s*(\.href)?\s*=|location\.(assign|replace)|window\.open|history\.(push|replace)State|<a\s[^>]*href|<form/i.test(html),
  dialogs: /\b(alert|confirm|prompt)\(/.test(html),
  reducedMotion: /prefers-reduced-motion/.test(html),
  usesTokens: (html.match(/var\(--/g) || []).length,
  hardColours: (html.match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi) || []).length,
  bytes: html.length,
};
const result = {
  name,
  ok: errors.length === 0,
  loadErrors,
  errors: [...new Set(errors)].slice(0, 12),
  csp: [...new Set(csp)],
  requests,
  navigations,
  controls,
  firstRenderMs,
  checkMs: Math.round(performance.now() - t0),
  launchMs: Math.round(tLaunch),
  scan,
};
writeFileSync(`results/${name}.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
await browser.close();

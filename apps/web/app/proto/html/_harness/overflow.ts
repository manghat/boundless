// @ts-nocheck -- PROTOTYPE harness (#224), ran from the session scratchpad with playwright installed there.
// PROTOTYPE (#224). For every clean/*.html: horizontal overflow at 375px, and
// errors under prefers-reduced-motion. bun overflow.ts
import { chromium } from "playwright";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { wrap } from "./wrap";

process.chdir(import.meta.dir);
const browser = await chromium.launch({ channel: "chromium" });
const out: Record<string, any> = {};
for (const file of readdirSync("clean").filter((f) => f.startsWith("html-")).sort()) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errs: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" || m.text().startsWith("HOST")) errs.push(m.text()); });
  await page.setContent(`<!doctype html><body style="margin:0"><iframe sandbox="allow-scripts" style="width:375px;height:800px;border:0"></iframe>
<script>addEventListener("message",function(e){if(e.data&&e.data.t!=="height")console.log("HOST "+JSON.stringify(e.data))})</script></body>`);
  await page.evaluate((d) => { (document.querySelector("iframe") as HTMLIFrameElement).srcdoc = d; }, wrap(readFileSync(`clean/${file}`, "utf8")));
  await page.waitForTimeout(800);
  const f = page.frames().find((x) => x !== page.mainFrame())!;
  const m = await f.evaluate(() => {
    const d = document.documentElement;
    const small = Array.from(document.querySelectorAll("button, input, select")).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.height < 40 && (el as HTMLInputElement).type !== "range";
    }).length;
    return { scrollW: d.scrollWidth, clientW: d.clientWidth, height: d.scrollHeight, smallTargets: small };
  });
  out[file.replace(".html", "")] = { overflowPx: m.scrollW - m.clientW, height: m.height, smallTargets: m.smallTargets, reducedMotionErrors: errs };
  await ctx.close();
}
writeFileSync("overflow.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out));
await browser.close();

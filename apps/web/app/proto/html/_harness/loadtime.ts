// @ts-nocheck -- PROTOTYPE harness (#224), ran from the session scratchpad with playwright installed there.
// Time from setting srcdoc to the frame's load event (first "height" message), per doc, at 375px.
import { chromium } from "playwright";
import { readdirSync, readFileSync } from "node:fs";
import { wrap } from "./wrap";
process.chdir(import.meta.dir);
const b = await chromium.launch({ channel: "chromium" });
const p = await b.newPage({ viewport: { width: 375, height: 800 } });
const times: number[] = [];
for (const f of readdirSync("clean").filter((x) => /^html-\d+-\d\.html$/.test(x))) {
  await p.setContent(`<iframe sandbox="allow-scripts" style="width:375px;height:800px;border:0"></iframe>`);
  const ms = await p.evaluate((d) => new Promise<number>((res) => {
    const t0 = performance.now();
    addEventListener("message", (e) => { if (e.data?.t === "height") res(performance.now() - t0); }, { once: true });
    (document.querySelector("iframe") as HTMLIFrameElement).srcdoc = d;
  }), wrap(readFileSync(`clean/${f}`, "utf8")));
  times.push(ms);
}
times.sort((a, b) => a - b);
console.log(JSON.stringify({ n: times.length, median: Math.round(times[times.length >> 1]), max: Math.round(times.at(-1)!) }));
await b.close();

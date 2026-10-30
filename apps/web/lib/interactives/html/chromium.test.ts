import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { chromiumHeadless, hostLog } from "./chromium";
import { wrap } from "./wrap";

describe("reading the check's host page from the console", () => {
  const nonce = "n0nce";
  it("reads the host page's own lines", () => {
    expect(hostLog(`HOST ${nonce} {"w":"w375","t":"error","m":"x is not defined"}`, nonce)).toEqual({ w: "w375", t: "error", m: "x is not defined" });
  });

  it("ignores a document's line that only looks like one, without throwing", () => {
    expect(hostLog("HOST ready", nonce)).toBeNull();
    expect(hostLog('HOST {"w":"w375","t":"error","m":"forged"}', nonce)).toBeNull();
    expect(hostLog(`HOST ${nonce} {not json`, nonce)).toBeNull();
    expect(hostLog(`HOST ${nonce} 42`, nonce)).toBeNull();
    expect(hostLog("hello", nonce)).toBeNull();
  });
});

/**
 * Runs a real browser, so it's opt-in: `BROADLY_HEADLESS_TEST=1 bun run test`.
 * Uses a local Chrome or Chromium, or `BROADLY_CHROMIUM_PATH`.
 */
describe.skipIf(!process.env.BROADLY_HEADLESS_TEST)("the Chromium headless check", () => {
  const browser = chromiumHeadless();
  const doc = (body: string) => wrap(`<!doctype html><html><head></head><body>${body}</body></html>`);

  it("runs a clean document, uses its controls and screenshots it", async () => {
    const report = await browser.check(
      doc(`<label for="h">h</label><input id="h" type="range" min="0" max="2" step="0.1" value="1" style="display:block;box-sizing:border-box;width:100%;margin:0;height:44px">
<output id="o">h = 1</output><script>document.getElementById("h").addEventListener("input",function(e){document.getElementById("o").textContent="h = "+e.target.value})</script>`),
    );
    expect(report).toMatchObject({ errors: [], csp: [], requests: [], navigations: [], overflowPx: 0, controls: 2 });
    expect(report.screenshots.map((s) => s.label)).toHaveLength(3);
    expect([...report.screenshots[0]!.png.slice(1, 4)]).toEqual([80, 78, 71]); // "PNG"
  }, 40_000);

  it("catches an error thrown when a control is used", async () => {
    const report = await browser.check(doc(`<button id="b" style="min-height:44px">go</button><script>document.getElementById("b").onclick=function(){missing()}</script>`));
    expect(report.errors.join(" ")).toContain("missing");
  }, 40_000);

  it("catches a request the CSP blocks", async () => {
    const report = await browser.check(doc(`<img src="https://example.com/x.png" alt="">`));
    expect(report.csp.join(" ")).toContain("img-src");
  }, 40_000);

  it("measures sideways scroll at 375 px", async () => {
    const report = await browser.check(doc(`<div style="width:600px;height:20px;background:var(--rule)"></div>`));
    expect(report.overflowPx).toBeGreaterThan(200);
  }, 40_000);
});

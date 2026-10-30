/**
 * The seam around the headless browser. The build pipeline only sees this
 * interface; `chromium.ts` is the real one (playwright-core, with
 * @sparticuz/chromium on Vercel), and tests pass a fake.
 */

/** One screenshot for the vision check, with what it shows. */
export type Screenshot = { label: string; png: Uint8Array };

/** What one headless run of a wrapped document saw. */
export type HeadlessReport = {
  /** Console errors, uncaught errors and unhandled rejections, on load and while every control was used. */
  errors: string[];
  /** CSP violations the document reported. */
  csp: string[];
  /** Requests the document made (anything but data: and about:). */
  requests: string[];
  /** Frame navigations away from the document. */
  navigations: string[];
  /** How far the document scrolls sideways at 375 px, in px. */
  overflowPx: number;
  /** Buttons, inputs and selects smaller than 40 px at 375 px. */
  smallTargets: number;
  /** Controls the run used. */
  controls: number;
  screenshots: Screenshot[];
};

export type HeadlessBrowser = {
  /** Run a wrapped document in the sandbox it will run in, use every control, and report. */
  check(doc: string): Promise<HeadlessReport>;
};

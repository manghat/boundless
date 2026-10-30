import { describe, expect, it } from "vitest";
import { htmlInteractivesMode } from "./flag";

const dev = { NODE_ENV: "development" };
const preview = { NODE_ENV: "production", VERCEL_ENV: "preview" };
const production = { NODE_ENV: "production", VERCEL_ENV: "production", BETTER_AUTH_URL: "https://broadly.app" };

describe("BROADLY_INTERACTIVES_HTML", () => {
  it("is off by default", () => {
    expect(htmlInteractivesMode({ ...dev })).toEqual({ mode: "off" });
    expect(htmlInteractivesMode({ ...dev, BROADLY_INTERACTIVES_HTML: "" })).toEqual({ mode: "off" });
    expect(htmlInteractivesMode({ ...dev, BROADLY_INTERACTIVES_HTML: "off" })).toEqual({ mode: "off" });
  });

  it("stays off, and says why, for a value it doesn't know", () => {
    const mode = htmlInteractivesMode({ ...dev, BROADLY_INTERACTIVES_HTML: "on" });
    expect(mode.mode).toBe("off");
    expect(mode).toHaveProperty("refused", expect.stringContaining("on"));
  });

  it("runs in a srcdoc frame in dev and preview", () => {
    expect(htmlInteractivesMode({ ...dev, BROADLY_INTERACTIVES_HTML: "fallback" })).toEqual({ mode: "fallback", frame: { kind: "srcdoc" } });
    expect(htmlInteractivesMode({ ...preview, BROADLY_INTERACTIVES_HTML: " Fallback " })).toEqual({ mode: "fallback", frame: { kind: "srcdoc" } });
  });

  it("uses the sandbox origin whenever one is set", () => {
    expect(
      htmlInteractivesMode({ ...dev, BROADLY_INTERACTIVES_HTML: "fallback", BROADLY_SANDBOX_ORIGIN: "https://sandbox.example.net/" }),
    ).toEqual({ mode: "fallback", frame: { kind: "origin", origin: "https://sandbox.example.net" } });
  });
});

describe("the production guard", () => {
  it("refuses fallback in production without a separate sandbox origin", () => {
    const mode = htmlInteractivesMode({ ...production, BROADLY_INTERACTIVES_HTML: "fallback" });
    expect(mode.mode).toBe("off");
    expect(mode).toHaveProperty("refused", expect.stringContaining("BROADLY_SANDBOX_ORIGIN"));
  });

  it("treats a production build outside Vercel as production", () => {
    expect(htmlInteractivesMode({ NODE_ENV: "production", BROADLY_INTERACTIVES_HTML: "fallback" }).mode).toBe("off");
  });

  it("allows fallback in production with a separate https sandbox origin", () => {
    expect(
      htmlInteractivesMode({ ...production, BROADLY_INTERACTIVES_HTML: "fallback", BROADLY_SANDBOX_ORIGIN: "https://broadly-sandbox.net" }),
    ).toEqual({ mode: "fallback", frame: { kind: "origin", origin: "https://broadly-sandbox.net" } });
  });

  it("refuses a sandbox origin that is the app's own origin", () => {
    const mode = htmlInteractivesMode({ ...production, BROADLY_INTERACTIVES_HTML: "fallback", BROADLY_SANDBOX_ORIGIN: "https://broadly.app/sandbox" });
    expect(mode.mode).toBe("off");
  });

  it("refuses a plain-http sandbox origin in production", () => {
    const mode = htmlInteractivesMode({ ...production, BROADLY_INTERACTIVES_HTML: "fallback", BROADLY_SANDBOX_ORIGIN: "http://broadly-sandbox.net" });
    expect(mode.mode).toBe("off");
  });

  it("refuses a sandbox origin that isn't a URL", () => {
    expect(htmlInteractivesMode({ ...dev, BROADLY_INTERACTIVES_HTML: "fallback", BROADLY_SANDBOX_ORIGIN: "sandbox" }).mode).toBe("off");
  });
});

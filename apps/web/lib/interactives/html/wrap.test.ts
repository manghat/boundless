import { describe, expect, it } from "vitest";
import { CSP, stripFences, wrap } from "./wrap";

const cspOf = (doc: string) => doc.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];

describe("wrap", () => {
  it("puts the CSP before anything the model wrote in its head", () => {
    const doc = wrap('<!doctype html><html><head><script src="https://evil.example/x.js"></script></head><body>hi</body></html>');
    expect(doc.indexOf("Content-Security-Policy")).toBeGreaterThan(-1);
    expect(doc.indexOf("Content-Security-Policy")).toBeLessThan(doc.indexOf("evil.example"));
  });

  it("allows only inline script and style, and data: images and fonts: no network, forms or base", () => {
    const csp = cspOf(wrap("<p>hi</p>"))!;
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'unsafe-inline'");
    expect(csp).toContain("style-src 'unsafe-inline'");
    expect(csp).toContain("img-src data:");
    expect(csp).toContain("form-action 'none'");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).not.toMatch(/https?:|connect-src (?!'none')/);
  });

  it("wraps a bare fragment into a whole document", () => {
    const doc = wrap("<p>hi</p>");
    expect(doc).toMatch(/^<!doctype html><html><head>/);
    expect(doc).toContain("<body><p>hi</p></body>");
  });

  it("adds a head to a document that has none", () => {
    const doc = wrap("<html lang=\"en\"><body>hi</body></html>");
    expect(doc).toMatch(/<html lang="en"><head><meta charset="utf-8">/);
    expect(cspOf(doc)).toBe(CSP);
  });

  it("injects Broadly's light tokens, matching globals.css", () => {
    const doc = wrap("<p>hi</p>");
    expect(doc).toContain("--paper:oklch(0.972 0.012 84)");
    expect(doc).toContain("--living:oklch(0.52 0.1 165)");
    expect(doc).toContain("--ember-deep:oklch(0.55 0.13 55)");
    expect(doc).toContain("--radius-control:0.5rem");
  });

  it("never lets a document change the case of its text, so `aa` can't display as `AA`", () => {
    expect(wrap("<p>hi</p>")).toContain("text-transform:none!important");
  });

  it("reports errors, CSP violations and height to the host", () => {
    const doc = wrap("<p>hi</p>");
    expect(doc).toContain("securitypolicyviolation");
    expect(doc).toContain('t:"height"');
  });
});

describe("stripFences", () => {
  it("takes the document out of a Markdown fence", () => {
    expect(stripFences("Here it is:\n```html\n<!doctype html><html></html>\n```\nEnjoy")).toBe("<!doctype html><html></html>");
  });
  it("leaves an unfenced document as it is, trimmed", () => {
    expect(stripFences("  <!doctype html><html></html>\n")).toBe("<!doctype html><html></html>");
  });
});

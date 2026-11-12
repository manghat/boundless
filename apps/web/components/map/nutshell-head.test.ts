import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));

const { NutshellHead } = await import("./nutshell-head");

const render = (read: Parameters<typeof NutshellHead>[0]["read"], definition: string | null = "Broadly's wording.") => renderToString(createElement(NutshellHead, { conceptId: "c1", read, definition }));
const kept = (worthAnotherLook = false) => ({ nutshell: { text: "My own sentence.", worthAnotherLook }, canBringBack: false });

describe("NutshellHead", () => {
  it("heads with the learner's sentence, with Broadly's definition one tap below", () => {
    const html = render(kept());
    expect(html.indexOf("Your nutshell")).toBeLessThan(html.indexOf("My own sentence."));
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>Broadly&#x27;s definition<\/button>/);
    expect(html).not.toContain("Broadly&#x27;s wording.");
    expect(html).toContain(">Edit<");
    expect(html).toContain(">Remove<");
  });

  it("offers no edit on a hover card", () => {
    expect(renderToString(createElement(NutshellHead, { conceptId: "c1", read: kept(), definition: null, editable: false }))).not.toContain(">Edit<");
  });

  it("marks it worth another look only while a Fact is shaky, with the reason a tap away", () => {
    expect(render(kept())).not.toContain("Worth another look");
    const html = render(kept(true));
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>Worth another look<\/button>/);
    expect(html).not.toContain("lands again");
  });

  it("leaves a real button to bring a removed one back, beside Broadly's definition", () => {
    const html = render({ nutshell: null, canBringBack: true });
    expect(html).toMatch(/<button type="button"[^>]*>Bring back your nutshell<\/button>/);
    expect(html).toContain("Broadly&#x27;s wording.");
    expect(html).not.toContain("My own sentence.");
  });
});

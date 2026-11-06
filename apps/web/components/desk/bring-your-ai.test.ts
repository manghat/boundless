// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => createElement("a", { href }, children) }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { BringYourAi } = await import("./bring-your-ai");

const html = (stage: "invite" | "remind") => renderToString(createElement(BringYourAi, { stage, prompt: "THE PROMPT" }));
const text = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'");

describe("the Desk's invitation", () => {
  it("asks plainly, says what it's for, shows the prompt with Copy, and can be skipped", () => {
    const page = html("invite");
    expect(text(page)).toContain("Already talk to an AI? Bring what it knows about you.");
    expect(text(page)).toMatch(/makes everything Broadly teaches fit you better/);
    expect(page).toContain("THE PROMPT");
    expect(text(page)).toContain("Copy the prompt");
    expect(text(page)).toContain("Skip for now");
    expect(page).toContain('href="/you?paste"');
    expect(page).not.toMatch(/profile/i);
  });

  it("the reminder is smaller: one line, a way there, and a way to end it", () => {
    const page = html("remind");
    expect(text(page)).toMatch(/bring what your AI knows about you/);
    expect(page).toContain('href="/you"');
    expect(text(page)).toContain("No thanks");
    expect(page).not.toContain("THE PROMPT");
    expect(page).not.toMatch(/profile/i);
  });

  describe("in the browser", () => {
    const server = vi.fn(async () => new Response("{}"));
    const answers = () => server.mock.calls.map((c) => JSON.parse((c as unknown as [string, RequestInit])[1].body as string).answer);
    const mount = (stage: "invite" | "remind") => {
      const host = document.createElement("div");
      vi.stubGlobal("fetch", server);
      act(() => createRoot(host).render(createElement(BringYourAi, { stage, prompt: "THE PROMPT" })));
      return host;
    };
    const click = (host: HTMLElement, name: string) => act(() => [...host.querySelectorAll("button")].find((b) => b.textContent === name)!.click());

    afterEach(() => {
      server.mockClear();
      vi.unstubAllGlobals();
    });

    it("shown, the invitation records nothing; skipped, it goes and says so", () => {
      const host = mount("invite");
      expect(server).not.toHaveBeenCalled();
      click(host, "Skip for now");
      expect(answers()).toEqual(["skip"]);
      expect(host.textContent).toBe("");
    });

    it("the reminder is used up by being seen, and No thanks only puts it away", () => {
      const host = mount("remind");
      expect(answers()).toEqual(["reminded"]);
      click(host, "No thanks");
      expect(answers()).toEqual(["reminded"]);
      expect(host.textContent).toBe("");
    });
  });
});

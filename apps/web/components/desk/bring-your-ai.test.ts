import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => createElement("a", { href }, children) }));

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
});

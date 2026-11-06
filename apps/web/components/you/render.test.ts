import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CEILING, TYPED_LIMIT } from "@/lib/learning/learner-context";
import type { ContextView } from "@/lib/learning/learner-context-service";

vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => createElement("a", { href }, children) }));

const { ContextPage } = await import("./context-page");
const { AdditionLine } = await import("./addition-line");
const { CopyPrompt } = await import("./copy-prompt");

const view = (over: Partial<ContextView> = {}): ContextView => ({ text: "I'm a nurse.", autoAdd: false, additions: [], version: "2026-11-04T00:00:00.000Z", ...over });
const page = (over?: Partial<ContextView>, onboarding?: React.ReactNode) => renderToString(createElement(ContextPage, { initial: view(over), onboarding }));
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'");

const from = { kind: "untangle" as const, id: "unt_1", index: 0 };
const line = (status: Parameters<typeof AdditionLine>[0]["status"], additionId: string | null = "add_1") => text(renderToString(createElement(AdditionLine, { from, text: "I'm on my phone.", status, additionId })));

describe("/you", () => {
  it("runs in the order the page promises, and never says profile", () => {
    const html = text(page({ additions: [{ id: "a1", text: "Use Python.", at: "2026-11-04T00:00:00.000Z" }] }));
    const order = ["What I keep in mind about you", "Everything Broadly teaches you is shaped by this", "Recently added", "Use Python.", "Undo", "Add these without asking", "This goes with every lesson Broadly writes for you. Remove anything you'd rather not share.", "Clear everything"];
    let at = -1;
    for (const part of order) {
      const next = html.indexOf(part);
      expect(next, part).toBeGreaterThan(at);
      at = next;
    }
    expect(html).not.toMatch(/profile/i);
    expect(page()).toContain('id="learner-context"');
  });

  it("empty, it invites a few lines, or pasting what their AI knows, and leaves a slot for #292", () => {
    const html = page({ text: "", version: null }, createElement("div", { id: "copy-prompt" }));
    expect(text(html)).toMatch(/your work, what you're into, what you already know\. Or paste what your AI knows about you/);
    expect(html).toContain('id="copy-prompt"');
    expect(text(html)).not.toMatch(/Recently added|Clear everything/);
    expect(text(page())).not.toMatch(/paste what your AI knows/);
  });

  it("empty, a real copy-prompt fills the slot; with text, it's gone", () => {
    const prompt = createElement(CopyPrompt, { prompt: "THE PROMPT", next: "Paste it into your AI." });
    expect(page({ text: "", version: null }, prompt)).toContain("THE PROMPT");
    expect(text(page({ text: "", version: null }, prompt))).toContain("Copy the prompt");
    expect(page({}, prompt)).not.toContain("THE PROMPT");
  });

  it("the counter appears only near 6,000", () => {
    expect(text(page())).not.toMatch(/ of 6,000/);
    expect(text(page({ text: "x".repeat(5_000) }))).not.toMatch(/ of 6,000/);
    expect(text(page({ text: "x".repeat(5_600) }))).toContain("5,600 of 6,000");
  });

  it("past 6,000 asks gently, and at the ceiling asks the learner to trim", () => {
    const stored = (n: number) => ({ text: "x".repeat(n) });
    expect(text(page(stored(TYPED_LIMIT)))).not.toMatch(/getting long/);
    expect(text(page(stored(TYPED_LIMIT + 1)))).toContain("It's getting long. Want to trim anything?");
    expect(text(page(stored(CEILING)))).toMatch(/as much as I can hold\. Trim a little/);
    expect(text(page(stored(CEILING)))).not.toMatch(/getting long/);
  });

  it("the switch shows where it stands", () => {
    expect(page({ autoAdd: true })).toContain('aria-checked="true"');
    expect(page()).toContain('aria-checked="false"');
  });
});

describe("the line under a reply", () => {
  it("proposes with every answer, the sentence quoted", () => {
    const html = line("proposed", null);
    for (const part of ["Keep this in mind?", "I'm on my phone.", "Keep", "Edit", "No thanks", "Keep, and add these without asking from now on"]) expect(html).toContain(part);
  });

  it("an automatic addition is never silent, and links to /you with an Undo", () => {
    const html = renderToString(createElement(AdditionLine, { from, text: "x", status: "added", additionId: "add_1" }));
    expect(text(html)).toContain("Added to what I keep in mind");
    expect(text(html)).toContain("Undo");
    expect(html).toContain('href="/you"');
  });

  it("a kept line says so and can be undone; one already in the text has nothing to undo", () => {
    expect(line("kept")).toContain("Kept in mind");
    expect(line("kept")).toContain("Undo");
    expect(line("kept", null)).not.toContain("Undo");
  });

  it("shows nothing once declined or undone", () => {
    expect(line("declined")).toBe("");
    expect(line("undone")).toBe("");
  });
});

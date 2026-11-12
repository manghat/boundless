// @vitest-environment jsdom
/**
 * The paste-back on `/you`, driven through the real page in a DOM: pasted text
 * sits in the box and nothing reaches the server until the learner saves.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContextView } from "@/lib/learning/learner-context-service";

vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => createElement("a", { href }, children) }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { ContextPage } = await import("./context-page");
const { CopyPrompt } = await import("./copy-prompt");

const BRIEF = "You work as a nurse on night shifts, and you like cases from the ward. ".repeat(10);
const empty: ContextView = { text: "", autoAdd: false, additions: [], version: null };

let root: Root;
let host: HTMLElement;
const server = vi.fn();

function open(element: React.ReactElement) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(element));
}

const box = () => host.querySelector<HTMLTextAreaElement>("#learner-context")!;
const button = (name: string) => [...host.querySelectorAll("button")].find((b) => b.textContent === name);
const words = () => host.textContent ?? "";

/** What the browser does on a paste: the event, then the text lands in the box. */
function paste(text: string, into = box()) {
  act(() => {
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
    into.dispatchEvent(event);
  });
  land(into.value + text, into);
}

function land(value: string, into = box()) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(into, value);
    into.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

const blur = () => act(() => box().dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
const wait = (ms = 5_000) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const press = async (name: string) => {
  await act(async () => {
    button(name)!.click();
    await vi.advanceTimersByTimeAsync(0);
  });
};
const sent = () => JSON.parse(server.mock.calls.at(-1)![1].body as string) as { text: string; version: string | null; pasted?: boolean };

beforeEach(() => {
  vi.useFakeTimers();
  server.mockReset();
  server.mockImplementation(async (_url: string, init: RequestInit) => {
    const { text } = JSON.parse(init.body as string) as { text: string };
    return new Response(JSON.stringify({ context: { ...empty, text, version: "2026-11-07T00:00:00.000Z" } }), { status: 200 });
  });
  vi.stubGlobal("fetch", server);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("pasting a brief into /you", () => {
  it("fills the box and stores nothing: not after the autosave's wait, not on leaving the box, not while it's edited", async () => {
    open(createElement(ContextPage, { initial: empty }));
    paste(BRIEF);
    expect(box().value).toBe(BRIEF);
    await wait();
    blur();
    await wait();
    land(`${BRIEF} And you like pandas.`);
    await wait();
    blur();
    await wait();
    expect(server).not.toHaveBeenCalled();
    expect(words()).toContain("Nothing's kept until you save");
  });

  it("closing the tab mid-read stores nothing either", async () => {
    open(createElement(ContextPage, { initial: empty }));
    paste(BRIEF);
    land(`${BRIEF}x`);
    act(() => void window.dispatchEvent(new Event("pagehide")));
    await wait();
    expect(server).not.toHaveBeenCalled();
  });

  it("stores exactly what the learner left, once they save, marked as pasted", async () => {
    open(createElement(ContextPage, { initial: empty }));
    paste(BRIEF);
    land(`${BRIEF}Edited.`);
    await press("Save this");
    expect(server).toHaveBeenCalledOnce();
    expect(sent()).toEqual({ text: `${BRIEF}Edited.`, version: null, pasted: true });
    expect(words()).toContain("Saved");
    expect(button("Save this")).toBeUndefined();
  });

  it("goes back to autosaving once saved", async () => {
    open(createElement(ContextPage, { initial: empty }));
    paste(BRIEF);
    await press("Save this");
    land(`${BRIEF}More.`);
    await wait();
    expect(server).toHaveBeenCalledTimes(2);
    expect(sent().pasted).toBeUndefined();
  });

  it("leave it puts the box back and stores nothing", async () => {
    const stored = { ...empty, text: "I'm a nurse.", version: "2026-11-04T00:00:00.000Z" };
    open(createElement(ContextPage, { initial: stored }));
    paste(BRIEF);
    await press("Leave it");
    await wait();
    expect(box().value).toBe("I'm a nurse.");
    expect(server).not.toHaveBeenCalled();
  });

  it("asks a learner over 6,000 to trim and won't save, then saves once they have", async () => {
    open(createElement(ContextPage, { initial: empty }));
    paste("x".repeat(6_001));
    expect(words()).toContain("6,001 of 6,000");
    expect(words()).toMatch(/Trim it a little/);
    expect(button("Save this")!.disabled).toBe(true);
    await wait();
    expect(server).not.toHaveBeenCalled();
    land("x".repeat(6_000));
    expect(button("Save this")!.disabled).toBe(false);
    await press("Save this");
    expect(server).toHaveBeenCalledOnce();
  });

  it("holds a paste over 6,000 to the cap even when it's shorter than what's stored", async () => {
    const stored = { ...empty, text: "y".repeat(8_000), version: "2026-11-04T00:00:00.000Z" };
    open(createElement(ContextPage, { initial: stored }));
    act(() => {
      box().setSelectionRange(0, 8_000);
    });
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: () => "z".repeat(7_000) } });
    act(() => void box().dispatchEvent(event));
    land("z".repeat(7_000));
    expect(button("Save this")!.disabled).toBe(true);
    await wait();
    expect(server).not.toHaveBeenCalled();
  });

  it("holds a big arrival from a keyboard that never fires a paste", async () => {
    open(createElement(ContextPage, { initial: empty }));
    land(BRIEF);
    await wait();
    expect(server).not.toHaveBeenCalled();
    expect(button("Save this")).toBeDefined();
  });

  it("a pending autosave doesn't carry the paste with it", async () => {
    open(createElement(ContextPage, { initial: empty }));
    land("I'm a nurse.");
    paste(BRIEF);
    await wait();
    expect(server).not.toHaveBeenCalled();
  });

  it("emptied again, the box is back to its empty state", async () => {
    open(createElement(ContextPage, { initial: empty, onboarding: createElement("div", { id: "copy-prompt" }) }));
    paste(BRIEF);
    expect(host.querySelector("#copy-prompt")).toBeNull();
    land("");
    expect(button("Save this")).toBeUndefined();
    expect(host.querySelector("#copy-prompt")).not.toBeNull();
  });
});

describe("around a held paste", () => {
  const stored = { ...empty, text: "I'm a nurse.", version: "2026-11-04T00:00:00.000Z" };

  it("leave it keeps what was typed just before the paste, and saves it", async () => {
    open(createElement(ContextPage, { initial: stored }));
    land("I'm a nurse. On nights.");
    paste(BRIEF);
    await wait();
    expect(server).not.toHaveBeenCalled();
    await press("Leave it");
    expect(box().value).toBe("I'm a nurse. On nights.");
    await wait();
    expect(server).toHaveBeenCalledOnce();
    expect(sent()).toEqual({ text: "I'm a nurse. On nights.", version: stored.version });
  });

  it("text changed while Save was on its way stays held, unsaved", async () => {
    let answer!: (r: Response) => void;
    server.mockImplementationOnce(() => new Promise<Response>((resolve) => (answer = resolve)));
    open(createElement(ContextPage, { initial: empty }));
    paste(BRIEF);
    await press("Save this");
    land(`${BRIEF}A second thought.`);
    await act(async () => {
      answer(new Response(JSON.stringify({ context: { ...empty, text: BRIEF, version: "2026-11-07T00:00:00.000Z" } }), { status: 200 }));
      await vi.advanceTimersByTimeAsync(0);
    });
    await wait();
    expect(server).toHaveBeenCalledOnce();
    expect(button("Save this")).toBeDefined();
  });

  it("a short paste over the whole box replaces everything, so it's held too", async () => {
    open(createElement(ContextPage, { initial: stored }));
    act(() => box().setSelectionRange(0, stored.text.length));
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: () => "Short." } });
    act(() => void box().dispatchEvent(event));
    land("Short.");
    await wait();
    expect(server).not.toHaveBeenCalled();
    expect(button("Save this")).toBeDefined();
  });

  it("an undo that brings back a lot isn't a paste", async () => {
    open(createElement(ContextPage, { initial: stored }));
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(box(), BRIEF);
      box().dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "historyUndo" }));
    });
    expect(button("Save this")).toBeUndefined();
    await wait();
    expect(sent().text).toBe(BRIEF);
  });

  it("closing the tab asks first while text is held, and not otherwise", async () => {
    const closing = () => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    open(createElement(ContextPage, { initial: empty }));
    expect(closing()).toBe(false);
    paste(BRIEF);
    expect(closing()).toBe(true);
    await press("Save this");
    expect(closing()).toBe(false);
  });

  it("a 409 tells the learner to copy their text before reloading, and leaving it doesn't hide that nothing saves", async () => {
    server.mockImplementationOnce(async () => new Response("{}", { status: 409 }));
    open(createElement(ContextPage, { initial: stored }));
    paste(BRIEF);
    await press("Save this");
    expect(words()).toContain("Copy what's here, then reload");
    await press("Leave it");
    expect(words()).toContain("Reload to pick it up");
  });
});

describe("what still autosaves", () => {
  it("typing does", async () => {
    open(createElement(ContextPage, { initial: empty }));
    land("I'm a nurse.");
    await wait();
    expect(server).toHaveBeenCalledOnce();
    expect(sent()).toEqual({ text: "I'm a nurse.", version: null });
  });

  it("so do a few words pasted into what's already there", async () => {
    const stored = { ...empty, text: "I'm a nurse.", version: "2026-11-04T00:00:00.000Z" };
    open(createElement(ContextPage, { initial: stored }));
    paste(" On nights.");
    expect(button("Save this")).toBeUndefined();
    await wait();
    expect(sent().text).toBe("I'm a nurse. On nights.");
  });
});

describe("the Copy button", () => {
  const prompt = "Write a brief about me.";
  const clipboard = (writeText: (text: string) => Promise<void>) => vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  const promptBox = () => host.querySelector<HTMLTextAreaElement>("textarea")!;

  it("copies the whole prompt and says so", async () => {
    const writeText = vi.fn(async () => {});
    clipboard(writeText);
    open(createElement(CopyPrompt, { prompt, next: "Then come back." }));
    await press("Copy the prompt");
    expect(writeText).toHaveBeenCalledWith(prompt);
    expect(button("Copied")).toBeDefined();
  });

  it("refused the clipboard, it says so and selects the text to copy by hand", async () => {
    clipboard(async () => {
      throw new Error("denied");
    });
    open(createElement(CopyPrompt, { prompt, next: "Then come back." }));
    await press("Copy the prompt");
    expect(words()).toMatch(/copy it from there/);
    expect(document.activeElement).toBe(promptBox());
    expect([promptBox().selectionStart, promptBox().selectionEnd]).toEqual([0, prompt.length]);
  });

  it("does the same with no clipboard at all", async () => {
    vi.stubGlobal("navigator", { ...navigator, clipboard: undefined });
    open(createElement(CopyPrompt, { prompt, next: "Then come back." }));
    await press("Copy the prompt");
    expect(words()).toMatch(/copy it from there/);
  });

  it("is a real button, in the tab order", () => {
    open(createElement(CopyPrompt, { prompt, next: "Then come back." }));
    const copy = button("Copy the prompt")!;
    expect(copy.tagName).toBe("BUTTON");
    expect(copy.getAttribute("type")).toBe("button");
    expect(copy.tabIndex).toBe(0);
  });
});

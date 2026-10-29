import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ListeningControl, MIC_DENIED_NOTE, ThinkingOutLoudIntro, type ListeningVoice } from "./thinking-out-loud";

const noop = () => {};
const voice = (over: Partial<ListeningVoice> = {}): ListeningVoice => ({
  status: "off",
  seconds: 0,
  note: null,
  intro: false,
  start: async () => {},
  typeInstead: async () => {},
  startFromIntro: async () => {},
  typeFromIntro: async () => {},
  showIntro: noop,
  closeIntro: noop,
  ...over,
});
const render = (v: ListeningVoice) => renderToString(createElement(ListeningControl, { voice: v })).replace(/<!-- -->/g, "");

describe("The Thinking out loud explainer", () => {
  it("covers why, what happens, privacy and control, with a start and a type-instead", () => {
    const html = renderToString(createElement(ThinkingOutLoudIntro, { listening: false, onStart: noop, onType: noop, onClose: noop }));
    expect(html).toContain("How you got there tells me more than the answer");
    expect(html).toContain("only while this question is open");
    expect(html).toContain("fix anything before it&#x27;s filed");
    expect(html).toContain("Your audio is never stored");
    expect(html).toContain("Type instead");
    expect(html).toContain("Start listening");
    expect(html).toContain("I&#x27;ll type");
  });

  it("reopened while listening, it only needs dismissing", () => {
    const html = renderToString(createElement(ThinkingOutLoudIntro, { listening: true, onStart: noop, onType: noop, onClose: noop }));
    expect(html).toContain("Got it");
    expect(html).not.toContain("Start listening");
  });

  it("shows first, inline, in place of the Speak control", () => {
    const html = render(voice({ intro: true }));
    expect(html).toContain("Thinking out loud, explained");
    expect(html).not.toContain("> Speak");
  });
});

describe("The listening control", () => {
  it("says Listening… with the mic, the clock, Type instead and a way back to the explainer", () => {
    const html = render(voice({ status: "live", seconds: 65 }));
    expect(html).toContain("Listening…");
    expect(html).toContain("1:05");
    expect(html).toContain("Type instead");
    expect(html).toContain("How does this work?");
    expect(html).toContain("Your audio is never kept.");
  });

  it("falls back to typing in plain words when the microphone is refused", () => {
    const html = render(voice({ note: MIC_DENIED_NOTE }));
    expect(html).toContain("kept the microphone off");
    expect(html).toContain("Speak");
  });
});
